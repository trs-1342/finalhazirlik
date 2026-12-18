"use client";

// Kâğıt düzenleyici: PDF'e dönmeden önce kâğıdı blok blok düzenle.
// Her blok tek bir soru ya da bağlantılı bir grubun TAMAMIDIR; taşıma,
// değiştirme ve çıkarma blok düzeyinde yapılır (bkz. lib/blocks.ts), bu
// yüzden bağlantılı sorular hiçbir düzenlemede bölünmez.

import { useMemo, useState } from "react";
import { COURSES, topicLabel, topicsOf } from "@/data/courses";
import { getGroup, getQuestion } from "@/data/index";
import { addBlock, availableBlocks, blockStartNumbers, flatten, moveBlock, removeBlock, replaceBlock } from "@/lib/blocks";
import { usePrint } from "@/lib/print";
import { createAttempt, eligibleBlocks } from "@/lib/quiz";
import { useStore } from "@/lib/store";
import type { Paper, TestSettings } from "@/lib/types";
import { PrintPaper } from "./PrintPaper";
import { Chip, Confirm, Modal, Toggle } from "./ui";

export function PaperEditor() {
  const { state, dispatch } = useStore();
  const { print } = usePrint();
  const paper = state.paper!;
  const [adding, setAdding] = useState(false);
  const [preview, setPreview] = useState<null | "soru" | "cevap">(null);
  const [askDelete, setAskDelete] = useState(false);
  const [askStart, setAskStart] = useState(false);
  const [note, setNote] = useState("");

  const update = (patch: Partial<Paper>) => dispatch({ type: "updatePaper", patch });
  const setBlocks = (blocks: string[][]) => update({ blocks });

  const ids = flatten(paper.blocks);
  const starts = blockStartNumbers(paper.blocks);
  const hasMcq = ids.some((id) => getQuestion(id)?.kind === "mcq");

  // Değiştir: önce kâğıdın ayarlarına uyan sorulardan, yoksa dersin bütün sorularından.
  const allSettings: TestSettings = useMemo(
    () => ({ ...paper.settings, topics: topicsOf(paper.course).map((t) => t.id), includeMcq: true, includeOpen: true, includeLinked: true }),
    [paper.settings, paper.course],
  );
  const replace = (i: number) => {
    let pool = availableBlocks(paper.blocks, eligibleBlocks(paper.course, paper.settings));
    if (!pool.length) pool = availableBlocks(paper.blocks, eligibleBlocks(paper.course, allSettings));
    if (!pool.length) {
      setNote("Değiştirecek başka soru kalmadı.");
      return;
    }
    setNote("");
    setBlocks(replaceBlock(paper.blocks, i, pool));
  };

  const job = (variant: "soru" | "cevap") => ({
    course: paper.course,
    title: paper.title,
    durationText: paper.durationText,
    questionIds: ids,
    lines: paper.lines,
    showNameFields: paper.showNameFields,
    showAnswerGrid: paper.showAnswerGrid,
    variant,
  });

  const startOnScreen = () => {
    dispatch({ type: "start", attempt: createAttempt(paper.course, { ...paper.settings, shuffleQuestions: false, shuffleOptions: false }, ids, paper.title) });
  };

  return (
    <>
      <button className="link-btn" onClick={() => dispatch({ type: "go", view: "home" })}>
        ← Ana sayfa (taslak kaydedilir)
      </button>
      <h1>Kâğıdını düzenle</h1>
      <p className="lead">
        Beğenmediğin soruyu değiştir, çıkar ya da yerini değiştir. Hazır olunca PDF al. Bağlantılı sorular tek blok hâlinde taşınır.
      </p>

      <div className="stack">
        <section className="card stack">
          <label className="field">
            <span className="label">kâğıt başlığı</span>
            <input className="input" value={paper.title} onChange={(e) => update({ title: e.target.value })} />
          </label>
          <label className="field">
            <span className="label">süre (kâğıtta yazar)</span>
            <input className="input" value={paper.durationText} placeholder="ör. 60 dakika" onChange={(e) => update({ durationText: e.target.value })} />
          </label>
          <div>
            <Toggle checked={paper.showNameFields} onChange={(v) => update({ showNameFields: v })} title="Ad Soyad ve Numara alanı" />
            {hasMcq && (
              <Toggle checked={paper.showAnswerGrid} onChange={(v) => update({ showAnswerGrid: v })} title="Cevap tablosu" desc="Test soruları için optik form benzeri tablo." />
            )}
          </div>
        </section>

        <div className="row between">
          <h2 style={{ margin: 0 }}>
            {ids.length} soru · {COURSES[paper.course].short}
          </h2>
          <button className="btn small" onClick={() => setAdding(true)}>
            + Soru ekle
          </button>
        </div>
        {note && <p className="notice">{note}</p>}

        {paper.blocks.length === 0 && <div className="empty card">Kâğıt boş. “Soru ekle” ile başla.</div>}

        {paper.blocks.map((block, i) => {
          const first = getQuestion(block[0])!;
          const g = block.length > 1 ? getGroup(first.groupId) : undefined;
          const end = starts[i] + block.length - 1;
          return (
            <div key={block[0]} className={`card block-card ${g ? "group" : ""}`}>
              <div className="row between">
                <b>{block.length > 1 ? `Sorular ${starts[i]}–${end}` : `Soru ${starts[i]}`}</b>
                <span className="row" style={{ gap: 6 }}>
                  {g ? <span className="badge">{g.linked ? "bağlantılı grup" : "ortak kod"}</span> : null}
                  <span className="badge">{first.kind === "mcq" ? "test" : "klasik"}</span>
                </span>
              </div>
              {g && <div className="small muted">{g.title}</div>}
              {block.map((id, k) => {
                const q = getQuestion(id)!;
                const lines = paper.lines[id] ?? (q.kind === "open" ? q.lines ?? 6 : 0);
                return (
                  <div key={id}>
                    <div className="preview">
                      {block.length > 1 && <b>{starts[i] + k}. </b>}
                      {codeHint(q.code) && <code>{codeHint(q.code)}</code>}
                      {q.prompt}
                    </div>
                    <div className="small muted">{topicLabel(q.topic)}</div>
                    {q.kind === "open" && (
                      <div className="stepper" style={{ marginTop: 4 }}>
                        <span className="muted">Yazma alanı: {lines} satır</span>
                        <button className="btn small icon" aria-label="Satır azalt" onClick={() => update({ lines: { ...paper.lines, [id]: Math.max(1, lines - 2) } })}>
                          −
                        </button>
                        <button className="btn small icon" aria-label="Satır artır" onClick={() => update({ lines: { ...paper.lines, [id]: Math.min(40, lines + 2) } })}>
                          +
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
              <div className="actions">
                <button className="btn small" disabled={i === 0} onClick={() => setBlocks(moveBlock(paper.blocks, i, i - 1))} aria-label="Yukarı taşı">
                  ↑ Yukarı
                </button>
                <button className="btn small" disabled={i === paper.blocks.length - 1} onClick={() => setBlocks(moveBlock(paper.blocks, i, i + 1))} aria-label="Aşağı taşı">
                  ↓ Aşağı
                </button>
                <button className="btn small" onClick={() => replace(i)}>
                  Değiştir
                </button>
                <button className="btn small danger" onClick={() => setBlocks(removeBlock(paper.blocks, i))}>
                  Çıkar
                </button>
              </div>
            </div>
          );
        })}

        <section className="card stack">
          <h3>Kâğıdı al</h3>
          <p className="small muted" style={{ margin: 0 }}>
            Açılan yazdırma penceresinde hedef olarak “PDF olarak kaydet”i seç. Telefonda paylaş menüsünden de PDF kaydedebilirsin.
          </p>
          <div className="grid-2">
            <button className="btn primary block" disabled={!ids.length} onClick={() => print(job("soru"))}>
              Soru kâğıdı (PDF)
            </button>
            <button className="btn block" disabled={!ids.length} onClick={() => print(job("cevap"))}>
              Cevap anahtarı (PDF)
            </button>
            <button className="btn block" disabled={!ids.length} onClick={() => setPreview("soru")}>
              Önizle
            </button>
            <button className="btn block" disabled={!ids.length} onClick={() => (state.active ? setAskStart(true) : startOnScreen())}>
              Bu kâğıdı ekranda çöz
            </button>
          </div>
          <button className="link-btn" style={{ justifySelf: "start" }} onClick={() => setAskDelete(true)}>
            Kâğıt taslağını sil
          </button>
        </section>
      </div>

      <AddModal open={adding} onClose={() => setAdding(false)} paper={paper} onAdd={(id) => setBlocks(addBlock(paper.blocks, id))} />

      <Modal open={!!preview} onClose={() => setPreview(null)} title="Önizleme">
        <div className="row" style={{ marginBottom: 12 }}>
          <Chip on={preview === "soru"} onClick={() => setPreview("soru")}>
            Soru kâğıdı
          </Chip>
          <Chip on={preview === "cevap"} onClick={() => setPreview("cevap")}>
            Cevap anahtarı
          </Chip>
        </div>
        <div style={{ background: "#fff", color: "#000", padding: 12, borderRadius: 8 }}>{preview && <PrintPaper job={job(preview)} />}</div>
      </Modal>

      <Confirm
        open={askDelete}
        title="Kâğıt taslağı silinsin mi?"
        body="Yaptığın düzenlemeler silinir. Sorular bankada kalır, istediğin zaman yeni kâğıt hazırlayabilirsin."
        confirmLabel="Taslağı sil"
        danger
        onCancel={() => setAskDelete(false)}
        onConfirm={() => {
          setAskDelete(false);
          dispatch({ type: "closePaper" });
        }}
      />
      <Confirm
        open={askStart}
        title="Yarım kalan testin var"
        body="Bu kâğıdı ekranda çözmeye başlarsan yarım kalan testteki cevaplar silinir. Kâğıt taslağın kalır."
        confirmLabel="Kâğıdı çöz"
        danger
        onCancel={() => setAskStart(false)}
        onConfirm={() => {
          setAskStart(false);
          startOnScreen();
        }}
      />
    </>
  );
}

function AddModal({ open, onClose, paper, onAdd }: { open: boolean; onClose: () => void; paper: Paper; onAdd: (id: string) => void }) {
  const topics = topicsOf(paper.course);
  const [topic, setTopic] = useState<string | null>(null);
  const [query, setQuery] = useState("");

  const pool = useMemo(() => {
    const s: TestSettings = { ...paper.settings, topics: topics.map((t) => t.id), includeMcq: true, includeOpen: true, includeLinked: true };
    return availableBlocks(paper.blocks, eligibleBlocks(paper.course, s));
  }, [paper, topics]);

  const shown = pool.filter((b) => {
    const qs = b.map((id) => getQuestion(id)!);
    if (topic && !qs.some((q) => q.topic === topic)) return false;
    if (query.trim()) {
      const t = query.toLocaleLowerCase("tr");
      return qs.some((q) => (q.prompt + " " + (q.code ?? "")).toLocaleLowerCase("tr").includes(t));
    }
    return true;
  });

  return (
    <Modal open={open} onClose={onClose} title="Soru ekle">
      <input className="input" placeholder="Soru içinde ara…" value={query} onChange={(e) => setQuery(e.target.value)} />
      <div className="chips" style={{ margin: "10px 0" }}>
        <Chip on={topic === null} onClick={() => setTopic(null)}>
          Hepsi
        </Chip>
        {topics.map((t) => (
          <Chip key={t.id} on={topic === t.id} onClick={() => setTopic(t.id)}>
            {t.label}
          </Chip>
        ))}
      </div>
      <div className="stack">
        {shown.length === 0 && <div className="empty">Eklenecek soru kalmadı.</div>}
        {shown.slice(0, 60).map((b) => {
          const q = getQuestion(b[0])!;
          const g = b.length > 1 ? getGroup(q.groupId) : undefined;
          return (
            <div key={b[0]} className="card block-card">
              <div className="row between">
                <span className="small muted">
                  {topicLabel(q.topic)} · {q.kind === "mcq" ? "test" : "klasik"}
                  {g ? ` · ${b.length} soruluk grup` : ""}
                </span>
                <button className="btn small primary" onClick={() => onAdd(b[0])}>
                  Ekle
                </button>
              </div>
              {g && <b className="small">{g.title}</b>}
              <div className="preview">
                {codeHint(q.code) && <code>{codeHint(q.code)}</code>}
                {q.prompt}
              </div>
            </div>
          );
        })}
        {shown.length > 60 && <p className="small muted">İlk 60 gösteriliyor; aramayla daralt.</p>}
      </div>
    </Modal>
  );
}

/** Önizlemede kodlu sorunun ilk anlamlı kod satırı (soru metni "Yukarıdaki kod…" diye başladığı için). */
function codeHint(code?: string): string {
  if (!code) return "";
  const line = code.split("\n").map((l) => l.trim()).find((l) => l && !l.startsWith("//")) ?? "";
  return line.length > 48 ? line.slice(0, 47) + "…" : line;
}
