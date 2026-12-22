---
title: "Kırık Linkler ve Arama Hataları AI Görünürlüğünü Nasıl Bozar?"
description: "404 hataları, 301 zincirleri ve yanlış canonical etiketleri Google kadar ChatGPT ve Perplexity atıf güvenini de bozar. Teknik kontrol rehberi."
h1: "Kırık Linkler ve Arama Hataları AI Görünürlüğünü Nasıl Bozar?"
ogImage: "/blog/aralik-2026/kirik-linkler-ve-arama-hatalari-ai-gorunurlugu-dark.png"
ogImageLight: "/blog/aralik-2026/kirik-linkler-ve-arama-hatalari-ai-gorunurlugu-light.png"
keywords:
  - "kırık link taraması"
  - "arama sağlığı"
  - "404 hatası AEO"
  - "canonical etiketi"
  - "teknik SEO denetimi"
published: 2026-12-07
updated: 2026-12-23
author:
  name: "Gonet"
  role: "Creative AI Ajansı — AEO/GEO Araştırma Ekibi (Kurucu Operatör Onaylı)"
category: "AEO/GEO"
tags: ["kirik-link", "teknik-seo", "404-hatasi", "canonical", "arama-sagligi"]
readingMinutes: 5
draft: false
mizanpaj: "D"
ozetMaddeleri:
  - "Kırık iç linkler (404) ve bozuk yönlendirmeler, yapay zekâ botlarının sitenizdeki ilgili hizmet ve vaka sayfalarına ulaşmasını keser."
  - "Yanlış canonical etiketleri ve eksik meta görselleri, AI motorlarının sitenize atadığı güven ve otorite puanını zayıflatır."
  - "Gonet kendi 9-ajanlı teknik denetiminde bir og:image 404 hatası yakalayıp aynı oturumda kapatarak sıfır hata standardını korudu."
infografikler:
  - tip: "surec"
    baslik: "5 Dakikada Kırık Link ve Arama Sağlığı Tarama Akışı"
    adimlar:
      - no: "01"
        baslik: "URL ve Sitemap Taraması"
        aciklama: "Site haritanızdaki ve menülerdeki tüm sayfaların HTTP 200 döndüğünü kontrol edin."
      - no: "02"
        baslik: "Yönlendirme Temizliği"
        aciklama: "İki ve üzeri adımlı 301 zincirlerini doğrudan nihai hedef URL'ye bağlayın."
      - no: "03"
        baslik: "Canonical Doğrulaması"
        aciklama: "Her sayfanın kendini işaret eden (self-referencing) doğru canonical etiketine sahip olduğundan emin olun."
      - no: "04"
        baslik: "Görsel ve Schema Onarımı"
        aciklama: "404 veren og:image veya bozuk JSON-LD bağlantılarını temizleyip yeniden test edin."
  - tip: "kontrol-listesi"
    baslik: "Yayın Sonrası Arama Sağlığı Kontrol Listesi"
    maddeler:
      - baslik: "İç linkleriniz 404 veya 301 yerine doğrudan hedef 200 URL'ye mi gidiyor?"
        aciklama: "İç linkteki her yönlendirme, botların tarama hızını ve otorite aktarımını düşürür."
      - baslik: "Sitemap.xml içinde kırık veya noindex sayfa var mı?"
        aciklama: "Site haritası yalnızca indekslenebilir, çalışan kanonik URL'leri içermelidir."
      - baslik: "og:image ve Schema.org içindeki tüm görsel yolları erişilebilir mi?"
        aciklama: "Kırık medya bağlantıları hem sosyal paylaşımları hem AI önizlemelerini bozar."
      - baslik: "Eski kampanya ve kaldırılan ürün URL'leri doğru yönlendirildi mi?"
        aciklama: "Silinen sayfalar alakasız ana sayfaya değil, en yakın ilgili kategoriye 301 ile yönlendirilmelidir."
ozelCta:
  eyebrow: "TEKNİK SAĞLIK KONTROLÜ"
  h2a: "Trafik ve atıf"
  h2b: "kaybını durdurun."
  btn: "Sitenizi Hemen Tarayın →"
  href: "/araclar/seo-analiz"
sss:
  - soru: "Kırık linkler (404) yapay zekâ motorlarının alıntı kararını nasıl etkiler?"
    cevap: "ChatGPT, Perplexity ve Claude gibi RAG tabanlı sistemler, bir sayfadaki bilgileri doğrulamak için iç linkleri ve kaynak yollarını takip eder. Botlar sık sık 404 veya sunucu hatasıyla karşılaşırsa taramayı yarıda keser ve başka, daha kararlı bir rakip siteyi kaynak gösterir."
  - soru: "İç linklerin 301 yönlendirmesi üzerinden gitmesi neden sorun yaratır?"
    cevap: "Tek bir yönlendirme küçük görünse de yüzlerce iç linkin 301 üzerinden dönmesi hem sayfa açılış hızını yavaşlatır hem de yapay zekâ botlarının ayırdığı tarama bütçesini boşa harcar. Tüm iç bağlantılar doğrudan nihai HTTP 200 adresine verilmelidir."
  - soru: "Arama sağlığı ve kırık link taramasını ne sıklıkla yapmalıyım?"
    cevap: "Küçük veya orta ölçekli bir kurumsal sitede her büyük içerik güncellemesi sonrası ve en az ayda bir tam tarama yapılmalıdır. E-ticaret sitelerinde ise stok biten ürünlerin oluşturduğu 404 hatalarını önlemek için haftalık otomatik kontrol önerilir."
