import type { Question, QuestionGroup } from "../lib/types";
import { mcq as makeMcq, open as makeOpen, spreadAnswer } from "./helpers.ts";

// NYP: doğrudan hocanın slaytlarındaki konu ve örneklerden yazılan sorular
// (2, 3, 4, 5, 6, 8 ve 10. hafta). Bütün çıktılar Java ile derlenip
// çalıştırılarak kontrol edildi. Doğru şık ilk sırada yazılır, spreadAnswer
// onu sabit bir yere taşır.

const mcq = (q: Parameters<typeof makeMcq>[1]) => spreadAnswer(makeMcq("nyp", q));
const open = (q: Parameters<typeof makeOpen>[1]) => makeOpen("nyp", q);

export const nypSlaytGroups: QuestionGroup[] = [];

export const nypSlaytQuestions: Question[] = [
  // --- 2. hafta: tipler ve operatörler ------------------------------------
  mcq({
    id: "nyp-s01",
    topic: "temel",
    prompt: "Yukarıdaki kodun çıktısı nedir?",
    code: `char c = 'A';
System.out.println(c + 1);
System.out.println((char) (c + 1));`,
    options: ["66 ve B", "B ve B", "66 ve 66", "A1 ve B", "Derleme hatası"],
    answer: "A",
    explanation: "c + 1 işleminde char int'e genişler: 'A' = 65, sonuç 66. (char) dönüşümü 66'yı tekrar karaktere çevirir: B.",
  }),
  mcq({
    id: "nyp-s02",
    topic: "temel",
    prompt: "Yukarıdaki kodun çıktısı nedir?",
    code: `int x = 5;
int y = x++;
int z = ++x;
System.out.println(x + " " + y + " " + z);`,
    options: ["7 5 7", "7 6 7", "6 5 6", "7 5 6", "6 6 7"],
    answer: "A",
    explanation: "y = x++ önce 5'i verir, x 6 olur. z = ++x önce artırır: x = 7, z = 7.",
  }),
  mcq({
    id: "nyp-s03",
    topic: "temel",
    prompt: "Yukarıdaki satırlardan hangisi derleme hatası verir?",
    code: `int a = 10;
byte b = 128;
float f = 250.5F;
long l = 5;
double d = 3;`,
    options: ["byte b = 128;", "int a = 10;", "float f = 250.5F;", "long l = 5;", "double d = 3;"],
    answer: "A",
    explanation: "byte -128 ile 127 arasıdır; 128 sığmaz (possible lossy conversion from int to byte). F harfi olmadan float f = 250.5 de hata verirdi.",
  }),
  mcq({
    id: "nyp-s04",
    topic: "temel",
    prompt: "Yukarıdaki kodun çıktısı nedir?",
    code: `System.out.println("80" + "90");
System.out.println(Integer.parseInt("80") + Integer.parseInt("90"));`,
    options: ["8090 ve 170", "170 ve 170", "8090 ve 8090", "170 ve 8090", "Derleme hatası"],
    answer: "A",
    explanation: "İki String'in + ile toplanması birleştirmedir. parseInt metni sayıya çevirir, sonra sayı toplanır.",
  }),
  mcq({
    id: "nyp-s05",
    topic: "temel",
    prompt: "Yukarıdaki satırın çıktısı nedir?",
    code: `System.out.println(1.0 - 0.9);`,
    options: ["0.09999999999999998", "0.1", "0.10", "0", "Derleme hatası"],
    answer: "A",
    explanation: "double ikilik tabanda tutulur ve 0.9 tam gösterilemez; küçük bir yuvarlama hatası çıkar. Para gibi kesin hesaplarda dikkat edilmeli.",
  }),

  // --- 3. hafta: String, karar ve döngüler ---------------------------------
  mcq({
    id: "nyp-s06",
    topic: "string",
    prompt: "Yukarıdaki kodun çıktısı nedir?",
    code: `String s = "Java ile programlama keyifli";
System.out.println(s.indexOf("a") + " " + s.lastIndexOf("a") + " " + s.indexOf("a", 5));`,
    options: ["1 19 14", "1 19 3", "0 19 14", "1 20 14", "1 19 -1"],
    answer: "A",
    explanation: "İlk a 1. indekste, son a \"programlama\"nın sonunda (19). indexOf(\"a\", 5) aramaya 5. indeksten başlar ve \"programlama\" içindeki ilk a'yı bulur (14).",
  }),
  mcq({
    id: "nyp-s07",
    topic: "string",
    prompt: "Yukarıdaki kodun çıktısı nedir?",
    code: `System.out.println("elma".compareTo("armut"));
System.out.println("Elma".compareTo("elma"));`,
    options: ["4 ve -32", "1 ve 0", "-4 ve 32", "4 ve 0", "true ve false"],
    answer: "A",
    explanation: "İlk farklı karakterlerin kod farkı döner: 'e' − 'a' = 4. 'E' (69) − 'e' (101) = −32; compareTo büyük küçük harfe duyarlıdır.",
  }),
  mcq({
    id: "nyp-s08",
    topic: "string",
    prompt: "Yukarıdaki kodun çıktısı nedir?",
    code: `StringBuilder sb = new StringBuilder("Java");
sb.append(" 21");
sb.reverse();
System.out.println(sb + " " + sb.length());`,
    options: ["12 avaJ 7", "Java 21 7", "12 avaJ 6", "avaJ 12 7", "Derleme hatası"],
    answer: "A",
    explanation: "StringBuilder değiştirilebilir: append sonrası \"Java 21\", reverse sonrası \"12 avaJ\"; uzunluk 7 (boşluk dahil).",
  }),
  mcq({
    id: "nyp-s09",
    topic: "string",
    prompt: "Yukarıdaki kodun çıktısı nedir?",
    code: `String s = "merhaba";
s.concat(" dünya");
System.out.println(s);`,
    options: ["merhaba", "merhaba dünya", " dünya", "null", "Derleme hatası"],
    answer: "A",
    explanation: "String değişmezdir; concat yeni bir String döndürür. Sonuç bir değişkene atanmadığı için kaybolur, s değişmez.",
  }),
  mcq({
    id: "nyp-s10",
    topic: "temel",
    prompt: "Yukarıdaki kodun çıktısı nedir?",
    code: `int ay = 4;
String mevsim = switch (ay) {
    case 12, 1, 2 -> "Kış";
    case 3, 4, 5 -> "İlkbahar";
    case 6, 7, 8 -> "Yaz";
    default -> "Sonbahar";
};
System.out.println(mevsim);`,
    options: ["İlkbahar", "İlkbaharYazSonbahar", "Sonbahar", "Kış", "Derleme hatası"],
    answer: "A",
    explanation: "Ok (->) kullanan switch'te alttaki case'e düşme olmaz; yalnızca eşleşen dal çalışır ve değeri döner.",
  }),
  mcq({
    id: "nyp-s11",
    topic: "temel",
    prompt: "Yukarıdaki kodun çıktısı nedir? continue yerine break yazılsaydı ne olurdu?",
    code: `for (int i = 1; i <= 6; i++) {
    if (i == 3) {
        continue;
    }
    System.out.print(i + " ");
}`,
    options: [
      "1 2 4 5 6; break ile 1 2",
      "1 2; break ile 1 2 4 5 6",
      "1 2 3 4 5 6; break ile 1 2 3",
      "1 2 4 5 6; break ile 1 2 4 5 6",
      "3; break ile 1 2",
    ],
    answer: "A",
    explanation: "continue yalnızca o turu atlar. break döngüyü tamamen bitirir.",
  }),
  mcq({
    id: "nyp-s12",
    topic: "temel",
    prompt: "Yukarıdaki kodun çıktısı nedir?",
    code: `int sayi = 10;
do {
    System.out.println(sayi);
    sayi++;
} while (sayi < 5);`,
    options: ["10 (bir kez)", "Hiçbir şey", "10 11 12 13 14", "Sonsuz döngü", "5"],
    answer: "A",
    explanation: "do-while gövdeyi önce çalıştırır, koşula sonra bakar; koşul baştan yanlış olsa da gövde bir kez çalışır.",
  }),

  // --- 5. hafta: diziler ----------------------------------------------------
  mcq({
    id: "nyp-s13",
    topic: "dizi",
    prompt: "Yukarıdaki kodun çıktısı nedir?",
    code: `int[] a = {1, 2, 3, 4, 5};
System.out.println(Arrays.binarySearch(a, 4) + " " + Arrays.binarySearch(a, 10));`,
    options: ["3 -6", "4 -1", "3 -1", "4 -6", "3 5"],
    answer: "A",
    explanation: "4, 3. indekste. Bulunamayan eleman için −(ekleneceği yer) − 1 döner: 10 sona, 5. indekse girerdi → −5 − 1 = −6.",
  }),
  mcq({
    id: "nyp-s14",
    topic: "dizi",
    prompt: "Yukarıdaki kodun çıktısı nedir?",
    code: `int[] x = {1, 2};
int[] y = {1, 2};
System.out.println(x == y);
System.out.println(x.equals(y));
System.out.println(Arrays.equals(x, y));`,
    options: ["false, false, true", "true, true, true", "false, true, true", "false, false, false", "true, false, true"],
    answer: "A",
    explanation: "== ve dizinin equals metodu adresleri karşılaştırır; iki ayrı dizi olduğu için false. Arrays.equals içeriğe bakar.",
  }),
  mcq({
    id: "nyp-s15",
    topic: "dizi",
    prompt: "Yukarıdaki kodun çıktısı nedir?",
    code: `int[] a = {1, 2, 3, 4, 5};
System.out.println(Arrays.toString(Arrays.copyOfRange(a, 1, 4)));`,
    options: ["[2, 3, 4]", "[1, 2, 3, 4]", "[2, 3, 4, 5]", "[1, 2, 3]", "[2, 4]"],
    answer: "A",
    explanation: "copyOfRange(a, 1, 4) 1. indeksten başlar, 4. indeksi almaz (substring gibi).",
  }),

  // --- 6. hafta: metotlar ---------------------------------------------------
  mcq({
    id: "nyp-s16",
    topic: "metot",
    prompt: "Yukarıdaki kodun çıktısı nedir?",
    code: `static void takas(int a, int b) {
    int gecici = a;
    a = b;
    b = gecici;
}

int x = 1;
int y = 2;
takas(x, y);
System.out.println(x + " " + y);`,
    options: ["1 2", "2 1", "2 2", "1 1", "Derleme hatası"],
    answer: "A",
    explanation: "Java ilkel değerleri kopyalayarak gönderir; metot kopyaları değiştirir, main'deki x ve y değişmez.",
  }),
  mcq({
    id: "nyp-s17",
    topic: "metot",
    prompt: "Yukarıdaki kodun çıktısı nedir?",
    code: `static void sifirla(int[] d) {
    d = new int[3];
}

int[] a = {1, 2, 3};
sifirla(a);
System.out.println(Arrays.toString(a));`,
    options: ["[1, 2, 3]", "[0, 0, 0]", "[]", "null", "Derleme hatası"],
    answer: "A",
    explanation: "d yeni bir diziye bağlanınca yalnızca metottaki kopya değişir; asıl dizi aynı kalır. d[0] = 0 yazsaydık asıl dizi değişirdi.",
  }),
  mcq({
    id: "nyp-s18",
    topic: "ozyineleme",
    prompt: "us(2, 10) kaç döner?",
    code: `static int us(int a, int n) {
    if (n == 0) {
        return 1;
    }
    return a * us(a, n - 1);
}`,
    options: ["1024", "20", "512", "2048", "100"],
    answer: "A",
    explanation: "us(2, 10) = 2 · us(2, 9) = … = 2¹⁰ · us(2, 0) = 1024. Taban durum n == 0.",
  }),

  // --- 8. ve 10. hafta: sınıf, static, kalıtım -----------------------------
  mcq({
    id: "nyp-s19",
    topic: "sinif",
    prompt: "Yukarıdaki kod derlenince ne olur?",
    code: `class Ogrenci {
    String ad;
    Ogrenci(String ad) {
        this.ad = ad;
    }
}

Ogrenci o = new Ogrenci();`,
    options: [
      "Derleme hatası: sınıfa constructor yazılınca parametresiz varsayılan constructor kaybolur.",
      "Çalışır, ad null olur.",
      "Çalışır, ad boş metin olur.",
      "Çalışma zamanı hatası",
      "Çalışır, Java parametresiz constructor ekler.",
    ],
    answer: "A",
    explanation: "Java varsayılan constructor'ı yalnızca hiç constructor yazılmamışsa ekler. new Ogrenci() için parametresiz bir constructor yazmak gerekir.",
  }),
  mcq({
    id: "nyp-s20",
    topic: "sinif",
    prompt: "Yukarıdaki kodun çıktısı nedir?",
    code: `class Nokta {
    int x;
    int y;
    Nokta() {
        this(1, 2);
        System.out.println("parametresiz");
    }
    Nokta(int x, int y) {
        this.x = x;
        this.y = y;
        System.out.println("iki parametreli");
    }
}

Nokta n = new Nokta();
System.out.println(n.x + " " + n.y);`,
    options: [
      "iki parametreli / parametresiz / 1 2",
      "parametresiz / iki parametreli / 1 2",
      "parametresiz / 0 0",
      "iki parametreli / 1 2",
      "Derleme hatası",
    ],
    answer: "A",
    explanation: "this(1, 2) öbür constructor'ı çağırır ve ilk satırda olmak zorundadır. Önce o çalışır, sonra kalan satırlar.",
  }),
  mcq({
    id: "nyp-s21",
    topic: "sinif",
    prompt: "Yukarıdaki kodun çıktısı nedir?",
    code: `class Ogrenci {
    String ad;
    Ogrenci(String ad) {
        this.ad = ad;
    }
}

Ogrenci a = new Ogrenci("Ali");
Ogrenci b = new Ogrenci("Ali");
System.out.println(a.equals(b) + " " + a.ad.equals(b.ad));`,
    options: ["false true", "true true", "false false", "true false", "Derleme hatası"],
    answer: "A",
    explanation: "Ogrenci equals'ı ezmediği için Object'teki equals çalışır ve adresleri karşılaştırır. String'in equals'ı içeriğe bakar.",
  }),
  mcq({
    id: "nyp-s22",
    topic: "sinif",
    prompt: "Yukarıdaki kodun çıktısı nedir?",
    code: `class Test {
    static {
        System.out.println("static blok");
    }
    Test() {
        System.out.println("constructor");
    }
}

new Test();
new Test();`,
    options: [
      "static blok / constructor / constructor",
      "static blok / constructor / static blok / constructor",
      "constructor / constructor",
      "constructor / static blok / constructor",
      "static blok",
    ],
    answer: "A",
    explanation: "static blok sınıf ilk kullanıldığında yalnızca bir kez çalışır; constructor her new'de çalışır.",
  }),
  mcq({
    id: "nyp-s23",
    topic: "sinif",
    prompt: "Yukarıdaki satırın çıktısı nedir?",
    code: `System.out.println(Math.pow(2, 10) + " " + Math.sqrt(25) + " " + Math.abs(-5));`,
    options: ["1024.0 5.0 5", "1024 5 5", "1024.0 5.0 5.0", "20.0 5.0 5", "1024 5.0 -5"],
    answer: "A",
    explanation: "Math.pow ve Math.sqrt double döndürür. Math.abs(int) int döndürür. Math sınıfının metotları static'tir, nesne gerekmez.",
  }),
  mcq({
    id: "nyp-s24",
    topic: "kalitim",
    prompt: "Yukarıdaki kodun çıktısı nedir?",
    code: `class Calisan {
    double maas() {
        return 5000.0;
    }
}
class Mudur extends Calisan {
    @Override
    double maas() {
        return super.maas() + 2000;
    }
}
class GenelMudur extends Mudur {
    @Override
    double maas() {
        return super.maas() + 500;
    }
}

Calisan[] liste = {new Calisan(), new Mudur(), new GenelMudur()};
for (Calisan c : liste) {
    System.out.print(c.maas() + " ");
}`,
    options: [
      "5000.0 7000.0 7500.0",
      "5000.0 5000.0 5000.0",
      "5000.0 7000.0 5500.0",
      "5000.0 2000.0 500.0",
      "Derleme hatası",
    ],
    answer: "A",
    explanation: "Her nesnede gerçek tipin maas() metodu çalışır (dinamik bağlama). super.maas() bir üst sınıfınkini çağırır: 5000 + 2000 + 500.",
  }),
  mcq({
    id: "nyp-s25",
    topic: "kalitim",
    prompt: "Yukarıdaki kod derlenince ne olur?",
    code: `class Ust {
    public void yaz() {
        System.out.println("Ust");
    }
}
class Alt extends Ust {
    @Override
    void yaz() {
        System.out.println("Alt");
    }
}`,
    options: [
      "Derleme hatası: ezen metot erişimi daraltamaz (public → varsayılan).",
      "Çalışır, Alt yazar.",
      "Çalışır, Ust yazar.",
      "@Override yazıldığı için sorun olmaz.",
      "Çalışma zamanı hatası",
    ],
    answer: "A",
    explanation: "Ezme kuralı: erişim aynı kalır ya da genişler, daralamaz (weaker access privileges). Alt'taki yaz() public olmalı.",
  }),
  mcq({
    id: "nyp-s26",
    topic: "kalitim",
    prompt: "Yukarıdaki kod derlenince ne olur?",
    code: `class Hayvan {
    public void sesCikar() {
        System.out.println("Bir ses");
    }
}
class Kedi extends Hayvan {
    @Override
    public void sesCikarr() {
        System.out.println("Miyav");
    }
}`,
    options: [
      "Derleme hatası: @Override olan metot üst sınıftaki hiçbir metodu ezmiyor.",
      "Çalışır, Kedi için Miyav yazar.",
      "Çalışır, Kedi için Bir ses yazar.",
      "Çalışma zamanı hatası",
      "Uyarı verir ama derlenir.",
    ],
    answer: "A",
    explanation: "@Override yazım hatasını yakalar. @Override olmasaydı kod derlenir, sesCikarr yeni bir metot olur ve Kedi için yine \"Bir ses\" yazardı.",
  }),
  mcq({
    id: "nyp-s27",
    topic: "kalitim",
    prompt: "Yukarıdaki kodun çıktısı nedir?",
    code: `class A {
    void f(int x) {
        System.out.println("A int " + x);
    }
}
class B extends A {
    void f(double x) {
        System.out.println("B double " + x);
    }
}

B b = new B();
b.f(5);
b.f(5.5);`,
    options: [
      "A int 5 / B double 5.5",
      "B double 5.0 / B double 5.5",
      "A int 5 / A int 5",
      "B double 5 / B double 5.5",
      "Derleme hatası",
    ],
    answer: "A",
    explanation: "B'deki f(double) parametre listesi farklı olduğu için override değil overload'dır. f(5) için en uygun olan miras gelen f(int) seçilir.",
  }),

  // --- Klasik (açık uçlu) slayt soruları ----------------------------------
  open({
    id: "nyp-s31",
    topic: "string",
    lines: 10,
    points: 10,
    prompt: "Bir String'deki sesli harfleri sayan static int sesliSay(String s) metodunu yaz (büyük küçük harf fark etmesin). sesliSay(\"Java Programlama\") kaç döner?",
    modelAnswer: "6. Metni küçük harfe çevirip her karakterin sesli harf listesinde olup olmadığına bakılır.",
    modelCode: `static int sesliSay(String s) {
    String sesliler = "aeıioöuü";
    String kucuk = s.toLowerCase();
    int sayac = 0;
    for (int i = 0; i < kucuk.length(); i++) {
        if (sesliler.indexOf(kucuk.charAt(i)) >= 0) {
            sayac++;
        }
    }
    return sayac;
}`,
  }),
  open({
    id: "nyp-s32",
    topic: "dizi",
    lines: 10,
    points: 10,
    prompt: "Bir int dizisini yeni dizi açmadan ters çeviren static void tersCevir(int[] d) metodunu yaz. Döngü neden d.length / 2 kez döner?",
    modelAnswer: "Baştaki ile sondaki yer değiştirir, ortaya doğru ilerlenir. d.length kez dönseydi her çift iki kez yer değiştirir ve dizi eski hâline dönerdi.",
    modelCode: `static void tersCevir(int[] d) {
    for (int i = 0; i < d.length / 2; i++) {
        int gecici = d[i];
        d[i] = d[d.length - 1 - i];
        d[d.length - 1 - i] = gecici;
    }
}`,
  }),
  open({
    id: "nyp-s33",
    topic: "metot",
    lines: 10,
    points: 10,
    prompt: "Bir metnin palindrom (tersten de aynı okunan) olup olmadığını döndüren static boolean palindromMu(String s) metodunu yaz. palindromMu(\"kayak\") ve palindromMu(\"java\") ne döner?",
    modelAnswer: "true ve false. İki uçtan ortaya doğru karakterler karşılaştırılır; ilk farkta false döner.",
    modelCode: `static boolean palindromMu(String s) {
    int sol = 0;
    int sag = s.length() - 1;
    while (sol < sag) {
        if (s.charAt(sol) != s.charAt(sag)) {
            return false;
        }
        sol++;
        sag--;
    }
    return true;
}`,
  }),
  open({
    id: "nyp-s34",
    topic: "temel",
    lines: 12,
    points: 10,
    prompt: "1'den 15'e kadar sayıları yazan, 3'e bölünenler yerine Fizz, 5'e bölünenler yerine Buzz, ikisine de bölünenler yerine FizzBuzz yazan programı yaz. 15 kontrolü neden önce yapılır?",
    modelAnswer: "15 hem 3'e hem 5'e bölünür. Önce 3 kontrol edilseydi 15 için yalnızca Fizz yazılırdı; bu yüzden ikisine birden bölünme önce bakılır.",
    modelCode: `for (int i = 1; i <= 15; i++) {
    if (i % 15 == 0) {
        System.out.println("FizzBuzz");
    } else if (i % 3 == 0) {
        System.out.println("Fizz");
    } else if (i % 5 == 0) {
        System.out.println("Buzz");
    } else {
        System.out.println(i);
    }
}`,
  }),
  open({
    id: "nyp-s35",
    topic: "kalitim",
    lines: 16,
    points: 15,
    prompt:
      "Calisan sınıfı protected ad alanı, ad alan bir constructor ve \"Calisan: \" + ad döndüren bilgi() metodu içersin. Muhendis extends Calisan, alan (String) alanı eklesin, constructor'ında super kullansın ve bilgi() metodunu üst sınıfınkini de kullanarak ezsin. İki sınıfı yaz. Yukarıdaki iki satır ne yazar?",
    code: `Calisan c = new Muhendis("Ayşe", "Yazılım");
System.out.println(c.bilgi());`,
    modelAnswer: "\"Calisan: Ayşe / Muhendis: Yazılım\". super(ad) constructor'ın ilk satırında olmalı; super.bilgi() üst sınıftaki sürümü çağırır.",
    modelCode: `class Calisan {
    protected String ad;
    public Calisan(String ad) {
        this.ad = ad;
    }
    public String bilgi() {
        return "Calisan: " + ad;
    }
}
class Muhendis extends Calisan {
    private String alan;
    public Muhendis(String ad, String alan) {
        super(ad);
        this.alan = alan;
    }
    @Override
    public String bilgi() {
        return super.bilgi() + " / Muhendis: " + alan;
    }
}`,
  }),
];
