import type { McqQuestion, QuestionGroup } from "../lib/types";
import { mcq as make, spreadAnswer } from "./helpers.ts";

// Algoritma: doğrudan hocanın slaytlarındaki örneklerden yazılan sorular
// (2–3, 5, 6 ve 8. hafta). Kodlar slaytlardaki Java sürümleridir; iz sürme
// sonuçları Java'da çalıştırılarak kontrol edildi. Doğru şık ilk sırada
// yazılır, spreadAnswer onu sabit bir yere taşır.

const mcq = (q: Parameters<typeof make>[1]) => spreadAnswer(make("algoritma", q));

const IKILI_ARAMA = `static int ikiliArama(int[] A, int x) {
    int sol = 0;
    int sag = A.length - 1;
    while (sol <= sag) {
        int orta = sol + (sag - sol) / 2;
        if (A[orta] == x) {
            return orta;
        } else if (A[orta] < x) {
            sol = orta + 1;
        } else {
            sag = orta - 1;
        }
    }
    return -1;
}

int[] A = {2, 5, 8, 12, 16, 23, 38, 45, 56, 67, 72, 81, 89, 94, 99};`;

const INSERTION = `static void insertionSort(int[] A) {
    for (int j = 1; j < A.length; j++) {
        int key = A[j];
        int i = j - 1;
        while (i >= 0 && A[i] > key) {
            A[i + 1] = A[i];
            i = i - 1;
        }
        A[i + 1] = key;
    }
}`;

const PARTITION = `// Slayttaki Lomuto bölümlemesi: pivot ilk eleman
static int partition(int[] A, int p, int r) {
    int x = A[p];
    int i = p;
    for (int j = p + 1; j <= r; j++) {
        if (A[j] <= x) {
            i = i + 1;
            int gecici = A[i];
            A[i] = A[j];
            A[j] = gecici;
        }
    }
    int gecici = A[p];
    A[p] = A[i];
    A[i] = gecici;
    return i;
}

static void quickSort(int[] A, int p, int r) {
    if (p < r) {
        int q = partition(A, p, r);
        quickSort(A, p, q - 1);
        quickSort(A, q + 1, r);
    }
}`;

const MAX_HEAPIFY = `static void maxHeapify(int[] A, int i, int n) {
    int sol = 2 * i + 1;
    int sag = 2 * i + 2;
    int enBuyuk = i;
    if (sol < n && A[sol] > A[enBuyuk]) {
        enBuyuk = sol;
    }
    if (sag < n && A[sag] > A[enBuyuk]) {
        enBuyuk = sag;
    }
    if (enBuyuk != i) {
        int gecici = A[i];
        A[i] = A[enBuyuk];
        A[enBuyuk] = gecici;
        maxHeapify(A, enBuyuk, n);
    }
}

static void buildMaxHeap(int[] A) {
    for (int i = A.length / 2 - 1; i >= 0; i--) {
        maxHeapify(A, i, A.length);
    }
}`;

export const algoritmaSlaytGroups: QuestionGroup[] = [
  {
    id: "alg-g16",
    course: "algoritma",
    linked: false,
    title: "Verilen algoritma: insertionSort",
    intro: "Slayttaki Java kodu. Beş soruyu bu koda göre cevapla (sınavdaki “bir algoritma verip 5 soru” formatı).",
    code: INSERTION,
  },
  {
    id: "alg-g17",
    course: "algoritma",
    linked: false,
    title: "Verilen algoritma: partition ve quickSort",
    intro: "Slayttaki Java kodu. Beş soruyu bu koda göre cevapla.",
    code: PARTITION,
  },
  {
    id: "alg-g18",
    course: "algoritma",
    linked: true,
    title: "Slayt örneği: heap işlemleri",
    intro: "Slayttaki heap örneği. Her soru bir öncekinin sonucunu kullanır. İndeksler 0'dan başlar.",
    code: MAX_HEAPIFY,
  },
];

