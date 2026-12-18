// Kalıcı kayıt: tarayıcının localStorage'ı.
//
// Hedef: "basit bir hata yüzünden ilerleme silinmesin".
// 1. Her kayıtta şema sürümü yazılır (SCHEMA_VERSION).
// 2. Uygulama güncellenip şema değişirse MIGRATIONS eski veriyi yeni şekle taşır.
// 3. Her yazmadan önce son sağlam kayıt BACKUP_KEY'e kopyalanır. Ana kayıt
//    okunamazsa yedek denenir; ikisi de bozuksa bozuk metin silinmez,
//    CORRUPT_KEY altında saklanır ve uygulama boş durumla açılır.
// 4. Silme yalnızca kullanıcı "Sıfırla" deyip onaylarsa olur (clearAll).

import { getQuestion } from "../data/index.ts";
import { topicsOf } from "../data/courses.ts";
import { normalizeBlocks, normalizeIds } from "./blocks.ts";
import { defaultSettings } from "./quiz.ts";
import type { AppState, Attempt, Paper, Prefs } from "./types";

export const STORAGE_KEY = "finalhazirlik.state";
const BACKUP_KEY = "finalhazirlik.state.backup";
const CORRUPT_KEY = "finalhazirlik.state.corrupt";

export const SCHEMA_VERSION = 1;
const HISTORY_LIMIT = 30;

export function emptyState(): AppState {
  return {
    schemaVersion: SCHEMA_VERSION,
    view: "home",
    setupCourse: null,
    lastSettings: {},
    active: null,
    lastFinished: null,
    history: [],
    paper: null,
    prefs: defaultPrefs(),
    savedAt: 0,
  };
}

export function defaultPrefs(): Prefs {
  return { layout: "tek", fontScale: 1 };
}

/**
 * Şema değişikliklerinde buraya bir adım ekle:
 *   2: (old) => ({ ...old, yeniAlan: varsayılan, schemaVersion: 2 }),
 * Her fonksiyon bir önceki sürümden bir sonrakine taşır.
 */
const MIGRATIONS: Record<number, (old: any) => any> = {
  // 2: (s) => ({ ...s, schemaVersion: 2 }),
};

export function migrate(raw: unknown): AppState {
  if (!raw || typeof raw !== "object") throw new Error("Kayıt bir nesne değil");
  let s: any = raw;
  let v = typeof s.schemaVersion === "number" ? s.schemaVersion : 1;
  if (v > SCHEMA_VERSION) throw new Error("Kayıt bu sürümden daha yeni bir sürüme ait");
  while (v < SCHEMA_VERSION) {
    const step = MIGRATIONS[v + 1];
    if (!step) throw new Error(`Sürüm ${v} → ${v + 1} taşıma adımı yok`);
    s = step(s);
    v += 1;
  }
  return sanitize(s);
}

/**
 * Eksik ya da hatalı alanları varsayılanla doldurur. Soru bankasında artık
 * olmayan soruları kayıtlı testlerden çıkarır; böylece bir soru silinse bile
 * uygulama açılır ve diğer cevaplar korunur.
 */
function sanitize(s: any): AppState {
  const base = emptyState();
  const views = ["home", "setup", "paper", "test", "results", "settings"];
  const out: AppState = {
    schemaVersion: SCHEMA_VERSION,
    view: views.includes(s.view) ? s.view : "home",
    setupCourse: s.setupCourse === "algoritma" || s.setupCourse === "nyp" ? s.setupCourse : null,
    lastSettings: isObj(s.lastSettings) ? s.lastSettings : base.lastSettings,
    active: cleanAttempt(s.active),
    lastFinished: cleanAttempt(s.lastFinished),
    history: Array.isArray(s.history) ? s.history.filter(isObj).slice(0, HISTORY_LIMIT) : [],
    paper: cleanPaper(s.paper),
    prefs: cleanPrefs(s.prefs),
    savedAt: typeof s.savedAt === "number" ? s.savedAt : 0,
  };
  if (out.view === "test" && !out.active) out.view = "home";
  if (out.view === "results" && !out.lastFinished) out.view = "home";
  if (out.view === "setup" && !out.setupCourse) out.view = "home";
  if (out.view === "paper" && !out.paper) out.view = "home";
  return out;
}

