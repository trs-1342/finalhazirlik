"use client";

// Yazdırılan sınav kâğıdı ve cevap anahtarı. Ekranda görünmez (.print-only).
// Numaralar iki çıktıda da aynı sıradan üretilir, böylece anahtar kâğıtla eşleşir.

import { COURSES } from "@/data/courses";
import { getGroup, getQuestion } from "@/data/index";
import { blockStartNumbers, toBlocks } from "@/lib/blocks";
import type { PrintJob } from "@/lib/print";
import type { Question } from "@/lib/types";
import { LETTERS } from "./ui";

export function PrintPaper({ job }: { job: PrintJob }) {
  const blocks = toBlocks(job.questionIds);
  const starts = blockStartNumbers(blocks);
  const all = blocks.flat().map((id) => getQuestion(id)!) as Question[];
  const course = COURSES[job.course];
  const mcqCount = all.filter((q) => q.kind === "mcq").length;
  const hasLinked = blocks.some((b) => b.length > 1 && getGroup(getQuestion(b[0])?.groupId)?.linked);
  const hasOpen = all.some((q) => q.kind === "open");
  const pointsText = pointInfo(all);
  const perItemPoints = all.length > 0 && all.every((q) => q.kind === "open" && q.points);

  return (
    <div className="paper">
      <div className="p-header">
        <p className="p-title">
          {course.code} {course.name}
        </p>
        <p className="p-sub">
          {job.title}
          {job.variant === "cevap" ? " · Cevap Anahtarı" : ""}
        </p>
        {job.variant === "soru" && (
          <>
            <div className="p-fields">
              {job.showNameFields && <span>Ad Soyad: ______________________</span>}
              {job.showNameFields && <span>Numara: ______________</span>}
              <span>Süre: {job.durationText || "______"}</span>
              <span>Soru sayısı: {all.length}</span>
            </div>
            <ul className="p-rules">
              {pointsText && <li>{pointsText}</li>}
              {mcqCount > 0 && <li>Test sorularının tek doğru cevabı vardır.{job.showAnswerGrid ? " Cevabını sondaki tabloda işaretle." : ""}</li>}
              {hasLinked && <li>Bağlantılı sorularda bir sorunun cevabı sonrakinin girdisidir; ara adımları yaz.</li>}
              {hasOpen && <li>Açık uçlu soruların cevabını altındaki boşluğa yaz.</li>}
            </ul>
          </>
        )}
      </div>

      {job.variant === "soru" ? (
        <>
          {blocks.map((block, bi) => (
            <div key={block[0]}>
              <GroupHeader block={block} start={starts[bi]} />
              {block.map((id, k) => (
                <QuestionPrint key={id} q={getQuestion(id)!} n={starts[bi] + k} lines={job.lines[id]} showPoints={perItemPoints} />
              ))}
            </div>
          ))}
          {job.showAnswerGrid && mcqCount > 0 && <AnswerGrid questions={all} />}
        </>
      ) : (
        <AnswerKey blocks={blocks} starts={starts} />
      )}

      <p className="p-foot">Final Hazırlık · Bu kâğıt bir çalışma denemesidir, hocanın gerçek sınavı değildir.</p>
    </div>
  );
}

function pointInfo(all: Question[]): string {
  if (!all.length) return "";
  const withPoints = all.filter((q) => q.kind === "open" && q.points);
  if (withPoints.length === all.length) {
    const total = withPoints.reduce((n, q) => n + (q.points ?? 0), 0);
    return `Toplam ${total} puan; her sorunun puanı yanında yazıyor.`;
  }
  const each = Math.round((100 / all.length) * 10) / 10;
  return `Her soru ${String(each).replace(".", ",")} puan, toplam 100.`;
}

function GroupHeader({ block, start }: { block: string[]; start: number }) {
  if (block.length < 2) return null;
  const g = getGroup(getQuestion(block[0])?.groupId);
  if (!g) return null;
  const end = start + block.length - 1;
  return (
    <div className="p-group">
      <strong>
        Sorular {start}–{end}
        {g.linked ? " birbirine bağlıdır" : " aynı kod üzerindedir"}: {g.title}.
      </strong>{" "}
      {g.intro}
      {g.code && <pre>{g.code}</pre>}
    </div>
  );
}

function QuestionPrint({ q, n, lines, showPoints }: { q: Question; n: number; lines?: number; showPoints: boolean }) {
  return (
    <div className="p-q">
      {/* Kod sorunun üstünde: önce numara ve kod, sonra soru metni. */}
      {q.code ? (
        <div className="p-qcode">
          <span className="p-qnum">{n}.</span>
          <pre>{q.code}</pre>
        </div>
      ) : null}
      <p className="p-qtext">
        {!q.code && <span className="p-qnum">{n}. </span>}
        {q.prompt}
        {showPoints && q.kind === "open" && q.points ? ` (${q.points} puan)` : ""}
      </p>
      {q.kind === "mcq" ? (
        <div className={`p-opts ${q.options.every((o) => o.length <= 18) ? "short" : ""}`}>
          {q.options.map((o, i) => (
            <span key={i}>
              {LETTERS[i]}) {o}
            </span>
          ))}
        </div>
      ) : (
        <div className="p-lines">
          {Array.from({ length: lines ?? q.lines ?? 6 }).map((_, i) => (
            <div key={i} />
          ))}
        </div>
      )}
    </div>
  );
}

function AnswerGrid({ questions }: { questions: Question[] }) {
  // Kâğıttaki numaraya göre, yalnızca test soruları.
  const rows = questions.map((q, i) => ({ q, n: i + 1 })).filter((r) => r.q.kind === "mcq");
  return (
    <div className="p-grid">
      <strong>Cevap tablosu</strong>
      <table>
        <tbody>
          {chunk(rows, 2).map((pair, i) => (
            <tr key={i}>
              {pair.map(({ q, n }) => (
                <td key={q.id} style={{ textAlign: "left", minWidth: 170 }}>
                  <b>{n}.</b>{" "}
                  {q.kind === "mcq" &&
                    q.options.map((_, k) => (
                      <span key={k} className="bubble">
                        {LETTERS[k]}
                      </span>
                    ))}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function AnswerKey({ blocks, starts }: { blocks: string[][]; starts: number[] }) {
  const numbered = blocks.flatMap((b, bi) => b.map((id, k) => ({ q: getQuestion(id)!, n: starts[bi] + k })));
  const mcqs = numbered.filter((x) => x.q.kind === "mcq");
  return (
    <div className="p-key">
      {mcqs.length > 0 && (
        <table>
          <tbody>
            {chunk(mcqs, 10).map((row, i) => (
              <tr key={i}>
                {row.map(({ q, n }) => (
                  <td key={q.id}>
                    <b>{n}</b>
                    <br />
                    {q.kind === "mcq" ? LETTERS[q.answer] : ""}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {numbered.map(({ q, n }) => (
        <div className="p-q" key={q.id}>
          <p className="p-qtext">
            <span className="p-qnum">{n}.</span>{" "}
            {q.kind === "mcq" ? (
              <>
                <b>
                  {LETTERS[q.answer]}) {q.options[q.answer]}
                </b>{" "}
                · {q.explanation}
              </>
            ) : (
              q.modelAnswer
            )}
          </p>
          {q.kind === "open" && q.modelCode && <pre>{q.modelCode}</pre>}
        </div>
      ))}
    </div>
  );
}

function chunk<T>(arr: T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size));
  return out;
}