export const algoritmaSlaytQuestions: McqQuestion[] = [
  // --- Verilen algoritma: insertionSort -----------------------------------
  mcq({
    id: "alg-801",
    groupId: "alg-g16",
    topic: "insertion",
    prompt: "8 2 4 9 3 6 dizisi bu metotla sıralanıyor. j = 4 adımı bittiğinde dizi nedir?",
    options: ["2 3 4 8 9 6", "2 4 8 9 3 6", "2 3 4 6 8 9", "2 4 3 8 9 6", "2 3 8 4 9 6"],
    answer: "A",
    explanation: "j = 1: 2 8 4 9 3 6. j = 2: 2 4 8 9 3 6. j = 3: 9 yerinde. j = 4: key = 3, 9, 8 ve 4 sağa kayar → 2 3 4 8 9 6.",
  }),
  mcq({
    id: "alg-802",
    groupId: "alg-g16",
    topic: "insertion",
    prompt: "30 10 40 20 dizisi sıralanırken toplam kaç kaydırma (A[i + 1] = A[i]) yapılır ve while koşulu kaç kez test edilir?",
    options: ["3 kaydırma, 6 test", "3 kaydırma, 3 test", "6 kaydırma, 6 test", "2 kaydırma, 5 test", "3 kaydırma, 9 test"],
    answer: "A",
    explanation: "key = 10: 1 kaydırma, 2 test. key = 40: kaydırma yok, 1 test. key = 20: 2 kaydırma, 3 test. Toplam 3 kaydırma, 2 + 1 + 3 = 6 test.",
  }),
  mcq({
    id: "alg-803",
    groupId: "alg-g16",
    topic: "durum",
    prompt: "Bu metot için en iyi ve en kötü durum hangisidir?",
    options: [
      "En iyi: sıralı dizi, Θ(n). En kötü: ters sıralı dizi, Θ(n²).",
      "En iyi: ters sıralı dizi, Θ(n). En kötü: sıralı dizi, Θ(n²).",
      "Her durumda Θ(n²).",
      "En iyi: Θ(n lg n). En kötü: Θ(n²).",
      "En iyi: sıralı dizi, Θ(1). En kötü: Θ(n).",
    ],
    answer: "A",
    explanation: "Sıralı dizide while koşulu her key için bir kez yanlış çıkar. Ters sıralıda her key en başa kadar kayar: 1 + 2 + … + (n − 1) = n(n − 1)/2.",
  }),
  mcq({
    id: "alg-804",
    groupId: "alg-g16",
    topic: "karsilastirma",
    prompt: "while koşulundaki A[i] > key yerine A[i] >= key yazılsaydı ne olurdu?",
    options: [
      "Dizi yine sıralanır ama eşit elemanların sırası bozulabilir; algoritma kararlı olmaz.",
      "Dizi hiç sıralanmaz.",
      "Sonsuz döngüye girer.",
      "Hiçbir şey değişmez, algoritma yine kararlıdır.",
      "Dizi büyükten küçüğe sıralanır.",
    ],
    answer: "A",
    explanation: "Katı > ile eşit bir eleman key'in önünde kalır, giriş sırası korunur. >= ile eşitler de kaydırılır ve sıraları değişir.",
  }),
  mcq({
    id: "alg-805",
    groupId: "alg-g16",
    topic: "karsilastirma",
    prompt: "Bu metot için hangisi doğrudur?",
    options: [
      "Yerinde (in-place) çalışır, ek bellek O(1)'dir ve ortalama durumda yaklaşık n²/4 kaydırma yapar.",
      "Θ(n) ek dizi kullanır.",
      "Böl ve fethet stratejisiyle çalışır.",
      "Ortalama durumda Θ(n lg n) sürer.",
      "Yalnızca sıralı dizilerde çalışır.",
    ],
    answer: "A",
    explanation: "Yalnızca key, i ve j değişkenleri kullanılır. Rastgele girdide her key sıralı kısmın ortalama yarısı kadar kayar: Θ(n²).",
  }),

  // --- Verilen algoritma: partition ve quickSort ---------------------------
  mcq({
    id: "alg-811",
    groupId: "alg-g17",
    topic: "quick",
    prompt: "6 10 13 5 8 3 2 11 dizisi için partition(A, 0, 7) bir kez çağrılıyor. Çağrıdan sonra dizi nedir?",
    options: [
      "2 5 3 6 8 13 10 11",
      "5 3 2 6 10 13 8 11",
      "2 3 5 6 8 10 11 13",
      "6 5 3 2 8 13 10 11",
      "3 5 2 6 8 13 10 11",
    ],
    answer: "A",
    explanation:
      "Pivot 6, i = 0. 5 ≤ 6: i = 1, 10 ile 5 yer değiştirir. 3 ≤ 6: i = 2, 13 ile 3. 2 ≤ 6: i = 3, 10 ile 2 → 6 5 3 2 8 13 10 11. Sonunda A[0] ile A[3] yer değiştirir → 2 5 3 6 8 13 10 11.",
  }),
  mcq({
    id: "alg-812",
    groupId: "alg-g17",
    topic: "quick",
    prompt: "Önceki çağrıda partition hangi değeri döndürür ve quickSort sonra hangi iki çağrıyı yapar?",
    options: [
      "3; quickSort(A, 0, 2) ve quickSort(A, 4, 7)",
      "4; quickSort(A, 0, 3) ve quickSort(A, 5, 7)",
      "6; quickSort(A, 0, 5) ve quickSort(A, 7, 7)",
      "3; quickSort(A, 0, 3) ve quickSort(A, 3, 7)",
      "0; quickSort(A, 1, 7)",
    ],
    answer: "A",
    explanation: "Pivot 6, 3. indekse yerleşti ve bir daha yer değiştirmez. Solunda 2 5 3, sağında 8 13 10 11 ayrı ayrı sıralanır.",
  }),
  mcq({
    id: "alg-813",
    groupId: "alg-g17",
    topic: "quick",
    prompt: "Bu quickSort için en kötü durum hangi girdide oluşur ve süresi nedir?",
    options: [
      "Dizi zaten sıralıyken (ya da ters sıralıyken); pivot hep en uçta kalır, Θ(n²).",
      "Rastgele dizide, Θ(n²).",
      "Bütün elemanlar farklıyken, Θ(n lg n).",
      "Dizi sıralıyken, Θ(n).",
      "En kötü durum yoktur, her zaman Θ(n lg n).",
    ],
    answer: "A",
    explanation: "Pivot ilk eleman olduğu için sıralı girdide her bölmede bir taraf boş kalır: T(n) = T(n − 1) + Θ(n) = Θ(n²).",
  }),
  mcq({
    id: "alg-814",
    groupId: "alg-g17",
    topic: "quick",
    prompt: "Bölmeler her seferinde 1/10'a 9/10 oranında olsaydı quickSort'un süresi ne olurdu?",
    options: ["Θ(n lg n)", "Θ(n²)", "Θ(n)", "Θ(n lg² n)", "Θ(2ⁿ)"],
    answer: "A",
    explanation: "Ağacın derinliği log₁₀/₉ n olur, yani yine lg n mertebesinde; her düzeyde en çok n iş yapılır.",
  }),
  mcq({
    id: "alg-815",
    groupId: "alg-g17",
    topic: "karsilastirma",
    prompt: "Bu quickSort için hangisi doğrudur?",
    options: [
      "Yerinde çalışır ama kararlı değildir; pivot rastgele seçilirse beklenen süre O(n lg n) olur.",
      "Kararlıdır ve Θ(n) ek bellek ister.",
      "Her durumda Θ(n lg n) sürer.",
      "Merge sort gibi iki sıralı diziyi birleştirir.",
      "Yalnızca tam sayıların aralığı küçükse çalışır.",
    ],
    answer: "A",
    explanation: "Takaslar uzak elemanları yer değiştirdiği için eşitlerin sırası bozulabilir. Rastgele pivot, sıralı girdinin kötü durumunu önler.",
  }),

  // --- Heap: slayt örneği (bağlantılı) -------------------------------------
  mcq({
    id: "alg-821",
    groupId: "alg-g18",
    topic: "heap",
    prompt: "A = 4 1 3 2 16 9 10 14 8 7 dizisine buildMaxHeap uygulanıyor. Sonuç nedir?",
    options: [
      "16 14 10 8 7 9 3 2 4 1",
      "16 14 10 4 7 9 3 2 8 1",
      "16 10 14 8 7 9 3 2 4 1",
      "16 14 9 8 7 10 3 2 4 1",
      "14 16 10 8 7 9 3 2 4 1",
    ],
    answer: "A",
    explanation: "i = 4'ten 0'a maxHeapify çağrılır. Örneğin i = 1'de 1, önce 16 ile sonra 7 ile yer değiştirir; i = 0'da 4, 16, 14 ve 8 ile yer değiştirerek aşağı iner.",
  }),
  mcq({
    id: "alg-822",
    groupId: "alg-g18",
    topic: "heap",
    prompt: "Önceki sorudaki heap'e 15 ekleniyor (sona konur, ebeveyninden büyük oldukça yukarı çıkar). Yeni heap nedir?",
    options: [
      "16 15 10 8 14 9 3 2 4 1 7",
      "16 14 10 8 15 9 3 2 4 1 7",
      "16 15 14 10 9 8 7 4 3 2 1",
      "15 16 10 8 14 9 3 2 4 1 7",
      "16 14 15 8 7 9 3 2 4 1 10",
    ],
    answer: "A",
    explanation: "15, A[10]'a konur. Ebeveyni A[4] = 7 ile, sonra A[1] = 14 ile yer değiştirir; A[0] = 16'dan küçük olduğu için durur.",
  }),
  mcq({
    id: "alg-823",
    groupId: "alg-g18",
    topic: "heap",
    prompt: "15 eklenmeden önceki heap'e (16 14 10 8 7 9 3 2 4 1) bir kez ExtractMax uygulanıyor. Yeni heap nedir?",
    options: ["14 8 10 4 7 9 3 2 1", "14 10 8 4 7 9 3 2 1", "14 8 10 7 4 9 3 2 1", "10 14 8 4 7 9 3 2 1", "14 8 9 4 7 10 3 2 1"],
    answer: "A",
    explanation: "16 çıkar, son eleman 1 köke gelir. maxHeapify(A, 0, 9): 1 önce 14 ile, sonra 8 ile, sonra 4 ile yer değiştirir → 14 8 10 4 7 9 3 2 1.",
  }),
  mcq({
    id: "alg-824",
    groupId: "alg-g18",
    topic: "heap",
    prompt: "ExtractMax sonrasında elde edilen 9 elemanlı heap'in yüksekliği kaçtır?",
    options: ["3", "2", "4", "9", "1"],
    answer: "A",
    explanation: "n elemanlı heap'in yüksekliği ⌊lg n⌋: ⌊lg 9⌋ = 3.",
  }),

  // --- Tekil slayt soruları -------------------------------------------------
  mcq({
    id: "alg-831",
    topic: "arama",
    prompt: "Yukarıdaki dizide ikiliArama(A, 72) çağrılıyor. orta sırasıyla hangi indeksleri alır?",
    code: IKILI_ARAMA,
    options: ["7, 11, 9, 10", "7, 11, 10", "7, 3, 5, 6", "8, 12, 10", "7, 10"],
    answer: "A",
    explanation: "sol = 0, sag = 14 → orta 7 (45 < 72). sol = 8 → orta 11 (81 > 72). sag = 10 → orta 9 (67 < 72). sol = 10 → orta 10, A[10] = 72 bulundu: 4 karşılaştırma.",
  }),
  mcq({
    id: "alg-832",
    topic: "arama",
    prompt: "Aynı dizide ikiliArama(A, 40) çağrılınca kaç kez A[orta] ile karşılaştırma yapılır ve metot ne döndürür?",
    code: IKILI_ARAMA,
    options: ["4 karşılaştırma, -1", "3 karşılaştırma, -1", "4 karşılaştırma, 7", "15 karşılaştırma, -1", "5 karşılaştırma, 6"],
    answer: "A",
    explanation: "orta 7 (45 > 40), 3 (12 < 40), 5 (23 < 40), 6 (38 < 40); sonra sol > sag olur ve -1 döner. 15 eleman için en çok ⌊lg 15⌋ + 1 = 4.",
  }),
  mcq({
    id: "alg-833",
    topic: "dongu",
    prompt: "Yukarıdaki kod n = 6 için çalışınca x kaç olur?",
    code: `int x = 0;
for (int i = 0; i < n; i++) {
    for (int j = 0; j < i; j++) {
        x = x + 1;
    }
}`,
    options: ["15", "21", "36", "30", "6"],
    answer: "A",
    explanation: "İç döngü i = 0, 1, …, 5 için 0 + 1 + 2 + 3 + 4 + 5 kez döner: n(n − 1)/2 = 15. Süre Θ(n²).",
  }),
  mcq({
    id: "alg-834",
    topic: "asimptotik",
    prompt: "3n² + 2n + 5 = O(n²) olduğunu göstermek için hangi c ve n₀ çifti tanımı sağlar (n ≥ n₀ için 3n² + 2n + 5 ≤ c·n²)?",
    options: ["c = 10, n₀ = 1", "c = 3, n₀ = 1", "c = 4, n₀ = 1", "c = 5, n₀ = 1", "c = 1, n₀ = 100"],
    answer: "A",
    explanation: "n ≥ 1 için 2n ≤ 2n² ve 5 ≤ 5n², toplam 3n² + 2n² + 5n² = 10n². c = 3, 4 ve 5 için n = 1'de 10 > c olur.",
  }),
  mcq({
    id: "alg-835",
    topic: "asimptotik",
    prompt: "Aşağıdaki büyüme sıralamalarından hangisi doğrudur (küçükten büyüğe)?",
    options: ["2ⁿ < 10ⁿ < n! < nⁿ", "n! < 2ⁿ < 10ⁿ < nⁿ", "2ⁿ < n! < 10ⁿ < nⁿ", "10ⁿ < 2ⁿ < nⁿ < n!", "nⁿ < n! < 10ⁿ < 2ⁿ"],
    answer: "A",
    explanation: "Slayttaki sıra: 1 < lg n < n < n lg n < n² < n³ < 2ⁿ < 10ⁿ < n! < nⁿ.",
  }),
  mcq({
    id: "alg-836",
    topic: "mantik",
    prompt: "Aşağıdakilerden hangisi bir algoritmanın temel özelliklerinden biri değildir?",
    options: ["Özyinelemeli olması", "Belirlilik (her adım açık)", "Sonluluk (sonlu adımda biter)", "Etkinlik (adımlar yapılabilir)", "Giriş ve çıkış"],
    answer: "A",
    explanation: "Slayttaki beş özellik: giriş, çıkış, belirlilik, sonluluk ve etkinlik. Özyineleme bir tasarım yoludur, şart değildir.",
  }),
  mcq({
    id: "alg-837",
    topic: "merge",
    prompt: "Merge sort'un birleştirme adımında L = 2 7 13 20 ve R = 1 9 11 12 birleştiriliyor. R dizisi bittiği anda L'de hangi elemanlar kalmıştır?",
    options: ["13 20", "20", "7 13 20", "12 13 20", "Hiçbiri, ikisi aynı anda biter"],
    answer: "A",
    explanation: "Sırayla 1, 2, 7, 9, 11, 12 yazılır; R biter. L'de kalan 13 ve 20 karşılaştırmasız sona kopyalanır: 1 2 7 9 11 12 13 20.",
  }),
  mcq({
    id: "alg-838",
    topic: "yineleme",
    prompt: "T(n) = 2T(n/2) + n lg n yinelemesinin çözümü nedir?",
    options: ["Θ(n lg² n)", "Θ(n lg n)", "Θ(n²)", "Θ(n)", "Master teorem hiçbir biçimde uygulanamaz"],
    answer: "A",
    explanation: "p = lg 2 = 1, f(n) = n¹ · lg n. Genişletilmiş durum 2: f(n) = Θ(nᵖ lgᵏ n) ise T(n) = Θ(nᵖ lgᵏ⁺¹ n) → Θ(n lg² n).",
  }),
  mcq({
    id: "alg-839",
    topic: "yineleme",
    prompt: "tₙ = tₙ₋₁ + 2tₙ₋₂, t₀ = 2, t₁ = 7 yinelemesinde t₃ kaçtır? (Kapalı biçim: tₙ = 3·2ⁿ − (−1)ⁿ)",
    options: ["25", "23", "11", "19", "47"],
    answer: "A",
    explanation: "t₂ = 7 + 2·2 = 11, t₃ = 11 + 2·7 = 25. Kapalı biçimle: 3·8 − (−1) = 25.",
  }),
  mcq({
    id: "alg-840",
    topic: "yineleme",
    prompt: "Yukarıdaki böl ve fethet üs alma metodunun çalışma süresi nedir?",
    code: `static long us(long a, int n) {
    if (n == 0) {
        return 1;
    }
    long yarim = us(a, n / 2);
    if (n % 2 == 0) {
        return yarim * yarim;
    }
    return yarim * yarim * a;
}`,
    options: ["Θ(lg n)", "Θ(n)", "Θ(n lg n)", "Θ(n²)", "Θ(1)"],
    answer: "A",
    explanation: "Her çağrı tek bir alt çağrı yapar ve n yarıya iner: T(n) = T(n/2) + Θ(1) = Θ(lg n). Döngüyle n − 1 çarpma gerekirdi.",
  }),
  mcq({
    id: "alg-841",
    topic: "heap",
    prompt: "A = 16 4 10 14 7 9 3 2 8 1 dizisinde maxHeapify(A, 1, 10) çağrılıyor. Sonuç nedir?",
    code: MAX_HEAPIFY,
    options: [
      "16 14 10 8 7 9 3 2 4 1",
      "16 14 10 4 7 9 3 2 8 1",
      "16 10 4 14 7 9 3 2 8 1",
      "16 14 10 8 7 9 3 4 2 1",
      "14 16 10 8 7 9 3 2 4 1",
    ],
    answer: "A",
    explanation: "A[1] = 4, çocukları 14 ve 7: 14 ile yer değiştirir. A[3] = 4, çocukları 2 ve 8: 8 ile yer değiştirir. 4 yaprağa iner.",
  }),
  mcq({
    id: "alg-842",
    topic: "dogrusal-siralama",
    prompt: "A = 4 2 2 8 3 3 1 dizisine counting sort uygulanıyor (k = 8). Kümülatif sayma dizisi B[0..8] nedir?",
    options: [
      "0 1 3 5 6 6 6 6 7",
      "0 1 2 2 1 0 0 0 1",
      "1 3 5 6 6 6 6 7 7",
      "0 1 3 5 6 7 7 7 7",
      "0 2 4 5 6 6 6 6 7",
    ],
    answer: "A",
    explanation: "Frekans: 1 bir, 2 iki, 3 iki, 4 bir, 8 bir kez. Kümülatif toplam 0 1 3 5 6 6 6 6 7. Sonuç 1 2 2 3 3 4 8.",
  }),
  mcq({
    id: "alg-843",
    topic: "dogrusal-siralama",
    prompt: "105 102 108 102 110 105 101 dizisini counting sort ile sıralarken değerlerden en küçüğü (101) çıkarılırsa (offset) sayma dizisinin boyu kaç olur?",
    options: ["10", "111", "7", "9", "11"],
    answer: "A",
    explanation: "Değerler 0..9 aralığına iner (110 − 101 = 9), sayma dizisi 10 hücre. Offset olmadan 111 hücre gerekirdi.",
  }),
  mcq({
    id: "alg-844",
    topic: "dogrusal-siralama",
    prompt: "329 457 657 839 436 720 355 dizisine radix sort uygulanıyor. İkinci geçişten (onlar basamağı) sonra dizi nedir?",
    options: [
      "720 329 436 839 355 457 657",
      "720 355 436 457 657 329 839",
      "329 355 436 457 657 720 839",
      "720 329 839 436 355 457 657",
      "329 720 436 839 355 457 657",
    ],
    answer: "A",
    explanation: "1. geçiş (birler): 720 355 436 457 657 329 839. 2. geçiş (onlar, kararlı): 720 329 436 839 355 457 657.",
  }),
  mcq({
    id: "alg-845",
    topic: "dogrusal-siralama",
    prompt: "53 89 150 36 633 233 7 dizisine radix sort uygulanıyor. İkinci geçişten sonra dizi nedir?",
    options: [
      "7 633 233 36 150 53 89",
      "150 53 633 233 36 7 89",
      "7 36 53 89 150 233 633",
      "7 233 633 36 53 150 89",
      "633 233 36 7 150 53 89",
    ],
    answer: "A",
    explanation: "1. geçiş: 150 53 633 233 36 7 89. 2. geçiş onlar basamağı: 0 (7), 3 (633, 233, 36), 5 (150, 53), 8 (89).",
  }),
];
