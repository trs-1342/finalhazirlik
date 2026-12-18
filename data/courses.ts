import type { Course, CourseId, Topic } from "../lib/types";

export const COURSES: Record<CourseId, Course> = {
  algoritma: {
    id: "algoritma",
    code: "YZM201",
    name: "Algoritma Analizi",
    short: "Algoritma",
    examNote: "Final test (optik) usulü, 10 ya da 20 soru.",
  },
  nyp: {
    id: "nyp",
    code: "BIL201",
    name: "Nesne Yönelimli Programlama (Java)",
    short: "NYP",
    examNote: "Final klasik: kod yazma, çıktı bulma, hata bulma.",
  },
};

export const TOPICS: Topic[] = [
  // Algoritma
  { id: "asimptotik", course: "algoritma", label: "Asimptotik notasyon" },
  { id: "dongu", course: "algoritma", label: "Döngü analizi" },
  { id: "arama", course: "algoritma", label: "Doğrusal ve ikili arama" },
  { id: "insertion", course: "algoritma", label: "Insertion sort" },
  { id: "merge", course: "algoritma", label: "Merge sort" },
  { id: "heap", course: "algoritma", label: "Heap ve heap sort" },
  { id: "quick", course: "algoritma", label: "Quicksort" },
  { id: "dogrusal-siralama", course: "algoritma", label: "Counting ve radix sort" },
  { id: "yineleme", course: "algoritma", label: "Yinelemeler ve Master teorem" },
  { id: "karsilastirma", course: "algoritma", label: "Karşılaştırma ve kararlılık" },
  { id: "durum", course: "algoritma", label: "Koddan en iyi / en kötü durum" },
  { id: "graf", course: "algoritma", label: "Graf, BFS ve DFS" },
  { id: "hash", course: "algoritma", label: "Hash" },
  { id: "mantik", course: "algoritma", label: "Günlük hayattan algoritma mantığı" },
  // NYP
  { id: "temel", course: "nyp", label: "Java temelleri ve operatörler" },
  { id: "string", course: "nyp", label: "String" },
  { id: "dizi", course: "nyp", label: "Diziler ve Scanner" },
  { id: "metot", course: "nyp", label: "Metotlar ve overload" },
  { id: "ozyineleme", course: "nyp", label: "Özyineleme" },
  { id: "sinif", course: "nyp", label: "Sınıf, constructor, static, final" },
  { id: "kalitim", course: "nyp", label: "Kalıtım ve override" },
];

export function topicsOf(course: CourseId): Topic[] {
  return TOPICS.filter((t) => t.course === course);
}

export function topicLabel(id: string): string {
  return TOPICS.find((t) => t.id === id)?.label ?? id;
}
