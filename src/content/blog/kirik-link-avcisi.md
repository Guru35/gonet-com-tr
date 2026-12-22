---
title: "Kırık bağlantı ve arama motoru sorunlarını yakalayan otomatik monitör"
description: "Web sitelerini periyodik tarayıp 404 hatalarını, yönlendirme zincirlerini, robots.txt ve llms.txt sorunlarını erkenden yakalayan otomatik izleme aracı."
h1: "Kırık link avcısı"
published: 2026-07-02
author:
  name: "Gonet"
  role: "Creative AI Ajansı — Geliştirme Günlüğü (Kurucu Operatör Onaylı)"
category: "Geliştirme Günlüğü"
tags: ["otomasyon", "seo", "monitoring"]
readingMinutes: 5
sliderLines:
  - KIRIK LİNK
  - AVCISI
sliderEtiket: "Otomasyon"
ogImage: "/blog/blog-kirik-link-avcisi.jpg"
ogImageLight: "/blog/blog-kirik-link-avcisi-light.jpg"
updated: 2026-12-23
draft: false
---

Bir web sitesi yayına girdikten sonra sessizce bozulabilir: taşınan bir hizmet sayfası `404` vermeye başlar, eski bir kampanya bağlantısı çok adımlı yönlendirme zincirine dönüşür veya güvenlik kuralı yanlışlıkla `llms.txt` dosyasını engeller. Sorun genellikle bir müşteri şikâyet edene ya da organik trafik belirgin biçimde düşene kadar fark edilmez.

Bunu önlemek için siteleri düzenli aralıklarla tarayan, kırık bağlantıları ve arama motoru sağlık sorunlarını erkenden yakalayan otomatik bir izleme aracı (**kırık link avcısı**) kurduk. Sorunlar büyümeden, ziyaretçi ve yapay zekâ botu güveni zedelenmeden yüzeye çıkar.

## Kırık link avcısı hangi hata türlerini raporlar?

Otomatik monitör yalnızca "sayfa açıldı mı?" diye bakmaz; URL durum kodlarını, yönlendirme zincirlerini, kanonik etiket tutarlılığını ve temel yapay zekâ erişim dosyalarını (`robots.txt`, `sitemap.xml`, `llms.txt`) birlikte denetler. Böylece tek taramada hem kullanıcı deneyimini hem de arama motoru ile cevap motoru taranabilirliğini etkileyen tüm riskler önceliklendirilir.

| Hata Sınıfı | Örnek Durum | Arama ve AI Etkisi | Önerilen Çözüm |
| --- | --- | --- | --- |
| **Kırık İç Link (`404`)** | Menü veya blogdan silinen hizmet URL'sine link | Bot bağlamı kopar, kullanıcı güveni düşer | Kaynak linki doğrudan çalışan `200` adrese çevir |
| **Yönlendirme Zinciri** | `/eski` → `/ara` → `/yeni` (`301 → 301`) | Tarama bütçesi israfı ve gecikme | İlk adımı doğrudan nihai `HTTP 200` URL'ye bağla |
| **Yanlış `canonical`** | Aktif sayfanın eski veya farklı dili göstermesi | Kopya sayfa karmaşası ve yanlış indeksleme | Kendine işaret eden mutlak HTTPS `canonical` tanımla |
| **Kırık Medya / `og:image`** | Önbellekte var ama orijinde kayıp görsel | Paylaşım önizlemesi ve şema doğrulaması bozulur | Dosyayı geri yükle ve önbellek atlatmalı kontrol yap |
| **Erişim Dosyası Engeli** | `.htaccess`/WAF nedeniyle `llms.txt` `403` | Arama ve AI botları site haritasını okuyamaz | `.txt` istisnasını ve bot izinlerini açık tanımla |

## Örnek çıktı ve çalışma akışı

Otomatik monitör her çalıştırmada sitenin tüm dahili ve harici bağlantılarını, site haritasını ve temel AEO dosyalarını tarar. Üretilen örnek özet şu yapıdadır:

```text
[TARAMA ÖZETİ] Tüm aktif rotalar tarandı
- Kırık İç Bağlantı : /hizmetler/eski-kampanya (Kaynak: /blog/ornek) -> Öneri: /uzmanlik
- Yönlendirme Zinciri: /seo -> /seo-hizmeti -> /yetenekler/seo-klasik-arama (2 adım)
- Sağlık Dosyaları  : /sitemap-index.xml (200) | /llms.txt (200) | /robots.txt (200)
```