---

**Kırık linkler (404), bitmeyen yönlendirme zincirleri ve bozuk `canonical` etiketleri yalnızca Google sıralamanızı düşürmekle kalmaz; yapay zekâ motorlarının sitenizi güvenilir kaynak olarak seçmesini de doğrudan engeller.** Bir kullanıcı ChatGPT veya Perplexity'de markanızla ilgili bir soru sorduğunda, botun o sayfaya ulaşıp hatasız `HTTP 200` yanıtı alması gerekir.

Otterly.ai Kasım 2026 Türkiye ölçümümüzde gördüğümüz üzere, *"kırık link taraması ve arama sağlığı izleme"* sorgularında bile sektördeki markaların çoğu zayıf kalıyor (`4/36` alan adı atıfı). Oysa arama sağlığı, hem klasik SEO'nun hem de yeni nesil AEO görünürlüğünün temel sigortasıdır.

## Yapay Zekâ Botları Hatalı Sayfada Ne Yapar?

Bir insan ziyaretçi kırık bir linke tıkladığında geri dönüp başka bir sayfaya bakabilir. Yapay zekâ botları ise çok daha katı ve mekanik kurallarla hareket eder:

1. **Bağlam Kopması:** `OAI-SearchBot` veya `PerplexityBot` hizmet sayfanızdan vaka çalışmanıza giden bir iç linke ulaştığında `404` hatası alırsa, iki sayfa arasındaki kanıt bağını kuramaz.
2. **Tarama Bütçesi İsrafı:** Sitenizde yüzlerce kırık URL veya 3–4 adımlı `301` yönlendirme zinciri varsa, botlar yeni eklediğiniz değerli içeriklere ulaşmadan taramayı bırakır.
3. **Güven Eşiği Düşüşü:** Yanlış tanımlanmış `canonical` etiketi, sitenizin aynı içeriği iki farklı adreste kopyaladığını düşündürür ve yapay zekânın hangi sayfayı alıntılayacağını şaşırtır.

## Gonet Sahadan Örnek: Kendi Sitemizde Yakaladığımız `og:image 404`

Arama sağlığı bir kez kurulup unutulan bir ayar değildir; düzenli denetim gerektirir. Haziran 2026'da `gonet.com.tr` üzerinde 9 farklı uzman ajanla yürüttüğümüz teknik denetimde, sayfalarımız hızlı açılmasına rağmen bir `og:image 404` hatası ve bir kontrast ihlali yakaladık.

Bu hatayı raporlayıp kenara koymak yerine aynı oturumda canlıya kapatarak tüm medya ve metadata yollarını `HTTP 200` seviyesine çektik. Bu sayede Kasım 2026 ölçümümüzde haftalık 708 yapay zekâ botu sitemizi tek bir kırık sayfa engeline takılmadan taradı ve teknik puanımız **100/100** oldu. Benzer otomatik takip altyapımızı [kırık link avcısı](/blog/kirik-link-avcisi) geliştirme günlüğümüzde ayrıntılı anlattık.

## Kötü ve İyi İç Linkleme Örneği

Özellikle eski blog yazılarından hizmet sayfalarına verilen bağlantılarda şu hata çok sık yapılır:

```html
<!-- KÖTÜ: Eski URL'ye gider, 301 zinciri veya 404 üretir -->
<a href="/hizmetler/eski-seo-sayfasi/">SEO Hizmetlerimiz</a>

<!-- İYİ: Doğrudan güncel ve kanonik HTTP 200 hedefine gider -->
<a href="/yetenekler/seo-klasik-arama">Klasik SEO Hizmetlerimiz</a>
```

## Kurumsal ve E-Ticaret Sitelerinde 404 ve Yönlendirme Matrisi

Her `404` hatası aynı şekilde çözülmez. İlgisiz bir sayfayı ana sayfaya yönlendirmek, arama motorları ve yapay zekâ botları tarafından "yumuşak 404" (*soft 404*) olarak algılanır ve sitenizin kalite sinyalini bozar. Doğru yönetim için aşağıdaki karar matrisini uygulamalısınız:

