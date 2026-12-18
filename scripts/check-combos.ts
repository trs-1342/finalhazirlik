// Kombinasyon testi: `npm run check:combos`
//
// Bağlantılı sorular hiçbir ayarda ve hiçbir düzenlemede bozulmamalı.
// Bunu elle tek tek denemek yerine burada:
//  1. Her ders için BÜTÜN konu alt kümeleri × soru tipleri × karıştırma ×
//     farklı soru sayıları denenir (on binlerce test).
//  2. Rastgele kâğıtlar üzerinde binlerce taşı/sil/ekle/değiştir işlemi yapılır.
//  3. Bozuk kayıt senaryoları (karışık, eksik, tekrarlı id listeleri) onarılır.
//  4. Yanlışları tekrar çöz listesi kontrol edilir.
// Her adımda lib/blocks.ts içindeki validateOrder() değişmezleri denetler.

import { topicsOf } from "../data/courses.ts";
import { getGroup, getQuestion, questionsOf } from "../data/index.ts";
import {
  addBlock,
  availableBlocks,
  flatten,
  moveBlock,
  normalizeIds,
  removeBlock,
  replaceBlock,
  validateOrder,
} from "../lib/blocks.ts";
import { createAttempt, eligibleBlocks, missedQuestionIds, outcomeOf, pickBlocks, shuffle } from "../lib/quiz.ts";
import { emptyState, exportJson, importJson, migrate } from "../lib/storage.ts";
import type { CourseId, TestSettings } from "../lib/types.ts";

