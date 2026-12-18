"use client";

// Tek bir sorunun ekrandaki hâli. Test sırasında ve sonuç ekranında
// (review = true) aynı bileşen kullanılır.

import { topicLabel } from "@/data/courses";
import { getGroup } from "@/data/index";
import { feedbackLink } from "@/lib/config";
import { outcomeOf } from "@/lib/quiz";
import type { AnswerState, Mode, Question, SelfGrade } from "@/lib/types";
import { CodeBlock, LETTERS } from "./ui";

export interface GroupPosition {
  index: number; // grup içindeki sıra (0'dan)
  size: number;
  firstNumber: number; // grubun ilk sorusunun numarası
}

interface Props {
  q: Question;
  number: number;
  answer: AnswerState | undefined;
  optionOrder: number[];
  mode: Mode;
  review?: boolean; // sonuç ekranı: cevaplar görünür
  group?: GroupPosition;
  showGroupBox?: boolean;
  onAnswer: (patch: Partial<AnswerState>) => void;
}

export function QuestionView({ q, number, answer, optionOrder, mode, review, group, showGroupBox = true, onAnswer }: Props) {
  const g = getGroup(q.groupId);
  const outcome = outcomeOf(q, answer);
  const report = feedbackLink(`Soru ${q.id} hakkında`, `Soru: ${q.id}\nSorun nedir?\n\n`);

  return (
    <article className="card" aria-label={`Soru ${number}`}>
      <div className="q-head">
        <span className="q-num">Soru {number}</span>
        <span className="row" style={{ gap: 6 }}>
          {answer?.flagged && !review && <span className="badge warn">sonra dön</span>}
          <span className="q-topic">{topicLabel(q.topic)}</span>
        </span>
      </div>

      {g && group && showGroupBox && (
        <div className="group-box">
          <div className="g-title">
            {g.linked ? "Bağlantılı sorular" : "Ortak kod"} · {g.title}
          </div>
          <div className="small muted">
            Sorular {group.firstNumber}–{group.firstNumber + group.size - 1}, bu grubun {group.index + 1}. sorusu. {g.intro}
          </div>
          {g.code && (
            <div style={{ marginTop: 8 }}>
              <CodeBlock code={g.code} />
            </div>
          )}
        </div>
      )}

      {/* Kod önce, soru altında: kâğıttaki gibi. */}
      <CodeBlock code={q.code} />
      <p className="q-prompt">{q.prompt}</p>

      {q.kind === "mcq" ? (
        <McqBody q={q} answer={answer} order={optionOrder} mode={mode} review={review} onAnswer={onAnswer} />
      ) : (
        <OpenBody q={q} answer={answer} mode={mode} review={review} onAnswer={onAnswer} />
      )}

      {!review && (
        <div className="row" style={{ marginTop: 12, justifyContent: "space-between" }}>
          <button className="link-btn" onClick={() => onAnswer({ flagged: !answer?.flagged })}>
            {answer?.flagged ? "İşareti kaldır" : "Sonra dönmek için işaretle"}
          </button>
        </div>
      )}
      {review && report && (
        <div style={{ marginTop: 10 }}>
          <a className="link-btn" href={report} target="_blank" rel="noreferrer">
            Bu soruda hata mı var? Bildir
          </a>
        </div>
      )}
      {review && outcome === "bos" && <p className="small muted" style={{ marginBottom: 0 }}>Bu soruyu boş bıraktın.</p>}
    </article>
  );
}