| Senaryo | Yanlış Uygulama | Doğru HTTP Yanıtı | Ek Teknik İşlem |
| --- | --- | --- | --- |
| **Kalıcı taşınan sayfa** | Ana sayfaya yönlendirmek | Tek adımlı `HTTP 301` | Tüm iç linkleri yeni URL'ye güncelle |
| **Tükenen ürün / alternatifli** | `404` bırakmak | İlgili kategoriye `HTTP 301` | Sitemap'ten eski URL'yi çıkar |
| **Karşılıksız eski duyuru** | İlgisiz sayfaya `301` atmak | `HTTP 410 Gone` veya temiz `404` | Dış kaynaklara doğru arşiv bilgisi ver |
| **Yazım hatalı iç link** | Yönlendirme kuralı biriktirmek | Kaynak metni doğrudan düzelt | Derleme öncesi link taramasını aç |
| **CDN e-posta gizleme (`4xx`)** | Görmezden gelmek | Özelliği kapat / temiz bağlantı | Canlı HTTP yanıt kodlarını yeniden test et |

## Yönlendirme Zinciri ve `canonical` Çatışması Nasıl Tespit Edilir?

Sitenizde görünürde her sayfa açılıyor gibi dursa da arka planda iki sessiz sorun yapay zekâ botlarını yorabilir. Birincisi, A adresinin B adresine, B'nin de C adresine yönlendiği **çok adımlı 301 zincirleridir**. İkincisi ise bir sayfanın HTML `<head>` bölümündeki `rel="canonical"` etiketinin, yönlendirilmiş veya eski bir URL'yi işaret etmesidir.

Bu iki hatayı önlemek için şu üç basit kuralı uygulayın:

- **Tek Adım Kuralı:** Her yönlendirme doğrudan nihai `HTTP 200` sayfasına gitmelidir.
- **Kendine İşaret Eden Canonical:** Her aktif sayfa, kendi güncel ve tam HTTPS adresini kanonik olarak bildirmelidir.
- **Medya, Şema ve Önbellek Testi:** Yalnızca HTML sayfalarını değil, görsel, PDF, `JSON-LD` referans URL'lerini ve CDN önbelleği arkasındaki orijin görselleri de taramaya dahil edin. Bir görsel önbellekten `200` dönerken orijinde silinmişse, `og:image` sessizce varsayılan görsele düşebilir.

## Çok dilli sitelerde `hreflang` ve eğik çizgi hataları neden kritiktir?

Çok dilli projelerde karşılıklı `tr`/`en` `hreflang` etiketlerinin yalnızca ana sayfada doğru kurulup ürün veya blog detay sayfalarında tek yönlü bırakılması sık rastlanan bir arama sağlığı kusurudur. Benzer şekilde `<base>` etiketi olmayan statik sayfalarda `/sayfa` yerine `/sayfa/` yolunun `301` olmadan açılması, göreceli görsel ve stil dosyalarının topluca `404` dönmesine yol açabilir. Her dil çiftinin karşılıklı doğrulanması ve tek kanonik eğik çizgi standardı bu iki sorunu kalıcı olarak önler. Ayrıca dil eşleşmesi olmayan tekil sayfalarda `hreflang` etiketini ana sayfaya yönlendirmek yerine yalnızca sayfanın kendi dilini korumak sahte indeks sinyallerini engeller.

## Yayın sonrası izleme ritmi nasıl kurulmalıdır?

Tek seferlik temizlik yeterli değildir; yeni içerikler, kampanya sonları ve şablon değişiklikleri zamanla yeni yönlendirme veya kırık bağlantı riski doğurur. Her derleme öncesinde otomatik iç bağlantı testi koşmak, ayda bir canlı site taraması yapmak ve büyük geçişlerde `robots.txt` ile `sitemap.xml` yanıtlarını yeniden kontrol etmek arama sağlığını kalıcı olarak korur.

## 5 Dakikada Sitenizi Kontrol Edin

Kırık linkleri ve arama sağlığı hatalarını temizlemek için haftalarca beklemenize gerek yoktur. Şu dört adımı bugün uygulayabilirsiniz:

- **Ücretsiz Tarama Başlatın:** [Gonet Ücretsiz SEO Analizi aracımızla](/araclar/seo-analiz) sayfalarınızın durum kodlarını, başlık hiyerarşisini ve temel teknik sağlığını saniyeler içinde görün.
- **Sitemap Dosyanızı Temizleyin:** `sitemap-index.xml` içinde `404` veren veya `noindex` işaretli tek bir adres bırakmayın.
- **Kaldırılan Sayfaları Doğru Yönetin:** Taşınan sayfaları tek adımlı `301` ile bağlayın, karşılıksız eski sayfaları `410 Gone` ile temizleyin.
- **Altyapı ve AEO Desteği Alın:** Geniş çaplı yönlendirme ve teknik mimari iyileştirmeleri için [web geliştirme ve altyapı hizmetlerimizi](/yetenekler/web-gelistirme-altyapi), [klasik SEO sayfamızı](/yetenekler/seo-klasik-arama) ve [AEO/GEO denetimi](/aeo-geo-denetimi) sayfamızı inceleyebilirsiniz.

---

*Bu teknik rehber Gonet mühendislik ekibi tarafından `gonet.com.tr` 9-ajanlı canlı denetim bulguları ve Otterly.ai tarama sağlığı verileri esas alınarak hazırlanmıştır. Gonet, 2000 yılından beri web altyapısı ve arama mühendisliği sunan Creative AI ajansıdır.*
