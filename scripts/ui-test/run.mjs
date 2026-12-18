// Arayüz testleri: `npm run test:ui`
// Gerçek uygulamayı jsdom içinde açar; tıklar, yeniler, kaydı bozar, sıfırlar.
// Sonunda rastgele tıklama (monkey) testiyle bağlantılı grupların bozulmadığını denetler.
import { JSDOM } from "jsdom";
import fs from "node:fs";

const bundle = fs.readFileSync(new URL("../../.ui-test/bundle.js", import.meta.url), "utf8");
const KEY = "finalhazirlik.state";
let fails = 0, passes = 0;
const ok = (c, m) => { if (c) passes++; else { fails++; console.log("  ✗", m); } };

async function boot(storage = {}) {
  const dom = new JSDOM(`<!doctype html><html><body></body></html>`, { url: "https://finalhazirlik.test/", pretendToBeVisual: true, runScripts: "outside-only" });
  const w = dom.window;
  for (const [k, v] of Object.entries(storage)) w.localStorage.setItem(k, v);
  const errors = [];
  w.addEventListener("error", (e) => errors.push(e.message));
  w.console.error = (...a) => errors.push(a.join(" "));
  w.scrollTo = () => {};
  w.MessageChannel = MessageChannel;
  w.TextEncoder = TextEncoder;
  w.Element.prototype.scrollIntoView = () => {};
  w.printed = 0;
  w.print = () => { w.printed++; };
  w.eval(bundle);
  await w.__mount();
  const settle = async (ms = 350) => { await w.__act(async () => { await new Promise((r) => setTimeout(r, ms)); }); };
  await settle();
  const $$ = (sel) => [...w.document.querySelectorAll(sel)];
  const text = () => w.document.body.textContent;
  const btn = (t, exact = false) => $$("button,a").find((b) => (exact ? b.textContent.trim() === t : b.textContent.includes(t)) && !b.disabled);
  const click = async (t, exact) => {
    const b = typeof t === "string" ? btn(t, exact) : t;
    if (!b) throw new Error("button not found: " + t);
    await w.__act(async () => { b.dispatchEvent(new w.MouseEvent("click", { bubbles: true })); });
    await settle(30);
  };
  const state = () => JSON.parse(w.localStorage.getItem(KEY) || "null");
  const dump = () => { const o = {}; for (let i = 0; i < w.localStorage.length; i++) { const k = w.localStorage.key(i); o[k] = w.localStorage.getItem(k); } return o; };
  return { w, $$, text, btn, click, settle, state, dump, errors };
}

function checkInvariants(app, label) {
  const s = app.state();
  if (!s) return;
  if (s.active) ok(app.w.__validate(s.active.questionIds).length === 0, `${label}: aktif test blokları bozuk`);
  if (s.paper) ok(app.w.__validate(app.w.__flatten(s.paper.blocks)).length === 0, `${label}: kâğıt blokları bozuk`);
  if (s.lastFinished) ok(app.w.__validate(s.lastFinished.questionIds).length === 0, `${label}: biten test blokları bozuk`);
}

// ---------------------------------------------------------------- senaryo 1
console.log("1) Ana sayfa → kurulum → test → yenileme → bitir → sonuç");
let app = await boot();
ok(app.text().includes("Finale hazır mısın?"), "ana sayfa açılmadı");
await app.click("Algoritma Analizi");
ok(app.text().includes("Konular"), "kurulum ekranı açılmadı");
await app.click("Hiçbiri", true);
ok(app.text().includes("Bu seçimle hiç soru yok"), "konu yokken uyarı çıkmadı");
await app.click("Hepsi", true);
await app.click("5", true);
await app.settle();
ok(app.state()?.lastSettings?.algoritma?.count === 5, "ayar kaydedilmedi");
await app.click("soruyla teste başla");
await app.settle();
let s = app.state();
ok(s.view === "test" && s.active.questionIds.length <= 5 && s.active.questionIds.length > 0, "test başlamadı");
checkInvariants(app, "test başı");
// ilk soruyu cevapla (pratik mod: geri bildirim görünmeli)
const firstQ = s.active.questionIds[0];
const opt = app.$$(".option")[0];
if (opt) {
  await app.click(opt);
  ok(app.$$(".feedback").length > 0, "pratik modda geri bildirim çıkmadı");
}
await app.click("Sonraki");
await app.settle();
s = app.state();
ok(s.active.current === 1, "sonraki soruya geçmedi");
ok(opt ? s.active.answers[firstQ]?.choice !== undefined : true, "cevap kaydedilmedi");

// Yenileme: aynı localStorage ile baştan aç
const saved = app.dump();
app = await boot(saved);
s = app.state();
ok(s.view === "test", "yenileme sonrası test ekranına dönmedi");
ok(s.active.current === 1, "yenileme sonrası kaldığı soru kayboldu");
ok(opt ? s.active.answers[firstQ]?.choice !== undefined : true, "yenileme sonrası cevap kayboldu");
ok(app.text().includes("2 / "), "yenileme sonrası ekranda 2. soru yok");

