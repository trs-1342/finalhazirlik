import type { McqQuestion, QuestionGroup } from "../lib/types";
import { mcq as make } from "./helpers.ts";

// Algoritma: sınav notlarına göre eklenen konular.
// - Hoca bir algoritma verip üzerine 5 soru soracak → "verilen algoritma" grupları
// - Koddan en iyi / en kötü durum, hangi sıralama kullanıldı
// - Graf (yönlü/yönsüz, simple), BFS, DFS; yönsüz grafın gösteriminin mantığı
// - Hash, counting sort, max/min heap, günlük hayattan algoritma mantığı
// İz sürme cevapları kodla hesaplanarak kontrol edildi.

// Bu dosyada sorular doğru şık hep ilk sırada yazıldı (okuması kolay olsun
// diye). spread() doğru şıkkı id'ye göre sabit bir yere taşır; böylece
// kâğıtta cevaplar A'da toplanmaz ve her derlemede aynı kalır.
function spread(q: McqQuestion): McqQuestion {
  let h = 0;
  for (const ch of q.id) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const target = h % q.options.length;
  const options = [...q.options];
  [options[q.answer], options[target]] = [options[target], options[q.answer]];
  return { ...q, options, answer: target };
}
const mcq = (q: Parameters<typeof make>[1]) => spread(make("algoritma", q));
// Şık sırası yazıldığı gibi kalan sorular.
const mcqAsIs = (q: Parameters<typeof make>[1]) => make("algoritma", q);

const GRAPH2 = `Yönsüz graf
Kenarlar: A–B, A–C, B–D, C–D, D–E
(Komşular alfabetik sırayla ziyaret edilir.)`;

const BUBBLE = `static void algo(int[] A) {
    int n = A.length;
    for (int i = 1; i <= n - 1; i++) {
        boolean degisti = false;
        for (int j = 0; j < n - i; j++) {
            if (A[j] > A[j + 1]) {
                int gecici = A[j];
                A[j] = A[j + 1];
                A[j + 1] = gecici;
                degisti = true;
            }
        }
        if (!degisti) {
            return;
        }
    }
}`;

const COUNTING = `// A: giriş, B: sayma dizisi, C: çıkış (slayttaki adlar)
static int[] say(int[] A, int k) {
    int n = A.length;
    int[] B = new int[k + 1];
    int[] C = new int[n];
    for (int j = 0; j < n; j++) {
        B[A[j]]++;
    }
    for (int i = 1; i <= k; i++) {
        B[i] = B[i] + B[i - 1];
    }
    for (int j = n - 1; j >= 0; j--) {
        C[B[A[j]] - 1] = A[j];
        B[A[j]]--;
    }
    return C;
}

int[] A = {2, 5, 3, 0, 2, 3, 0, 3};
int[] sonuc = say(A, 5);`;

const GRAPH = `Düğümler: A, B, C, D, E, F
Kenarlar: A–B, A–C, B–D, C–D, C–E, D–F
(Komşular alfabetik sırayla ziyaret edilir.)`;

const HASH = `Tablo boyutu m = 7, h(k) = k mod 7
Çakışmada doğrusal yoklama (linear probing): bir sonraki hücreye bak.
Sırayla eklenen anahtarlar: 15, 22, 8, 3, 29`;

export const algoritmaEkGroups: QuestionGroup[] = [
  {
    id: "alg-g9",
    course: "algoritma",
    linked: false,
    title: "Verilen algoritma: algo metodu",
    intro: "Aşağıdaki Java metodunu incele ve beş soruyu cevapla (sınavdaki “bir algoritma verip 5 soru” formatı).",
    code: BUBBLE,
  },
  {
    id: "alg-g10",
    course: "algoritma",
    linked: true,
    title: "Verilen algoritma: say metodu",
    intro: "Aşağıdaki Java metodunu verilen girdi için adım adım izle. Sorular sırayla birbirinin üzerine kurulu.",
    code: COUNTING,
  },
  {
    id: "alg-g11",
    course: "algoritma",
    linked: false,
    title: "Verilen graf",
    intro: "Aşağıdaki graf için beş soruyu cevapla.",
    code: GRAPH,
  },
  {
    id: "alg-g13",
    course: "algoritma",
    linked: false,
    title: "Graf üzerinde BFS ve DFS",
    intro: "İki soru da aşağıdaki grafla ilgili.",
    code: GRAPH2,
  },
  {
    id: "alg-g14",
    course: "algoritma",
    linked: true,
    title: "Graf: derece → BFS → DFS → simple",
    intro: "Bir sorunun cevabı sonraki sorunun girdisidir.",
    code: GRAPH2,
  },
  {
    id: "alg-g15",
    course: "algoritma",
    linked: true,
    title: "Döngü sayma ve hash",
    intro: "Döngünün cevabı hash tablosunun boyu olur.",
  },
  {
    id: "alg-g12",
    course: "algoritma",
    linked: true,
    title: "Hash tablosu",
    intro: "Anahtarları sırayla tabloya ekle; her soru bir öncekinin bıraktığı tabloyu kullanır.",
    code: HASH,
  },
];

