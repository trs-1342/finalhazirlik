"use client";

import { useState } from "react";
import { COURSES } from "@/data/courses";
import { questionsOf } from "@/data/index";
import { feedbackLink, SITE } from "@/lib/config";
import { useStore } from "@/lib/store";
import type { CourseId } from "@/lib/types";
import { Confirm } from "./ui";

export function Home() {
  const { state, dispatch } = useStore();
  const [askDiscard, setAskDiscard] = useState(false);
  const a = state.active;
  const answered = a ? Object.values(a.answers).filter((x) => x.choice !== undefined || x.text?.trim() || x.selfGrade).length : 0;
  const feedback = feedbackLink("Öneri / geri bildirim", "Ne düşünüyorsun? Neyi değiştirelim?\n\n");

  return (
    <>
      <h1>Finale hazır mısın?</h1>
      <p className="lead">{SITE.tagline} İlerlemen bu cihazda otomatik saklanır.</p>

      <div className="stack">
        {a && (
          <div className="card resume">
            <div className="label">yarım kalan test</div>
            <h3>{a.title}</h3>
            <p className="muted small" style={{ margin: "0 0 12px" }}>
              {answered} / {a.questionIds.length} soru cevaplandı · {a.settings.mode === "sinav" ? "Sınav modu" : "Pratik modu"}
            </p>
            <div className="row">
              <button className="btn primary" onClick={() => dispatch({ type: "go", view: "test" })}>
                Kaldığın yerden devam et
              </button>
              <button className="btn ghost danger" onClick={() => setAskDiscard(true)}>
                Testi sil
              </button>
            </div>
          </div>
        )}

        {state.paper && (
          <div className="card">
            <div className="label">kâğıt taslağı</div>
            <h3>{state.paper.title}</h3>
            <p className="muted small" style={{ margin: "0 0 12px" }}>
              {COURSES[state.paper.course].short} · {state.paper.blocks.flat().length} soru
            </p>
            <button className="btn" onClick={() => dispatch({ type: "go", view: "paper" })}>
              Kâğıdı düzenlemeye devam et
            </button>
          </div>
        )}

        <h2>Ders seç</h2>
        <div className="grid-2">
          {(Object.keys(COURSES) as CourseId[]).map((id) => (
            <CourseCard key={id} id={id} onPick={() => dispatch({ type: "openSetup", course: id })} />
          ))}
        </div>

        {state.history.length > 0 && (
          <>
            <h2>Son testlerin</h2>
            <div className="card">
              {state.history.slice(0, 6).map((h) => (
                <div className="history-item" key={h.id}>
                  <div>
                    <div>{h.title}</div>
                    <div className="small muted">{new Date(h.finishedAt).toLocaleString("tr-TR", { dateStyle: "short", timeStyle: "short" })}</div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <b>%{h.percent}</b>
                    <div className="small muted">
                      {fmt(h.correct)} / {h.total}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      <p className="footer">
        Sorular ders notlarından hazırlanmış çalışma sorularıdır, hocanın gerçek sınavı değildir.
        {feedback && (
          <>
            {" "}
            <a href={feedback} target="_blank" rel="noreferrer">
              Öneri ya da hata bildir
            </a>
          </>
        )}
      </p>

      <Confirm
        open={askDiscard}
        title="Yarım kalan test silinsin mi?"
        body="Bu testteki cevapların silinir. Geçmişteki diğer sonuçların kalır."
        confirmLabel="Testi sil"
        danger
        onCancel={() => setAskDiscard(false)}
        onConfirm={() => {
          dispatch({ type: "discardActive" });
          setAskDiscard(false);
        }}
      />
    </>
  );
}

function CourseCard({ id, onPick }: { id: CourseId; onPick: () => void }) {
  const c = COURSES[id];
  const qs = questionsOf(id);
  const mcq = qs.filter((q) => q.kind === "mcq").length;
  return (
    <button className="card course-card" onClick={onPick}>
      <span className="code">{c.code}</span>
      <span className="name">{c.name}</span>
      <span className="small muted">{c.examNote}</span>
      <span className="small" style={{ marginTop: 6 }}>
        {qs.length} soru · {qs.length - mcq > 0 ? `${mcq} test, ${qs.length - mcq} klasik` : "hepsi test"}
      </span>
    </button>
  );
}

export function fmt(n: number): string {
  return Number.isInteger(n) ? String(n) : n.toFixed(1).replace(".", ",");
}