// Tekrarlanabilir rastgelelik (mulberry32)
function rng(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rand = rng(1342);

let checks = 0;
const failures: string[] = [];
function assert(cond: boolean, msg: string) {
  checks++;
  if (!cond && failures.length < 30) failures.push(msg);
}
function assertValid(ids: string[], ctx: string) {
  const errs = validateOrder(ids);
  assert(errs.length === 0, `${ctx}: ${errs.join("; ")}`);
}

const COUNTS = [1, 2, 3, 4, 5, 7, 10, 20, 50, 500];
const FULL = process.argv.includes("--tam");

/**
 * Denenecek konu alt kümeleri. --tam ile hepsi (2^konu − 1; birkaç dakika
 * sürer). Varsayılan: 1, 2 ve 3 konulu bütün kümeler, birini dışarıda bırakan
 * bütün kümeler, hepsi ve 2000 rastgele küme.
 */
function topicMasks(n: number): number[] {
  const all = (1 << n) - 1;
  if (FULL || n <= 10) return Array.from({ length: all }, (_, i) => i + 1);
  const set = new Set<number>([all]);
  for (let a = 0; a < n; a++) {
    set.add(1 << a);
    set.add(all & ~(1 << a));
    for (let b = a + 1; b < n; b++) {
      set.add((1 << a) | (1 << b));
      for (let c = b + 1; c < n; c++) set.add((1 << a) | (1 << b) | (1 << c));
    }
  }
  while (set.size < 2600) set.add(1 + Math.floor(rand() * all));
  return [...set];
}

for (const course of ["algoritma", "nyp"] as CourseId[]) {
  const topics = topicsOf(course).map((t) => t.id);
  let tests = 0;

  for (const mask of topicMasks(topics.length)) {
    const sel = topics.filter((_, i) => mask & (1 << i));
    for (let flags = 0; flags < 16; flags++) {
      const s: TestSettings = {
        topics: sel,
        count: 0,
        includeMcq: !!(flags & 1),
        includeOpen: !!(flags & 2),
        includeLinked: !!(flags & 4),
        shuffleQuestions: !!(flags & 8),
        shuffleOptions: !!(flags & 8),
        mode: "pratik",
        timeLimitMin: 0,
      };
      const eligible = eligibleBlocks(course, s);
      const eligibleTotal = eligible.reduce((n, b) => n + b.length, 0);
      assertValid(flatten(eligible), `${course} uygun bloklar`);

      for (const count of COUNTS) {
        s.count = count;
        const blocks = pickBlocks(course, s, rand);
        const ids = flatten(blocks);
        const ctx = `${course} konu=${sel.join(",")} tip=${flags} n=${count}`;
        tests++;
        assertValid(ids, ctx);
        assert(ids.length <= count, `${ctx}: istenenden fazla soru`);
        if (count >= eligibleTotal) assert(ids.length === eligibleTotal, `${ctx}: uygun soruların hepsi gelmedi`);
        if (eligibleTotal > 0) assert(ids.length > 0 || eligible.every((b) => b.length > count), `${ctx}: hiç soru gelmedi`);
        for (const id of ids) {
          const q = getQuestion(id)!;
          assert(q.course === course, `${ctx}: başka dersten soru`);
          assert(q.kind === "mcq" ? s.includeMcq : s.includeOpen, `${ctx}: istenmeyen soru tipi ${id}`);
          const g = getGroup(q.groupId);
          if (g?.linked) assert(s.includeLinked, `${ctx}: bağlantılı kapalıyken ${id} geldi`);
          if (!q.groupId) assert(sel.includes(q.topic), `${ctx}: seçilmeyen konu ${id}`);
        }
        // Deneme oluşturma: sıra korunur, şık sırası geçerli bir permütasyon.
        const at = createAttempt(course, s, ids, undefined, rand);
        assert(at.questionIds.join() === ids.join(), `${ctx}: deneme sırası değişti`);
        for (const [qid, ord] of Object.entries(at.optionOrder)) {
          const q = getQuestion(qid)!;
          const n = q.kind === "mcq" ? q.options.length : 0;
          assert(ord.length === n && new Set(ord).size === n, `${ctx}: ${qid} şık sırası bozuk`);
        }
      }
    }
  }
  console.log(`${course}: ${tests} farklı test ayarı denendi`);
}

// --- Kâğıt düzenleme: rastgele işlem dizileri ------------------------------
let paperOps = 0;
for (let round = 0; round < 600; round++) {
  const course: CourseId = rand() < 0.5 ? "algoritma" : "nyp";
  const topics = topicsOf(course).map((t) => t.id);
  const s: TestSettings = {
    topics: topics.filter(() => rand() < 0.7),
    count: 1 + Math.floor(rand() * 25),
    includeMcq: rand() < 0.8,
    includeOpen: rand() < 0.6,
    includeLinked: rand() < 0.7,
    shuffleQuestions: true,
    shuffleOptions: false,
    mode: "sinav",
    timeLimitMin: 0,
  };
  if (!s.topics.length) s.topics = [topics[0]];
  const eligible = eligibleBlocks(course, s);
  let blocks = pickBlocks(course, s, rand);
  for (let step = 0; step < 40; step++) {
    const op = Math.floor(rand() * 4);
    const i = Math.floor(rand() * Math.max(1, blocks.length));
    if (op === 0) blocks = moveBlock(blocks, i, Math.floor(rand() * Math.max(1, blocks.length)));
    else if (op === 1) blocks = removeBlock(blocks, i);
    else if (op === 2) {
      // Ekle: bazen bir grubun ORTADAKİ sorusunu ekleyerek dene (grup tamamlanmalı).
      const any = questionsOf(course)[Math.floor(rand() * questionsOf(course).length)];
      blocks = addBlock(blocks, any.id);
    } else blocks = replaceBlock(blocks, i, availableBlocks(blocks, eligible), rand);
    paperOps++;
    assertValid(flatten(blocks), `kâğıt işlemi ${op} (tur ${round})`);
  }
}
console.log(`Kâğıt düzenleyici: ${paperOps} rastgele işlem denendi`);

// --- Bozuk kayıt onarımı ---------------------------------------------------
let repairs = 0;
for (let round = 0; round < 3000; round++) {
  const course: CourseId = rand() < 0.5 ? "algoritma" : "nyp";
  const all = questionsOf(course).map((q) => q.id);
  let ids = shuffle(all, rand).slice(0, Math.floor(rand() * 30));
  if (rand() < 0.3) ids = [...ids, ...ids.slice(0, 3)]; // tekrarlar
  if (rand() < 0.3) ids.push("olmayan-soru");
  const fixed = normalizeIds(ids);
  repairs++;
  assertValid(fixed, `onarım tur ${round}`);
  // Onarım hiçbir geçerli soruyu kaybetmemeli.
  for (const id of ids) if (getQuestion(id)) assert(fixed.includes(id), `onarımda ${id} kayboldu`);
}
console.log(`Bozuk liste onarımı: ${repairs} senaryo denendi`);

// --- Yanlışları tekrar çöz -------------------------------------------------
for (let round = 0; round < 2000; round++) {
  const course: CourseId = rand() < 0.5 ? "algoritma" : "nyp";
  const s: TestSettings = {
    topics: topicsOf(course).map((t) => t.id),
    count: 20,
    includeMcq: true,
    includeOpen: true,
    includeLinked: true,
    shuffleQuestions: true,
    shuffleOptions: rand() < 0.5,
    mode: "sinav",
    timeLimitMin: 0,
  };
  const at = createAttempt(course, s, flatten(pickBlocks(course, s, rand)), undefined, rand);
  for (const id of at.questionIds) {
    const q = getQuestion(id)!;
    const r = rand();
    if (r < 0.2) continue;
    if (q.kind === "mcq") at.answers[id] = { choice: Math.floor(rand() * q.options.length) };
    else at.answers[id] = { revealed: true, selfGrade: r < 0.5 ? "dogru" : r < 0.75 ? "kismen" : "yanlis" };
  }
  const missed = missedQuestionIds(at);
  assertValid(missed, `yanlışlar tur ${round}`);
  for (const id of at.questionIds) {
    if (outcomeOf(getQuestion(id)!, at.answers[id]) !== "dogru") assert(missed.includes(id), `yanlış ${id} listede yok`);
  }
}
console.log("Yanlışları tekrar çöz: 2000 deneme kontrol edildi");

// --- Kayıt/yedek dayanıklılığı --------------------------------------------
const garbage: unknown[] = [{}, { schemaVersion: 1 }, { view: "test", active: { questionIds: ["x"] } }, { history: "bozuk" }];
for (const g of garbage) {
  let ok = true;
  try {
    const st = migrate(g);
    assert(st.view !== "test" || !!st.active, "bozuk kayıtta test ekranı açıldı");
  } catch {
    ok = false;
  }
  assert(ok, `bozuk kayıt açılamadı: ${JSON.stringify(g)}`);
}
const roundTrip = importJson(exportJson(emptyState()));
assert(roundTrip.schemaVersion === emptyState().schemaVersion, "yedek dosyası geri yüklenemedi");
let rejected = false;
try {
  importJson('{"baska":"dosya"}');
} catch {
  rejected = true;
}
assert(rejected, "yabancı dosya yedek diye kabul edildi");

console.log(`\nToplam ${checks.toLocaleString("tr-TR")} kontrol yapıldı.`);
if (failures.length) {
  console.error(`HATA (${failures.length}+):\n- ` + failures.join("\n- "));
  process.exit(1);
}
console.log("Hiçbir kombinasyonda hata çıkmadı.");
