import type { McqQuestion, QuestionGroup } from "../lib/types";
import { mcq as make } from "./helpers.ts";

// Algoritma Analizi soru bankası.
// Kaynak: hocanın Algoritma Analizi slaytları (2, 3, 5, 6 ve 8. hafta),
// sorular kendi cümlelerimizle yazıldı. Bütün kodlar Java'dır.
// Kural: dizi indeksleri Java'daki gibi 0'dan başlar (heap: sol 2i + 1,
// sağ 2i + 2, ebeveyn (i − 1) / 2). Quicksort slayttaki gibi Lomuto
// bölümlemesi kullanır, pivot ilk elemandır. lg 2 tabanında logaritmadır.

const mcq = (q: Parameters<typeof make>[1]) => make("algoritma", q);

export const algoritmaGroups: QuestionGroup[] = [
  {
    id: "alg-g1",
    course: "algoritma",
    linked: true,
    title: "Insertion sort → ikili arama → yineleme",
    intro: "Bu gruptaki her sorunun cevabı bir sonrakinin girdisidir. Ara adımları kâğıda yaz.",
  },
  {
    id: "alg-g2",
    course: "algoritma",
    linked: true,
    title: "Merge sort ve ikili arama",
    intro: "Bu gruptaki her sorunun cevabı bir sonrakinin girdisidir.",
  },
  {
    id: "alg-g3",
    course: "algoritma",
    linked: true,
    title: "Heap işlemleri",
    intro: "Her soru bir önceki sorudaki heap üzerinde çalışır. İndeksler Java'daki gibi 0'dan başlar: sol çocuk 2i + 1, sağ çocuk 2i + 2, ebeveyn (i − 1) / 2.",
  },
  {
    id: "alg-g4",
    course: "algoritma",
    linked: true,
    title: "Quicksort ve counting sort",
    intro: "Slayttaki Lomuto bölümlemesi: pivot ilk eleman A[p]. İndeksler 0'dan başlar.",
  },
  {
    id: "alg-g5",
    course: "algoritma",
    linked: true,
    title: "Döngü sayma ve böl-fethet",
    intro: "Bir sorunun cevabı sonraki yinelemede kullanılır.",
  },
  {
    id: "alg-g6",
    course: "algoritma",
    linked: true,
    title: "Döngü → ikili arama → insertion sort",
    intro: "Bu gruptaki her sorunun cevabı bir sonrakinin girdisidir.",
  },
  {
    id: "alg-g7",
    course: "algoritma",
    linked: true,
    title: "Merge sort birleştirme",
    intro: "Sentinel (∞) yok: bir taraf bitince diğerindekiler karşılaştırmasız kopyalanır.",
  },
  {
    id: "alg-g8",
    course: "algoritma",
    linked: true,
    title: "Heap ve Lomuto bölümlemesi",
    intro: "Her soru bir önceki sorunun sonucunu kullanır. İndeksler 0'dan başlar; bölümleme slayttaki gibi ilk elemanı pivot alır.",
  },
];

const LOOP_LOG = `int x = 0;
for (int i = 1; i <= n; i = i * 2) {
    for (int j = 1; j <= n; j++) {
        x = x + 1;
    }
}`;

