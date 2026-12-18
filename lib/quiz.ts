// Test oluşturma ve puanlama. Saf fonksiyonlar: React'e bağlı değil,
// bu yüzden scripts/check-combos.ts ile doğrudan test edilir.

import { COURSES } from "../data/courses.ts";
import { getGroup, getQuestion, questionsOf } from "../data/index.ts";
import { flatten, normalizeIds, toBlocks, unitOf } from "./blocks.ts";
import type { AnswerState, Attempt, AttemptSummary, CourseId, Question, TestSettings } from "./types";

export function defaultSettings(course: CourseId, topics: string[]): TestSettings {
  return {
    topics,
    count: course === "algoritma" ? 20 : 10,
    includeMcq: true,
    includeOpen: course === "nyp",
    includeLinked: true,
    shuffleQuestions: true,
    shuffleOptions: false,
    mode: "pratik",
    timeLimitMin: 0,
  };
}

/** Fisher–Yates karıştırma (yeni dizi döner). */
export function shuffle<T>(arr: readonly T[], rand: () => number = Math.random): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function kindAllowed(q: Question, s: TestSettings): boolean {
  return q.kind === "mcq" ? s.includeMcq : s.includeOpen;
}

/**
 * Ayarlara uyan bloklar (bankadaki sırayla, sayı sınırı yok).
 * Grup kuralı: grubun konularından biri seçiliyse ve bütün soruları seçilen
 * soru tiplerine uyuyorsa grup TAMAMIYLA dahil olur; yoksa hiç olmaz.
 */
export function eligibleBlocks(course: CourseId, s: TestSettings): string[][] {
  const topicSet = new Set(s.topics);
  const out: string[][] = [];
  const doneGroups = new Set<string>();
  for (const q of questionsOf(course)) {
    if (!q.groupId) {
      if (kindAllowed(q, s) && topicSet.has(q.topic)) out.push([q.id]);
      continue;
    }
    if (doneGroups.has(q.groupId)) continue;
    doneGroups.add(q.groupId);
    const unit = unitOf(q.id).map((id) => getQuestion(id)!);
    if (getGroup(q.groupId)?.linked && !s.includeLinked) continue;
    if (!unit.every((x) => kindAllowed(x, s))) continue;
    if (!unit.some((x) => topicSet.has(x.topic))) continue;
    out.push(unit.map((x) => x.id));
  }
  return out;
}

export function countEligible(course: CourseId, s: TestSettings): number {
  return eligibleBlocks(course, s).reduce((n, b) => n + b.length, 0);
}

/**
 * Hedef sayıya en yakın blok listesini seçer: blokları karıştırır, sığanları
 * ekler. Gruplar bölünmediği için sonuç hedeften biraz az olabilir.
 */
export function pickBlocks(course: CourseId, s: TestSettings, rand: () => number = Math.random): string[][] {
  const all = eligibleBlocks(course, s);
  const pool = s.shuffleQuestions ? shuffle(all, rand) : all;
  const chosen: string[][] = [];
  let remaining = s.count;
  for (const b of pool) {
    if (remaining <= 0) break;
    if (b.length <= remaining) {
      chosen.push(b);
      remaining -= b.length;
    }
  }
  if (!s.shuffleQuestions) {
    const order = new Map(all.map((b, i) => [b[0], i]));
    chosen.sort((a, b) => order.get(a[0])! - order.get(b[0])!);
  }
  return chosen;
}

export function newId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

export function createAttempt(
  course: CourseId,
  settings: TestSettings,
  ids: string[],
  title?: string,
  rand: () => number = Math.random,
): Attempt {
  const questionIds = normalizeIds(ids); // her ihtimale karşı blokları onar
  const optionOrder: Record<string, number[]> = {};
  for (const id of questionIds) {
    const q = getQuestion(id);
    if (q?.kind === "mcq") {
      const base = q.options.map((_, i) => i);
      optionOrder[id] = settings.shuffleOptions ? shuffle(base, rand) : base;
    }
  }
  return {
    id: newId(),
    course,
    title: title ?? `${COURSES[course].short} · ${questionIds.length} soru`,
    createdAt: Date.now(),
    settings,
    questionIds,
    optionOrder,
    answers: {},
    current: 0,
    elapsedMs: 0,
    resumedAt: Date.now(),
    finishedAt: null,
  };
}