function McqBody({
  q,
  answer,
  order,
  mode,
  review,
  onAnswer,
}: {
  q: Extract<Question, { kind: "mcq" }>;
  answer: AnswerState | undefined;
  order: number[];
  mode: Mode;
  review?: boolean;
  onAnswer: (p: Partial<AnswerState>) => void;
}) {
  const chosen = answer?.choice;
  // Pratik modda ilk seçim kilitlenir ve cevap hemen gösterilir.
  const showResult = review || (mode === "pratik" && chosen !== undefined);
  const locked = review || (mode === "pratik" && chosen !== undefined);
  const correctDisplay = order.indexOf(q.answer);

  return (
    <>
      <div className="options" role="group" aria-label="Şıklar">
        {order.map((orig, pos) => {
          const isChosen = chosen === orig;
          let cls = "option";
          if (showResult && orig === q.answer) cls += " correct";
          else if (showResult && isChosen) cls += " wrong";
          return (
            <button
              key={orig}
              className={cls}
              aria-pressed={isChosen}
              disabled={locked}
              onClick={() => onAnswer({ choice: isChosen && mode === "sinav" ? undefined : orig })}
            >
              <span className="letter">{LETTERS[pos]}</span>
              <span>{q.options[orig]}</span>
            </button>
          );
        })}
      </div>
      {showResult && (
        <div className={`feedback ${chosen === q.answer ? "good" : chosen === undefined ? "neutral" : "bad"}`} role="status">
          <strong>
            {chosen === q.answer ? "Doğru." : chosen === undefined ? `Doğru cevap ${LETTERS[correctDisplay]}.` : `Yanlış. Doğru cevap ${LETTERS[correctDisplay]}.`}
          </strong>
          {q.explanation}
        </div>
      )}
      {!review && mode === "sinav" && chosen !== undefined && (
        <p className="small muted" style={{ margin: "8px 0 0" }}>
          Cevabını değiştirebilirsin; seçili şıkka tekrar dokunursan boş kalır.
        </p>
      )}
    </>
  );
}

const GRADES: { value: SelfGrade; label: string }[] = [
  { value: "dogru", label: "Doğru" },
  { value: "kismen", label: "Kısmen" },
  { value: "yanlis", label: "Yanlış" },
];

function OpenBody({
  q,
  answer,
  mode,
  review,
  onAnswer,
}: {
  q: Extract<Question, { kind: "open" }>;
  answer: AnswerState | undefined;
  mode: Mode;
  review?: boolean;
  onAnswer: (p: Partial<AnswerState>) => void;
}) {
  const canReveal = review || mode === "pratik";
  const revealed = review || answer?.revealed;
  return (
    <>
      {!review ? (
        <label className="field">
          <span className="small muted">Cevabını yaz (isteğe bağlı; kâğıtta da çözebilirsin)</span>
          <textarea
            className="input"
            value={answer?.text ?? ""}
            onChange={(e) => onAnswer({ text: e.target.value })}
            spellCheck={false}
            autoCapitalize="off"
            autoCorrect="off"
            placeholder="Kodunu ya da cevabını buraya yaz…"
          />
        </label>
      ) : (
        answer?.text?.trim() && (
          <>
            <div className="label">senin cevabın</div>
            <CodeBlock code={answer.text} />
          </>
        )
      )}

      {!revealed && canReveal && (
        <button className="btn" style={{ marginTop: 10 }} onClick={() => onAnswer({ revealed: true })}>
          Örnek cevabı göster
        </button>
      )}
      {!canReveal && <p className="small muted">Sınav modunda örnek cevap test bitince gösterilir; orada kendini puanlarsın.</p>}

      {revealed && (
        <div className="feedback neutral">
          <strong>Örnek cevap</strong>
          {q.modelCode && (
            <div style={{ margin: "6px 0" }}>
              <CodeBlock code={q.modelCode} />
            </div>
          )}
          {q.modelAnswer}
          <div className="small muted" style={{ marginTop: 10 }}>
            Kendi cevabını karşılaştır ve puanla:
          </div>
          <div className="grade-row">
            {GRADES.map((g) => (
              <button key={g.value} className="btn small" aria-pressed={answer?.selfGrade === g.value} onClick={() => onAnswer({ selfGrade: g.value })}>
                {g.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </>
  );
}
