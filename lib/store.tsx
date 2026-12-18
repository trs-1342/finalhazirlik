"use client";

// Uygulama durumu: tek bir reducer + React context.
// Her değişiklik otomatik kaydedilir (lib/storage.ts). Sayfa kapanırken ya da
// sekme arka plana geçerken de beklemeden kaydedilir.

import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef, useState, type ReactNode } from "react";
import { elapsedOf, summarize } from "./quiz";
import { clearAll, emptyState, HISTORY_LIMIT, loadState, saveState } from "./storage";
import type { AnswerState, AppState, Attempt, CourseId, Paper, Prefs, TestSettings, View } from "./types";

export type Action =
  | { type: "hydrate"; state: AppState }
  | { type: "go"; view: View }
  | { type: "openSetup"; course: CourseId }
  | { type: "saveSettings"; course: CourseId; settings: TestSettings }
  | { type: "start"; attempt: Attempt }
  | { type: "answer"; questionId: string; patch: Partial<AnswerState> }
  | { type: "goto"; index: number }
  | { type: "pause" }
  | { type: "resume" }
  | { type: "finish"; timeUp?: boolean }
  | { type: "discardActive" }
  | { type: "clearHistory" }
  | { type: "replace"; state: AppState }
  | { type: "openPaper"; paper: Paper }
  | { type: "updatePaper"; patch: Partial<Paper> }
  | { type: "closePaper" }
  | { type: "setPrefs"; patch: Partial<Prefs> }
  | { type: "gradeFinished"; questionId: string; patch: Partial<AnswerState> }
  | { type: "reset" };

function pauseAttempt(a: Attempt): Attempt {
  if (!a.resumedAt) return a;
  return { ...a, elapsedMs: elapsedOf(a), resumedAt: null };
}

export function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case "hydrate":
    case "replace":
      return action.state;

    case "go": {
      // Testten çıkınca sayaç durur, test silinmez.
      const active = state.active && action.view !== "test" ? pauseAttempt(state.active) : state.active;
      return { ...state, view: action.view, active };
    }

    case "openSetup":
      return { ...state, view: "setup", setupCourse: action.course };

    case "saveSettings":
      return { ...state, lastSettings: { ...state.lastSettings, [action.course]: action.settings } };

    case "start":
      return { ...state, active: action.attempt, view: "test" };

    case "answer": {
      if (!state.active) return state;
      const a = state.active;
      const prev = a.answers[action.questionId] ?? {};
      return {
        ...state,
        active: { ...a, answers: { ...a.answers, [action.questionId]: { ...prev, ...action.patch } } },
      };
    }

    case "goto": {
      if (!state.active) return state;
      const i = Math.min(Math.max(0, action.index), state.active.questionIds.length - 1);
      return { ...state, active: { ...state.active, current: i } };
    }

    case "pause":
      return state.active ? { ...state, active: pauseAttempt(state.active) } : state;

    case "resume":
      if (!state.active || state.active.resumedAt || state.view !== "test") return state;
      return { ...state, active: { ...state.active, resumedAt: Date.now() } };

    case "finish": {
      if (!state.active) return state;
      const done: Attempt = { ...pauseAttempt(state.active), finishedAt: Date.now(), timeUp: action.timeUp };
      return {
        ...state,
        active: null,
        lastFinished: done,
        history: [summarize(done), ...state.history].slice(0, HISTORY_LIMIT),
        view: "results",
      };
    }

    case "discardActive":
      return { ...state, active: null, view: state.view === "test" ? "home" : state.view };

    case "clearHistory":
      return { ...state, history: [] };

    case "openPaper":
      return { ...state, paper: action.paper, view: "paper" };

    case "updatePaper":
      return state.paper ? { ...state, paper: { ...state.paper, ...action.patch } } : state;

    case "closePaper":
      return { ...state, paper: null, view: state.view === "paper" ? "home" : state.view };

    case "gradeFinished": {
      // Sınav modunda klasik sorular sonuç ekranında puanlanır.
      const f = state.lastFinished;
      if (!f) return state;
      const prev = f.answers[action.questionId] ?? {};
      const updated: Attempt = { ...f, answers: { ...f.answers, [action.questionId]: { ...prev, ...action.patch } } };
      const sum = summarize(updated);
      return {
        ...state,
        lastFinished: updated,
        history: state.history.map((h) => (h.id === updated.id ? sum : h)),
      };
    }

    case "setPrefs":
      return { ...state, prefs: { ...state.prefs, ...action.patch } };

    case "reset":
      return emptyState();
  }
}

interface StoreValue {
  state: AppState;
  dispatch: (a: Action) => void;
  ready: boolean;
  /** Açılışta bozuk kayıt bulunup yedekten kurtarıldıysa kullanıcıya söylemek için. */
  recovered: "none" | "backup" | "corrupt";
  dismissRecovered: () => void;
  lastSavedOk: boolean;
  resetEverything: () => void;
}

const StoreContext = createContext<StoreValue | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, emptyState);
  const [ready, setReady] = useState(false);
  const [recovered, setRecovered] = useState<StoreValue["recovered"]>("none");
  const [lastSavedOk, setLastSavedOk] = useState(true);
  const stateRef = useRef(state);
  stateRef.current = state;

  // 1) Açılışta kaydı oku.
  useEffect(() => {
    const res = loadState();
    dispatch({ type: "hydrate", state: res.state });
    setRecovered(res.recovered);
    setReady(true);
  }, []);

  // 2) Her değişiklikte kaydet (kısa gecikmeyle, yazarken her harfte değil).
  useEffect(() => {
    if (!ready) return;
    const t = setTimeout(() => setLastSavedOk(saveState(state)), 250);
    return () => clearTimeout(t);
  }, [state, ready]);

  // 3) Sekme gizlenince/kapanınca hemen kaydet ve sayacı duraklat.
  useEffect(() => {
    if (!ready) return;
    const flush = () => saveState(stateRef.current);
    const onVisibility = () => {
      if (document.visibilityState === "hidden") {
        dispatch({ type: "pause" });
        // reducer state'i bir sonraki render'da günceller; duraklatılmış hâli
        // hemen yazmak için burada da hesaplıyoruz.
        const s = stateRef.current;
        saveState(s.active ? { ...s, active: pauseAttempt(s.active) } : s);
      } else {
        dispatch({ type: "resume" });
      }
    };
    window.addEventListener("pagehide", flush);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.removeEventListener("pagehide", flush);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [ready]);

  const resetEverything = useCallback(() => {
    clearAll();
    dispatch({ type: "reset" });
  }, []);

  const value = useMemo<StoreValue>(
    () => ({
      state,
      dispatch,
      ready,
      recovered,
      dismissRecovered: () => setRecovered("none"),
      lastSavedOk,
      resetEverything,
    }),
    [state, ready, recovered, lastSavedOk, resetEverything],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreValue {
  const v = useContext(StoreContext);
  if (!v) throw new Error("useStore, StoreProvider içinde kullanılmalı");
  return v;
}
