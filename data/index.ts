import type { CourseId, Question, QuestionGroup } from "../lib/types";
import { algoritmaGroups, algoritmaQuestions } from "./algoritma.ts";
import { algoritmaEkGroups, algoritmaEkQuestions } from "./algoritma-ek.ts";
import { algoritmaSlaytGroups, algoritmaSlaytQuestions } from "./algoritma-slayt.ts";
import { nypSlaytGroups, nypSlaytQuestions } from "./nyp-slayt.ts";
import { nypGroups, nypQuestions } from "./nyp.ts";

// Bütün sorular tek yerde. Yeni ders eklemek için: data/<ders>.ts yaz,
// courses.ts'e dersi ve konularını ekle, buradaki listelere bağla.

export const ALL_QUESTIONS: Question[] = [
  ...algoritmaQuestions,
  ...algoritmaEkQuestions,
  ...algoritmaSlaytQuestions,
  ...nypQuestions,
  ...nypSlaytQuestions,
];
export const ALL_GROUPS: QuestionGroup[] = [
  ...algoritmaGroups,
  ...algoritmaEkGroups,
  ...algoritmaSlaytGroups,
  ...nypGroups,
  ...nypSlaytGroups,
];

const byId = new Map(ALL_QUESTIONS.map((q) => [q.id, q]));
const groupById = new Map(ALL_GROUPS.map((g) => [g.id, g]));

export function getQuestion(id: string): Question | undefined {
  return byId.get(id);
}

export function getGroup(id: string | undefined): QuestionGroup | undefined {
  return id ? groupById.get(id) : undefined;
}

export function questionsOf(course: CourseId): Question[] {
  return ALL_QUESTIONS.filter((q) => q.course === course);
}
