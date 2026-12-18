// Uygulamanın bütün veri tipleri burada. Soru bankası (data/) ve
// kayıt sistemi (lib/storage.ts) bu tiplere göre yazılır.

export type CourseId = "algoritma" | "nyp";

export interface Course {
  id: CourseId;
  code: string; // ders kodu, kağıt başlığında görünür
  name: string;
  short: string; // kartlarda kısa ad
  examNote: string; // final hakkında kısa bilgi (ana sayfada)
}

export interface Topic {
  id: string;
  course: CourseId;
  label: string;
}

/** Ortak alanlar. */
interface QuestionBase {
  id: string; // benzersiz ve kalıcı: kayıtlar bu id ile tutulur, değiştirme
  course: CourseId;
  topic: string; // Topic.id
  prompt: string; // soru metni
  code?: string; // varsa sorunun altında kod bloğu
  /** Aynı gruptaki sorular testte hep birlikte ve sırayla gelir. */
  groupId?: string;
  /** Kağıtta yazılacak puan (yalnızca açık uçlu sorularda anlamlı). */
  points?: number;
}

/** Çoktan seçmeli: otomatik puanlanır. */
export interface McqQuestion extends QuestionBase {
  kind: "mcq";
  options: string[]; // en az 2, genelde 5 şık
  answer: number; // doğru şıkkın options içindeki sırası (0 tabanlı)
  explanation: string; // kısa çözüm; şık harfine değil içeriğe atıf yapar
}

/** Açık uçlu (klasik): öğrenci örnek cevaba bakıp kendini puanlar. */
export interface OpenQuestion extends QuestionBase {
  kind: "open";
  modelAnswer: string; // açıklama
  modelCode?: string; // varsa örnek kod
  /** Kağıtta bırakılacak yazma alanı (satır sayısı). */
  lines?: number;
}

export type Question = McqQuestion | OpenQuestion;

/**
 * Soru grubu.
 * linked = true: bir sorunun cevabı sonrakinin girdisi (bağlantılı sorular).
 * linked = false: sorular yalnızca ortak bir kodu/metni paylaşır.
 */
export interface QuestionGroup {
  id: string;
  course: CourseId;
  title: string;
  intro: string;
  code?: string;
  linked: boolean;
}

// ---------------------------------------------------------------------------
// Test ayarları ve deneme (attempt) durumu
// ---------------------------------------------------------------------------

export type Mode = "pratik" | "sinav";

export interface TestSettings {
  topics: string[]; // seçilen konu id'leri
  count: number; // istenen soru sayısı
  includeMcq: boolean;
  includeOpen: boolean;
  includeLinked: boolean;
  shuffleQuestions: boolean;
  shuffleOptions: boolean;
  mode: Mode;
  timeLimitMin: number; // 0 = süre yok
}

export type SelfGrade = "dogru" | "kismen" | "yanlis";

export interface AnswerState {
  choice?: number; // mcq: seçilen şık (orijinal sıradaki index)
  text?: string; // open: öğrencinin kendi yazdığı cevap
  revealed?: boolean; // cevap gösterildi mi
  selfGrade?: SelfGrade; // open: kendi puanı
  flagged?: boolean; // "sonra dön" işareti
}

export interface Attempt {
  id: string;
  course: CourseId;
  title: string; // "Algoritma · 10 soru" gibi
  createdAt: number;
  settings: TestSettings;
  questionIds: string[]; // çözülecek sıra
  optionOrder: Record<string, number[]>; // mcq şık sırası (karıştırma için)
  answers: Record<string, AnswerState>;
  current: number; // şu anki soru (questionIds index)
  elapsedMs: number; // geçen süre (sekme kapalıyken saymaz)
  resumedAt: number | null; // sayaç çalışıyorsa başladığı an
  finishedAt: number | null;
  timeUp?: boolean;
}

export interface AttemptSummary {
  id: string;
  course: CourseId;
  title: string;
  finishedAt: number;
  correct: number; // yarım puanlar dahil
  total: number;
  percent: number;
}

export type View = "home" | "setup" | "paper" | "test" | "results" | "settings";

/** Ekranda soruların gösterimi: öğrencinin tercihi. */
export interface Prefs {
  layout: "tek" | "liste"; // tek tek mi, alt alta mı
  fontScale: number; // 1 = normal
}

/**
 * Kâğıt taslağı: PDF'e dönmeden önce düzenlenen sınav kâğıdı.
 * blocks: her eleman bir "blok" (tek soru ya da bağlantılı grubun tamamı).
 * Bloklar bölünmez; sıralama, silme, değiştirme hep blok düzeyinde yapılır.
 */
export interface Paper {
  id: string;
  course: CourseId;
  title: string;
  durationText: string; // kâğıtta yazacak süre, ör. "60 dakika"
  blocks: string[][]; // soru id'leri
  settings: TestSettings; // değiştir/ekle için soru havuzu bu ayarlardan
  showNameFields: boolean;
  showAnswerGrid: boolean; // test soruları için cevap tablosu
  lines: Record<string, number>; // açık uçlu sorularda yazma alanı (satır)
  createdAt: number;
}

/** localStorage'a yazılan tek nesne. Şekli değişirse SCHEMA_VERSION artar. */
export interface AppState {
  schemaVersion: number;
  view: View;
  setupCourse: CourseId | null;
  lastSettings: Partial<Record<CourseId, TestSettings>>;
  active: Attempt | null; // devam eden test
  lastFinished: Attempt | null; // sonuç ekranı için son biten test
  history: AttemptSummary[]; // en yeni başta, en fazla 30
  paper: Paper | null; // düzenlenen kâğıt taslağı
  prefs: Prefs;
  savedAt: number;
}