Tespit edilen bulgular öncelik sırasıyla [panel.gonet.com.tr](https://panel.gonet.com.tr) bakım listesine aktarılır. Sitenizin arama ve yapay zekâ sağlığını hemen ölçmek için [AEO/GEO denetimi](/aeo-geo-denetimi) ve [ücretsiz SEO analiz aracımızdan](/araclar/seo-analiz) yararlanabilirsiniz.

## `301` yönlendirme ile `410 Gone` kararı nasıl verilir?

Her kaldırılan sayfa için aynı yönlendirme kuralını uygulamak klasik ama pahalı bir hatadır. Konusuyla ilgisiz eski sayfaları ana sayfaya yönlendirmek arama motorları tarafından "yumuşak 404" (*soft 404*) olarak değerlendirilir ve sitenin genel kalite sinyalini zayıflatır.

Doğru karar ağacı üç basit seçeneğe dayanır:

1. **Karşılığı olan taşınmış sayfa:** İçerik yeni bir adrese taşındıysa tek adımlı kalıcı `HTTP 301` yönlendirme kurun ve site içi tüm linkleri yeni adrese güncelleyin.
2. **Süresi bitmiş, karşılığı olmayan sayfa:** Eski bir duyuru veya artık sunulmayan tekil hizmet için uygun alternatif yoksa `HTTP 410 Gone` döndürmek, botların o URL'yi tekrar tekrar taramasını önler.
3. **Yazım hatalı iç bağlantı:** Kendi sayfanızda yanlış yazılmış bir link varsa yönlendirme oluşturmak yerine doğrudan kaynak içeriği düzeltin.

## Cloudflare ve sunucu katmanında gizlenen kırık link tuzakları

Bazı hatalar kaynak kodunuzda hiç görünmez, ancak canlı sunucu ve CDN katmanında ortaya çıkar. En yaygın iki örnek şunlardır:

- **E-posta gizleme bağlantıları:** CDN seviyesinde açık unutulan otomatik e-posta gizleme özellikleri, HTML içine `/cdn-cgi/l/email-protection` yolları ekleyerek tarayıcı botlarda sahte `4xx` ve ince içerik uyarıları üretebilir.
- **Sürüm ve eğik çizgi tutarsızlığı:** `<base>` etiketi olmayan statik sayfalarda `/sayfa` yerine `/sayfa/` adresinin `301` olmadan açılması, göreceli görsel ve stil yollarının topluca kırılmasına neden olabilir.
- **BOM (bayt sırası işareti) sorunu:** `robots.txt` dosyasının görünmez karakterle başlaması bazı ayrıştırıcıların ilk `User-agent` bloğunu atlamasına yol açabilir.

Bu nedenle kırık link avcısı yalnızca kaynak dosyaları değil, canlı ortamda dönen gerçek HTTP başlıklarını ve son HTML çıktısını da kontrol eder. Konuyla ilgili ayrıntılı teknik rehberimizi [kırık linkler ve AI görünürlüğü](/blog/kirik-linkler-ve-arama-hatalari-ai-gorunurlugu) yazımızda ve [arama sağlığı karşılaştırma](/karsilastirma) merkezimizde inceleyebilirsiniz.

## Otomatik izleme kontrol listesi

Sitenizde kırık bağlantı birikimini kalıcı olarak durdurmak için şu adımları aylık veya haftalık rutine alın:

- **Site haritasında yalnız `HTTP 200` ve indekslenebilir URL bırakın.** `noindex`, `301` veya `404` veren kayıtları site haritasından temizleyin.
- **Dış kaynak linklerini periyodik doğrulayın.** Özellikle WAF engeline takılıp `403` veya `405` dönen dış bağlantıları alternatif birincil kaynaklarla değiştirin.
- **Görsel ve yapısal veri yollarını taramaya dahil edin.** JSON-LD içindeki `image`, `url` ve `sameAs` bağlantılarının da çalıştığından emin olun.
- **Değişiklik sonrası anında tarama çalıştırın.** Alan adı taşıma, menü yenileme veya toplu içerik güncellemesi sonrası otomatik kontrolü beklemeden koşun.

## Önceliklendirme kuralı: önce hangi kırık bağlantı kapatılmalı?

Her kırık bağlantı aynı ticari etkiye sahip değildir. İlk önce gezinme menülerinde, altbilgide, teklif ve iletişim çağrılarında veya en çok trafik alan hizmet sayfalarında yer alan hatalar kapatılmalıdır; eski arşiv yazılarındaki düşük etkili dış bağlantılar ikinci sıraya alınır. Bu disiplin sınırlı mühendislik zamanını doğrudan ziyaretçi ve dönüşüm kaybını durduran noktalara yönlendirir.

Kendi sitenizde bu disiplini kurmak için [uzmanlık alanlarımızı](/uzmanlik) inceleyebilir veya [teklif al](/teklif-al) sayfasından teknik denetim talep edebilirsiniz.

## Sık sorulan sorular

**Kırık bağlantılar yapay zekâ görünürlüğünü gerçekten etkiler mi?**
Evet. Hem arama motorları hem de canlı web araması yapan cevap motorları bir sayfanın güvenilirliğini değerlendirirken bağlantılarının sağlamlığına bakar. Bot, hizmet sayfanızdan vaka veya rehber sayfanıza geçerken `404` ile karşılaşırsa bağlam zinciri kopar ve başka bir kaynak tercih edilebilir.

**Tarama aracı bulduğu sorunları neden otomatik olarak kendisi düzeltmiyor?**
Bilinçli bir güvenlik tercihidir. Kırık bir bağlantının doğru hedefi çoğu zaman bağlama bağlıdır: sayfa taşınmış, güncellenmiş veya tamamen kaldırılmış olabilir. Yanlış otomatik yönlendirme ciddi veri ve sıralama kaybı yaratacağından araç tespit eder, önceliklendirir ve son kararı insan verir.

**Kurumsal bir web sitesinde tarama ne sıklıkla yapılmalıdır?**
İçeriği düzenli güncellenen bir kurumsal sitede en az ayda bir tam tarama ve her büyük yayın sonrasında hızlı kontrol idealdir. E-ticaret ve çok sayfalı haber sitelerinde haftalık otomatik tarama önerilir; asıl farkı sıklıktan çok kesintisiz süreklilik yaratır.