export const algoritmaEkQuestions: McqQuestion[] = [
  // -------------------------------------------------------------------------
  // Verilen algoritma: algo (bubble sort, erken çıkışlı)
  // -------------------------------------------------------------------------
  mcq({
    id: "alg-501",
    groupId: "alg-g9",
    topic: "mantik",
    prompt: "algo metodu ne yapar?",
    options: [
      "Diziyi küçükten büyüğe sıralar (bubble sort).",
      "Dizideki en büyük elemanı bulur ama sıralamaz.",
      "Diziyi büyükten küçüğe sıralar.",
      "Dizide ikili arama yapar.",
      "Diziyi ters çevirir.",
    ],
    answer: "A",
    explanation: "Yan yana iki eleman yanlış sıradaysa yer değiştirir; her turda en büyük eleman sona “kabarcık” gibi çıkar.",
  }),
  mcq({
    id: "alg-502",
    groupId: "alg-g9",
    topic: "mantik",
    prompt: "A = 5 1 4 2 8 için ilk dış tur (i = 1) bitince dizi nedir?",
    options: ["1 4 2 5 8", "1 2 4 5 8", "1 5 4 2 8", "1 4 5 2 8", "5 1 4 2 8"],
    answer: "A",
    explanation: "5>1 → 1 5 4 2 8; 5>4 → 1 4 5 2 8; 5>2 → 1 4 2 5 8; 5<8 değişmez.",
  }),
  mcq({
    id: "alg-503",
    groupId: "alg-g9",
    topic: "durum",
    prompt: "algo için en iyi durum hangi girdide oluşur ve süresi nedir?",
    options: [
      "Dizi zaten sıralıyken; ilk turda hiç değişim olmaz, n − 1 karşılaştırma: Θ(n).",
      "Dizi ters sıralıyken; Θ(n).",
      "Her girdide Θ(n²); erken çıkış süreyi değiştirmez.",
      "Dizi tek elemanlıyken; Θ(lg n).",
      "Rastgele dizide; Θ(n lg n).",
    ],
    answer: "A",
    explanation: "degisti bayrağı ilk turda false kalırsa algoritma hemen biter: tek tur, n − 1 karşılaştırma.",
  }),
  mcq({
    id: "alg-504",
    groupId: "alg-g9",
    topic: "durum",
    prompt: "algo için en kötü durum hangisidir?",
    options: [
      "Ters sıralı dizi; n(n − 1)/2 karşılaştırma, Θ(n²).",
      "Sıralı dizi; Θ(n²).",
      "Ters sıralı dizi; Θ(n lg n).",
      "Bütün elemanlar eşit; Θ(n²).",
      "En kötü durum yoktur, hep Θ(n).",
    ],
    answer: "A",
    explanation: "Ters sıralı dizide her turda değişim olur, erken çıkış hiç çalışmaz: (n − 1) + (n − 2) + … + 1.",
  }),
  mcq({
    id: "alg-505",
    groupId: "alg-g9",
    topic: "karsilastirma",
    prompt: "algo için hangisi doğrudur?",
    options: [
      "Kararlıdır ve yerinde çalışır; A[j] > A[j + 1] yerine A[j] >= A[j + 1] yazılsaydı kararlılık bozulurdu.",
      "Kararsızdır çünkü eşit elemanları yer değiştirir.",
      "Ek dizi kullandığı için yerinde değildir.",
      "Kararlıdır ama Θ(n) ek bellek ister.",
      "Sadece tam sayılarda çalışır.",
    ],
    answer: "A",
    explanation: "Katı > yalnızca gerçekten büyük olanı kaydırır, eşitlerin sırası korunur. Takas dizinin içinde yapılır.",
  }),

  // -------------------------------------------------------------------------
  // Verilen algoritma: say (counting sort)
  // -------------------------------------------------------------------------
  mcq({
    id: "alg-511",
    groupId: "alg-g10",
    topic: "dogrusal-siralama",
    prompt: "say metodu hangi sıralama algoritmasıdır?",
    options: ["Counting sort", "Radix sort", "Merge sort", "Heap sort", "Insertion sort"],
    answer: "A",
    explanation: "Karşılaştırma yapmaz; her değerin kaç kez geçtiğini B dizisinde sayar.",
  }),
  mcq({
    id: "alg-512",
    groupId: "alg-g10",
    topic: "dogrusal-siralama",
    prompt: "İlk döngü bitince B[0..5] (frekanslar) nedir?",
    options: ["2 0 2 3 0 1", "2 2 4 7 7 8", "0 2 2 3 0 1", "2 0 3 2 0 1", "1 0 2 3 0 2"],
    answer: "A",
    explanation: "0 iki kez, 2 iki kez, 3 üç kez, 5 bir kez geçiyor; 1 ve 4 hiç yok.",
  }),
  mcq({
    id: "alg-513",
    groupId: "alg-g10",
    topic: "dogrusal-siralama",
    prompt: "İkinci döngü bitince B[0..5] (kümülatif) nedir?",
    options: ["2 2 4 7 7 8", "2 0 2 3 0 1", "2 2 4 7 8 8", "0 2 2 4 7 7", "2 4 6 9 9 10"],
    answer: "A",
    explanation: "Her hücreye kendinden öncekilerin toplamı eklenir: 2, 2+0, 2+2, 4+3, 7+0, 7+1.",
  }),
  mcq({
    id: "alg-514",
    groupId: "alg-g10",
    topic: "dogrusal-siralama",
    prompt: "Son döngüde ilk işlenen eleman A[7] = 3'tür. C dizisinin hangi indeksine yazılır?",
    options: ["6", "7", "3", "4", "5"],
    answer: "A",
    explanation: "Kümülatif B[3] = 7 → C[7 − 1] = C[6]. Sonra B[3] 6 olur.",
  }),
  mcq({
    id: "alg-515",
    groupId: "alg-g10",
    topic: "dogrusal-siralama",
    prompt: "say metodunun süresi nedir ve son döngü neden sondan başa doğru gider?",
    options: [
      "Θ(n + k); eşit değerlerin giriş sırası korunsun (kararlılık) diye.",
      "Θ(n lg n); daha hızlı olsun diye.",
      "Θ(n²); C dizisi taşmasın diye.",
      "Θ(k); B dizisi bozulmasın diye.",
      "Θ(n + k); sıranın önemi yoktur.",
    ],
    answer: "A",
    explanation: "İki döngü n, bir döngü k kez döner. Sondan başa tarama aynı değerlerin sırasını korur; radix sort bu kararlılığa dayanır.",
  }),

  // -------------------------------------------------------------------------
  // Verilen graf
  // -------------------------------------------------------------------------
  mcq({
    id: "alg-521",
    groupId: "alg-g11",
    topic: "graf",
    prompt: "Bu graf için hangisi doğrudur?",
    options: [
      "Yönsüzdür ve simple graftır (döngü ve paralel kenar yok).",
      "Yönlüdür, çünkü kenarlar harf sırasıyla yazılmış.",
      "Yönsüzdür ama simple değildir.",
      "Yönlüdür ve simple değildir.",
      "Ağaçtır, çünkü döngü yoktur.",
    ],
    answer: "A",
    explanation: "Kenarlar A–B gibi yönsüz yazılmış; hiçbir düğüm kendine bağlı değil ve aynı iki düğüm arasında birden fazla kenar yok. A–C–D–B–A bir döngü oluşturduğu için ağaç da değildir.",
  }),
  mcq({
    id: "alg-522",
    groupId: "alg-g11",
    topic: "graf",
    prompt: "D düğümünün derecesi ve bütün düğümlerin derece toplamı nedir?",
    options: ["3 ve 12", "2 ve 6", "3 ve 6", "4 ve 12", "3 ve 10"],
    answer: "A",
    explanation: "D'nin komşuları B, C, F → derece 3. Yönsüz grafta her kenar iki dereceye sayılır: 2 · 6 = 12.",
  }),
  mcq({
    id: "alg-523",
    groupId: "alg-g11",
    topic: "graf",
    prompt: "A'dan başlayan BFS (genişlik öncelikli arama) düğümleri hangi sırayla ziyaret eder?",
    options: ["A B C D E F", "A B D C E F", "A C B E D F", "A B D F C E", "A C E D B F"],
    answer: "A",
    explanation: "Kuyruk: A → komşuları B, C eklenir → B'den D → C'den E (D zaten görüldü) → D'den F. Katman katman: {A}, {B, C}, {D, E}, {F}.",
  }),
  mcq({
    id: "alg-524",
    groupId: "alg-g11",
    topic: "graf",
    prompt: "A'dan başlayan DFS (derinlik öncelikli arama) düğümleri hangi sırayla ziyaret eder?",
    options: ["A B D C E F", "A B C D E F", "A C D B F E", "A B D F C E", "A B D C F E"],
    answer: "A",
    explanation: "A → B → D → (D'nin ilk ziyaret edilmemiş komşusu) C → E; geri dönülür, D'den F. Çıkmaza girince geri döner.",
  }),
  mcq({
    id: "alg-525",
    groupId: "alg-g11",
    topic: "graf",
    prompt: "BFS ile DFS için hangisi doğrudur?",
    options: [
      "BFS kuyruk, DFS yığın (ya da özyineleme) kullanır; ikisi de O(V + E) sürer.",
      "BFS yığın, DFS kuyruk kullanır.",
      "İkisi de O(V²) sürer ve kuyruk kullanır.",
      "DFS ağırlıksız grafta en kısa yolu bulur.",
      "BFS yalnızca yönlü graflarda çalışır.",
    ],
    answer: "A",
    explanation: "BFS katman katman ilerler (kuyruk, ilk giren ilk çıkar); bu yüzden ağırlıksız grafta en az kenarlı yolu bulur. DFS bir yolu sonuna kadar izler (yığın).",
  }),

  // -------------------------------------------------------------------------
  // Hash tablosu
  // -------------------------------------------------------------------------
  mcq({
    id: "alg-531",
    groupId: "alg-g12",
    topic: "hash",
    prompt: "15 ve 22 eklendikten sonra 22 hangi hücrededir?",
    options: ["2", "1", "0", "3", "22"],
    answer: "A",
    explanation: "15 mod 7 = 1 → hücre 1. 22 mod 7 = 1 → çakışma, bir sonraki hücre 2 boş.",
  }),
  mcq({
    id: "alg-532",
    groupId: "alg-g12",
    topic: "hash",
    prompt: "Ardından 8 eklenince hangi hücreye yerleşir?",
    options: ["3", "1", "2", "8", "4"],
    answer: "A",
    explanation: "8 mod 7 = 1 dolu, 2 dolu, 3 boş.",
  }),
  mcq({
    id: "alg-533",
    groupId: "alg-g12",
    topic: "hash",
    prompt: "Sonra 3 eklenince hangi hücreye yerleşir?",
    options: ["4", "3", "5", "0", "6"],
    answer: "A",
    explanation: "3 mod 7 = 3, ama 3'ü az önce 8 doldurdu; bir sonraki hücre 4 boş.",
  }),
  mcq({
    id: "alg-534",
    groupId: "alg-g12",
    topic: "hash",
    prompt: "Son olarak 29 eklenince kaç hücreye bakılır ve nereye yerleşir?",
    options: ["5 hücre, 5. hücre", "1 hücre, 1. hücre", "4 hücre, 4. hücre", "5 hücre, 6. hücre", "2 hücre, 2. hücre"],
    answer: "A",
    explanation: "29 mod 7 = 1: 1, 2, 3, 4 dolu, 5 boş. Çakışmalar art arda dolu bir bölge (küme) oluşturur.",
  }),
  mcq({
    id: "alg-535",
    groupId: "alg-g12",
    topic: "hash",
    prompt: "Aynı anahtarlar doğrusal yoklama yerine zincirleme (chaining) ile eklenseydi 1 numaralı hücrenin listesinde kaç anahtar olurdu?",
    options: ["4", "1", "2", "3", "5"],
    answer: "A",
    explanation: "Zincirlemede her anahtar kendi hücresinin listesine eklenir. mod 7'si 1 olanlar: 15, 22, 8, 29. (3 kendi hücresinde.)",
  }),

  // -------------------------------------------------------------------------
  // Graf (tekil)
  // -------------------------------------------------------------------------
  mcq({
    id: "alg-541",
    topic: "graf",
    prompt: "Yönlü (directed) graf için hangisi doğrudur?",
    options: [
      "Kenarların yönü vardır; u → v kenarı v'den u'ya gitmeye izin vermez.",
      "Her kenar iki yönde de geçilebilir.",
      "Kenarların ağırlığı olmak zorundadır.",
      "Düğümleri numaralandırılmış graftır.",
      "Döngü içeremez.",
    ],
    answer: "A",
    explanation: "Yönlü grafta (örneğin tek yönlü yollar, takip ilişkisi) kenar bir oktur. Yönsüz grafta (örneğin arkadaşlık) kenar iki yönlüdür.",
  }),
  mcq({
    id: "alg-542",
    topic: "graf",
    prompt: "Hangi kenar listesi simple (basit) bir graf belirtir?",
    options: ["A–B, B–C, C–A", "A–A, A–B", "A–B, A–B, B–C", "A–B, B–B, B–C", "A–C, A–C"],
    answer: "A",
    explanation: "Simple graf: bir düğümü kendine bağlayan kenar yok ve iki düğüm arasında en fazla bir kenar var. Diğerlerinde ya döngü ya paralel kenar var.",
  }),
  mcq({
    id: "alg-543",
    topic: "graf",
    prompt: "n düğümlü yönsüz bir simple grafta en fazla kaç kenar olabilir?",
    options: ["n(n − 1)/2", "n²", "n − 1", "2n", "n(n + 1)/2"],
    answer: "A",
    explanation: "Her düğüm çifti en fazla bir kenarla bağlanır: C(n, 2) = n(n − 1)/2. (n − 1 bir ağacın kenar sayısıdır.)",
  }),
  mcq({
    id: "alg-544",
    topic: "graf",
    prompt: "Yönlü grafta kenarlar A→B, A→C, C→A, B→C ise A'nın çıkış derecesi ve C'nin giriş derecesi nedir?",
    options: ["2 ve 2", "1 ve 2", "2 ve 1", "3 ve 2", "2 ve 3"],
    answer: "A",
    explanation: "A'dan çıkan: A→B, A→C (2). C'ye giren: A→C, B→C (2).",
  }),
  mcq({
    id: "alg-545",
    topic: "graf",
    prompt: "Yönsüz bir grafı saklarken A–B kenarı için neden hem A'nın kaydında B, hem B'nin kaydında A yazılır?",
    options: [
      "Kenar iki yönde de geçilebildiği için; bu yüzden yönsüz grafın matrisi simetriktir.",
      "Hata payını azaltmak için iki kez yazılır.",
      "Yönlü graflarla karışmasın diye.",
      "Bellekte daha az yer kaplasın diye.",
      "Sadece ağırlıklı graflarda böyle yapılır.",
    ],
    answer: "A",
    explanation: "Yönsüz grafın gösteriminde her kenar iki kez görünür; matriste M[A][B] = M[B][A] = 1. Yönlü grafta yalnızca A→B kaydedilir.",
  }),
  mcq({
    id: "alg-546",
    topic: "graf",
    prompt: "Ağırlıksız bir grafta iki düğüm arasındaki en az kenarlı yolu bulmak için hangisi kullanılır?",
    options: ["BFS", "DFS", "Heap sort", "İkili arama", "Counting sort"],
    answer: "A",
    explanation: "BFS düğümleri başlangıca uzaklık sırasıyla (katman katman) keşfeder; bir düğüme ilk vardığı yol en kısa yoldur.",
  }),

  // -------------------------------------------------------------------------
  // Hash (tekil)
  // -------------------------------------------------------------------------
  mcq({
    id: "alg-551",
    topic: "hash",
    prompt: "Hash tablosunun temel fikri nedir?",
    options: [
      "Anahtarı bir hash fonksiyonuyla doğrudan bir dizi indeksine çevirip ortalama O(1)'de bulmak.",
      "Diziyi sıralayıp ikili arama yapmak.",
      "Elemanları ağaçta tutup O(lg n)'de bulmak.",
      "Bütün elemanlara tek tek bakmak.",
      "Elemanları sayarak sıralamak.",
    ],
    answer: "A",
    explanation: "h(anahtar) → indeks. Çakışma az olduğunda arama, ekleme ve silme ortalama O(1) sürer.",
  }),
  mcq({
    id: "alg-552",
    topic: "hash",
    prompt: "h(k) = k mod 7 ise 23 anahtarı hangi indekse düşer?",
    options: ["2", "3", "23", "1", "0"],
    answer: "A",
    explanation: "23 = 3 · 7 + 2.",
  }),
  mcq({
    id: "alg-553",
    topic: "hash",
    prompt: "Hash tablosunda çakışma (collision) nedir?",
    options: [
      "Farklı iki anahtarın aynı indekse düşmesi.",
      "Aynı anahtarın iki kez eklenmesi.",
      "Tablonun dolması.",
      "Hash fonksiyonunun negatif sonuç vermesi.",
      "Bir anahtarın bulunamaması.",
    ],
    answer: "A",
    explanation: "Çakışma zincirleme (aynı hücrede liste) ya da açık adresleme (ör. doğrusal yoklama) ile çözülür.",
  }),
  mcq({
    id: "alg-554",
    topic: "hash",
    prompt: "Hash tablosunda aramanın ortalama ve en kötü durumu nedir?",
    options: [
      "Ortalama O(1), en kötü O(n) (bütün anahtarlar aynı yere düşerse).",
      "Ortalama O(lg n), en kötü O(n lg n).",
      "Her durumda O(1).",
      "Ortalama O(n), en kötü O(n²).",
      "Ortalama O(1), en kötü O(lg n).",
    ],
    answer: "A",
    explanation: "Kötü bir hash fonksiyonu her şeyi aynı hücreye atarsa arama bir listede doğrusal aramaya döner.",
  }),
  mcq({
    id: "alg-555",
    topic: "hash",
    prompt: "m = 8 hücreli tabloda 6 anahtar varsa doluluk oranı (load factor) kaçtır?",
    options: ["0,75", "1,33", "0,6", "6", "0,25"],
    answer: "A",
    explanation: "α = n / m = 6 / 8 = 0,75. Oran büyüdükçe çakışma artar.",
  }),

  // -------------------------------------------------------------------------
  // Max / min heap
  // -------------------------------------------------------------------------
  mcq({
    id: "alg-561",
    topic: "heap",
    prompt: "Max-heap ile min-heap arasındaki fark nedir?",
    options: [
      "Max-heap'te her ebeveyn çocuklarından büyük ya da eşit, kökte en büyük; min-heap'te tersi, kökte en küçük.",
      "Max-heap sıralıdır, min-heap sırasızdır.",
      "Min-heap ikili ağaç değildir.",
      "Max-heap dizide, min-heap bağlı listede tutulur.",
      "İkisi aynıdır, yalnızca adları farklı.",
    ],
    answer: "A",
    explanation: "İkisi de neredeyse tam ikili ağaçtır ve dizide tutulur; yalnızca ebeveyn–çocuk karşılaştırmasının yönü farklıdır.",
  }),
  mcq({
    id: "alg-562",
    topic: "heap",
    prompt: "Aşağıdakilerden hangisi bir min-heap'tir?",
    options: ["1 3 2 7 5 4", "1 3 2 0 5", "2 1 3", "9 7 8", "1 4 2 3 5 0"],
    answer: "A",
    explanation: "1 ≤ 3, 2; 3 ≤ 7, 5; 2 ≤ 4. Diğerlerinde bir çocuk ebeveyninden küçük (0, 1, 0) ya da dizi max-heap.",
  }),
  mcq({
    id: "alg-563",
    topic: "heap",
    prompt: "5 3 8 1 2 dizisinden BuildHeap ile min-heap kurulunca sonuç nedir?",
    options: ["1 2 8 3 5", "1 3 2 5 8", "1 2 3 5 8", "1 5 8 3 2", "2 1 8 3 5"],
    answer: "A",
    explanation: "Java'da i = n/2 − 1 = 1'den 0'a. i = 1: 3 ile en küçük çocuğu 1 → 5 1 8 3 2. i = 0: 5 ile 1 → 1 5 8 3 2, sonra 5 ile en küçük çocuğu 2 → 1 2 8 3 5.",
  }),
  mcq({
    id: "alg-564",
    topic: "heap",
    prompt: "Min-heap 1 2 8 3 5'e bir kez ExtractMin uygulanınca yeni heap nedir?",
    options: ["2 3 8 5", "2 5 8 3", "3 2 8 5", "2 8 3 5", "5 2 8 3"],
    answer: "A",
    explanation: "1 çıkar, son eleman 5 köke gelir: 5 2 8 3. 5 ile 2, sonra 5 ile 3 yer değiştirir → 2 3 8 5.",
  }),
  mcq({
    id: "alg-565",
    topic: "heap",
    prompt: "Bir max-heap'te en küçük eleman nerede bulunur?",
    options: ["Yapraklardan birinde", "Her zaman son indekste", "Kökte", "Kökün sol çocuğunda", "Her zaman ortadaki indekste"],
    answer: "A",
    explanation: "Çocuğu olan her düğüm çocuklarından büyük ya da eşit olduğu için en küçük, çocuğu olmayan bir düğümdedir; hangisi olduğu belli değildir.",
  }),
  mcq({
    id: "alg-566",
    topic: "heap",
    prompt: "Heap sort ile bir diziyi küçükten büyüğe sıralamak için hangi heap kurulur?",
    options: [
      "Max-heap: kök (en büyük) her adımda sona atılır.",
      "Min-heap: kök her adımda başa atılır.",
      "İkisi birlikte gerekir.",
      "Heap gerekmez.",
      "Min-heap: kök her adımda sona atılır.",
    ],
    answer: "A",
    explanation: "Max-heap'in kökü sondaki elemanla değiştirilir, heap bir küçülür; dizi sondan başa büyükten küçüğe dolar. Büyükten küçüğe için min-heap kullanılır.",
  }),

  // -------------------------------------------------------------------------
  // Hangi sıralamayı kullandık?
  // -------------------------------------------------------------------------
  mcq({
    id: "alg-571",
    topic: "karsilastirma",
    prompt: "Adımlar: 8 3 5 1 → 3 8 5 1 → 3 5 8 1 → 1 3 5 8. Hangi algoritma?",
    options: ["Insertion sort", "Selection sort", "Merge sort", "Heap sort", "Quicksort"],
    answer: "A",
    explanation: "Her adımda sıradaki eleman alınıp soldaki sıralı kısımda yerine yerleştiriliyor.",
  }),
  mcq({
    id: "alg-572",
    topic: "karsilastirma",
    prompt: "Adımlar: 4 2 3 1 → 1 2 3 4 (1. adımda en küçük 1 bulunup baştaki 4 ile yer değiştirdi; sonraki adımlarda kalan kısmın en küçüğü zaten yerinde). Hangi algoritma?",
    options: ["Selection sort", "Insertion sort", "Bubble sort", "Merge sort", "Counting sort"],
    answer: "A",
    explanation: "Selection sort her turda kalan kısmın en küçüğünü bulup o kısmın başına koyar. Kararlı değildir, her durumda Θ(n²).",
  }),
  mcq({
    id: "alg-573",
    topic: "karsilastirma",
    prompt: "Adımlar: 38 27 | 43 3 → 27 38 | 3 43 → 3 27 38 43. Hangi algoritma?",
    options: ["Merge sort", "Quicksort", "Insertion sort", "Heap sort", "Radix sort"],
    answer: "A",
    explanation: "Dizi ortadan ikiye bölünüyor, yarılar ayrı ayrı sıralanıp birleştiriliyor.",
  }),
  mcq({
    id: "alg-574",
    topic: "karsilastirma",
    prompt: "Dizi önce max-heap yapıldı; sonra kök her adımda sondaki elemanla değiştirilip heap bir küçültüldü ve kök düzeltildi. Hangi algoritma?",
    options: ["Heap sort", "Selection sort", "Quicksort", "Merge sort", "Counting sort"],
    answer: "A",
    explanation: "BuildHeap + (n − 1) kez ExtractMax: O(n lg n), yerinde, kararsız.",
  }),
  mcq({
    id: "alg-575",
    topic: "karsilastirma",
    prompt: "Adım: 3 7 1 6 2 5 4 → 2 1 3 6 7 5 4. Bir eleman seçildi; ondan küçükler sola, büyükler sağa toplandı. Hangi algoritmanın adımı?",
    options: ["Quicksort (bölümleme)", "Merge sort (birleştirme)", "Heap sort (heapify)", "Insertion sort", "Radix sort"],
    answer: "A",
    explanation: "İlk eleman (3) pivot alınarak bölümleme yapılmış: quicksort'un tek adımı. Pivot son yerine yerleşir.",
  }),

  // -------------------------------------------------------------------------
  // Koddan en iyi / en kötü durum
  // -------------------------------------------------------------------------
  mcq({
    id: "alg-581",
    topic: "durum",
    prompt: "Yukarıdaki metot için en iyi ve en kötü durum hangisidir?",
    code: `static int ara(int[] A, int n, int x) {
    for (int i = 0; i < n; i++) {
        if (A[i] == x) {
            return i;
        }
    }
    return -1;
}`,
    options: [
      "En iyi: x ilk elemansa Θ(1). En kötü: x sondaysa ya da yoksa Θ(n).",
      "En iyi ve en kötü: Θ(n).",
      "En iyi: Θ(lg n). En kötü: Θ(n).",
      "En iyi: dizi sıralıysa Θ(1). En kötü: Θ(n²).",
      "En iyi: Θ(1). En kötü: Θ(lg n).",
    ],
    answer: "A",
    explanation: "return döngüyü erken bitirir. Durumu girdinin kendisi (x'in yeri) belirler.",
  }),
  mcq({
    id: "alg-582",
    topic: "durum",
    prompt: "Yukarıdaki kod için en iyi ve en kötü durum hakkında hangisi doğrudur?",
    code: `int toplam = 0;
for (int i = 0; i < n; i++) {
    for (int j = 0; j < n; j++) {
        toplam = toplam + A[i] * A[j];
    }
}`,
    options: [
      "Erken çıkış yok; en iyi ve en kötü durum aynı: Θ(n²).",
      "En iyi Θ(n), en kötü Θ(n²).",
      "Dizi sıralıysa Θ(n).",
      "En iyi Θ(1), en kötü Θ(n²).",
      "Θ(n lg n).",
    ],
    answer: "A",
    explanation: "Döngülerin kaç kez döneceği yalnızca n'ye bağlı, dizinin içeriğine değil; bu yüzden durum farkı yok.",
  }),
  mcq({
    id: "alg-583",
    topic: "durum",
    prompt: "Insertion sort için aşağıdaki girdilerden hangisi en kötü durumdur?",
    options: ["5 4 3 2 1", "1 2 3 4 5", "2 1 3 4 5", "1 3 2 5 4", "3 3 3 3 3"],
    answer: "A",
    explanation: "Ters sıralı girdide her key sıralı kısmın en başına kadar kayar: n(n − 1)/2 kaydırma. Eşit elemanlarda (>) kaydırma olmaz.",
  }),
  mcq({
    id: "alg-584",
    topic: "durum",
    prompt: "Yukarıdaki metot için hangisi doğrudur?",
    code: `static boolean hepsiFarkli(int[] A, int n) {
    for (int i = 0; i < n; i++) {
        for (int j = i + 1; j < n; j++) {
            if (A[i] == A[j]) {
                return false;
            }
        }
    }
    return true;
}`,
    options: [
      "En iyi: ilk iki eleman eşitse Θ(1). En kötü: bütün elemanlar farklıysa Θ(n²).",
      "En iyi ve en kötü Θ(n²).",
      "En iyi Θ(n), en kötü Θ(n lg n).",
      "En kötü: ilk iki eleman eşitse.",
      "En iyi: bütün elemanlar farklıysa Θ(n).",
    ],
    answer: "A",
    explanation: "Eşit çift bulununca hemen döner. Hiç eşit yoksa bütün çiftlere bakılır: n(n − 1)/2 karşılaştırma.",
  }),
  mcq({
    id: "alg-585",
    topic: "durum",
    prompt: "Selection sort için en iyi durum süresi nedir?",
    options: ["Θ(n²): dizi sıralı olsa da her turda kalan kısmın tamamına bakar.", "Θ(n): sıralı dizide hemen biter.", "Θ(1)", "Θ(n lg n)", "Θ(lg n)"],
    answer: "A",
    explanation: "En küçüğü bulmak için her turda kalan bütün elemanlara bakmak zorunda; erken çıkışı yoktur.",
  }),

  // -------------------------------------------------------------------------
  // Günlük hayattan algoritma mantığı
  // -------------------------------------------------------------------------
  mcq({
    id: "alg-591",
    topic: "mantik",
    prompt: "Elindeki iskambil kartlarını, yeni çektiğin kartı elindekilerin arasına doğru yere sokarak sıralamak hangi algoritmaya benzer?",
    options: ["Insertion sort", "Merge sort", "Heap sort", "Counting sort", "İkili arama"],
    answer: "A",
    explanation: "Elindeki kartlar hep sıralıdır; her yeni kart (key) sıralı kısımda yerine yerleştirilir.",
  }),
  mcq({
    id: "alg-592",
    topic: "mantik",
    prompt: "Kalın bir sözlükte kelime ararken ortadan açıp, kelimen öncedeyse sol yarıda, sonraysa sağ yarıda aramaya devam etmek hangi algoritmadır?",
    options: ["İkili arama", "Doğrusal arama", "BFS", "Hash", "Quicksort"],
    answer: "A",
    explanation: "Her adımda arama alanı yarıya iner: O(lg n). Sözlük alfabetik (sıralı) olduğu için çalışır.",
  }),
  mcq({
    id: "alg-593",
    topic: "mantik",
    prompt: "Para üstü verirken her seferinde verebileceğin en büyük madeni parayı seçmek hangi tasarım stratejisidir?",
    options: ["Açgözlü (greedy)", "Böl ve fethet", "Dinamik programlama", "Olasılıksal", "Geri izleme"],
    answer: "A",
    explanation: "O an en iyi görünen seçim yapılır, geri dönülmez. Her para sisteminde en az parayı vermeyebilir ({1, 3, 4} ile 6: açgözlü 4+1+1, en iyisi 3+3).",
  }),
  mcq({
    id: "alg-594",
    topic: "mantik",
    prompt: "Hastanenin acil servisinde, gelen sıraya değil durumu en ağır olana önce bakılması hangi yapıya benzer?",
    options: ["Öncelikli kuyruk (heap)", "Normal kuyruk", "Yığın (stack)", "Sıralı dizi ve ikili arama", "Hash tablosu"],
    answer: "A",
    explanation: "Her seferinde en yüksek öncelikli eleman alınır (ExtractMax); yeni hasta Insert ile eklenir, ikisi de O(lg n).",
  }),
  mcq({
    id: "alg-595",
    topic: "mantik",
    prompt: "Sınav kâğıtlarını notlarına göre 0'dan 100'e kadar etiketli kutulara atıp, sonra kutuları sırayla boşaltmak hangi algoritmaya benzer?",
    options: ["Counting sort", "Merge sort", "Quicksort", "Selection sort", "İkili arama"],
    answer: "A",
    explanation: "Değer aralığı küçük (0–100) olduğu için karşılaştırma yapmadan sayarak sıralanır: Θ(n + k).",
  }),
  mcq({
    id: "alg-596",
    topic: "mantik",
    prompt: "Bir sosyal ağda önce arkadaşlarına, sonra arkadaşlarının arkadaşlarına… katman katman ulaşmak hangi algoritmadır?",
    options: ["BFS", "DFS", "Heap sort", "İkili arama", "Counting sort"],
    answer: "A",
    explanation: "BFS başlangıca yakın olanları önce keşfeder; “kaç adımda tanışıyoruz” sorusunu çözer.",
  }),
  mcq({
    id: "alg-597",
    topic: "mantik",
    prompt: "Labirentte bir yolu sonuna kadar izleyip çıkmaza girince son ayrıma geri dönmek hangi algoritmadır?",
    options: ["DFS", "BFS", "Merge sort", "Hash", "Doğrusal arama"],
    answer: "A",
    explanation: "DFS derine iner, çıkmazda geri izler (yığın/özyineleme).",
  }),
  mcq({
    id: "alg-598",
    topic: "mantik",
    prompt: "Vestiyerde ceketini verince eline bir numara verilmesi ve çıkışta ceketin doğrudan o askıdan alınması hangi fikre benzer?",
    options: ["Hash: anahtardan doğrudan konuma gitmek", "Doğrusal arama", "İkili arama", "Sıralama", "BFS"],
    answer: "A",
    explanation: "Numara ceketin yerini doğrudan gösterir; bütün askılara bakmak gerekmez, ortalama O(1).",
  }),
  mcq({
    id: "alg-599",
    topic: "mantik",
    prompt: "Büyük bir kâğıt yığınını iki kişiye bölüp her birinin kendi yarısını sıralaması, sonra iki sıralı yığının birleştirilmesi hangi algoritmadır?",
    options: ["Merge sort", "Insertion sort", "Heap sort", "Counting sort", "Selection sort"],
    answer: "A",
    explanation: "Böl, her parçayı sırala, sıralı parçaları birleştir: böl ve fethet, Θ(n lg n).",
  }),
  mcq({
    id: "alg-600",
    topic: "mantik",
    prompt: "Rehberde bir ismi, ilk sayfadan başlayıp tek tek bakarak aramak hangi algoritmadır ve en kötü durumu nedir?",
    options: ["Doğrusal arama, Θ(n)", "İkili arama, Θ(lg n)", "Doğrusal arama, Θ(1)", "Hash, Θ(1)", "BFS, Θ(n²)"],
    answer: "A",
    explanation: "Sıraya güvenmeden her elemana bakar; aranan sondaysa ya da yoksa n karşılaştırma.",
  }),

  // -------------------------------------------------------------------------
  // Drive'daki güncel deneme kâğıtlarından (graf, hash)
  // -------------------------------------------------------------------------
  mcqAsIs({
    id: "alg-701",
    topic: "graf",
    prompt: "Bir grafta A düğümünden kendisine giden bir kenar var ve B ile C arasında iki ayrı kenar var. Bu graf için hangisi doğrudur?",
    options: [
      "Simple değildir; self-loop ve çoklu kenar içerir.",
      "Simple graftır.",
      "Yönlü olmak zorundadır.",
      "Ağaçtır.",
      "Complete graftır.",
    ],
    answer: "A",
    explanation: "Simple graf self-loop (kendine kenar) ve çoklu kenar içermez; bu grafta ikisi de var.",
  }),
  mcqAsIs({
    id: "alg-702",
    groupId: "alg-g13",
    topic: "graf",
    prompt: "A'dan başlayan BFS'te düğümler hangi sırayla ziyaret edilir?",
    options: ["A B D C E", "A B C D E", "A C B D E", "A B C E D", "A D B C E"],
    answer: "B",
    explanation: "Kuyruk: A çıkar, B ve C eklenir; B çıkar, D eklenir; C çıkar (D zaten var); D çıkar, E eklenir.",
  }),
  mcqAsIs({
    id: "alg-703",
    groupId: "alg-g13",
    topic: "graf",
    prompt: "Aynı grafta A'dan başlayan DFS'te düğümler hangi sırayla ziyaret edilir?",
    options: ["A B C D E", "A B D E C", "A B D C E", "A C D B E", "A D C B E"],
    answer: "C",
    explanation: "A → B → D → C (C'nin komşuları ziyaret edilmiş, D'ye dönülür) → E.",
  }),
  mcqAsIs({
    id: "alg-704",
    topic: "hash",
    prompt:
      "Boyu m = 7 olan bir hash tablosuna h(k) = k mod 7 ve doğrusal yoklama ile sırayla 10, 22, 31, 4, 15 anahtarları ekleniyor. 15 hangi indekse yerleşir?",
    options: ["1", "3", "5", "6", "2"],
    answer: "E",
    explanation: "10 → 3, 22 → 1, 31 → 3 dolu → 4, 4 → 4 dolu → 5, 15 → 1 dolu → 2.",
  }),
  mcqAsIs({
    id: "alg-711",
    groupId: "alg-g14",
    topic: "graf",
    prompt: "D düğümünün derecesi kaçtır? Bu sayıya d de.",
    options: ["2", "4", "3", "1", "5"],
    answer: "C",
    explanation: "D'nin komşuları B, C ve E → derece 3. (Dereceler toplamı 2 + 2 + 2 + 3 + 1 = 10 = 2 · 5 kenar.)",
  }),
  mcqAsIs({
    id: "alg-712",
    groupId: "alg-g14",
    topic: "graf",
    prompt: "A'dan başlayan BFS yapılıyor. d önceki sorunun cevabı olmak üzere, d. sırada ziyaret edilen düğüm hangisidir?",
    options: ["B", "D", "E", "C", "A"],
    answer: "D",
    explanation: "BFS sırası A B C D E; 3. sıradaki düğüm C.",
  }),
  mcqAsIs({
    id: "alg-713",
    groupId: "alg-g14",
    topic: "graf",
    prompt: "Önceki sorunun cevabı olan düğümden başlayarak aynı grafta DFS yapılıyor. Ziyaret sırası nedir?",
    options: ["C A B D E", "C D E B A", "C A D B E", "C D B A E", "C A B E D"],
    answer: "A",
    explanation: "C'nin komşuları A, D; A'dan B'ye, B'den D'ye, D'den E'ye: C A B D E.",
  }),
  mcqAsIs({
    id: "alg-714",
    groupId: "alg-g14",
    topic: "graf",
    prompt: "Önceki sorudaki başlangıç düğümüne kendisine giden bir kenar (self-loop) eklenirse graf hangi özelliğini kaybeder?",
    options: ["Yönsüz olma", "Simple olma", "Bağlı olma", "Ağırlıksız olma", "Hiçbirini"],
    answer: "B",
    explanation: "Simple graf self-loop içermez. Graf yönsüz ve bağlı kalır.",
  }),
  mcqAsIs({
    id: "alg-721",
    groupId: "alg-g15",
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
  mcqAsIs({
    id: "alg-722",
    groupId: "alg-g15",
    topic: "hash",
    prompt:
      "t önceki sorunun cevabı olmak üzere, boyu m = t olan bir hash tablosuna h(k) = k mod m ve doğrusal yoklama ile sırayla 10, 22, 31, 4, 15 ekleniyor. 15 hangi indekse yerleşir?",
    options: ["1", "3", "5", "6", "2"],
    answer: "E",
    explanation: "t = 7. 10 → 3, 22 → 1, 31 → 3 dolu → 4, 4 → 4 dolu → 5, 15 → 1 dolu → 2.",
  }),
  mcqAsIs({
    id: "alg-723",
    groupId: "alg-g15",
    topic: "hash",
    prompt: "Önceki sorudaki tablonun yük faktörü (α = eleman sayısı / tablo boyu) kaçtır?",
    options: ["5/7 ≈ 0,71", "7/5 = 1,4", "2/7 ≈ 0,29", "1", "5"],
    answer: "A",
    explanation: "5 anahtar, 7 hücre: α = 5/7 ≈ 0,71.",
  }),
];
