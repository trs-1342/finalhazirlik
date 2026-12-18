# Final Hazırlık

Algoritma Analizi ve Nesne Yönelimli Programlama (Java) finallerine hazırlanan öğrenciler için mobil odaklı test sitesi.

- Ders, konu, soru tipi (test / klasik / bağlantılı), soru sayısı, mod (pratik / sınav) ve süre seçilir.
- Sorular tek tek ya da alt alta, istenen yazı boyutunda çözülür.
- Her şey tarayıcıda otomatik kaydedilir; sayfa kapansa da kaldığın yerden devam edilir. Silme yalnızca onaylı "Sıfırla" ile olur.
- Sonuç ekranı: konulara göre başarı, çözümler, yanlışları tekrar çöz, zayıf konulardan yeni test.
- Kâğıt düzenleyici: soruları blok blok taşı, değiştir, çıkar, ekle; sonra sınav kâğıdı ve cevap anahtarını tarayıcıdan PDF olarak kaydet.

Sunucu ve veritabanı yok. `next build` her şeyi `out/` klasörüne statik dosya olarak çıkarır.

## Çalıştırma

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # statik çıktı: out/
npm test           # soru bankası + kombinasyon + arayüz testleri
```

## Klasör yapısı

```
app/                  Next.js giriş noktası (layout, tek sayfa, globals.css)
components/           Ekranlar
  App.tsx             Ekran seçimi (state.view), üst çubuk, yazdırma alanı
  Home.tsx            Ana sayfa: devam et, ders seç, geçmiş
  Setup.tsx           Test kurulumu (ayarlar anında kaydedilir)
  TestRunner.tsx      Test çözme: tek tek / alt alta, sayaç, gezinme, klavye
  QuestionView.tsx    Tek soru (test sırasında ve çözümlerde aynı bileşen)
  Results.tsx         Sonuç, konu analizi, çözümler, klasik soru puanlama
  PaperEditor.tsx     Kâğıt düzenleyici
  PrintPaper.tsx      Yazdırılan sınav kâğıdı ve cevap anahtarı
  Settings.tsx        Görünüm, yedek al/yükle, sıfırla
  ui.tsx              Küçük ortak parçalar (Modal, Confirm, Chip…)
data/                 Soru bankası
  courses.ts          Dersler ve konular
  algoritma.ts        Algoritma soruları (deneme sınavlarından)
  algoritma-ek.ts     Graf, hash, en iyi/en kötü durum, "verilen algoritma" grupları
  nyp.ts              NYP soruları (klasik + çoktan seçmeli)
  index.ts            Bütün soruları birleştirir
lib/
  types.ts            Bütün tipler
  blocks.ts           Bağlantılı soruların bozulmaz kalmasının garantisi (aşağıda)
  quiz.ts             Test oluşturma ve puanlama (saf fonksiyonlar)
  storage.ts          localStorage, şema sürümü, taşıma, yedek ve onarım
  store.tsx           Reducer + otomatik kayıt
  print.tsx           Yazdırma (window.print)
  config.ts           Site adı, geri bildirim bağlantısı
scripts/
  check-data.ts       Soru bankası denetimi
  check-combos.ts     Ayar ve düzenleme kombinasyonları testi
  ui-test/            Arayüz testleri (jsdom)
```

## Bağlantılı sorular neden bozulamaz?

Bir **blok** ya tek bir sorudur ya da bir grubun bütün soruları (bankadaki sırasıyla). Test oluşturma, kâğıtta taşıma/değiştirme/çıkarma/ekleme ve yanlışları tekrar çözme gibi her işlem blok düzeyinde yapılır (`lib/blocks.ts`). Bir grup yarım kalamaz, araya soru giremez, iç sırası değişemez.

Ek güvence olarak kayıttan ya da yedek dosyasından gelen her soru listesi `normalizeIds()` ile yeniden bloklara çevrilir; eksik ya da karışık bir liste otomatik onarılır.

`npm run check:combos` bunu binlerce konu × tip × sayı × karıştırma ayarında ve rastgele kâğıt düzenlemelerinde dener. `-- --tam` ile bütün konu alt kümeleri denenir (birkaç dakika sürer).

## Kayıt nasıl çalışır?

`lib/storage.ts`:

1. Her değişiklik 250 ms sonra `localStorage`'a yazılır; sekme gizlenince ya da kapanınca beklemeden yazılır.
2. Kayıtta `schemaVersion` var. Veri şekli değişirse `MIGRATIONS` içine bir adım eklenir; eski kayıt silinmez, yeni şekle taşınır.
3. Her yazmadan önce son sağlam kayıt `.backup` anahtarına kopyalanır. Ana kayıt bozulursa yedekten açılır; ikisi de bozuksa bozuk metin `.corrupt` altında saklanır.
4. Bankadan silinmiş bir soru kayıtlı testten çıkarılır, diğer cevaplar korunur.

## Soru eklemek

1. `data/` içindeki dosyaya `mcq({...})` ya da `open({...})` ile soru ekle. `id` benzersiz ve kalıcı olmalı.
2. Bağlantılı soru için önce `...Groups` listesine grup ekle, sorulara `groupId` ver ve soruları art arda yaz.
3. `npm test` çalıştır.

Açıklamalarda "A şıkkı" gibi harf kullanma: şıklar karıştırılabildiği için içerikten bahset (denetim bunu yakalar).

## Not

Sorular ders notlarından hazırlanmış çalışma sorularıdır; hocanın gerçek sınavı değildir. Sitede kişisel bilgi yoktur.
