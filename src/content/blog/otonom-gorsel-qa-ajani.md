---
title: "Bir siteyi baştan sona gezip görsel + teknik sağlığını çıkaran denetim ajanı"
description: "Tek komutla sayfaları gezip ekran görüntüsü, yerleşim, taşma ve yapısal veri sağlığını raporlayan otonom görsel QA ajanının mimarisi ve ölçüm adımları."
h1: "Otonom QA"
published: 2026-07-19
author:
  name: "Gonet"
  role: "Creative AI Ajansı — Geliştirme Günlüğü (Kurucu Operatör Onaylı)"
category: "Geliştirme Günlüğü"
tags: ["otomasyon", "qa", "test"]
readingMinutes: 5
sliderLines:
  - OTONOM
  - QA
sliderEtiket: "Otomasyon"
ogImage: "/blog/blog-otonom-gorsel-qa-ajani.jpg"
ogImageLight: "/blog/blog-otonom-gorsel-qa-ajani-light.jpg"
updated: 2026-12-23
draft: false
---

Bir web sitesini yayına almadan önce her sayfayı masaüstü ve mobilde tek tek açıp "düzgün görünüyor mu, bir öğe taşmış mı, şema kırılmış mı?" diye kontrol etmek saatler alır ve göz yoruldukça kritik hatalar kaçar. Bu tekrar eden işi bir kez net kurallarla tarif edip otonom görsel QA ajanına devrettik.

Ajan, siteyi baştan sona dolaşır, gerçek tarayıcıda ekran görüntülerini alır ve hem görsel yerleşimi hem de yapısal/teknik sağlığı tek raporda özetler. Aynı denetim her yayın öncesinde aynı titizlikle tekrarlanır. Böylece insan gözünün yorulup atladığı küçük hizalanma, kırık görsel veya taşma sorunları canlıya çıkmadan yakalanır.

## Otonom görsel QA ajanı tam olarak hangi katmanları denetler?

Otonom görsel QA ajanı üç temel katmanı aynı koşuda tarar: görsel yerleşim, teknik erişilebilirlik ve makine okunabilirliği. Başsız tarayıcıyla farklı ekran genişliklerinde sayfayı yükler, kaydırma taşmalarını, dokunma hedeflerini, yüklenemeyen medya dosyalarını ve konsol hatalarını deterministik olarak ölçer.

| Denetim Katmanı | Ölçülen Sinyal | Kabul Eşiği | Hata Durumunda Etki |
| --- | --- | --- | --- |
| **Görsel Yerleşim** | Yatay taşma (`scrollWidth - innerWidth`) | `0 px` (`390×844`, `768×1024`, `1440×900`) | Mobilde kesilen metin ve bozulan kaydırma |
| **Dokunma Hedefi** | Etkileşimli düğme ve bağlantı boyutu | En az `44×44 px` | Mobil kullanıcının yanlış yere dokunması |
| **Tema ve Kontrast** | Açık ve koyu temada metin görünürlüğü | Okunabilir kontrast ve kesilmemiş başlıklar | Marka güveni ve erişilebilirlik kaybı |
| **Konsol ve Ağ** | JavaScript hatası, `4xx/5xx` kaynak isteği | `0` kritik hata, `0` kırık görsel | Eksik bileşen ve bozuk dönüşüm akışı |
| **Yapısal Veri (AEO)** | `H1` tekilliği, `canonical`, JSON-LD geçerliliği | Tek `H1`, geçerli şema, çalışan `og:image` | Arama ve yapay zekâ alıntı kaybı |

## Örnek çıktı ve çalışma akışı

Yayın öncesi QA ajanı, sitenin belirlenen kırılımlarını ve temalarını sırayla tarar. Ekran görüntüleriyle birlikte sayısal bir özet rapor üretir:

```text
[QA RAPORU] Kritik şablon taraması (1440×900 + 768×1024 + 390×844)
- Görsel Yerleşim   : Yatay taşma 0 px (açık ve koyu tema)
- Başlık Hiyerarşisi: Tek H1, atlayan alt başlık yok
- Medya ve Ağ       : Kırık görsel 0, konsol hatası 0
- JSON-LD Şema      : Geçerli Organization / Article / FAQPage
```