export const algoritmaQuestions: McqQuestion[] = [
  // -------------------------------------------------------------------------
  // Tekil sorular (Deneme 20 soru)
  // -------------------------------------------------------------------------
  mcq({
    id: "alg-001",
    topic: "asimptotik",
    prompt: "f(n) = 3n² + 5n·lg n + 100 fonksiyonunun asimptotik sınıfı nedir?",
    options: ["Θ(n lg n)", "Θ(n²)", "Θ(n³)", "Θ(n)", "Θ(1)"],
    answer: "B",
    explanation: "En hızlı büyüyen terim n²; sabitler ve küçük terimler atılır.",
  }),
  mcq({
    id: "alg-002",
    topic: "asimptotik",
    prompt: "Aşağıdakilerden hangisi yanlıştır?",
    options: ["n lg n = O(n²)", "2ⁿ⁺¹ = O(2ⁿ)", "n² = Ω(n)", "4ⁿ = O(2ⁿ)", "lg n = o(n)"],
    answer: "D",
    explanation:
      "4ⁿ = 2ⁿ · 2ⁿ; fazladan gelen 2ⁿ çarpanını hiçbir sabit karşılayamaz. 2ⁿ⁺¹ = 2 · 2ⁿ olduğu için o ifade doğrudur.",
  }),
  mcq({
    id: "alg-003",
    topic: "dongu",
    prompt: "Yukarıdaki kodun çalışma süresi nedir?",
    code: LOOP_LOG,
    options: ["Θ(n)", "Θ(lg n)", "Θ(n lg n)", "Θ(n²)", "Θ(n² lg n)"],
    answer: "C",
    explanation: "Dış döngü i = 1, 2, 4, … yani ⌊lg n⌋ + 1 kez döner; iç döngü her seferinde n kez: n · lg n.",
  }),
  mcq({
    id: "alg-004",
    topic: "dongu",
    prompt: "Yukarıdaki kod n = 10 için çalışınca x kaç olur?",
    code: `int x = 0;
for (int i = 1; i <= n; i++) {
    for (int j = 1; j <= i; j++) {
        x = x + 1;
    }
}`,
    options: ["45", "50", "100", "55", "110"],
    answer: "D",
    explanation: "x = 1 + 2 + … + 10 = 10 · 11 / 2 = 55.",
  }),
  mcq({
    id: "alg-005",
    topic: "arama",
    prompt:
      "n elemanlı bir dizide doğrusal aramanın en iyi, en kötü ve (eleman bulunduğunda) ortalama karşılaştırma sayısı sırasıyla nedir?",
    options: ["1, n, (n+1)/2", "1, n, n/4", "lg n, n, n/2", "1, lg n, n", "n, n, n"],
    answer: "A",
    explanation: "Aranan ilk elemansa 1, sondaysa ya da yoksa n; bulunduğunda ortalama (n + 1)/2.",
  }),
  mcq({
    id: "alg-006",
    topic: "arama",
    prompt:
      "A = {3, 8, 12, 17, 21, 26, 30, 35, 41} dizisinde x = 30 ikili arama ile aranıyor (orta = sol + (sag − sol) / 2, tam sayı bölmesi). x hangi elemanlarla, hangi sırayla karşılaştırılır?",
    options: ["21, 30", "21, 35, 30", "17, 26, 30", "21, 26, 30", "26, 30"],
    answer: "A",
    explanation: "sol = 0, sag = 8 → orta = 4, A[4] = 21 < 30 → sol = 5. orta = 5 + 3/2 = 6, A[6] = 30, bulundu.",
  }),
  mcq({
    id: "alg-007",
    topic: "insertion",
    prompt:
      "7 4 9 1 5 dizisine insertion sort uygulanıyor. key = 4, key = 9 ve key = 1 adımları bittikten sonra dizi nedir?",
    options: ["4 7 9 1 5", "1 4 7 9 5", "1 4 5 7 9", "4 7 1 9 5", "1 7 4 9 5"],
    answer: "B",
    explanation: "key = 4: 4 7 9 1 5. key = 9: değişmez. key = 1: en başa kayar → 1 4 7 9 5.",
  }),
  mcq({
    id: "alg-008",
    topic: "insertion",
    prompt: "Insertion sort için en iyi durum hangi girdide oluşur ve süresi nedir?",
    options: ["Ters sıralı, Θ(n²)", "Sıralı, Θ(n lg n)", "Rastgele, Θ(n)", "Her durumda Θ(n²)", "Sıralı, Θ(n)"],
    answer: "E",
    explanation: "Sıralı girdide her key yalnızca bir kez karşılaştırılır, iç döngü hiç kaydırmaz: Θ(n).",
  }),
  mcq({
    id: "alg-009",
    topic: "merge",
    prompt:
      "38 27 43 3 9 82 10 15 dizisine merge sort uygulanıyor. Son birleştirme (merge) adımından hemen önce iki yarı nedir?",
    options: [
      "27 38 3 43 | 9 82 10 15",
      "3 9 27 38 | 10 15 43 82",
      "27 38 43 3 | 9 10 15 82",
      "3 27 38 43 | 9 10 15 82",
      "3 27 38 43 | 82 15 10 9",
    ],
    answer: "D",
    explanation:
      "Sol yarı 38 27 43 3 → 3 27 38 43; sağ yarı 9 82 10 15 → 9 10 15 82. Son merge bu ikisini birleştirir.",
  }),
  mcq({
    id: "alg-010",
    topic: "merge",
    prompt: "Merge sort için aşağıdakilerden hangisi doğrudur?",
    options: [
      "En kötü durumda Θ(n²) sürer.",
      "Ek bellek gerektirmez (yerindedir).",
      "T(n) = 2T(n/2) + Θ(n) yinelemesiyle her durumda Θ(n lg n) sürer.",
      "Kararlı (stable) değildir.",
      "En iyi durumda Θ(n) sürer.",
    ],
    answer: "C",
    explanation: "Bölme her durumda ortadan yapılır; Θ(n) ek bellek ister ve kararlıdır.",
  }),
  mcq({
    id: "alg-011",
    topic: "yineleme",
    prompt: "T(n) = 4T(n/2) + n² yinelemesinin çözümü nedir?",
    options: ["Θ(n²)", "Θ(n³)", "Θ(n lg n)", "Θ(n)", "Θ(n² lg n)"],
    answer: "E",
    explanation: "a = 4, b = 2, p = lg 4 = 2; f(n) = n² = Θ(nᵖ) → Durum 2 → Θ(n² lg n).",
  }),
  mcq({
    id: "alg-012",
    topic: "yineleme",
    prompt: "Matris çarpımı için yazılan T(n) = 8T(n/2) + n² yinelemesinin çözümü nedir?",
    options: ["Θ(n²)", "Θ(n² lg n)", "Θ(n³)", "Θ(n^2,81)", "Θ(n lg n)"],
    answer: "C",
    explanation:
      "p = lg 8 = 3; n², n³'ten polinom kadar küçük → Durum 1 → Θ(n³). Strassen 7 çarpma ile Θ(n^2,81)'e indirir.",
  }),
  mcq({
    id: "alg-013",
    topic: "yineleme",
    prompt: "Aşağıdaki yinelemelerden hangisi Master teorem ile çözülemez?",
    options: ["T(n) = 2T(n/2) + n", "T(n) = 9T(n/3) + n", "T(n) = T(n − 1) + n", "T(n) = T(2n/3) + 1", "T(n) = 3T(n/4) + n lg n"],
    answer: "C",
    explanation: "T(n − 1) + n, aT(n/b) + f(n) kalıbında değil (alt problem n/b değil n − 1). Çözümü Θ(n²).",
  }),
  mcq({
    id: "alg-014",
    topic: "yineleme",
    prompt: "Yukarıdaki metodun çalışma süresi nedir?",
    code: `static int f(int n) {
    if (n <= 1) {
        return 1;
    }
    return f(n / 2) + f(n / 2) + 1;
}`,
    options: ["Θ(lg n)", "Θ(n)", "Θ(n lg n)", "Θ(n²)", "Θ(2ⁿ)"],
    answer: "B",
    explanation: "T(n) = 2T(n/2) + c; p = 1, f(n) = c, n¹'den polinom kadar küçük → Durum 1 → Θ(n).",
  }),
  mcq({
    id: "alg-015",
    topic: "heap",
    prompt: "Aşağıdaki dizilerden hangisi bir max-heap'tir?",
    options: ["9 8 7 10 2 1", "5 9 8 3 4", "9 7 8 3 5 6", "9 6 8 7 2", "1 2 3 4 5"],
    answer: "C",
    explanation:
      "9 7 8 3 5 6: 9 ≥ 7, 8; 7 ≥ 3, 5; 8 ≥ 6. Diğerlerinde bir ebeveyn çocuğundan küçük (8'in çocuğu 10, kök 5 < 9, 6'nın çocuğu 7) ya da dizi min-heap.",
  }),
  mcq({
    id: "alg-016",
    topic: "heap",
    prompt: "A = 20 18 15 10 12 9 7 3 5 max-heap'inde (Java dizisi, indeks 0'dan) A[3]'ün çocukları ve A[6]'nın ebeveyni hangileridir?",
    options: ["12, 9 ve 18", "3, 5 ve 18", "9, 7 ve 15", "3, 5 ve 15", "12, 9 ve 15"],
    answer: "D",
    explanation: "A[3] = 10'un çocukları A[2·3 + 1] = A[7] = 3 ve A[2·3 + 2] = A[8] = 5. A[6]'nın ebeveyni A[(6 − 1) / 2] = A[2] = 15.",
  }),
  mcq({
    id: "alg-017",
    topic: "heap",
    prompt: "2 8 5 3 9 1 dizisine BuildHeap (max-heap) uygulanınca hangi dizi elde edilir?",
    options: ["9 8 5 3 2 1", "9 2 5 3 8 1", "9 8 5 2 3 1", "8 9 5 3 2 1", "9 5 8 3 2 1"],
    answer: "A",
    explanation:
      "Java'da i = n/2 − 1'den 0'a iner. i = 2: 5 ile 1, değişmez. i = 1: 8 ile 9 yer değiştirir → 2 9 5 3 8 1. i = 0: 2 ile 9 yer değiştirir → 9 2 5 3 8 1, sonra 2 ile 8 → 9 8 5 3 2 1.",
  }),
  mcq({
    id: "alg-018",
    topic: "heap",
    prompt: "Heap sort için aşağıdakilerden hangisi yanlıştır?",
    options: [
      "En kötü durumda O(n lg n) sürer.",
      "Yerinde (in-place) çalışır.",
      "BuildHeap adımı O(n) sürer.",
      "Kararlı (stable) bir algoritmadır.",
      "Öncelikli kuyruk heap ile verimli gerçeklenir.",
    ],
    answer: "D",
    explanation: "Heap sort kararlı değildir; eşit elemanların sırası bozulabilir.",
  }),
  mcq({
    id: "alg-019",
    topic: "quick",
    prompt: "3 7 1 6 2 5 4 dizisine slayttaki Lomuto bölümlemesi (pivot ilk eleman) bir kez uygulanıyor. Bölümlemeden sonra dizi nedir?",
    options: ["1 2 3 4 5 6 7", "2 1 3 6 7 5 4", "3 1 2 4 7 5 6", "1 2 3 6 7 5 4", "2 1 3 4 5 6 7"],
    answer: "B",
    explanation:
      "Pivot = 3, i = 0. 1 ≤ 3: i = 1, A[1] ile A[2] yer değiştirir → 3 1 7 6 2 5 4. 2 ≤ 3: i = 2, A[2] ile A[4] → 3 1 2 6 7 5 4. Sonunda pivot A[0] ile A[i] = A[2] yer değiştirir → 2 1 3 6 7 5 4.",
  }),
  mcq({
    id: "alg-020",
    topic: "karsilastirma",
    prompt: "Aşağıdakilerden hangisi doğrudur?",
    options: [
      "İlk elemanı pivot alan quicksort, sıralı bir dizide Θ(n lg n) sürer.",
      "Counting sort karşılaştırma yapmadan sıralar ve Θ(n + k) sürer.",
      "Heap sort kararlıdır.",
      "İkili arama sırasız dizide de doğru çalışır.",
      "Insertion sort en kötü durumda Θ(n lg n) sürer.",
    ],
    answer: "B",
    explanation:
      "Counting sort sayarak sıralar: Θ(n + k). Quicksort sıralı girdide Θ(n²) sürer, heap sort kararsızdır, ikili arama sıralı dizi ister, insertion sort'un en kötüsü Θ(n²).",
  }),

  // -------------------------------------------------------------------------
  // Bağlantılı grup 1 (Deneme 20 soru, bağlantılı: 1–4)
  // -------------------------------------------------------------------------
  mcq({
    id: "alg-101",
    groupId: "alg-g1",
    topic: "insertion",
    prompt: "A = 9 4 7 1 8 3 dizisine insertion sort uygulanıyor. İlk iki adımdan (key = 4 ve key = 7) sonra dizi nedir?",
    options: ["4 9 7 1 8 3", "1 4 7 9 8 3", "4 7 9 1 8 3", "4 7 1 9 8 3", "1 3 4 7 8 9"],
    answer: "C",
    explanation: "key = 4: 4 9 7 1 8 3. key = 7: 9 sağa kayar → 4 7 9 1 8 3.",
  }),
  mcq({
    id: "alg-102",
    groupId: "alg-g1",
    topic: "arama",
    prompt:
      "Önceki sorudaki diziye insertion sort sonuna kadar uygulanıyor. Sıralı dizide 8 ikili arama ile aranıyor (orta = sol + (sag − sol) / 2). A[orta] elemanına kaç kez bakılır? Bu sayıya k de.",
    options: ["1", "2", "3", "4", "6"],
    answer: "B",
    explanation: "Sıralı dizi 1 3 4 7 8 9. orta = 2 → 4 < 8, sol = 3. orta = 4 → 8 bulundu. k = 2.",
  }),
  mcq({
    id: "alg-103",
    groupId: "alg-g1",
    topic: "yineleme",
    prompt: "k önceki sorunun cevabı olmak üzere T(n) = k · T(n/2) + n yinelemesinin çözümü nedir?",
    options: ["Θ(n)", "Θ(n²)", "Θ(lg n)", "Θ(n lg n)", "Θ(n^k)"],
    answer: "D",
    explanation: "T(n) = 2T(n/2) + n; p = lg 2 = 1, f(n) = Θ(n¹) → Durum 2 → Θ(n lg n).",
  }),
  mcq({
    id: "alg-104",
    groupId: "alg-g1",
    topic: "karsilastirma",
    prompt: "Önceki sorudaki sonuç, aşağıdaki algoritmalardan hangisinin en kötü durum süresidir?",
    options: ["Merge sort", "Quicksort", "Insertion sort", "Bubble sort", "Doğrusal arama"],
    answer: "A",
    explanation: "Merge sort her durumda Θ(n lg n). Quicksort, insertion ve bubble sort'un en kötüsü Θ(n²), doğrusal arama Θ(n).",
  }),

  // Bağlantılı grup 2 (5–8)
  mcq({
    id: "alg-105",
    groupId: "alg-g2",
    topic: "merge",
    prompt: "12 5 20 8 15 2 18 6 dizisine merge sort uygulanıyor. Son birleştirmeden hemen önce iki yarı nedir?",
    options: [
      "5 12 8 20 | 2 15 6 18",
      "2 5 6 8 | 12 15 18 20",
      "12 5 20 8 | 15 2 18 6",
      "5 8 12 20 | 18 15 6 2",
      "5 8 12 20 | 2 6 15 18",
    ],
    answer: "E",
    explanation: "Sol yarı 12 5 20 8 → 5 8 12 20; sağ yarı 15 2 18 6 → 2 6 15 18.",
  }),
  mcq({
    id: "alg-106",
    groupId: "alg-g2",
    topic: "merge",
    prompt:
      "Önceki sorudaki iki yarı birleştiriliyor. Sentinel (∞) kullanılmıyor; bir taraf bitince diğer taraftakiler karşılaştırmasız kopyalanıyor. Kaç karşılaştırma yapılır? Bu sayıya c de.",
    options: ["4", "6", "7", "8", "16"],
    answer: "C",
    explanation: "2<5, 5<6, 6<8, 8<15, 12<15, 15<20, 18<20: 7 karşılaştırma. Sağ taraf bitince 20 karşılaştırmasız kopyalanır.",
  }),
  mcq({
    id: "alg-107",
    groupId: "alg-g2",
    topic: "merge",
    prompt: "c önceki sorunun cevabı olmak üzere, birleştirme sonundaki sıralı dizide baştan c. sıradaki eleman nedir? Bu sayıya x de.",
    options: ["15", "18", "20", "12", "8"],
    answer: "B",
    explanation: "Sıralı dizi 2 5 6 8 12 15 18 20; 7. eleman 18.",
  }),
  mcq({
    id: "alg-108",
    groupId: "alg-g2",
    topic: "arama",
    prompt:
      "x önceki sorunun cevabı olmak üzere, x sıralı dizide ikili arama ile aranıyor (indeks 0'dan, orta = sol + (sag − sol) / 2). A[orta] elemanına kaç kez bakılır?",
    options: ["1", "2", "4", "3", "8"],
    answer: "D",
    explanation: "orta = 3 → 8 < 18, sol = 4. orta = 5 → 15 < 18, sol = 6. orta = 6 → 18 bulundu. 3 kez.",
  }),

  // Bağlantılı grup 3 (9–13)
  mcq({
    id: "alg-109",
    groupId: "alg-g3",
    topic: "heap",
    prompt: "4 10 3 5 1 8 dizisine BuildHeap (max-heap) uygulanıyor. Sonuç nedir?",
    options: ["10 5 8 4 1 3", "10 8 5 4 1 3", "10 5 8 1 4 3", "10 4 8 5 1 3", "8 10 5 4 1 3"],
    answer: "A",
    explanation:
      "i = 2: 3 ile 8 yer değiştirir → 4 10 8 5 1 3. i = 1: 10 en büyük, değişmez. i = 0: 4 ile 10, sonra 4 ile 5 yer değiştirir → 10 5 8 4 1 3.",
  }),
  mcq({
    id: "alg-110",
    groupId: "alg-g3",
    topic: "heap",
    prompt: "Önceki sorudaki heap'e bir kez ExtractMax uygulanıyor (kök çıkarılır, son eleman köke taşınır, heapify yapılır). Yeni heap nedir?",
    options: ["5 8 3 4 1", "8 5 4 3 1", "3 5 8 4 1", "8 4 5 3 1", "8 5 3 4 1"],
    answer: "E",
    explanation: "3 köke gelir: 3 5 8 4 1. 3 ile 8 yer değiştirir → 8 5 3 4 1.",
  }),
  mcq({
    id: "alg-111",
    groupId: "alg-g3",
    topic: "heap",
    prompt: "Önceki sorudaki heap'e 12 ekleniyor (Insert). Heap'in yeni hâli nedir?",
    options: ["8 5 12 4 1 3", "12 8 5 4 1 3", "12 5 8 4 1 3", "12 5 3 4 1 8", "8 5 3 4 1 12"],
    answer: "C",
    explanation: "12 sona, A[5]'e eklenir; ebeveyni A[(5 − 1) / 2] = A[2] = 3 ile, sonra A[0] = 8 ile yer değiştirir → 12 5 8 4 1 3.",
  }),
  mcq({
    id: "alg-112",
    groupId: "alg-g3",
    topic: "heap",
    prompt: "Önceki sorudaki heap'te A[2]'nin sol çocuğu hangi değerdir?",
    options: ["1", "3", "4", "5", "Sol çocuğu yoktur"],
    answer: "B",
    explanation: "A[2] = 8'in sol çocuğu A[2·2 + 1] = A[5] = 3.",
  }),
  mcq({
    id: "alg-113",
    groupId: "alg-g3",
    topic: "heap",
    prompt: "Önceki sorudaki heap'in yüksekliği (kökten en derin yaprağa giden yoldaki kenar sayısı) kaçtır?",
    options: ["0", "1", "3", "2", "6"],
    answer: "D",
    explanation: "6 elemanlı heap'in yüksekliği ⌊lg 6⌋ = 2.",
  }),

  // Bağlantılı grup 4 (14–17)
  mcq({
    id: "alg-114",
    groupId: "alg-g4",
    topic: "quick",
    prompt:
      "5 2 9 1 7 3 6 dizisine Lomuto bölümlemesi (pivot ilk eleman) bir kez uygulanıyor. Sonraki dizi ve pivotun yerleştiği indeks nedir? Bu indekse q de.",
    options: [
      "3 2 1 5 7 9 6, q = 3",
      "3 2 1 5 7 9 6, q = 4",
      "1 2 3 5 6 7 9, q = 3",
      "2 1 3 5 7 9 6, q = 3",
      "5 2 1 3 6 9 7, q = 4",
    ],
    answer: "A",
    explanation:
      "Pivot 5, i = 0. 2 ≤ 5: i = 1 (yerinde). 1 ≤ 5: i = 2, 9 ile 1 yer değiştirir → 5 2 1 9 7 3 6. 3 ≤ 5: i = 3, 9 ile 3 → 5 2 1 3 7 9 6. Sonunda pivot A[3] ile yer değiştirir → 3 2 1 5 7 9 6, q = 3.",
  }),
  mcq({
    id: "alg-115",
    groupId: "alg-g4",
    topic: "quick",
    prompt:
      "Quicksort sol alt diziye (A[0..q − 1]) devam ediyor. Bu alt diziye de aynı bölümleme uygulanınca tüm dizi nasıl görünür?",
    options: ["2 1 3 5 7 9 6", "1 2 3 5 6 7 9", "3 2 1 5 7 9 6", "2 3 1 5 7 9 6", "1 2 3 5 7 9 6"],
    answer: "E",
    explanation:
      "Sol alt dizi 3 2 1, pivot 3. 2 ve 1 pivottan küçük, yerlerinde kalır (i = 2). Sonunda pivot A[0] ile A[2] = 1 yer değiştirir → 1 2 3. Tüm dizi: 1 2 3 5 7 9 6. Pivot alt dizinin en büyüğü olduğu için bölünme dengesiz.",
  }),
  mcq({
    id: "alg-116",
    groupId: "alg-g4",
    topic: "dogrusal-siralama",
    prompt: "Bu grubun ilk sorusundaki bölümlemeden sonra A[0..q] aralığındaki elemanlara (3, 2, 1, 5) counting sort uygulanıyor, k = 5. Kümülatif sayma dizisi B[0..5] nedir?",
    options: ["0 1 1 1 0 1", "0 1 2 3 3 4", "1 2 3 4 4 5", "0 1 2 3 4 5", "4 3 3 2 1 0"],
    answer: "B",
    explanation: "Frekans B[0..5] = 0 1 1 1 0 1; kümülatif 0 1 2 3 3 4.",
  }),
  mcq({
    id: "alg-117",
    groupId: "alg-g4",
    topic: "quick",
    prompt:
      "Bu grubun ilk sorusundaki dizi zaten sıralı olsaydı ve quicksort aynı pivot kuralıyla çalışsaydı, toplam karşılaştırma sayısı n(n − 1)/2 olurdu. Bu dizinin eleman sayısı için bu değer kaçtır?",
    options: ["7", "14", "21", "28", "49"],
    answer: "C",
    explanation: "n = 7 → 7 · 6 / 2 = 21.",
  }),

  // Bağlantılı grup 5 (18–20)
  mcq({
    id: "alg-118",
    groupId: "alg-g5",
    topic: "dongu",
    prompt: "Yukarıdaki kod n = 64 için çalışınca döngü gövdesi kaç kez çalışır? Bu sayıya t de.",
    code: `int i = 1;
while (i <= n) {
    i = i * 2;
}`,
    options: ["6", "8", "32", "7", "64"],
    answer: "D",
    explanation: "i = 1, 2, 4, 8, 16, 32, 64 için gövde çalışır → 7 kez.",
  }),
  mcq({
    id: "alg-119",
    groupId: "alg-g5",
    topic: "yineleme",
    prompt: "t önceki sorunun cevabı olmak üzere T(n) = t · T(n/2) + n² yinelemesinin çözümü nedir?",
    options: ["Θ(n²)", "Θ(n² lg n)", "Θ(n³)", "Θ(n^t)", "Θ(n^lg 7) ≈ Θ(n^2,81)"],
    answer: "E",
    explanation: "a = 7, b = 2, p = lg 7 ≈ 2,81; n², n^2,81'den polinom kadar küçük → Durum 1 → Θ(n^lg 7).",
  }),
  mcq({
    id: "alg-120",
    groupId: "alg-g5",
    topic: "yineleme",
    prompt: "Önceki sorudaki yineleme hangi algoritmaya aittir?",
    options: ["Strassen matris çarpımı", "Merge sort", "Klasik böl-fethet matris çarpımı", "Üs alma (aⁿ)", "Hanoi kuleleri"],
    answer: "A",
    explanation: "Strassen, 8 yerine 7 alt matris çarpımı yapar.",
  }),

  // -------------------------------------------------------------------------
  // Tekil sorular (Deneme 10 soru)
  // -------------------------------------------------------------------------
  mcq({
    id: "alg-201",
    topic: "asimptotik",
    prompt: "f(n) = n³/1000 + 50n² + 7 fonksiyonunun asimptotik sınıfı nedir?",
    options: ["Θ(n²)", "Θ(1)", "Θ(n³)", "Θ(n² lg n)", "Θ(n)"],
    answer: "C",
    explanation: "En hızlı büyüyen terim n³/1000; 1/1000 katsayısı sabittir ve atılır.",
  }),
  mcq({
    id: "alg-202",
    topic: "asimptotik",
    prompt: "Aşağıdaki sıralamalardan hangisi büyüme hızına göre küçükten büyüğe doğrudur?",
    options: [
      "lg n < √n < n < n lg n < n² < 2ⁿ",
      "√n < lg n < n < n lg n < 2ⁿ < n²",
      "lg n < n < √n < n lg n < n² < 2ⁿ",
      "lg n < √n < n lg n < n < n² < 2ⁿ",
      "lg n < √n < n < n² < n lg n < 2ⁿ",
    ],
    answer: "A",
    explanation: "Logaritma, kök, doğrusal, n lg n, polinom, üstel sırasıyla büyür.",
  }),
  mcq({
    id: "alg-203",
    topic: "dongu",
    prompt: "Yukarıdaki kodun çalışma süresi nedir?",
    code: `int x = 0;
for (int i = n; i >= 1; i = i / 2) {
    x = x + 1;
}`,
    options: ["Θ(n)", "Θ(n lg n)", "Θ(n²)", "Θ(1)", "Θ(lg n)"],
    answer: "E",
    explanation: "i her adımda yarıya iner: n, n/2, n/4, …, 1 → ⌊lg n⌋ + 1 adım.",
  }),
  mcq({
    id: "alg-204",
    topic: "arama",
    prompt: "100 elemanlı sıralı bir dizide ikili arama en kötü durumda kaç karşılaştırma yapar?",
    options: ["6", "7", "10", "50", "100"],
    answer: "B",
    explanation: "⌊lg 100⌋ + 1 = 6 + 1 = 7.",
  }),
  mcq({
    id: "alg-205",
    topic: "insertion",
    prompt: "5 4 3 2 1 dizisi insertion sort ile sıralanırken toplam kaç kaydırma (bir elemanın bir sağa taşınması) yapılır?",
    options: ["4", "5", "15", "10", "25"],
    answer: "D",
    explanation: "Ters sıralı girdi en kötü durumdur: 1 + 2 + 3 + 4 = 10 kaydırma, genel olarak n(n − 1)/2.",
  }),
  mcq({
    id: "alg-206",
    topic: "yineleme",
    prompt: "T(n) = 2T(n/2) + n² yinelemesinin çözümü nedir?",
    options: ["Θ(n lg n)", "Θ(n²)", "Θ(n² lg n)", "Θ(n³)", "Θ(n)"],
    answer: "B",
    explanation: "p = lg 2 = 1; n², n¹'den polinom kadar büyük ve düzenlilik koşulu sağlanır → Durum 3 → Θ(n²).",
  }),
  mcq({
    id: "alg-207",
    topic: "yineleme",
    prompt: "T(n) = 3T(n/3) + n yinelemesinin çözümü nedir?",
    options: ["Θ(n)", "Θ(n²)", "Θ(n lg n)", "Θ(n^lg 3)", "Θ(lg n)"],
    answer: "C",
    explanation: "p = log₃ 3 = 1; f(n) = n → Durum 2 → Θ(n lg n).",
  }),
  mcq({
    id: "alg-208",
    topic: "heap",
    prompt: "Max-heap 16 14 10 8 7 9 3'e 15 ekleniyor (Insert). Heap'in yeni hâli nedir?",
    options: [
      "16 14 10 8 7 9 3 15",
      "16 15 14 10 9 8 7 3",
      "16 14 15 8 7 9 3 10",
      "15 16 10 14 7 9 3 8",
      "16 15 10 14 7 9 3 8",
    ],
    answer: "E",
    explanation: "15 sona, A[7]'ye eklenir; ebeveyni A[3] = 8 ile, sonra A[1] = 14 ile yer değiştirir; A[0] = 16'dan küçük olduğu için durur.",
  }),
  mcq({
    id: "alg-209",
    topic: "karsilastirma",
    prompt: "Aşağıdaki ikililerden hangisinde iki algoritma da kararlıdır (stable)?",
    options: ["Merge sort ve counting sort", "Heap sort ve merge sort", "Quicksort ve insertion sort", "Selection sort ve radix sort", "Heap sort ve quicksort"],
    answer: "A",
    explanation: "Merge, insertion, bubble, counting ve radix kararlıdır; heap, quick ve selection kararlı değildir.",
  }),
  mcq({
    id: "alg-210",
    topic: "dogrusal-siralama",
    prompt: "170 45 75 90 802 24 2 66 dizisine radix sort uygulanıyor. Birler basamağına göre ilk geçişten sonra dizi nedir?",
    options: [
      "2 24 45 66 75 90 170 802",
      "802 2 24 45 75 66 170 90",
      "170 90 2 802 24 45 75 66",
      "170 90 802 2 24 45 75 66",
      "90 170 802 2 24 45 66 75",
    ],
    answer: "D",
    explanation:
      "Birler basamağına göre, sırayı bozmadan: 0'lar (170, 90), 2'ler (802, 2), 4 (24), 5'ler (45, 75), 6 (66).",
  }),

  // Bağlantılı grup 6 (Deneme 10 bağlantılı: 1–3)
  mcq({
    id: "alg-301",
    groupId: "alg-g6",
    topic: "dongu",
    prompt: "Yukarıdaki kod n = 8 için çalışınca x kaç olur? Bu sayıya m de.",
    code: LOOP_LOG,
    options: ["8", "24", "64", "32", "36"],
    answer: "D",
    explanation: "Dış döngü i = 1, 2, 4, 8 → 4 kez; iç döngü her seferinde 8 kez → m = 32.",
  }),
  mcq({
    id: "alg-302",
    groupId: "alg-g6",
    topic: "arama",
    prompt: "m önceki sorunun cevabı olmak üzere, m elemanlı sıralı bir dizide ikili arama en kötü durumda kaç karşılaştırma yapar? Bu sayıya k de.",
    options: ["5", "6", "16", "32", "4"],
    answer: "B",
    explanation: "⌊lg 32⌋ + 1 = 5 + 1 = 6 → k = 6.",
  }),
  mcq({
    id: "alg-303",
    groupId: "alg-g6",
    topic: "insertion",
    prompt: "k önceki sorunun cevabı olmak üzere, k elemanlı ters sıralı bir dizi insertion sort ile sıralanırken toplam kaç kaydırma yapılır?",
    options: ["6", "21", "36", "5", "15"],
    answer: "E",
    explanation: "Ters sıralı 6 eleman: 6 · 5 / 2 = 15 kaydırma.",
  }),

  // Bağlantılı grup 7 (4–6)
  mcq({
    id: "alg-304",
    groupId: "alg-g7",
    topic: "merge",
    prompt: "7 3 9 1 6 2 dizisine merge sort uygulanıyor. Son birleştirmeden hemen önce iki yarı nedir?",
    options: ["3 7 9 | 1 2 6", "7 3 9 | 1 6 2", "1 3 7 | 2 6 9", "3 7 9 | 6 2 1", "1 2 3 | 6 7 9"],
    answer: "A",
    explanation: "Sol yarı 7 3 9 → 3 7 9; sağ yarı 1 6 2 → 1 2 6.",
  }),
  mcq({
    id: "alg-305",
    groupId: "alg-g7",
    topic: "merge",
    prompt: "Önceki sorudaki iki yarı birleştiriliyor. Kaç karşılaştırma yapılır? Bu sayıya c de.",
    options: ["3", "5", "4", "6", "2"],
    answer: "C",
    explanation: "1<3, 2<3, 3<6, 6<7: 4 karşılaştırma. Sağ taraf bitince 7 ve 9 karşılaştırmasız kopyalanır.",
  }),
  mcq({
    id: "alg-306",
    groupId: "alg-g7",
    topic: "merge",
    prompt: "c önceki sorunun cevabı olmak üzere, birleştirme sonundaki sıralı dizide baştan c. sıradaki eleman nedir?",
    options: ["3", "6", "7", "2", "9"],
    answer: "B",
    explanation: "Sıralı dizi 1 2 3 6 7 9; 4. eleman 6.",
  }),

  // Bağlantılı grup 8 (7–10)
  mcq({
    id: "alg-307",
    groupId: "alg-g8",
    topic: "heap",
    prompt: "2 7 4 9 1 5 dizisine BuildHeap (max-heap) uygulanıyor. Sonuç nedir?",
    options: ["9 7 4 2 1 5", "9 5 7 2 1 4", "7 9 5 2 1 4", "9 7 5 2 1 4", "9 7 5 4 2 1"],
    answer: "D",
    explanation:
      "i = 2: 4 ile 5 → 2 7 5 9 1 4. i = 1: 7 ile 9 → 2 9 5 7 1 4. i = 0: 2 ile 9, sonra 2 ile 7 → 9 7 5 2 1 4.",
  }),
  mcq({
    id: "alg-308",
    groupId: "alg-g8",
    topic: "heap",
    prompt: "Önceki sorudaki heap'e bir kez ExtractMax uygulanıyor. Heap'in yeni hâli nedir?",
    options: ["7 4 5 2 1", "7 5 4 2 1", "4 7 5 2 1", "7 2 5 4 1", "5 4 7 2 1"],
    answer: "A",
    explanation: "4 köke gelir: 4 7 5 2 1. 4 ile 7 yer değiştirir → 7 4 5 2 1.",
  }),
  mcq({
    id: "alg-309",
    groupId: "alg-g8",
    topic: "heap",
    prompt: "Önceki sorudaki heap'te A[1]'in çocukları hangi değerlerdir?",
    options: ["5 ve 2", "4 ve 5", "1 ve 2", "Çocuğu yoktur", "2 ve 1"],
    answer: "E",
    explanation: "A[1] = 4'ün çocukları A[2·1 + 1] = A[3] = 2 ve A[2·1 + 2] = A[4] = 1.",
  }),
  mcq({
    id: "alg-310",
    groupId: "alg-g8",
    topic: "quick",
    prompt:
      "ExtractMax sonrası elde edilen heap dizisine (aynı sırayla) Lomuto bölümlemesi (pivot ilk eleman) uygulanıyor. Sonuç ve pivotun indeksi nedir?",
    options: [
      "1 4 5 2 7, pivot 0. indekste",
      "4 5 2 1 7, pivot 4. indekste",
      "1 4 5 2 7, pivot 4. indekste; bu en kötü bölünmedir",
      "1 2 4 5 7, pivot 4. indekste",
      "7 4 5 2 1, pivot yer değiştirmez",
    ],
    answer: "C",
    explanation:
      "Pivot 7. Bütün elemanlar 7'den küçük olduğu için her biri yerinde kalır, i = 4 olur; sonunda pivot A[0] ile A[4] = 1 yer değiştirir → 1 4 5 2 7. Solda n − 1 eleman var, sağ taraf boş: quicksort'un en kötü bölünmesi.",
  }),

  // -------------------------------------------------------------------------
  // Özetteki "kendini dene" sorularından ve ek sorular
  // -------------------------------------------------------------------------
  mcq({
    id: "alg-401",
    topic: "insertion",
    prompt: "5 1 4 2 8 dizisine insertion sort uygulanıyor. İlk iki yerleştirmeden (key = 1 ve key = 4) sonra dizi nedir?",
    options: ["1 5 4 2 8", "1 4 5 2 8", "1 2 4 5 8", "1 4 2 5 8", "5 1 4 2 8"],
    answer: "B",
    explanation: "key = 1: 1 5 4 2 8. key = 4: 5 sağa kayar → 1 4 5 2 8.",
  }),
  mcq({
    id: "alg-402",
    topic: "quick",
    prompt: "Quicksort pivot olarak hep ilk elemanı seçiyor. 1 2 3 4 5 6 girdisinde süre hangi mertebededir?",
    options: ["Θ(n)", "Θ(n lg n)", "Θ(n²)", "Θ(lg n)", "Θ(2ⁿ)"],
    answer: "C",
    explanation: "Her bölmede pivot en küçük eleman olur, bir taraf boş kalır: T(n) = T(n − 1) + Θ(n) = Θ(n²).",
  }),
  mcq({
    id: "alg-403",
    topic: "heap",
    prompt: "BuildHeap işleminin (sıkı) süresi nedir?",
    options: ["O(lg n)", "O(n)", "O(n lg n)", "O(n²)", "O(1)"],
    answer: "B",
    explanation: "Düğümlerin çoğu alçakta olduğu için toplam iş O(n · Σ h/2ʰ) = O(n). Heap sort ise O(n lg n).",
  }),
  mcq({
    id: "alg-404",
    topic: "heap",
    prompt: "3 9 2 1 4 5 dizisine BuildHeap (max-heap) uygulanınca hangi heap çıkar?",
    options: ["9 3 5 1 4 2", "9 5 4 3 1 2", "9 4 5 1 3 2", "9 4 5 3 1 2", "5 9 4 1 3 2"],
    answer: "C",
    explanation: "i = 2: 2 ile 5 → 3 9 5 1 4 2. i = 1: değişmez. i = 0: 3 ile 9, sonra 3 ile 4 → 9 4 5 1 3 2.",
  }),
  mcq({
    id: "alg-405",
    topic: "heap",
    prompt: "Max-heap A = 16 14 10 8 7 9 3 2 4 1'de (indeks 0'dan) A[8]'in ebeveyni ve A[2]'nin sol çocuğu hangi değerlerdir?",
    options: ["8 ve 9", "7 ve 9", "8 ve 3", "14 ve 9", "2 ve 3"],
    answer: "A",
    explanation: "A[8]'in ebeveyni A[(8 − 1) / 2] = A[3] = 8. A[2]'nin sol çocuğu A[2·2 + 1] = A[5] = 9.",
  }),
  mcq({
    id: "alg-406",
    topic: "dogrusal-siralama",
    prompt: "3 1 3 0 2 dizisine counting sort uygulanıyor (k = 3). Kümülatif sayma dizisi B[0..3] nedir?",
    options: ["1 1 1 2", "1 2 3 5", "0 1 2 3", "1 2 3 4", "2 3 4 5"],
    answer: "B",
    explanation: "Frekans 1 1 1 2, kümülatif 1 2 3 5. Sonuç 0 1 2 3 3.",
  }),
  mcq({
    id: "alg-407",
    topic: "dogrusal-siralama",
    prompt: "31 12 23 11 dizisine radix sort uygulanıyor. Birler basamağına göre ilk geçişten sonra dizi nedir?",
    options: ["11 12 23 31", "31 11 12 23", "11 31 12 23", "12 23 31 11", "31 12 23 11"],
    answer: "B",
    explanation: "Birler basamağı 1 olanlar (31, 11) giriş sırasını korur, sonra 12, sonra 23.",
  }),
  mcq({
    id: "alg-408",
    topic: "yineleme",
    prompt: "T(n) = 2T(n/4) + √n yinelemesinin çözümü nedir?",
    options: ["Θ(√n)", "Θ(√n lg n)", "Θ(n)", "Θ(lg n)", "Θ(n lg n)"],
    answer: "B",
    explanation: "p = log₄ 2 = ½; f(n) = √n = Θ(nᵖ) → Durum 2 → Θ(√n lg n).",
  }),
  mcq({
    id: "alg-409",
    topic: "arama",
    prompt: "1000 elemanlı sıralı bir dizide ikili arama en kötü durumda kaç karşılaştırma yapar?",
    options: ["9", "10", "11", "500", "1000"],
    answer: "B",
    explanation: "⌊lg 1000⌋ + 1 = 9 + 1 = 10.",
  }),
  mcq({
    id: "alg-410",
    topic: "karsilastirma",
    prompt: "Merge sort, heap sort, quicksort ve counting sort arasından hangileri kararlıdır?",
    options: ["Merge ve counting", "Heap ve quick", "Merge ve quick", "Counting ve heap", "Dördü de"],
    answer: "A",
    explanation: "Merge sort eşitlikte soldakini alır, counting sort sondan başa tarar; ikisi de kararlı. Heap ve quick kararsız.",
  }),
  mcq({
    id: "alg-411",
    topic: "karsilastirma",
    prompt: "En kötü durumda O(n lg n) süren ve yerinde (in-place) çalışan algoritma hangisidir?",
    options: ["Merge sort", "Heap sort", "Quicksort", "Counting sort", "Insertion sort"],
    answer: "B",
    explanation: "Heap sort hem O(n lg n) garanti verir hem ek dizi kullanmaz. Merge sort Θ(n) ek bellek ister, quicksort'un en kötüsü Θ(n²).",
  }),
  mcq({
    id: "alg-412",
    topic: "karsilastirma",
    prompt: "Sıralı bir girdi için aşağıdakilerden hangisi doğrudur?",
    options: [
      "Insertion sort için en iyi, ilk eleman pivotlu quicksort için en kötü durumdur.",
      "Quicksort için en iyi, insertion sort için en kötü durumdur.",
      "İkisi için de en iyi durumdur.",
      "İkisi için de en kötü durumdur.",
      "Merge sort için en iyi, heap sort için en kötü durumdur.",
    ],
    answer: "A",
    explanation: "Insertion sort sıralı girdide Θ(n); ilk elemanı pivot alan quicksort ise Θ(n²).",
  }),
  mcq({
    id: "alg-413",
    topic: "yineleme",
    prompt: "T(n) = 4T(n/2) + n³ yinelemesinin çözümü nedir?",
    options: ["Θ(n²)", "Θ(n² lg n)", "Θ(n³)", "Θ(n³ lg n)", "Θ(n⁴)"],
    answer: "C",
    explanation: "p = 2; n³, n²'den polinom kadar büyük ve düzenlilik koşulu sağlanır → Durum 3 → Θ(n³).",
  }),
  mcq({
    id: "alg-414",
    topic: "yineleme",
    prompt: "T(n) = 4T(n/2) + n²/lg n yinelemesi için hangisi doğrudur?",
    options: [
      "Durum 1, Θ(n²)",
      "Durum 2, Θ(n² lg n)",
      "Durum 3, Θ(n²/lg n)",
      "Master teorem uygulanamaz; f(n) ile n² arasındaki fark polinom değildir.",
      "Θ(n lg n)",
    ],
    answer: "D",
    explanation: "n² / (n²/lg n) = lg n; bu fark nᵉ gibi polinom bir fark değildir, temel Master teorem uygulanamaz.",
  }),
  mcq({
    id: "alg-415",
    topic: "yineleme",
    prompt: "Hanoi kuleleri için T(n) = 2T(n − 1) + 1 yinelemesinin çözümü nedir?",
    options: ["Θ(n)", "Θ(n²)", "Θ(n lg n)", "Θ(2ⁿ)", "Θ(lg n)"],
    answer: "D",
    explanation: "Açılınca T(n) = 2ⁿ − 1 bulunur: Θ(2ⁿ). Alt problem n − 1 olduğu için Master teorem kullanılmaz.",
  }),
  mcq({
    id: "alg-416",
    topic: "dongu",
    prompt: "Yukarıdaki döngüde while koşulu kaç kez test edilir?",
    code: `int i = 1;
while (i <= n) {
    i = i + 1;
}`,
    options: ["n − 1", "n", "n + 1", "2n", "lg n"],
    answer: "C",
    explanation: "i = 1..n için koşul doğru çıkar, i = n + 1 iken bir kez daha test edilir ve döngü biter: n + 1.",
  }),
  mcq({
    id: "alg-417",
    topic: "dogrusal-siralama",
    prompt: "Counting sort'un süresi ve uygun olduğu veri için hangisi doğrudur?",
    options: [
      "Θ(n lg n); her türlü veri",
      "Θ(n + k); değer aralığı (k) küçük, negatif olmayan tamsayılar",
      "Θ(n²); neredeyse sıralı veri",
      "Θ(k); ondalıklı sayılar",
      "Θ(lg n); sıralı veri",
    ],
    answer: "B",
    explanation: "Her değeri sayar: Θ(n + k). k çok büyükse (ör. 32 bit sayılar) süre ve bellek k'ya bağlı olur.",
  }),
  mcq({
    id: "alg-418",
    topic: "dogrusal-siralama",
    prompt: "En büyük elemanı 802 olan bir dizi onluk tabanda radix sort ile kaç geçişte sıralanır?",
    options: ["1", "2", "3", "8", "10"],
    answer: "C",
    explanation: "802 üç basamaklı: birler, onlar, yüzler → 3 geçiş.",
  }),
  mcq({
    id: "alg-419",
    topic: "insertion",
    prompt: "1000 elemanlı, zaten sıralı bir dizide insertion sort kaç karşılaştırma yapar?",
    options: ["1", "999", "1000", "≈ 250 000", "499 500"],
    answer: "B",
    explanation: "Her key yalnızca solundakiyle bir kez karşılaştırılır: n − 1 = 999.",
  }),
  mcq({
    id: "alg-420",
    topic: "asimptotik",
    prompt: "O, Ω ve Θ notasyonları için hangisi doğrudur?",
    options: [
      "O alt sınırı, Ω üst sınırı gösterir.",
      "f = Θ(g) ise f = O(g) ve f = Ω(g) olur.",
      "3n + 2 = O(n²) yanlıştır.",
      "Θ yalnızca en kötü durum için kullanılır.",
      "f = O(g) ise g = O(f) olmak zorundadır.",
    ],
    answer: "B",
    explanation: "Θ(g) = O(g) ∩ Ω(g). O üst sınırdır ve sıkı olmak zorunda değildir (3n + 2 = O(n²) doğrudur).",
  }),
];