// Ana sayfaya çık, devam et kartı olmalı
await app.click("Ana sayfa (test kaydedilir)");
ok(app.text().includes("Kaldığın yerden devam et"), "devam et kartı yok");
await app.click("Kaldığın yerden devam et");
ok(app.state().view === "test", "devam et çalışmadı");

// Bitir
await app.click("Sorular", true);
await app.click("Testi bitir");
await app.click("Bitir ve sonucu gör");
await app.settle();
s = app.state();
ok(s.view === "results" && s.lastFinished && !s.active, "test bitmedi");
ok(s.history.length === 1, "geçmişe eklenmedi");
ok(app.text().includes("başarı"), "sonuç ekranı yok");
checkInvariants(app, "sonuç");
if (app.btn("Yanlışları tekrar çöz")) {
  await app.click("Yanlışları tekrar çöz");
  await app.settle();
  ok(app.state().view === "test", "yanlışları tekrar başlamadı");
  checkInvariants(app, "yanlışlar");
}
ok(app.errors.length === 0, "konsol hatası: " + app.errors.join(" | "));

// ---------------------------------------------------------------- senaryo 2
console.log("2) Sınav modu, liste görünümü, bağlantılı grup, klasik puanlama");
app = await boot();
await app.click("Nesne Yönelimli");
await app.click("Sınav", true);
await app.click("Hepsi", true); // konular
await app.click("Hepsi", true); // soru sayısı (ikinci 'Hepsi' segment) - fallback
const hepsiBtns = app.$$("button").filter((b) => b.textContent.trim() === "Hepsi");
if (hepsiBtns.length > 1) await app.click(hepsiBtns[hepsiBtns.length - 1]);
await app.settle();
// Başlat düğmesi "N soruyla teste başla" der; N, soru bankasındaki NYP soru sayısıdır.
const startBtn = app.$$("button").find((b) => b.textContent.includes("soruyla teste başla"));
const beklenen = Number(startBtn?.textContent.match(/(\d+) soruyla/)?.[1]);
await app.click("soruyla teste başla");
await app.settle();
s = app.state();
ok(s.active.settings.mode === "sinav", "sınav modu seçilmedi");
ok(beklenen > 60 && s.active.questionIds.length === beklenen, `NYP hepsi ${beklenen} soru olmalı, ${s.active.questionIds.length} geldi`);
await app.click("Alt alta", true);
ok(app.$$("article").length === s.active.questionIds.length, "liste görünümünde bütün sorular yok");
ok(app.$$(".group-box").length === 2, `liste görünümünde 2 grup kutusu olmalı, ${app.$$(".group-box").length} var`);
ok(app.text().includes("Sınav modunda örnek cevap test bitince"), "sınav modunda klasik uyarı yok");
// bir klasik soruya yaz
const ta = app.$$("textarea")[0];
await app.w.__act(async () => {
  const setter = Object.getOwnPropertyDescriptor(app.w.HTMLTextAreaElement.prototype, "value").set;
  setter.call(ta, "static int x;");
  ta.dispatchEvent(new app.w.Event("input", { bubbles: true }));
});
await app.settle();
ok(Object.values(app.state().active.answers).some((a) => a.text === "static int x;"), "klasik cevap kaydedilmedi");
await app.click("Testi bitir");
await app.click("Bitir ve sonucu gör");
await app.settle();
ok(app.text().includes("klasik soru puanlanmadı"), "puanlanmadı uyarısı yok");
const before = app.state().lastFinished;
const gradeBtn = app.btn("Doğru", true);
await app.click(gradeBtn);
await app.settle();
ok(Object.values(app.state().lastFinished.answers).some((a) => a.selfGrade === "dogru"), "sonuç ekranında puanlama kaydedilmedi");
ok(app.state().history[0].correct >= 1, "puanlama geçmişe yansımadı");
ok(app.errors.length === 0, "konsol hatası: " + app.errors.join(" | "));

