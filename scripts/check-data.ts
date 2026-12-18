// Soru bankasını denetler: `npm run check:data`
// Yeni soru eklediğinde çalıştır; hata varsa hangi soruda olduğunu yazar.
import { TOPICS } from "../data/courses.ts";
import { ALL_GROUPS, ALL_QUESTIONS } from "../data/index.ts";

const errors: string[] = [];
const ids = new Set<string>();
const topicIds = new Set(TOPICS.map((t) => `${t.course}:${t.id}`));
const groupIds = new Set(ALL_GROUPS.map((g) => g.id));

for (const q of ALL_QUESTIONS) {
  if (ids.has(q.id)) errors.push(`${q.id}: id tekrar ediyor`);
  ids.add(q.id);
  if (!topicIds.has(`${q.course}:${q.topic}`)) errors.push(`${q.id}: bilinmeyen konu "${q.topic}"`);
  if (q.groupId && !groupIds.has(q.groupId)) errors.push(`${q.id}: bilinmeyen grup "${q.groupId}"`);
  if (!q.prompt.trim()) errors.push(`${q.id}: soru metni boş`);
  if (q.kind === "mcq") {
    if (q.options.length < 2) errors.push(`${q.id}: en az 2 şık gerekli`);
    if (q.answer < 0 || q.answer >= q.options.length) errors.push(`${q.id}: cevap şıklar dışında`);
    if (new Set(q.options).size !== q.options.length) errors.push(`${q.id}: aynı şık iki kez yazılmış`);
    if (/\b[A-E]\)/.test(q.explanation)) errors.push(`${q.id}: açıklama şık harfine atıf yapıyor (şıklar karıştırılabilir)`);
  } else if (!q.modelAnswer.trim() && !q.modelCode) {
    errors.push(`${q.id}: örnek cevap yok`);
  }
}

// Bir gruptaki sorular listede art arda durmalı ve aynı derse ait olmalı.
for (const g of ALL_GROUPS) {
  const idx = ALL_QUESTIONS.map((q, i) => (q.groupId === g.id ? i : -1)).filter((i) => i >= 0);
  if (idx.length < 2) errors.push(`${g.id}: grupta en az 2 soru olmalı`);
  if (idx.some((v, i) => i > 0 && v !== idx[i - 1] + 1)) errors.push(`${g.id}: grup soruları art arda değil`);
  if (idx.some((i) => ALL_QUESTIONS[i].course !== g.course)) errors.push(`${g.id}: başka dersin sorusu var`);
}

const count = (c: string, k?: string) =>
  ALL_QUESTIONS.filter((q) => q.course === c && (!k || q.kind === k)).length;
console.log(`Algoritma: ${count("algoritma")} soru (${count("algoritma", "mcq")} test, ${count("algoritma", "open")} klasik)`);
console.log(`NYP: ${count("nyp")} soru (${count("nyp", "mcq")} test, ${count("nyp", "open")} klasik)`);

if (errors.length) {
  console.error(`\n${errors.length} sorun bulundu:\n- ` + errors.join("\n- "));
  process.exit(1);
}
console.log("Soru bankası temiz.");
