import type { CourseId, McqQuestion, OpenQuestion } from "../lib/types";

type Letter = "A" | "B" | "C" | "D" | "E";
const LETTERS: Letter[] = ["A", "B", "C", "D", "E"];

/**
 * Çoktan seçmeli soru yazmayı kolaylaştırır: doğru cevabı harfle veriyoruz
 * (kâğıttaki gibi), burada index'e çevriliyor.
 */
export function mcq(
  course: CourseId,
  q: Omit<McqQuestion, "kind" | "course" | "answer"> & { answer: Letter },
): McqQuestion {
  const answer = LETTERS.indexOf(q.answer);
  return { ...q, kind: "mcq", course, answer };
}

export function open(
  course: CourseId,
  q: Omit<OpenQuestion, "kind" | "course">,
): OpenQuestion {
  return { ...q, kind: "open", course };
}

/**
 * Doğru şıkkı ilk sırada yazılmış soruda doğru şıkkı id'ye göre sabit bir
 * yere taşır; böylece kâğıtta cevaplar A'da toplanmaz ve her derlemede aynı kalır.
 */
export function spreadAnswer(q: McqQuestion): McqQuestion {
  let h = 0;
  for (const ch of q.id) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const target = h % q.options.length;
  const options = [...q.options];
  [options[q.answer], options[target]] = [options[target], options[q.answer]];
  return { ...q, options, answer: target };
}