// ---------------------------------------------------------------- senaryo 3
console.log("3) Kâğıt düzenleyici ve yazdırma");
app = await boot();
await app.click("Algoritma Analizi");
await app.click("20", true);
await app.click("Sınav kâğıdı hazırla");
await app.settle();
s = app.state();
ok(s.view === "paper" && s.paper.blocks.length > 0, "kâğıt açılmadı");
checkInvariants(app, "kâğıt");
for (let i = 0; i < 25; i++) {
  const acts = ["Aşağı", "Yukarı", "Değiştir", "Çıkar"];
  const name = acts[i % 4];
  const cands = app.$$("button").filter((b) => b.textContent.includes(name) && !b.disabled);
  if (cands.length) await app.click(cands[Math.floor(Math.random() * cands.length)]);
  checkInvariants(app, `kâğıt işlemi ${i}`);
}
await app.settle();
await app.click("+ Soru ekle");
const addBtns = app.$$("button").filter((b) => b.textContent.trim() === "Ekle");
ok(addBtns.length > 0, "eklenecek soru listesi boş");
const nBefore = app.w.__flatten(app.state().paper.blocks).length;
await app.click(addBtns[0]);
await app.settle();
ok(app.w.__flatten(app.state().paper.blocks).length > nBefore, "soru eklenmedi");
checkInvariants(app, "ekleme");
app.w.document.querySelector(".modal-backdrop")?.dispatchEvent(new app.w.MouseEvent("click", { bubbles: true }));
await app.settle(50);
await app.click("Soru kâğıdı (PDF)");
await app.settle(200);
ok(app.w.printed === 1, "yazdırma penceresi açılmadı");
const paperText = app.w.document.querySelector(".print-only").textContent;
const nQ = app.w.__flatten(app.state().paper.blocks).length;
ok(paperText.includes("Ad Soyad") && paperText.includes(`${nQ}.`), "soru kâğıdı içeriği eksik");
ok(!paperText.includes("Cevap Anahtarı"), "soru kâğıdında cevap anahtarı başlığı var");
await app.click("Cevap anahtarı (PDF)");
await app.settle(200);
ok(app.w.printed === 2, "cevap anahtarı yazdırılmadı");
ok(app.w.document.querySelector(".print-only").textContent.includes("Cevap Anahtarı"), "cevap anahtarı içeriği yok");
// Yenileme sonrası kâğıt taslağı kalmalı
const savedP = app.dump();
app = await boot(savedP);
ok(app.state().view === "paper" && app.state().paper.blocks.length > 0, "yenileme sonrası kâğıt kayboldu");
await app.click("Bu kâğıdı ekranda çöz");
await app.settle();
ok(app.state().view === "test" && app.state().active.questionIds.join() === app.w.__flatten(app.state().paper.blocks).join(), "kâğıt ekranda aynı sırayla açılmadı");
ok(app.errors.length === 0, "konsol hatası: " + app.errors.join(" | "));

// ---------------------------------------------------------------- senaryo 4
console.log("4) Bozuk kayıt, yedekten kurtarma, sıfırlama");
const good = app.dump()[KEY];
app = await boot({ [KEY]: "{bozuk json", [KEY + ".backup"]: good });
ok(app.text().includes("bir önceki sağlam kayıttan"), "yedekten kurtarma uyarısı yok");
ok(app.state()?.paper, "yedekten kurtarılan veri yok");
app = await boot({ [KEY]: "{bozuk json" });
ok(app.text().includes("Kayıt okunamadı"), "bozuk kayıt uyarısı yok");
ok(app.w.localStorage.getItem(KEY + ".corrupt") === "{bozuk json", "bozuk kayıt saklanmadı");
// eski/eksik alanlı kayıt ve bankada olmayan soru
app = await boot({ [KEY]: JSON.stringify({ schemaVersion: 1, view: "test", active: { course: "algoritma", questionIds: ["alg-103", "yok-001", "alg-001"], answers: {}, current: 9 } }) });
s = app.state();
ok(s.view === "test" && s.active.questionIds[0] === "alg-101" && !s.active.questionIds.includes("yok-001"), "eksik grup onarılmadı");
ok(s.active.current < s.active.questionIds.length, "geçersiz soru indeksi düzeltilmedi");
checkInvariants(app, "onarım");
// Sıfırla
await app.click("Ayarlar", true);
await app.click("Her şeyi sıfırla");
await app.click("Evet, sıfırla");
await app.settle();
s = app.state();
ok(s && !s.active && !s.paper && s.history.length === 0 && s.view === "home", "sıfırlama tam yapılmadı");
ok(app.errors.length === 0, "konsol hatası: " + app.errors.join(" | "));

// ---------------------------------------------------------------- senaryo 5
console.log("5) Rastgele tıklama (monkey) testi: 6 tur × 150 tıklama");
for (let round = 0; round < 6; round++) {
  app = await boot();
  for (let i = 0; i < 150; i++) {
    const cands = app.$$("button").filter((b) => !b.disabled && !/sıfırla|Sıfırla|Yedeği indir|Yedekten/.test(b.textContent));
    if (!cands.length) break;
    const b = cands[Math.floor(Math.random() * cands.length)];
    try { await app.click(b); } catch (e) { ok(false, "tıklama hatası: " + e.message); }
    if (i % 10 === 0) { await app.settle(260); checkInvariants(app, `monkey ${round}.${i}`); }
    // ara sıra yenile
    if (i % 50 === 49) { await app.settle(260); app = await boot(app.dump()); }
  }
  await app.settle(260);
  checkInvariants(app, `monkey ${round} son`);
  ok(app.errors.length === 0, "monkey konsol hatası: " + app.errors.slice(0, 3).join(" | "));
}

console.log(`\n${passes} kontrol geçti, ${fails} hata.`);
process.exit(fails ? 1 : 0);
