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

// Kod kuralları: kodlar Java olmalı ve her satırda tek komut bulunmalı.
// (Kod gibi görünmeyen tablolar, graf tarifleri ve örnek çıktılar denetlenmez.)
function stripCode(line: string): string {
  return line
    .replace(/\/\/.*$/, "")
    .replace(/"(?:[^"\\]|\\.)*"/g, '""')
    .replace(/'(?:[^'\\]|\\.)*'/g, "''");
}
function looksLikeCode(code: string): boolean {
  return /[;{]/.test(code) || /←|▷|↔|\b(to|downto)\b/.test(code);
}
function checkCode(where: string, code: string | undefined) {
  if (!code || !looksLikeCode(code)) return;
  if (/←|▷|↔|:=|\bdownto\b|\bbool\b|\bthen\b/.test(code) || /^\s*for\s+\w+\s*=.*\bto\b/m.test(code))
    errors.push(`${where}: kod Java değil (sözde kod işaretleri var)`);
  const lines = code.split("\n");
  lines.forEach((raw, i) => {
    const line = stripCode(raw).trimEnd();
    const t = line.trim();
    if (!t) return;
    // parantez dışındaki noktalı virgüller (for başlığındakiler sayılmaz)
    let depth = 0;
    let semis = 0;
    for (const ch of line) {
      if (ch === "(") depth++;
      else if (ch === ")") depth--;
      else if (ch === ";" && depth === 0) semis++;
    }
    if (semis > 1) errors.push(`${where}: ${i + 1}. satırda birden fazla komut var: ${raw.trim()}`);
    if (/\{[^{}]*;/.test(line)) errors.push(`${where}: ${i + 1}. satırda süslü parantez içinde komut var: ${raw.trim()}`);
    if (/^(if|for|while)\s*\(.*\)\s*[^\s{].*;\s*$/.test(t) || /^else\s+(?!if\b)[^\s{]/.test(t) || /^\}?\s*else\s+if\s*\(.*\)\s*[^\s{].*;/.test(t))
      errors.push(`${where}: ${i + 1}. satırda koşul/döngü ile gövdesi aynı satırda: ${raw.trim()}`);
    if (/^(case\b.*|default):\s*\S/.test(t)) errors.push(`${where}: ${i + 1}. satırda case ile komut aynı satırda: ${raw.trim()}`);
    // Java'da komut satırı ; { } ile biter; kontrol başlıkları, etiketler ve açıklamalar hariç
    const ok =
      /[;{}]$/.test(t) || /^@/.test(t) || /^(if|for|while|else|switch|case|default|do)\b/.test(t) ||
      /[,(&|+]$/.test(t) || /^(import|package)\b/.test(t) || /^\/\//.test(raw.trim()) || /^[)\]]/.test(t);
    if (!ok) errors.push(`${where}: ${i + 1}. satır Java komutu gibi bitmiyor: ${raw.trim()}`);
  });
}

for (const q of ALL_QUESTIONS) {
  checkCode(`${q.id} kod`, q.code);
  if (q.kind === "open") checkCode(`${q.id} örnek kod`, q.modelCode);
  // Soru metninde kod komutu olmasın: kod, kod bloğuna yazılır.
  if (/[)\]"]\s*;|=[^;]*;|\+\+;|System\.out|Arrays\.|\bnew [A-Z]\w*\(/.test(q.prompt))
    errors.push(`${q.id}: soru metninde kod var, kod bloğuna taşı: ${q.prompt}`);
  // Kod sorunun üstünde gösterilir.
  if (q.code && /aşağıdaki (kod|satır|metot|fonksiyon|döngü|program|sınıf|tanım)/i.test(q.prompt))
    errors.push(`${q.id}: kod sorunun üstünde, "aşağıdaki" yerine "yukarıdaki" yaz`);
  for (const o of q.kind === "mcq" ? q.options : []) {
    if (/;.*;/.test(o)) errors.push(`${q.id}: şıkta birden fazla komut var: ${o}`);
  }
}
for (const g of ALL_GROUPS) checkCode(`${g.id} kod`, g.code);

// Sadece Java: başka dil adı geçmesin.
for (const q of ALL_QUESTIONS) {
  const text = [q.prompt, q.code ?? "", q.kind === "mcq" ? q.options.join(" ") + q.explanation : q.modelAnswer + (q.modelCode ?? "")].join(" ");
  if (/\b(python|javascript|c\+\+|c#|sözde kod|pseudo)/i.test(text)) errors.push(`${q.id}: Java dışı dil/sözde kod geçiyor`);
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