Bu rapor yayın kapısı öncesinde [panel.gonet.com.tr](https://panel.gonet.com.tr) iş akışıyla bağlantılı biçimde değerlendirilir. Üreten birim ile doğrulayan birimin ayrılması sayesinde hiçbir ajan kendi çıktısına onay veremez. Kurumsal sitelerde uyguladığımız tüm teknik standartlar [uzmanlık alanlarımız](/uzmanlik) ve [web geliştirme altyapısı](/yetenekler/web-gelistirme-altyapi) sayfalarında yer alır.

## Bir QA ajanının üretim mimarisi nasıl kurulur?

Güvenilir bir görsel denetim hattı dört basit ama katı adımdan oluşur:

1. **Sayfa ve Şablon Manifesti:** Büyük sitelerde her koşuda tüm URL'leri değil, önce kritik şablon ailelerini (ana sayfa, hizmet, ürün/vaka detay, blog, iletişim ve araç sayfası) seçin.
2. **Gerçek Tarayıcı Ortamı:** Sadece HTML indirmek yerleşim hatalarını göstermez. Başsız Chrome (CDP veya Playwright) kullanarak CSS, web fontu ve JavaScript çalıştıktan sonraki gerçek DOM ölçümlerini alın.
3. **Çift Tema ve Kırılım Matrisi:** Açık ve koyu tema kullanan sitelerde her kırılımı ayrı ayrı ölçün. Koyu temada unutulan beyaz metin veya mobil görünümde daralan tablo yalnızca gerçek ölçümle yakalanır.
4. **Görsel Kanıt Arşivleme:** Sadece "geçti" satırı yeterli değildir. Her ölçüm koşusunda ekran görüntülerini tarih ve sayfa adıyla saklayarak bir sonraki sürümle karşılaştırılabilir kanıt oluşturun.

## Görsel QA sonuçlarını AEO ve SEO sağlığına nasıl bağlarız?

Görsel bozulmalar yalnızca insan deneyimini değil, arama ve yapay zekâ botlarının sayfa okuma güvenini de etkiler. Örneğin `line-height` değerinin aşırı sıkışık olması Türkçe büyük harfli karakterlerin (`İ`, `Ş`, `Ğ`, `Ü`) kırpılmasına yol açarken, istemci tarafında hata veren bir bileşen sayfanın önemli bölümlerinin boş görünmesine neden olabilir.

Aynı tarama sırasında `meta robots`, `canonical`, Open Graph görsel yolları ve yapılandırılmış veri bloklarının doğrulanması ek bir maliyet yaratmaz. Bu yaklaşım, [AEO/GEO denetimi](/aeo-geo-denetimi) ve [ücretsiz SEO analiz aracı](/araclar/seo-analiz) ile aynı veri disiplinini paylaşır. İki ayrı ekip yerine tek birleşik kalite kapısı çalıştırıldığında yayın öncesi bekleme süresi kısalır.

## Yayın öncesi kontrol listesi

Otomatik QA ajanını kendi projenize dahil etmeden önce şu maddeleri doğrulayın:

- **Yerel ve önizleme ortamı ayrılmış mı?** Testler canlı siteye zarar vermeden izole önizleme dalında koşmalıdır.
- **Bağımsız doğrulama kuralı açık mı?** Sayfayı kodlayan geliştirici veya yapay zekâ ajanı, kendi görsel kontrol raporunu nihai onay olarak kullanamaz.
- **Hata eşikleri net mi?** `0 px` taşma, `0` konsol hatası ve `>= 44×44 px` dokunma hedefi gibi sayısal eşikler yorum farkını ortadan kaldırır.
- **Görsel kanıt inceleniyor mu?** Betik sadece sayısal sorunları yakalar; tipografi dengesi ve görsel hiyerarşi ekran görüntüsüyle insan veya bağımsız denetçi tarafından gözlemlenir.

## Yanlış pozitifleri azaltan üç pratik QA kuralı

Otomatik görsel denetim ilk kurulduğunda geliştirme ekibini yoran sahte uyarılar üretebilir. Bunu önlemek için web fontlarının tamamen yüklenmesini (`document.fonts.ready`) beklemek, animasyonları test anında sabit duruma almak ve dinamik tarih veya canlı sayaç bölgelerini karşılaştırma dışında tutmak gerekir. Böylece her rapor gerçekten müdahale gerektiren kusurlara odaklanır ve ekip zamanla uyarıları görmezden gelme alışkanlığına düşmez.

Kendi web sitenizde benzer bir denetim akışı kurmak için [otomasyon senaryoları](/otomasyon-senaryolari) sayfamızı inceleyebilir veya [teklif al](/teklif-al) formundan doğrudan değerlendirme isteyebilirsiniz.

## Sık sorulan sorular

**Otonom görsel QA ajanı manuel testin yerine tamamen geçer mi?**
Hayır, tekrar eden mekanik kontrollerin yerine geçer. Her yayın öncesi onlarca sayfayı üç farklı ekranda elle açıp taşma ve kırık görsel aramak yavaş ve hataya açıktır. Buna karşılık bir metnin ikna gücü, görsel estetik veya marka dili uyumu hâlâ insan yargısı gerektirir.

**Denetim ajanı en çok hangi sessiz hataları yakalar?**
Mobil genişlikte tablo veya uzun başlıklardan doğan yatay taşmaları, `404` veren görselleri, koyu temada düşük kontrastlı yazıları, kırık iç bağlantıları ve geçersiz JSON-LD şemalarını hızla yakalar. Bu hatalar çoğu zaman geliştiricinin kendi büyük ekranında fark edilmeden canlıya çıkabilir.

**Çok sayfalı kurumsal sitelerde tarama nasıl ölçeklenir?**
Yüzlerce sayfası olan sitelerde her değişiklikte tam tarama yerine şablon bazlı örnekleme kullanılır. Değişikliğin etkilediği sayfalar tam koşuda test edilirken, tüm site periyodik haftalık veya aylık zamanlanmış denetimle kontrol altında tutulur.