function cleanAttempt(a: any): Attempt | null {
  if (!isObj(a) || !Array.isArray(a.questionIds)) return null;
  if (a.course !== "algoritma" && a.course !== "nyp") return null;
  // Bilinmeyenleri at, bağlantılı grupları onar (bkz. lib/blocks.ts).
  const ids = normalizeIds(a.questionIds.filter((id: unknown) => typeof id === "string" && getQuestion(id)));
  if (!ids.length) return null;
  return {
    ...(a as Attempt),
    id: typeof a.id === "string" ? a.id : String(Date.now()),
    title: typeof a.title === "string" ? a.title : "Test",
    createdAt: Number(a.createdAt) || Date.now(),
    settings: isObj(a.settings) ? (a.settings as Attempt["settings"]) : defaultSettings(a.course, topicsOf(a.course).map((t) => t.id)),
    questionIds: ids,
    answers: isObj(a.answers) ? a.answers : {},
    optionOrder: isObj(a.optionOrder) ? a.optionOrder : {},
    current: Math.min(Math.max(0, Number(a.current) || 0), ids.length - 1),
    elapsedMs: Number(a.elapsedMs) || 0,
    resumedAt: null, // sayfa yeniden açıldı: sayaç duraklatılmış başlar
    finishedAt: a.finishedAt ?? null,
  };
}

function cleanPaper(p: any): Paper | null {
  if (!isObj(p) || (p.course !== "algoritma" && p.course !== "nyp")) return null;
  const blocks = normalizeBlocks(p.blocks);
  return {
    id: typeof p.id === "string" ? p.id : String(Date.now()),
    course: p.course,
    title: typeof p.title === "string" ? p.title : "Deneme Sınavı",
    durationText: typeof p.durationText === "string" ? p.durationText : "",
    blocks,
    settings: isObj(p.settings) ? (p.settings as Paper["settings"]) : defaultSettings(p.course, topicsOf(p.course).map((t) => t.id)),
    showNameFields: p.showNameFields !== false,
    showAnswerGrid: p.showAnswerGrid !== false,
    lines: isObj(p.lines) ? p.lines : {},
    createdAt: Number(p.createdAt) || Date.now(),
  };
}

function cleanPrefs(p: any): Prefs {
  const d = defaultPrefs();
  if (!isObj(p)) return d;
  return {
    layout: p.layout === "liste" ? "liste" : "tek",
    fontScale: [0.9, 1, 1.15, 1.3].includes(p.fontScale) ? p.fontScale : 1,
  };
}

function isObj(x: unknown): x is Record<string, any> {
  return !!x && typeof x === "object" && !Array.isArray(x);
}

function safeLocalStorage(): Storage | null {
  try {
    return typeof window !== "undefined" ? window.localStorage : null;
  } catch {
    return null; // gizli sekme ya da izin yok
  }
}

export interface LoadResult {
  state: AppState;
  recovered: "none" | "backup" | "corrupt";
}

export function loadState(): LoadResult {
  const ls = safeLocalStorage();
  if (!ls) return { state: emptyState(), recovered: "none" };
  const main = ls.getItem(STORAGE_KEY);
  if (!main) return { state: emptyState(), recovered: "none" };
  try {
    return { state: migrate(JSON.parse(main)), recovered: "none" };
  } catch {
    // Ana kayıt bozuk: önce kaybetmeyelim, sonra yedeği deneyelim.
    try {
      ls.setItem(CORRUPT_KEY, main);
    } catch {}
    const backup = ls.getItem(BACKUP_KEY);
    if (backup) {
      try {
        return { state: migrate(JSON.parse(backup)), recovered: "backup" };
      } catch {}
    }
    return { state: emptyState(), recovered: "corrupt" };
  }
}

export function saveState(state: AppState): boolean {
  const ls = safeLocalStorage();
  if (!ls) return false;
  try {
    const prev = ls.getItem(STORAGE_KEY);
    if (prev) {
      // Sadece sağlam (okunabilen) kaydı yedeğe al.
      try {
        JSON.parse(prev);
        ls.setItem(BACKUP_KEY, prev);
      } catch {}
    }
    ls.setItem(STORAGE_KEY, JSON.stringify({ ...state, savedAt: Date.now() }));
    return true;
  } catch {
    return false; // depolama dolu ya da kapalı
  }
}

export function clearAll(): void {
  const ls = safeLocalStorage();
  if (!ls) return;
  [STORAGE_KEY, BACKUP_KEY, CORRUPT_KEY].forEach((k) => ls.removeItem(k));
}

// ---------------------------------------------------------------------------
// Dışa / içe aktarma (JSON yedek dosyası)
// ---------------------------------------------------------------------------

const EXPORT_TAG = "finalhazirlik-yedek";

export function exportJson(state: AppState): string {
  return JSON.stringify({ app: EXPORT_TAG, exportedAt: new Date().toISOString(), state }, null, 2);
}

export function importJson(text: string): AppState {
  let parsed: any;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error("Dosya okunamadı: geçerli bir JSON değil.");
  }
  if (!parsed || parsed.app !== EXPORT_TAG || !parsed.state) {
    throw new Error("Bu dosya bir Final Hazırlık yedeği değil.");
  }
  return migrate(parsed.state);
}

export { HISTORY_LIMIT };
