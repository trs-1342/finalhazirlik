import type { Question, QuestionGroup } from "../lib/types";
import { mcq as makeMcq, open as makeOpen } from "./helpers.ts";

// NYP (Java) soru bankası.
// Konular hocanın NYP slaytlarındaki sırayı izler. Final klasik olduğu için
// açık uçlu sorular ağırlıkta; çoktan seçmeli sorular "çıktı nedir / hata
// nerede" pratiği için. Bütün çıktılar Java ile derlenip çalıştırılarak
// kontrol edildi. Kodlar sorunun üstünde, her komut kendi satırında yazılır.

const mcq = (q: Parameters<typeof makeMcq>[1]) => makeMcq("nyp", q);
const open = (q: Parameters<typeof makeOpen>[1]) => makeOpen("nyp", q);

const OGRENCI_SPEC = `// Ogrenci sınıfında olması gerekenler:
// - private alanlar: ad (String), not (int), değiştirilemeyen no (int)
// - oluşturulan nesne sayısını tutan private static int sayac
// - ad ve not alan, this kullanan bir constructor
//   (her yeni nesnede sayac artar ve no bu değeri alır)
// - getNot() ve yalnızca 0–100 arasını kabul eden setNot(int)
// - static int getSayac() ve toString() (çıktı: no ad not)`;

const SEKIL_CODE = `class Sekil {
    protected String ad;
    public Sekil(String ad) {
        this.ad = ad;
    }
    public double alan() {
        return 0;
    }
    public String bilgi() {
        return ad + ": " + alan();
    }
}
class Dikdortgen extends Sekil {
    protected double en, boy;
    public Dikdortgen(double en, double boy) {
        super("Dikdörtgen");
        this.en = en;
        this.boy = boy;
    }
    @Override
    public double alan() {
        return en * boy;
    }
}
class Kare extends Dikdortgen {
    public Kare(double kenar) {
        super(kenar, kenar);
        ad = "Kare";
    }
    public double alan(int kat) {
        return alan() * kat;
    }
}

Sekil s1 = new Sekil("Şekil");
Sekil s2 = new Dikdortgen(3, 4);
Kare k = new Kare(5);
System.out.println(s1.bilgi());
System.out.println(s2.bilgi());
System.out.println(k.bilgi());
System.out.println(k.alan(2));`;

export const nypGroups: QuestionGroup[] = [
  {
    id: "nyp-g-ogrenci",
    course: "nyp",
    linked: true,
    title: "Ogrenci sınıfı",
    intro: "İkinci ve üçüncü soru, birinci soruda yazdığın sınıfı kullanır.",
    code: OGRENCI_SPEC,
  },
  {
    id: "nyp-g-sekil",
    course: "nyp",
    linked: false,
    title: "Sekil → Dikdortgen → Kare",
    intro: "Bu gruptaki sorular aşağıdaki ortak kod üzerindedir.",
    code: SEKIL_CODE,
  },
];

