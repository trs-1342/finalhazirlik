"use client";

// Test çözme ekranı. İki görünüm: "tek" (bir ekranda bir soru) ve "liste"
// (hepsi alt alta). Tercih Ayarlar'da ve buradaki küçük düğmeyle değişir.

import { useCallback, useEffect, useMemo, useState } from "react";
import { groupPositions } from "@/lib/blocks";
import { attemptQuestions, elapsedOf, formatDuration, optionOrderFor } from "@/lib/quiz";
import { useStore } from "@/lib/store";
import type { AnswerState } from "@/lib/types";
import { QuestionView } from "./QuestionView";
import { Confirm, Modal, Segmented } from "./ui";

export function TestRunner() {
  const { state, dispatch } = useStore();
  const a = state.active!;
  const qs = useMemo(() => attemptQuestions(a), [a.questionIds]); // eslint-disable-line react-hooks/exhaustive-deps
  const groups = useMemo(() => groupPositions(a.questionIds), [a.questionIds]);
  const layout = state.prefs.layout;
  const [showNav, setShowNav] = useState(false);
  const [askFinish, setAskFinish] = useState(false);
  const [now, setNow] = useState(() => Date.now());

  // Ekran açılınca sayacı başlat (sayfa yenilendiyse kaldığı yerden).
  useEffect(() => {
    dispatch({ type: "resume" });
  }, [dispatch]);

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  const elapsed = elapsedOf(a, now);
  const limitMs = a.settings.timeLimitMin * 60_000;
  const remaining = limitMs ? limitMs - elapsed : null;

  // Süre bitince test otomatik biter.
  useEffect(() => {
    if (remaining !== null && remaining <= 0 && a.resumedAt) dispatch({ type: "finish", timeUp: true });
  }, [remaining, a.resumedAt, dispatch]);

  const answer = useCallback(
    (questionId: string) => (patch: Partial<AnswerState>) => dispatch({ type: "answer", questionId, patch }),
    [dispatch],
  );

  const isAnswered = (id: string) => {
    const x = a.answers[id];
    return x?.choice !== undefined || !!x?.text?.trim() || !!x?.selfGrade;
  };
  const answeredCount = qs.filter((q) => isAnswered(q.id)).length;
  const flaggedCount = qs.filter((q) => a.answers[q.id]?.flagged).length;
  const cur = Math.min(a.current, qs.length - 1);
  const q = qs[cur];

  // Klavye kısayolları (bilgisayarda): ← → gezinme, A–E / 1–5 şık seçme.
  useEffect(() => {
    if (layout !== "tek") return;
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "TEXTAREA" || tag === "INPUT" || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === "ArrowRight") dispatch({ type: "goto", index: cur + 1 });
      else if (e.key === "ArrowLeft") dispatch({ type: "goto", index: cur - 1 });
      else if (q?.kind === "mcq") {
        const k = e.key.toUpperCase();
        const pos = "ABCDE".indexOf(k) >= 0 ? "ABCDE".indexOf(k) : "12345".indexOf(k);
        const order = optionOrderFor(a, q);
        const locked = a.settings.mode === "pratik" && a.answers[q.id]?.choice !== undefined;
        if (pos >= 0 && pos < order.length && !locked) dispatch({ type: "answer", questionId: q.id, patch: { choice: order[pos] } });
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [layout, cur, q, a, dispatch]);

  if (!q) return null;

  return (
    <>
      <div className="row between">
        <button className="link-btn" onClick={() => dispatch({ type: "go", view: "home" })}>
          ← Ana sayfa (test kaydedilir)
        </button>
        <Segmented
          label="Görünüm"
          value={layout}
          onChange={(v) => dispatch({ type: "setPrefs", patch: { layout: v } })}
          options={[
            { value: "tek", label: "Tek tek" },
            { value: "liste", label: "Alt alta" },
          ]}
        />
      </div>

      <div className="test-bar">
        <span className="small" style={{ fontWeight: 700 }}>
          {layout === "tek" ? `${cur + 1} / ${qs.length}` : `${answeredCount} / ${qs.length} cevaplandı`}
        </span>
        <div className="progress" aria-hidden>
          <span style={{ width: `${(answeredCount / qs.length) * 100}%` }} />
        </div>
        <span className={`timer ${remaining !== null && remaining < 60_000 ? "low" : ""}`} aria-label="Süre">
          {remaining !== null ? formatDuration(remaining) : formatDuration(elapsed)}
        </span>
      </div>

      {layout === "tek" ? (
        <QuestionView
          key={q.id}
          q={q}
          number={cur + 1}
          answer={a.answers[q.id]}
          optionOrder={optionOrderFor(a, q)}
          mode={a.settings.mode}
          group={groups[q.id]}
          onAnswer={answer(q.id)}
        />
      ) : (
        <div className="stack">
          {qs.map((x, i) => (
            <div id={`soru-${i + 1}`} key={x.id}>
              <QuestionView
                q={x}
                number={i + 1}
                answer={a.answers[x.id]}
                optionOrder={optionOrderFor(a, x)}
                mode={a.settings.mode}
                group={groups[x.id]}
                showGroupBox={!groups[x.id] || groups[x.id].index === 0}
                onAnswer={answer(x.id)}
              />
            </div>
          ))}
        </div>
      )}

      <div className="bottom-nav">
        <div className="inner">
          {layout === "tek" ? (
            <>
              <button className="btn" disabled={cur === 0} onClick={() => dispatch({ type: "goto", index: cur - 1 })}>
                Önceki
              </button>
              <button className="btn" onClick={() => setShowNav(true)}>
                Sorular
              </button>
              {cur < qs.length - 1 ? (
                <button className="btn primary" onClick={() => dispatch({ type: "goto", index: cur + 1 })}>
                  Sonraki
                </button>
              ) : (
                <button className="btn primary" onClick={() => setAskFinish(true)}>
                  Bitir
                </button>
              )}
            </>
          ) : (
            <>
              <button className="btn" onClick={() => setShowNav(true)}>
                Sorular
              </button>
              <button className="btn primary" onClick={() => setAskFinish(true)}>
                Testi bitir
              </button>
            </>
          )}
        </div>
      </div>

      <Modal open={showNav} onClose={() => setShowNav(false)} title="Sorular">
        <p className="small muted" style={{ marginTop: 0 }}>
          Gri: cevaplandı · kırmızı nokta: sonra dönmek için işaretli
        </p>
        <div className="navgrid">
          {qs.map((x, i) => (
            <button
              key={x.id}
              className={[isAnswered(x.id) ? "answered" : "", a.answers[x.id]?.flagged ? "flagged" : "", i === cur && layout === "tek" ? "current" : ""].join(" ")}
              onClick={() => {
                setShowNav(false);
                if (layout === "tek") dispatch({ type: "goto", index: i });
                else document.getElementById(`soru-${i + 1}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
              }}
            >
              {i + 1}
            </button>
          ))}
        </div>
        <div className="row" style={{ marginTop: 16, justifyContent: "flex-end" }}>
          <button
            className="btn primary"
            onClick={() => {
              setShowNav(false);
              setAskFinish(true);
            }}
          >
            Testi bitir
          </button>
        </div>
      </Modal>

      <Confirm
        open={askFinish}
        title="Testi bitirelim mi?"
        body={
          <>
            {qs.length - answeredCount > 0 ? `${qs.length - answeredCount} soru boş. ` : "Bütün soruları cevapladın. "}
            {flaggedCount > 0 ? `${flaggedCount} soru sonra dönmek için işaretli. ` : ""}
            Bitirince sonuçlarını ve çözümleri göreceksin.
          </>
        }
        confirmLabel="Bitir ve sonucu gör"
        onCancel={() => setAskFinish(false)}
        onConfirm={() => {
          setAskFinish(false);
          dispatch({ type: "finish" });
        }}
      />
    </>
  );
}
