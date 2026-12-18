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