export function attemptQuestions(a: Attempt): Question[] {
  return a.questionIds.map(getQuestion).filter((q): q is Question => Boolean(q));
}

/** Şıkların gösterim sırası; kayıt bozuksa orijinal sıra. */
export function optionOrderFor(a: Attempt, q: Question): number[] {
  if (q.kind !== "mcq") return [];
  const ord = a.optionOrder[q.id];
  const n = q.options.length;
  const valid = Array.isArray(ord) && ord.length === n && new Set(ord).size === n && ord.every((i) => i >= 0 && i < n);
  return valid ? ord : q.options.map((_, i) => i);
}

// ---------------------------------------------------------------------------
// Puanlama
// ---------------------------------------------------------------------------

export type Outcome = "dogru" | "kismen" | "yanlis" | "bos" | "puanlanmadi";

export function outcomeOf(q: Question, ans: AnswerState | undefined): Outcome {
  if (q.kind === "mcq") {
    if (ans?.choice === undefined) return "bos";
    return ans.choice === q.answer ? "dogru" : "yanlis";
  }
  if (ans?.selfGrade) return ans.selfGrade;
  return ans?.text?.trim() || ans?.revealed ? "puanlanmadi" : "bos";
}

const SCORE: Record<Outcome, number> = { dogru: 1, kismen: 0.5, yanlis: 0, bos: 0, puanlanmadi: 0 };

export interface Score {
  correct: number; // yarım puanlar dahil
  total: number;
  percent: number;
  counts: Record<Outcome, number>;
  byTopic: { topic: string; correct: number; total: number }[];
}

export function scoreAttempt(a: Attempt): Score {
  const qs = attemptQuestions(a);
  const counts: Record<Outcome, number> = { dogru: 0, kismen: 0, yanlis: 0, bos: 0, puanlanmadi: 0 };
  const topics = new Map<string, { correct: number; total: number }>();
  let correct = 0;
  for (const q of qs) {
    const o = outcomeOf(q, a.answers[q.id]);
    counts[o]++;
    correct += SCORE[o];
    const t = topics.get(q.topic) ?? { correct: 0, total: 0 };
    t.correct += SCORE[o];
    t.total += 1;
    topics.set(q.topic, t);
  }
  const total = qs.length;
  return {
    correct,
    total,
    percent: total ? Math.round((correct / total) * 100) : 0,
    counts,
    byTopic: [...topics]
      .map(([topic, v]) => ({ topic, ...v }))
      .sort((x, y) => x.correct / x.total - y.correct / y.total),
  };
}

export function summarize(a: Attempt): AttemptSummary {
  const s = scoreAttempt(a);
  return {
    id: a.id,
    course: a.course,
    title: a.title,
    finishedAt: a.finishedAt ?? Date.now(),
    correct: s.correct,
    total: s.total,
    percent: s.percent,
  };
}

/** Tam doğru olmayan sorular; bağlantılı bir grupta biri kaçtıysa grubun tamamı. */
export function missedQuestionIds(a: Attempt): string[] {
  const missed = toBlocks(a.questionIds).filter((block) =>
    block.some((id) => {
      const q = getQuestion(id);
      return q && outcomeOf(q, a.answers[id]) !== "dogru";
    }),
  );
  return flatten(missed);
}

/** Geçen süre (ms), sayaç çalışıyorsa şimdiye kadar. */
export function elapsedOf(a: Attempt, now = Date.now()): number {
  return a.elapsedMs + (a.resumedAt ? Math.max(0, now - a.resumedAt) : 0);
}

export function formatDuration(ms: number): string {
  const total = Math.max(0, Math.round(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const mm = String(m).padStart(2, "0");
  const ss = String(s).padStart(2, "0");
  return h ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
}
