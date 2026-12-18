"use client";

import { useMemo, useState } from "react";
import { COURSES, topicLabel } from "@/data/courses";
import { flatten, groupPositions, toBlocks } from "@/lib/blocks";
import { attemptQuestions, createAttempt, formatDuration, missedQuestionIds, newId, optionOrderFor, outcomeOf, pickBlocks, scoreAttempt } from "@/lib/quiz";
import { useStore } from "@/lib/store";
import type { Attempt, Paper } from "@/lib/types";
import { fmt } from "./Home";
import { QuestionView } from "./QuestionView";
import { Confirm, Segmented } from "./ui";

export function Results() {
  const { state, dispatch } = useStore();
  const a = state.lastFinished;
  const [filter, setFilter] = useState<"hata" | "hepsi">("hata");
  const [pendingStart, setPendingStart] = useState<Attempt | null>(null);
  const [askPaper, setAskPaper] = useState(false);

  const qs = useMemo(() => (a ? attemptQuestions(a) : []), [a]);
  const groups = useMemo(() => (a ? groupPositions(a.questionIds) : {}), [a]);
  if (!a) return null;

  const score = scoreAttempt(a);
  const missed = missedQuestionIds(a);
  const ungraded = score.counts.puanlanmadi + qs.filter((q) => q.kind === "open" && outcomeOf(q, a.answers[q.id]) === "bos").length;
  const weakTopics = score.byTopic.filter((t) => t.correct / t.total < 0.7).map((t) => t.topic);

  const start = (attempt: Attempt) => (state.active ? setPendingStart(attempt) : dispatch({ type: "start", attempt }));

  const retryMissed = () =>
    start(createAttempt(a.course, { ...a.settings, shuffleQuestions: false }, missed, `${COURSES[a.course].short} · yanlışları tekrar (${missed.length})`));

  const weakTest = () => {
    const s = { ...a.settings, topics: weakTopics };
    start(createAttempt(a.course, s, flatten(pickBlocks(a.course, s)), `${COURSES[a.course].short} · zayıf konular`));
  };

  const sameAgain = () => start(createAttempt(a.course, a.settings, flatten(pickBlocks(a.course, a.settings))));

  const toPaper = () => {
    const paper: Paper = {
      id: newId(),
      course: a.course,
      title: `${COURSES[a.course].short} Final Deneme Sınavı`,
      durationText: "",
      blocks: toBlocks(a.questionIds),
      settings: a.settings,
      showNameFields: true,
      showAnswerGrid: true,
      lines: {},
      createdAt: Date.now(),
    };
    dispatch({ type: "openPaper", paper });
  };

  const visible = qs
    .map((q, i) => ({ q, n: i + 1 }))
    .filter(({ q }) => filter === "hepsi" || missed.includes(q.id));

  return (
    <>
      <h1>{a.title}</h1>
      {a.timeUp && <p className="notice">Süre doldu, test otomatik bitirildi.</p>}

      <div className="card">
        <div className="score-hero">
          <div>
            <div className="label">başarı</div>
            <div className="big-num">%{score.percent}</div>
          </div>
          <div style={{ textAlign: "right" }}>
            <div>
              <b>
                {fmt(score.correct)} / {score.total}
              </b>{" "}
              doğru
            </div>
            <div className="small muted">Süre {formatDuration(a.elapsedMs)}</div>
          </div>
        </div>
        <div className="stat-row">
          <div className="stat">
            <b>{score.counts.dogru}</b>
            <span className="small muted">doğru</span>
          </div>
          <div className="stat">
            <b>{score.counts.kismen}</b>
            <span className="small muted">kısmen</span>
          </div>
          <div className="stat">
            <b>{score.counts.yanlis}</b>
            <span className="small muted">yanlış</span>
          </div>
          <div className="stat">
            <b>{score.counts.bos + score.counts.puanlanmadi}</b>
            <span className="small muted">boş/puansız</span>
          </div>
        </div>
      </div>

      {ungraded > 0 && (
        <p className="notice" style={{ marginTop: 12 }}>
          {ungraded} klasik soru puanlanmadı. Aşağıda örnek cevaba bakıp Doğru / Kısmen / Yanlış seç; puanın hemen güncellenir.
        </p>
      )}

      <h2>Konulara göre</h2>
      <div className="card">
        {score.byTopic.map((t) => (
          <div className="topic-row" key={t.topic}>
            <div className="row between small">
              <span>{topicLabel(t.topic)}</span>
              <span className="muted">
                {fmt(t.correct)} / {t.total}
              </span>
            </div>
            <div className="bar">
              <span style={{ width: `${(t.correct / t.total) * 100}%` }} />
            </div>
          </div>
        ))}
      </div>

      <h2>Sırada ne var?</h2>
      <div className="grid-2">
        <button className="btn primary block" disabled={!missed.length} onClick={retryMissed}>
          {missed.length ? `Yanlışları tekrar çöz (${missed.length})` : "Hepsi doğru"}
        </button>
        <button className="btn block" disabled={!weakTopics.length} onClick={weakTest}>
          Zayıf konulardan yeni test
        </button>
        <button className="btn block" onClick={sameAgain}>
          Aynı ayarlarla yeni test
        </button>
        <button className="btn block" onClick={() => (state.paper ? setAskPaper(true) : toPaper())}>
          Bu soruları kâğıda dök (PDF)
        </button>
      </div>

      <div className="row between" style={{ marginTop: 24 }}>
        <h2 style={{ margin: 0 }}>Çözümler</h2>
        <Segmented
          label="Filtre"
          value={filter}
          onChange={setFilter}
          options={[
            { value: "hata", label: "Yanlış ve boş" },
            { value: "hepsi", label: "Hepsi" },
          ]}
        />
      </div>
      <div className="stack" style={{ marginTop: 12 }}>
        {visible.length === 0 && <div className="empty">Yanlış ya da boş sorun yok. Tebrikler!</div>}
        {visible.map(({ q, n }) => (
          <QuestionView
            key={q.id}
            q={q}
            number={n}
            answer={a.answers[q.id]}
            optionOrder={optionOrderFor(a, q)}
            mode={a.settings.mode}
            review
            group={groups[q.id]}
            onAnswer={(patch) => dispatch({ type: "gradeFinished", questionId: q.id, patch })}
          />
        ))}
      </div>

      <div className="row" style={{ marginTop: 24 }}>
        <button className="btn ghost" onClick={() => dispatch({ type: "go", view: "home" })}>
          Ana sayfa
        </button>
      </div>

      <Confirm
        open={askPaper}
        title="Düzenlediğin bir kâğıt var"
        body="Bu soruları kâğıda dökersen önceki kâğıt taslağının yerine geçer."
        confirmLabel="Yeni kâğıt hazırla"
        danger
        onCancel={() => setAskPaper(false)}
        onConfirm={() => {
          setAskPaper(false);
          toPaper();
        }}
      />
      <Confirm
        open={!!pendingStart}
        title="Yarım kalan testin var"
        body="Yeni test başlatırsan yarım kalan testteki cevaplar silinir."
        confirmLabel="Yeni testi başlat"
        danger
        onCancel={() => setPendingStart(null)}
        onConfirm={() => {
          if (pendingStart) dispatch({ type: "start", attempt: pendingStart });
          setPendingStart(null);
        }}
      />
    </>
  );
}
