---
title: "Yapay zeka motorlarında görünürlüğü ölçen denetim aracını geliştirdik"
description: "Sitelerin yapay zekâ bot erişimini, yapısal verisini, arşiv varlığını ve alıntılanabilirlik sinyallerini deterministik ölçen AEO/GEO denetim motoru."
h1: "AI seni görüyor mu?"
published: 2026-07-22
author:
  name: "Gonet"
  role: "Creative AI Ajansı — Geliştirme Günlüğü (Kurucu Operatör Onaylı)"
category: "Geliştirme Günlüğü"
tags: ["aeo", "geo", "ai-gorunurluk"]
readingMinutes: 5
sliderLines:
  - AI SENİ
  - GÖRÜYOR
  - MU?
sliderEtiket: "AEO/GEO"
ogImage: "/blog/blog-aeo-gorunurluk-denetim-motoru.jpg"
ogImageLight: "/blog/blog-aeo-gorunurluk-denetim-motoru-light.jpg"
updated: 2026-12-23
draft: false
---

Bir web sitesinin yapay zekâ cevap motorlarında ne kadar görünür olduğunu ölçmek, klasik arama motoru sıralamasına bakmaktan farklı bir mühendislik işidir. Bir site Google'da iyi sıralanıyor olabilir; ama ChatGPT, Perplexity, Claude veya Microsoft Copilot canlı yanıtlarında onu hiç görmüyor ya da kaynak göstermiyor olabilir.

Bunu tahmine değil somut ölçüme bağlamak için deterministik bir **AEO/GEO görünürlük denetim motoru** geliştirdik. Araç; bir alan adının erişim izinlerini, ham HTML çıkarılabilirliğini, yapısal veri bütünlüğünü, arşiv izini ve bağlantı merkeziyetini tek rapor altında toplar. Böylece "AI beni görüyor mu?" sorusu doğrudan uygulanabilir bir iyileştirme listesine dönüşür.

## AEO görünürlük denetim motoru hangi beş katmanı kontrol eder?

Denetim motorumuz her alan adını aynı beş kontrol katmanından geçirir: bot erişimi, taranabilirlik ve hız sinyalleri, yapısal veri (`JSON-LD`), içerik çıkarılabilirliği ve dış varlık/arşiv sinyalleri. Her katman ayrı puanlanır; çünkü erişimi kapalı bir sitede içerik yazmak ne kadar etkisizse, içeriği zayıf bir sitede sadece `robots.txt` açmak da o kadar eksiktir.

| Denetim Katmanı | Kontrol Edilen Somut Öğeler | Tipik Blokaj Örneği | Öncelikli Aksiyon |
| --- | --- | --- | --- |
| **1. Erişim ve Bot İzinleri** | `robots.txt`, CDN/WAF kuralları, 21 AI bot kimliği | Arama botlarının `403` ile kesilmesi | Arama ve atıf botlarına açık erişim ver |
| **2. Ham HTML ve Temel Teknik** | JS öncesi DOM metni, `sitemap.xml`, `llms.txt`, `404` | Fiyat ve hizmetin yalnız JS ile yüklenmesi | Kritik içeriği sunucu taraflı HTML'de sun |
| **3. Yapısal Veri ve Varlık** | `Organization`, `Service`, `BlogPosting`, `FAQPage`, `sameAs` | Marka adının eşadlı kurumlarla karışması | `disambiguatingDescription` ve `sameAs` ekle |
| **4. Çıkarılabilir İçerik** | İlk 40–60 kelime yanıt, soru `H2`, tablo, kaynak atfı | Uzun giriş paragrafları ve kanıtsız vaat | Her kritik sayfayı doğrudan yanıt + tablo ile kur |
| **5. Arşiv ve Merkeziyet** | Common Crawl izi, B2B dizin kayıtları, bağımsız atıf | Yeni veya zayıf dış bağlantı ağı | Dizin tutarlılığı ve bağımsız kaynak otoritesi |

## Örnek çıktı ve çalışma akışı