export const nypQuestions: Question[] = [
  // -------------------------------------------------------------------------
  // Açık uçlu: deneme sınavı soruları (alt maddeler ayrı soru)
  // -------------------------------------------------------------------------
  open({
    id: "nyp-o01",
    topic: "string",
    points: 8,
    lines: 10,
    prompt: "Yukarıdaki kodun çıktısını satır satır yaz.",
    code: `String s = "Java Programlama";
System.out.println(s.length());
System.out.println(s.charAt(5));
System.out.println(s.indexOf("a"));
System.out.println(s.lastIndexOf("a"));
System.out.println(s.substring(5, 9));
System.out.println(s.toUpperCase());
System.out.println(s.replace("a", "e"));
System.out.println(s.contains("gram"));
System.out.println(s.equals("java programlama"));
String t = s;
s = s + "!";
System.out.println(t);`,
    modelCode: `16
P
1
15
Prog
JAVA PROGRAMLAMA
Jeve Progremleme
true
false
Java Programlama`,
    modelAnswer:
      "Son satır: String değişmezdir. s + \"!\" yeni bir nesne üretir ve s ona bağlanır; t hâlâ eski nesneyi gösterir. substring(5, 9) 9. indeksi almaz. equals büyük küçük harfe duyarlıdır.",
  }),
  open({
    id: "nyp-o02",
    topic: "string",
    points: 7,
    lines: 10,
    prompt:
      "Bir cümlede verilen kelimenin kaç kez geçtiğini döndüren metodu yaz. Kelimeler tek boşlukla ayrılmıştır. Örnek: kelimeSay(\"Ahmet ile Mehmet ve Ahmet geldi\", \"Ahmet\") → 2.",
    code: `static int kelimeSay(String cumle, String kelime) {
    // ...
}`,
    modelCode: `static int kelimeSay(String cumle, String kelime) {
    String[] kelimeler = cumle.split(" ");
    int sayac = 0;
    for (int i = 0; i < kelimeler.length; i++) {
        if (kelimeler[i].equals(kelime)) {
            sayac++;
        }
    }
    return sayac;
}`,
    modelAnswer: "Önce split(\" \") ile diziye çevir, sonra döngü + koşul + sayaç. Karşılaştırma equals ile yapılır, == ile değil.",
  }),
  open({
    id: "nyp-o03",
    topic: "dizi",
    points: 15,
    lines: 18,
    prompt:
      "Kullanıcıdan önce kaç isim gireceğini (n), sonra n tane ismi alan bir program yaz. Program isimleri bir String dizisinde saklasın, \"Ahmet\" isminin kaç kez girildiğini ve en uzun ismi yazsın (eşitlik varsa ilk gelen).",
    code: `Kaç isim? 4
Ahmet
Zeynep
Ahmet
Ali
Ahmet 2 kez girildi
En uzun isim: Zeynep`,
    modelCode: `import java.util.Scanner;

public class Isimler {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        System.out.print("Kaç isim? ");
        int n = sc.nextInt();
        sc.nextLine(); // Enter'ı temizle

        String[] isimler = new String[n];
        for (int i = 0; i < n; i++) {
            isimler[i] = sc.nextLine();
        }

        int sayac = 0;
        String enUzun = isimler[0];
        for (int i = 0; i < n; i++) {
            if (isimler[i].equals("Ahmet")) {
                sayac++;
            }
            if (isimler[i].length() > enUzun.length()) {
                enUzun = isimler[i];
            }
        }
        System.out.println("Ahmet " + sayac + " kez girildi");
        System.out.println("En uzun isim: " + enUzun);
    }
}`,
    modelAnswer:
      "Puan kaybettiren yerler: sc.nextLine() temizliğini unutmak, == ile karşılaştırmak, i <= n yazmak, eşitlikte >= kullanıp son geleni almak.",
  }),
  open({
    id: "nyp-o04",
    topic: "metot",
    points: 8,
    lines: 8,
    prompt: "Yukarıdaki kodda derleme hatası veren satırları bul ve her birinin nedenini yaz. Hatasız olan işaretli satır varsa onu da belirt.",
    code: `public class Hesap {
    static int ortalama(int a, int b) {
        return (a + b) / 2.0;            // (1)
    }
    static int isaret(int x) {
        if (x > 0) {
            return 1;
        } else if (x < 0) {
            return -1;
        }
    }                                    // (2)
    static void selamla() {
        System.out.println("Merhaba");
    }
    public static void main(String[] args) {
        int s = selamla();               // (3)
        double d = ortalama(3, 4);       // (4)
    }
}`,
    modelAnswer:
      "(1) possible lossy conversion from double to int: 2.0 yüzünden sonuç double, dönüş tipi int. (2) missing return statement: x = 0 olduğunda hiçbir return çalışmaz. (3) void cannot be converted to int: void metot değer döndürmez. (4) hatasız: int sonuç double değişkene genişleyerek atanır.",
  }),
  open({
    id: "nyp-o05",
    topic: "metot",
    points: 7,
    lines: 6,
    prompt:
      "Yukarıdaki metotlar aynı sınıfta tanımlı. Her çağrının çıktısını yaz. Ardından sınıfa static double carp(int a, int b) eklenebilir mi, neden?",
    code: `static int carp(int a, int b) {
    return a * b;
}
static double carp(double a, double b) {
    return a * b;
}
static int carp(int a, int b, int c) {
    return a * b * c;
}

System.out.println(carp(2, 3));
System.out.println(carp(2.0, 3));
System.out.println(carp(2, 3, 4));
System.out.println(carp(1.5, 2.0));`,
    modelCode: `6
6.0
24
3.0`,
    modelAnswer:
      "carp(2.0, 3) çağrısında 3 double'a genişletilir ve (double, double) sürümü seçilir. static double carp(int a, int b) eklenemez: parametre listesi mevcut carp(int, int) ile aynı, yalnızca dönüş tipi farklı (already defined).",
  }),
  open({
    id: "nyp-o06",
    topic: "ozyineleme",
    points: 5,
    lines: 5,
    prompt: "faktoriyel(5) çağrısının adımlarını (bekleyen çarpmaları) yaz ve sonucu bul.",
    code: `static int faktoriyel(int n) {
    if (n <= 1) {
        return 1;
    }
    return n * faktoriyel(n - 1);
}`,
    modelAnswer:
      "faktoriyel(5) = 5 · faktoriyel(4) = 5 · 4 · faktoriyel(3) = 5 · 4 · 3 · faktoriyel(2) = 5 · 4 · 3 · 2 · faktoriyel(1) = 120. faktoriyel(1) taban durumdur; çarpmalar geri dönüşte yapılır.",
  }),
  open({
    id: "nyp-o07",
    topic: "ozyineleme",
    points: 5,
    lines: 6,
    prompt: "aⁿ değerini döngü kullanmadan, özyinelemeyle hesaplayan static int us(int a, int n) metodunu yaz. us(3, 4) kaç döner?",
    modelCode: `static int us(int a, int n) {
    if (n == 0) {
        return 1; // taban durum
    }
    return a * us(a, n - 1);
}`,
    modelAnswer: "us(3, 4) = 81.",
  }),
  open({
    id: "nyp-o08",
    topic: "ozyineleme",
    points: 5,
    lines: 6,
    prompt: "Fibonacci sayılarını özyinelemeyle hesaplayan static int fib(int n) metodunu yaz (fib(0) = 0, fib(1) = 1). fib(0)'dan fib(7)'ye kadar değerleri yaz.",
    modelCode: `static int fib(int n) {
    if (n <= 1) {
        return n; // fib(0) = 0, fib(1) = 1
    }
    return fib(n - 1) + fib(n - 2);
}`,
    modelAnswer: "fib(0..7): 0 1 1 2 3 5 8 13.",
  }),
  open({
    id: "nyp-o09",
    topic: "ozyineleme",
    points: 5,
    lines: 5,
    prompt: "yaz(4) ve yaz2(4) çağrılarının çıktısını yaz. İki metottaki taban durum (n == 0 iken return) silinirse ne olur?",
    code: `static void yaz(int n) {
    if (n == 0) {
        return;
    }
    yaz(n - 1);
    System.out.print(n + " ");
}
static void yaz2(int n) {
    if (n == 0) {
        return;
    }
    System.out.print(n + " ");
    yaz2(n - 1);
}`,
    modelAnswer:
      "yaz(4) → 1 2 3 4 (önce en derine iner, yazdırma geri dönüşte olur). yaz2(4) → 4 3 2 1 (önce yazar, sonra çağırır). Taban durumu silinirse çağrılar durmaz ve program StackOverflowError ile çöker.",
  }),

  // Ogrenci grubu
  open({
    id: "nyp-o10",
    groupId: "nyp-g-ogrenci",
    topic: "sinif",
    points: 8,
    lines: 20,
    prompt: "Yukarıdaki özelliklere sahip Ogrenci sınıfını yaz.",
    modelCode: `public class Ogrenci {
    private static int sayac = 0;
    private final int no;
    private String ad;
    private int not;

    public Ogrenci(String ad, int not) {
        this.ad = ad;
        setNot(not); // doğrulamayı tekrar yazmamak için
        sayac++;
        no = sayac;
    }
    public int getNot() {
        return not;
    }
    public void setNot(int not) {
        if (not >= 0 && not <= 100) {
            this.not = not;
        }
    }
    public static int getSayac() {
        return sayac;
    }
    @Override
    public String toString() {
        return no + " " + ad + " " + not;
    }
}`,
    modelAnswer: "final alan constructor'da bir kez atanır, setter'ı olmaz. Constructor setNot'u çağırırsa doğrulama tek yerde kalır.",
  }),
  open({
    id: "nyp-o11",
    groupId: "nyp-g-ogrenci",
    topic: "sinif",
    points: 4,
    lines: 5,
    prompt: "Sınıfın doğru yazıldığını varsayarak çıktıyı yaz.",
    code: `Ogrenci a = new Ogrenci("Ayşe", 85);
Ogrenci b = new Ogrenci("Ali", 70);
Ogrenci c = b;
c.setNot(150);
b.setNot(90);
System.out.println(Ogrenci.getSayac());
System.out.println(c.getNot());
System.out.println(a == c);
System.out.println(a);`,
    modelCode: `2
90
false
1 Ayşe 85`,
    modelAnswer:
      "Ogrenci c = b; yeni nesne üretmez, bu yüzden sayaç 2 kalır ve c ile b aynı nesnedir. setNot(150) reddedilir, b.setNot(90) aynı nesneyi değiştirir.",
  }),
  open({
    id: "nyp-o12",
    groupId: "nyp-g-ogrenci",
    topic: "sinif",
    points: 3,
    lines: 4,
    prompt:
      "Ogrenci sınıfında iki değişiklik düşün. Constructor'da this.ad = ad yerine yukarıdaki ilk satır yazılsaydı a.toString() ne yazardı? Sınıfa yukarıdaki setNo metodu eklenirse ne olur?",
    code: `// 1) constructor'da this.ad = ad yerine
ad = ad;

// 2) sınıfa eklenen metot
public void setNo(int no) {
    this.no = no;
}`,
    modelAnswer:
      "ad = ad; parametreyi kendine atar, alan null kalır: 1 null 85. setNo eklenirse \"cannot assign a value to final variable no\" derleme hatası alınır.",
  }),

  // Sekil grubu
  open({
    id: "nyp-o13",
    groupId: "nyp-g-sekil",
    topic: "kalitim",
    points: 8,
    lines: 5,
    prompt: "Ortak koddaki programın çıktısını yaz.",
    modelCode: `Şekil: 0.0
Dikdörtgen: 12.0
Kare: 25.0
50.0`,
    modelAnswer:
      "bilgi() içindeki alan() çağrısı, nesnenin gerçek tipindeki ezilmiş sürümü çalıştırır (s2 için Dikdortgen'in, k için de Dikdortgen'den gelen sürüm).",
  }),
  open({
    id: "nyp-o14",
    groupId: "nyp-g-sekil",
    topic: "kalitim",
    points: 4,
    lines: 4,
    prompt: "Dikdortgen içindeki alan() ile Kare içindeki alan(int kat) metotlarından hangisi override, hangisi overload? Neden?",
    modelAnswer:
      "Dikdortgen.alan() override: üst sınıftaki alan() ile adı ve parametre listesi aynı. Kare.alan(int kat) overload: adı aynı, parametre listesi farklı; üst sınıftakini ezmez, yanına yeni bir sürüm ekler.",
  }),
  open({
    id: "nyp-o15",
    groupId: "nyp-g-sekil",
    topic: "kalitim",
    points: 4,
    lines: 4,
    prompt:
      "Sekil sınıfında ad alanı protected yerine private olsaydı hangi satır hata verirdi? Dikdortgen constructor'ındaki super(\"Dikdörtgen\") satırı silinseydi ne olurdu?",
    modelAnswer:
      "private olsaydı Kare constructor'ındaki ad = \"Kare\"; satırı \"ad has private access in Sekil\" hatası verirdi. super(...) silinseydi derleyici gizlice super() çağırmaya çalışır; Sekil'de parametresiz constructor olmadığı için derleme hatası olur.",
  }),
  open({
    id: "nyp-o16",
    groupId: "nyp-g-sekil",
    topic: "kalitim",
    points: 4,
    lines: 4,
    prompt: "Sekil sınıfındaki alan() metodu final olsaydı ne olurdu? Sekil sınıfının kendisi final olsaydı?",
    modelAnswer:
      "alan() final olsaydı Dikdortgen'deki ezme derleme hatası verirdi (overridden method is final). Sekil final olsaydı hiçbir sınıf ondan türeyemezdi (cannot inherit from final Sekil).",
  }),

  // -------------------------------------------------------------------------
  // Açık uçlu: özetteki "kağıtta çöz" soruları
  // -------------------------------------------------------------------------
  open({
    id: "nyp-o21",
    topic: "string",
    lines: 8,
    prompt: "Bir String'deki boşlukları sayan static int boslukSay(String s) metodunu charAt ile yaz.",
    modelCode: `static int boslukSay(String s) {
    int say = 0;
    for (int i = 0; i < s.length(); i++) {
        if (s.charAt(i) == ' ') {
            say++;
        }
    }
    return say;
}`,
    modelAnswer: "char karşılaştırması == ile ve tek tırnakla yapılır (' ').",
  }),
  open({
    id: "nyp-o22",
    topic: "dizi",
    lines: 8,
    prompt: "Bir int dizisindeki en büyük elemanı döndüren static int enBuyuk(int[] d) metodunu yaz.",
    modelCode: `static int enBuyuk(int[] d) {
    int max = d[0];
    for (int i = 1; i < d.length; i++) {
        if (d[i] > max) {
            max = d[i];
        }
    }
    return max;
}`,
    modelAnswer: "max = d[0] ile başla; 0 ile başlarsan bütün sayılar negatifken yanlış sonuç alırsın.",
  }),
  open({
    id: "nyp-o23",
    topic: "metot",
    lines: 3,
    prompt: "Yukarıdaki metotta hata nerede, nasıl düzeltilir?",
    code: `static int ortalama(int a, int b) {
    return (a + b) / 2.0;
}`,
    modelAnswer: "2.0 yüzünden sonuç double olur; dönüş tipi int olduğu için kayıplı dönüşüm derleme hatası verir. Dönüş tipini double yap.",
  }),
  open({
    id: "nyp-o24",
    topic: "ozyineleme",
    lines: 6,
    prompt: "1'den n'e kadar toplayan özyinelemeli static int topla(int n) metodunu yaz. topla(4) çağrısını adım adım izle.",
    modelCode: `static int topla(int n) {
    if (n == 1) {
        return 1;
    }
    return n + topla(n - 1);
}`,
    modelAnswer: "topla(4) = 4 + topla(3) = 4 + 3 + topla(2) = 4 + 3 + 2 + topla(1) = 10.",
  }),
  open({
    id: "nyp-o25",
    topic: "ozyineleme",
    lines: 3,
    prompt: "Bu metot neden hata verir, nasıl düzeltilir?",
    code: `static int f(int n) {
    return n * f(n - 1);
}`,
    modelAnswer: "Taban durumu yok, çağrılar bitmez: StackOverflowError (çalışma zamanı). Başına if (n <= 1) return 1; ekle.",
  }),
  open({
    id: "nyp-o26",
    topic: "sinif",
    lines: 16,
    prompt:
      "private ad ve bakiye alanlı, parametreli constructor'ı, getter'ları ve yatir(double) / cek(double) metotları olan Hesap sınıfını yaz. Çekilen tutar bakiyeden büyükse çekme olmasın.",
    modelCode: `public class Hesap {
    private String ad;
    private double bakiye;

    public Hesap(String ad, double bakiye) {
        this.ad = ad;
        this.bakiye = bakiye;
    }
    public String getAd() {
        return ad;
    }
    public double getBakiye() {
        return bakiye;
    }
    public void yatir(double tutar) {
        if (tutar > 0) {
            bakiye += tutar;
        }
    }
    public boolean cek(double tutar) {
        if (tutar > 0 && tutar <= bakiye) {
            bakiye -= tutar;
            return true;
        }
        return false;
    }
}`,
    modelAnswer: "Bakiye için setter yazmamak kapsüllemenin amacına uygun: değişiklik yalnızca kurallı metotlarla olur.",
  }),
  open({
    id: "nyp-o27",
    topic: "sinif",
    lines: 3,
    prompt: "Yukarıdaki kod ne yazar? Neden? Nasıl düzeltilir?",
    code: `class Kitap {
    String ad;
    public Kitap(String ad) {
        ad = ad;
    }
}

Kitap k = new Kitap("Suç ve Ceza");
System.out.println(k.ad);`,
    modelAnswer: "null. this olmadığı için parametre kendine atanıyor, alan boş kalıyor. Düzeltme: this.ad = ad;",
  }),
  open({
    id: "nyp-o28",
    topic: "kalitim",
    lines: 10,
    prompt:
      "Hayvan sınıfında sesCikar() \"...\" yazsın. Kedi extends Hayvan bu metodu \"Miyav\" yazacak şekilde ezsin. İki sınıfı yaz. Yukarıdaki iki satır ne yazar?",
    code: `Hayvan h = new Kedi();
h.sesCikar();`,
    modelCode: `class Hayvan {
    public void sesCikar() {
        System.out.println("...");
    }
}
class Kedi extends Hayvan {
    @Override
    public void sesCikar() {
        System.out.println("Miyav");
    }
}`,
    modelAnswer: "\"Miyav\". Değişkenin tipi Hayvan olsa da nesne Kedi; ezilen metot çalışma anında nesnenin tipine göre seçilir.",
  }),
  open({
    id: "nyp-o29",
    topic: "sinif",
    lines: 4,
    prompt:
      "Yukarıdaki sınıfta static int sayac ile int no farkı nedir? Üç nesne oluşturulunca her birinin no değeri ve sayac ne olur?",
    code: `class Sayac {
    static int sayac = 0;
    int no;
    Sayac() {
        sayac++;
        no = sayac;
    }
}`,
    modelAnswer: "sayac sınıfa ait tek kutudur, no her nesnede ayrıdır. no değerleri 1, 2, 3; sayac 3.",
  }),

  // -------------------------------------------------------------------------
  // Çoktan seçmeli: çıktı ve kavram pratiği
  // -------------------------------------------------------------------------
  mcq({
    id: "nyp-m01",
    topic: "string",
    prompt: "Yukarıdaki kodun çıktısı nedir?",
    code: `String s = "Merhaba";
System.out.println(s.length() + s.charAt(0));`,
    options: ["7M", "84", "M7", "8", "Derleme hatası"],
    answer: "B",
    explanation:
      "Parantez içinde String yok: int + char toplanır. 'M' karakterinin sayı değeri 77, 7 + 77 = 84. Başta bir String olsaydı birleştirme olurdu.",
  }),
  mcq({
    id: "nyp-m02",
    topic: "temel",
    prompt: "Yukarıdaki satırın çıktısı nedir?",
    code: `System.out.println("Sonuç: " + 2 + 3);`,
    options: ["Sonuç: 5", "Sonuç: 23", "Sonuç: 2 3", "5", "Derleme hatası"],
    answer: "B",
    explanation: "+ soldan sağa işlenir. Önce String geldiği için 2 ve 3 metne eklenir: Sonuç: 23.",
  }),
  mcq({
    id: "nyp-m03",
    topic: "temel",
    prompt: "Yukarıdaki satırın çıktısı nedir?",
    code: `System.out.println(2 + 3 + " sonuç");`,
    options: ["23 sonuç", "5 sonuç", "2 3 sonuç", "sonuç 5", "Derleme hatası"],
    answer: "B",
    explanation: "Soldan sağa: önce 2 + 3 = 5 (sayı toplama), sonra metin eklenir.",
  }),
  mcq({
    id: "nyp-m04",
    topic: "temel",
    prompt: "Yukarıdaki kodun çıktısı nedir?",
    code: `double d = 7 / 2;
System.out.println(d);`,
    options: ["3.5", "3", "3.0", "4.0", "Derleme hatası"],
    answer: "C",
    explanation: "Önce tam sayı bölmesi yapılır (7 / 2 = 3), sonra double'a genişler: 3.0. Doğrusu 7 / 2.0.",
  }),
  mcq({
    id: "nyp-m05",
    topic: "string",
    prompt: "Yukarıdaki kodun çıktısı nedir?",
    code: `String a = "java";
String b = "java";
String c = new String("java");
System.out.println((a == b) + " " + (a == c) + " " + a.equals(c));`,
    options: ["true true true", "true false true", "false false true", "true false false", "false true true"],
    answer: "B",
    explanation: "Aynı literal String Pool'daki tek nesneyi gösterir (a == b true). new heap'te yeni nesne üretir (a == c false). equals içeriğe bakar.",
  }),
  mcq({
    id: "nyp-m06",
    topic: "string",
    prompt: "Yukarıdaki kodun çıktısı nedir?",
    code: `String s = "Programlama";
System.out.println(s.substring(3, 7));`,
    options: ["gram", "gramm", "ogra", "ramla", "gra"],
    answer: "A",
    explanation: "3. indeksten (g) başlar, 7. indeksi (l) almaz: g r a m.",
  }),
  mcq({
    id: "nyp-m07",
    topic: "string",
    prompt: "Yukarıdaki kodun çıktısı nedir?",
    code: `String s = "banana";
System.out.println(s.indexOf("an") + "," + s.lastIndexOf("an"));`,
    options: ["1,3", "1,4", "2,4", "0,3", "1,1"],
    answer: "A",
    explanation: "b0 a1 n2 a3 n4 a5: \"an\" ilk olarak 1'de, son olarak 3'te başlar.",
  }),
  mcq({
    id: "nyp-m08",
    topic: "dizi",
    prompt: "Yukarıdaki kodun çıktısı nedir?",
    code: `int[] a = {1, 2, 3};
int[] b = a;
b[0] = 99;
System.out.println(a[0]);`,
    options: ["1", "99", "0", "Derleme hatası", "null"],
    answer: "B",
    explanation: "int[] b = a; kopya değildir, iki değişken aynı diziyi gösterir. Bağımsız kopya için Arrays.copyOf ya da clone.",
  }),
  mcq({
    id: "nyp-m09",
    topic: "dizi",
    prompt: "Yukarıdaki tanımlara göre hangi ifade derleme hatası verir?",
    code: `int[] a = {4, 8, 15};
String s = "abc";`,
    options: ["a.length", "a.length()", "s.length()", "a[a.length - 1]", "Arrays.toString(a)"],
    answer: "B",
    explanation: "Dizide length bir alandır, parantez almaz. String'de length() metottur.",
  }),
  mcq({
    id: "nyp-m10",
    topic: "dizi",
    prompt: "Yukarıdaki kodun çıktısı nedir?",
    code: `int[] a = {1, 2, 3};
for (int x : a) {
    x = x * 10;
}
System.out.println(Arrays.toString(a));`,
    options: ["[10, 20, 30]", "[1, 2, 3]", "[1, 20, 30]", "[0, 0, 0]", "Derleme hatası"],
    answer: "B",
    explanation: "for-each değişkeni elemanın kopyasıdır; x'i değiştirmek diziyi değiştirmez. Değiştirmek için indeksli for gerekir.",
  }),
  mcq({
    id: "nyp-m11",
    topic: "dizi",
    prompt: "Yukarıdaki kod çalıştırılınca ne olur?",
    code: `int[] a = new int[3];
System.out.println(a[3]);`,
    options: ["0 yazar", "null yazar", "Derleme hatası", "ArrayIndexOutOfBoundsException (çalışma zamanı)", "3 yazar"],
    answer: "D",
    explanation: "Geçerli indeksler 0, 1, 2. Kod derlenir ama çalışırken hata fırlatır.",
  }),
  mcq({
    id: "nyp-m12",
    topic: "dizi",
    prompt: "Scanner ile nextInt()'ten hemen sonra çağrılan nextLine() neden boş satır döndürür?",
    options: [
      "nextInt() Scanner'ı kapatır.",
      "Sayıdan sonra basılan Enter tamponda kalır, nextLine() onu okur.",
      "nextLine() yalnızca harf okur.",
      "import eksiktir.",
      "nextLine() ilk çağrıda hep boş döner.",
    ],
    answer: "B",
    explanation: "Çözüm: nextInt()'ten sonra fazladan bir sc.nextLine(); ile tamponu temizlemek.",
  }),
  mcq({
    id: "nyp-m13",
    topic: "metot",
    prompt: "Yukarıdaki kodun çıktısı nedir?",
    code: `static void artir(int x) {
    x++;
}

int x = 5;
artir(x);
System.out.println(x);`,
    options: ["5", "6", "0", "Derleme hatası", "null"],
    answer: "A",
    explanation: "İlkel türler değer olarak kopyalanır; metot içindeki x ayrı bir değişkendir.",
  }),
  mcq({
    id: "nyp-m14",
    topic: "metot",
    prompt: "Yukarıdaki kodun çıktısı nedir?",
    code: `static void degistir(int[] d) {
    d[0] = 0;
}

int[] a = {7, 8};
degistir(a);
System.out.println(a[0]);`,
    options: ["7", "0", "8", "Derleme hatası", "null"],
    answer: "B",
    explanation: "Diziye referans gider; d[0] = 0 asıl diziyi değiştirir. (d = new int[]{...} yazsaydık çağıranı etkilemezdi.)",
  }),
  mcq({
    id: "nyp-m15",
    topic: "metot",
    prompt: "Yukarıdaki iki metot aynı sınıfta tanımlı. Son satır ne yazar?",
    code: `static int topla(int a, int b) {
    return a + b;
}
static double topla(double a, double b) {
    return a + b;
}

System.out.println(topla(2, 3.5));`,
    options: ["5", "5.5", "6", "Derleme hatası", "5.0"],
    answer: "B",
    explanation: "Uygun (int, double) sürümü yok; 2 double'a genişletilir ve (double, double) seçilir: 5.5.",
  }),
  mcq({
    id: "nyp-m16",
    topic: "metot",
    prompt: "Yukarıdaki iki metot aynı sınıfa yazılırsa ne olur?",
    code: `static int f(int a) {
    return a;
}
static double f(int a) {
    return a * 2.0;
}`,
    options: [
      "Overload olur, çağrıya göre seçilir.",
      "Derleme hatası: method f(int) is already defined.",
      "Çalışma zamanı hatası.",
      "Sonradan yazılan öncekini ezer.",
      "double olan öncelik kazanır.",
    ],
    answer: "B",
    explanation: "Overload için parametre listesi farklı olmalı; yalnızca dönüş tipi farkı yetmez.",
  }),
  mcq({
    id: "nyp-m17",
    topic: "ozyineleme",
    prompt: "f(7) kaç döner?",
    code: `static int f(int n) {
    if (n <= 0) {
        return 0;
    }
    return n + f(n - 2);
}`,
    options: ["28", "16", "12", "15", "7"],
    answer: "B",
    explanation: "f(7) = 7 + 5 + 3 + 1 + f(−1) = 16 + 0 = 16.",
  }),
  mcq({
    id: "nyp-m18",
    topic: "ozyineleme",
    prompt: "yaz(3) çağrısının çıktısı nedir?",
    code: `static void yaz(int n) {
    if (n == 0) {
        return;
    }
    yaz(n - 1);
    System.out.print(n + " ");
}`,
    options: ["3 2 1", "1 2 3", "0 1 2 3", "3 2 1 0", "Hiçbir şey"],
    answer: "B",
    explanation: "Yazdırma özyinelemeli çağrıdan sonra: önce en derine iner, dönüşte 1, 2, 3 yazar.",
  }),
  mcq({
    id: "nyp-m19",
    topic: "ozyineleme",
    prompt: "fib(0) = 0, fib(1) = 1 ve fib(n) = fib(n − 1) + fib(n − 2) ise fib(6) kaçtır?",
    options: ["5", "8", "13", "6", "21"],
    answer: "B",
    explanation: "0 1 1 2 3 5 8 → fib(6) = 8.",
  }),
  mcq({
    id: "nyp-m20",
    topic: "ozyineleme",
    prompt: "Taban durumu olmayan özyinelemeli bir metot çağrılınca ne olur?",
    options: [
      "Derleme hatası",
      "Sonsuz döngü, program hiç bitmez",
      "StackOverflowError (çalışma zamanı)",
      "0 döner",
      "NullPointerException",
    ],
    answer: "C",
    explanation: "Her çağrı yığına bir kayıt ekler; yığın dolunca StackOverflowError fırlatılır.",
  }),
  mcq({
    id: "nyp-m21",
    topic: "sinif",
    prompt: "Yukarıdaki kodun çıktısı nedir?",
    code: `class Kitap {
    String ad;
    Kitap(String ad) {
        ad = ad;
    }
}

Kitap k = new Kitap("Suç ve Ceza");
System.out.println(k.ad);`,
    options: ["Suç ve Ceza", "null", "Derleme hatası", "\"\" (boş metin)", "ad"],
    answer: "B",
    explanation: "this yok: parametre kendine atanır, alan varsayılan değeri null'da kalır.",
  }),
  mcq({
    id: "nyp-m22",
    topic: "sinif",
    prompt: "Yukarıdaki kodun çıktısı nedir?",
    code: `class Sayac {
    static int sayac = 0;
    int no;
    Sayac() {
        sayac++;
        no = sayac;
    }
}

Sayac s1 = new Sayac();
Sayac s2 = new Sayac();
Sayac s3 = new Sayac();
System.out.println(Sayac.sayac + " " + s2.no);`,
    options: ["3 2", "1 1", "3 3", "2 2", "0 2"],
    answer: "A",
    explanation: "static alan sınıfa ait tek kutudur: 3. no her nesnede ayrı: 1, 2, 3.",
  }),
  mcq({
    id: "nyp-m23",
    topic: "kalitim",
    prompt: "Yukarıdaki kodun çıktısı nedir?",
    code: `class Hayvan {
    public void sesCikar() {
        System.out.println("...");
    }
}
class Kedi extends Hayvan {
    @Override
    public void sesCikar() {
        System.out.println("Miyav");
    }
}

Hayvan h = new Kedi();
h.sesCikar();`,
    options: ["...", "Miyav", "Derleme hatası", "Hayvan", "İkisi de"],
    answer: "B",
    explanation: "Derlemede değişken tipine (Hayvan) bakılır; çalışmada gerçek nesnenin (Kedi) sürümü çalışır.",
  }),
  mcq({
    id: "nyp-m24",
    topic: "kalitim",
    prompt: "Yukarıdaki kodun çıktısı nedir?",
    code: `class A {
    A() {
        System.out.print("A ");
    }
}
class B extends A {
    B() {
        System.out.print("B ");
    }
}
class C extends B {
    C() {
        System.out.print("C ");
    }
}

new C();`,
    options: ["C B A", "A B C", "C", "A C", "B C"],
    answer: "B",
    explanation: "Her constructor önce (gizli) super() çağırır; constructor'lar en üstten aşağı çalışır.",
  }),
  mcq({
    id: "nyp-m25",
    topic: "kalitim",
    prompt: "Yukarıdaki kod derlenince ne olur?",
    code: `class P {
    P(String s) {
        System.out.println(s);
    }
}
class Q extends P {
    Q() {
        System.out.println("Q");
    }
}`,
    options: [
      "Sorun olmaz, Java boş String gönderir.",
      "Derleme hatası: derleyici super() çağırmaya çalışır, parametresiz constructor yok.",
      "Çalışma zamanı hatası",
      "Üst sınıf hiç oluşturulmaz.",
      "Alanlar null olur ama çalışır.",
    ],
    answer: "B",
    explanation: "super(...) yazılmazsa derleyici super() ekler; eşleşen constructor yoksa derleme hatası.",
  }),
  mcq({
    id: "nyp-m26",
    topic: "kalitim",
    prompt: "Yukarıdaki kod derlenince ne olur?",
    code: `class Ust {
    public final void yaz() {
        System.out.println("Ust");
    }
}
class Alt extends Ust {
    public void yaz() {
        System.out.println("Alt");
    }
}`,
    options: ["Overload olur", "Derleme hatası: final metot ezilemez", "Üst sınıf sürümü gizlenir", "Çalışma zamanı hatası", "Sorun olmaz"],
    answer: "B",
    explanation: "final metot ezilemez (cannot override … overridden method is final). final sınıftan ise hiç türetilemez.",
  }),
  mcq({
    id: "nyp-m27",
    topic: "kalitim",
    prompt: "Yukarıdaki kod derlenince ne olur?",
    code: `class Ust {
    private String ad;
}
class Alt extends Ust {
    void degistir() {
        ad = "x";
    }
}`,
    options: [
      "Çalışır, alt sınıf miras alır.",
      "Derleme hatası: ad has private access",
      "Yeni bir alan oluşur.",
      "Çalışma zamanı hatası",
      "Yalnızca aynı pakette çalışır.",
    ],
    answer: "B",
    explanation: "private alan miras alınır ama alt sınıftan doğrudan erişilemez; protected olsaydı erişilirdi.",
  }),
  mcq({
    id: "nyp-m28",
    topic: "kalitim",
    prompt: "Yukarıdaki kodda u.bilgi() ve u.ornek() hangi sınıfın sürümünü çalıştırır?",
    code: `class Ust {
    static void bilgi() {
        System.out.println("Ust static");
    }
    void ornek() {
        System.out.println("Ust ornek");
    }
}
class Alt extends Ust {
    static void bilgi() {
        System.out.println("Alt static");
    }
    @Override
    void ornek() {
        System.out.println("Alt ornek");
    }
}

Ust u = new Alt();
u.bilgi();
u.ornek();`,
    options: ["Alt, Alt", "Ust, Alt", "Alt, Ust", "Ust, Ust", "Derleme hatası"],
    answer: "B",
    explanation: "static metot ezilmez, gizlenir: değişken tipine (Ust) göre seçilir. Örnek metot gerçek nesneye (Alt) göre seçilir.",
  }),
  mcq({
    id: "nyp-m29",
    topic: "temel",
    prompt: "Yukarıdaki kodun çıktısı nedir?",
    code: `int x = 10;
int y = x++ + ++x;
System.out.println(x + " " + y);`,
    options: ["12 22", "11 21", "12 21", "11 22", "12 20"],
    answer: "A",
    explanation: "x++ önce 10'u verir sonra x = 11 olur; ++x önce artırır: 12. y = 10 + 12 = 22, x = 12.",
  }),
  mcq({
    id: "nyp-m30",
    topic: "temel",
    prompt: "JDK, JRE ve JVM arasındaki ilişki hangisidir?",
    options: ["JVM ⊃ JRE ⊃ JDK", "JDK ⊃ JRE ⊃ JVM", "JRE ⊃ JDK ⊃ JVM", "Üçü birbirinden bağımsızdır", "JDK = JVM"],
    answer: "B",
    explanation: "JDK geliştirme paketi (derleyici dahil), JRE çalıştırma ortamı, JVM bytecode'u çalıştıran sanal makine.",
  }),
  mcq({
    id: "nyp-m31",
    topic: "temel",
    prompt: "Yukarıdaki kodun çıktısı nedir?",
    code: `int g = 2;
switch (g) {
    case 1:
        System.out.print("A");
    case 2:
        System.out.print("B");
    case 3:
        System.out.print("C");
        break;
    default:
        System.out.print("D");
}`,
    options: ["B", "BC", "BCD", "ABC", "D"],
    answer: "B",
    explanation: "case 2'de break yok, alttaki case'e düşer (fall-through) ve C'deki break'te durur.",
  }),
  mcq({
    id: "nyp-m32",
    topic: "temel",
    prompt: "Yukarıdaki satırın çıktısı nedir?",
    code: `System.out.println(10 + 4 * 3 - 6 / 2);`,
    options: ["39", "19", "18", "21", "16"],
    answer: "B",
    explanation: "Önce çarpma ve bölme: 10 + 12 − 3 = 19.",
  }),
  mcq({
    id: "nyp-m33",
    topic: "ozyineleme",
    prompt: "ters(\"Java\") ne döner?",
    code: `static String ters(String s) {
    if (s.length() <= 1) {
        return s;
    }
    return ters(s.substring(1)) + s.charAt(0);
}`,
    options: ["Java", "avaJ", "aavJ", "J", "Derleme hatası"],
    answer: "B",
    explanation: "Her adımda ilk harf sona eklenir: ters(\"Java\") = ters(\"ava\") + J = (ters(\"va\") + a) + J = \"av\" + \"a\" + \"J\" = avaJ.",
  }),
  mcq({
    id: "nyp-m34",
    topic: "dizi",
    prompt: "Yukarıdaki dizi için m[1][2], m.length ve m[0].length sırasıyla nedir?",
    code: `int[][] m = {{1, 2, 3}, {4, 5, 6}};`,
    options: ["6, 2, 3", "5, 3, 2", "6, 3, 2", "2, 2, 3", "3, 2, 3"],
    answer: "A",
    explanation: "m[1] ikinci satır (4 5 6), [2] üçüncü sütun: 6. m.length satır sayısı (2), m[0].length sütun sayısı (3).",
  }),
  mcq({
    id: "nyp-m35",
    topic: "dizi",
    prompt: "Yukarıdaki kodun çıktısı nedir?",
    code: `int[] a = {1, 2, 3};
int[] b = Arrays.copyOf(a, 5);
System.out.println(Arrays.toString(b));`,
    options: ["[1, 2, 3]", "[1, 2, 3, 0, 0]", "[1, 2, 3, null, null]", "Hata", "[0, 0, 1, 2, 3]"],
    answer: "B",
    explanation: "copyOf büyütürse yeni yerleri varsayılan değerle (int için 0) doldurur.",
  }),
  mcq({
    id: "nyp-m36",
    topic: "sinif",
    prompt: "Yukarıdaki kod derlenince ne olur?",
    code: `class Ornek {
    int x = 5;
    static void yaz() {
        System.out.println(x);
    }
}`,
    options: [
      "Çalışır.",
      "Derleme hatası: non-static variable cannot be referenced from a static context",
      "Alan null döner.",
      "Çalışma zamanı hatası",
      "Alan otomatik static olur.",
    ],
    answer: "B",
    explanation: "static metot nesneye bağlı değildir; içinde örnek alanı ve this kullanılamaz.",
  }),
];