Denetim motorumuz [seo.gonet.com.tr](https://seo.gonet.com.tr) üzerinde bir alan adı tarandığında tahmin yerine tekrarlanabilir sinyaller üretir:

```text
Alan adı: ornekmarka.com.tr
1. Erişim ve Bot İzni : Arama ve atıf botlarının tek tek HTTP durum kontrolü
2. Yapısal Veri       : Organization / Service / FAQPage geçerlilik taraması
3. İçerik Hazırlığı   : İlk paragraf doğrudan yanıt, tablo ve kaynak varlığı
4. Öncelikli Aksiyon  : Önce erişim engellerini, sonra şema ve içerik açığını kapat
```

Bu çıktılar doğrudan [panel.gonet.com.tr](https://panel.gonet.com.tr) üzerinde takip edilen görevlere dönüştürülür. Sitenizin ilk önizlemesini almak için [ücretsiz SEO analiz aracımızı](/araclar/seo-analiz), kapsamlı kurumsal değerlendirme için [AEO/GEO denetimi](/aeo-geo-denetimi) ve gerçek bir [örnek raporu](/aeo-geo-denetimi/ornek-rapor) inceleyebilirsiniz.

## Eğitim botu ile arama ve atıf botunu neden ayrı denetleriz?

Yapay zekâ botlarının tamamı aynı amaçla gelmez. Model eğitimi ve arşivleme yapan botlar (`GPTBot`, `ClaudeBot`, `Google-Extended`, `CCBot` gibi) uzun vadeli bilgi belleğini beslerken; canlı arama ve atıf botları (`ChatGPT-User`, `OAI-SearchBot`, `Claude-SearchBot`, `PerplexityBot`, `Perplexity-User`, `Meta-ExternalFetcher`, `DuckAssistBot` gibi) kullanıcı soru sorduğu anda güncel sayfayı okuyup kaynak linki üretir.

Birçok kurumsal site, yalnızca `robots.txt` dosyasına bakıp kendisini "açık" sanır. Oysa CDN varsayılan ayarları veya güvenlik duvarı kuralları isteği sunucuya hiç ulaştırmadan `HTTP 403` ile kesebilir. Bu nedenle her bot kendi `User-Agent` kimliğiyle canlı olarak sınanır.

## Denetim sonrası iyileştirme sırası nasıl kurulmalıdır?

Düşük bir görünürlük skorunu hızlı ve doğru biçimde yükseltmek için rastgele değişiklik yapmak yerine şu sırayı takip etmek gerekir:

1. **Önce kapıyı açın:** `robots.txt`, WAF ve CDN katmanlarında canlı arama botlarının engellenmediğini doğrulayın; `llms.txt` ve `sitemap.xml` dosyalarının `HTTP 200` döndüğünü kontrol edin.
2. **Eşadlı karışıklığını önleyin:** Marka adınız başka sektör veya ülkelerdeki firmalarla benzeşiyorsa `Organization` şemasına ayrıştırıcı açıklama, adres/telefon (NAP) ve doğrulanmış `sameAs` profilleri bağlayın.
3. **Ticari sayfaları alıntılanabilir yapın:** Blog yazıları bilgi sorgularında öne çıkarken, satışa giden hizmet sayfaları çoğu zaman boş kalır. Her hizmet sayfasının ilk paragrafına net tanım, karşılaştırma tablosu ve doğrulanabilir vaka bağlantısı ekleyin.
4. **Dış otoriteyi düzenli büyütün:** Kendi sitenizde kendinizi övmek yerine bağımsız B2B dizinlerde, sektör yayınlarında ve gerçek vaka kaynaklarında tutarlı varlık inşa edin.

Yaklaşım farklılıklarını karşılaştırmak için [klasik SEO yazılımları ile odaklı AEO/GEO izleme karşılaştırmasını](/karsilastirma/klasik-seo-yazilimlari-vs-odakli-aeo-geo-izleme) inceleyebilirsiniz.

## Ölçüm öncesi ve sonrası kontrol listesi

- **Teknik tarama `200` dönen gerçek HTML metnini görüyor mu?** İstemci tarafı JavaScript olmadan boş görünen sayfalar botlar için eksiktir.
- **Şema ile görünür sayfa metni birebir uyuşuyor mu?** Sayfada görünmeyen SSS veya hizmet bilgileri JSON-LD içine yazılmamalıdır.
- **Blog ve hizmet şemaları ayrılmış mı?** Rehber yazıları `BlogPosting`, ticari hizmet sayfaları `Service` şemasıyla tanımlanmalıdır.
- **Değişiklik sonrası yeniden ölçüm tarihi planlandı mı?** Alan adı taşıma veya büyük tasarım değişikliğinden sonra ölçüm hemen tekrarlanmalıdır.

## Tekrarlanabilir AEO ölçümünde neden sabit istem seti kullanılır?

Yapay zekâ motorlarının yanıtları aynı gün içinde bile küçük ifade farklarından etkilenebilir. Bu yüzden bir iyileştirmenin gerçekten işe yarayıp yaramadığını anlamak için her ölçüm turunda aynı ticari soru setini, aynı motorlarda ve aynı dilde çalıştırmak gerekir. İstemler, tarih ve elde edilen kaynak bağlantıları arşivlendiğinde yönetim ekibi soyut yorumlar yerine dönemsel ilerlemeyi açıkça izleyebilir.

## Sık sorulan sorular

**AI görünürlük denetimi ile klasik SEO raporu arasındaki fark nedir?**
Klasik SEO raporu arama motoru sıralamasına, backlink profiline ve anahtar kelime pozisyonuna odaklanır. AI görünürlük denetimi ise sitenin yapay zekâ botları tarafından erişilebilir, doğru anlaşılabilir ve yanıtlarda kaynak gösterilebilir olup olmadığını ölçer. Bir site klasik aramada üst sırada yer alıp cevap motorlarında hiç anılmayabilir.

**İlk denetimden sonra sonuçlar ne kadar sürede değişir?**
Erişim engeli kaldırma, `llms.txt` ekleme ve şema hatalarını düzeltme gibi teknik adımlar günler içinde taranmaya başlar. İçerik çıkarılabilirliği iyileştirmeleri ve dış otorite sinyallerinin yanıt payına yansıması ise düzenli ölçümle haftalar ve aylar içinde netleşir.

**Ölçüm hangi sıklıkla tekrarlanmalıdır?**
Tek ölçüm yalnızca anlık bir fotoğraf sunar; asıl değer zaman içindeki eğilimdedir. Kararlı sitelerde üç aylık düzenli dönemler yeterlidir. Büyük içerik dalgaları, tasarım yenilemeleri veya `robots.txt` değişiklikleri yapıldığında beklemeden tekrar ölçüm alınmalıdır.
