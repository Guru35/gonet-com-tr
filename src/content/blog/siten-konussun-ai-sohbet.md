---
title: "Sitenin içeriğine hâkim, marka diline sadık AI sohbet asistanı"
description: "Web sitenize gömülen, yalnızca onaylı sayfalarınızı bilen ve ziyaretçiyi doğru hizmete yönlendiren kontrollü AI sohbet asistanı modülünün mimarisi."
h1: "Siten konuşsun"
published: 2026-07-06
author:
  name: "Gonet"
  role: "Creative AI Ajansı — Geliştirme Günlüğü (Kurucu Operatör Onaylı)"
category: "Geliştirme Günlüğü"
tags: ["ai", "chatbot", "urun"]
readingMinutes: 5
sliderLines:
  - SİTEN
  - KONUŞSUN
sliderEtiket: "Ürün/AI"
ogImage: "/blog/blog-siten-konussun-ai-sohbet.jpg"
ogImageLight: "/blog/blog-siten-konussun-ai-sohbet-light.jpg"
updated: 2026-12-23
draft: false
---

Bir web sitesine hazır bir sohbet kutusu eklemek kolaydır; zor olan, o kutunun gerçekten sitenizin içeriğini bilmesi, markanızın tonunu koruması ve bilmediği konularda uydurma vaat vermemesidir. Çoğu genel sohbet aracı internet genelinden ezberlenmiş yuvarlak yanıtlar verir ve ziyaretçiyi aradığı somut cevaptan uzaklaştırır.

Biz, gömüldüğü sitenin onaylı içeriğine hâkim ve o markanın diliyle konuşan bir AI sohbet asistanı modülü (**siten konuşsun**) geliştirdik. Ziyaretçi soru sorduğunda asistan yalnızca tanımlı hizmet sayfalarını, rehberleri ve sık sorulan soruları temel alarak yanıt verir; kapsam dışına çıkmak yerine ilgili sayfaya veya insan ekibe yönlendirir.

## Site içi AI sohbet asistanı genel botlardan nasıl ayrılır?

Temel fark **kapalı ve doğrulanabilir bilgi sınırıdır**. Genel amaçlı bir sohbet botu her konuda konuşmaya çalışır; kurumsal bir site asistanı ise yalnızca markanın onayladığı kaynaklardan beslenir, şeffaf biçimde yapay zekâ asistanı olduğunu bildirir ve hukuki/ticari sınırları aşmaz.

| Karşılaştırma Kriteri | Genel Amaçlı Sohbet Aracı | Kontrollü Site Asistanı (`Siten Konuşsun`) |
| --- | --- | --- |
| **Bilgi Kaynağı** | Genel model hafızası | Yalnızca sitenin onaylı sayfaları ve bilgi tabanı |
| **Kimlik Beyanı** | Çoğu zaman belirsiz | İlk temasta açık Yapay Zekâ Ajanı bildirimi |
| **Kapsam Dışı Soru** | Tahmin yürütme ve halüsinasyon riski | Net sınır bildirimi + insan iletişime yönlendirme |
| **Fiyat ve Taahhüt** | Güncel olmayan veya uydurma bilgi riski | Yalnızca onaylı veri; aksi halde teklif formuna aktarım |
| **KVKK ve Veri Güvenliği** | Kontrolsüz üçüncü taraf veri akışı | İzole kurumsal kapsam ve açık rıza uyumu |

## Örnek çıktı ve çalışma akışı

Asistan modülü siteye bağlandığında onaylı sayfaları anlamlı parçalara ayırarak indeksler. Gerçek bir ziyaretçi sorusunda akış şu üç adımda yürür:

```text
Ziyaretçi: "Sağlık turizmi için İngiltere pazarına reklam yönetiyor musunuz?"
1. Kapsam Kontrolü : /saglik-turizmi-performans-pazarlama + vaka kaydı eşleşti
2. Yanıt Üretimi   : Markanın sade diliyle kısa yanıt + ilgili sayfa bağlantısı
3. Yönlendirme     : Ön değerlendirme için /teklif-al veya /iletisim akışı
```

Bu yapı sayesinde uydurma bilgi riski belirgin biçimde sınırlandırılır ve ziyaretçi soruları ölçülebilir dönüşüm akışına bağlanır. Ayrıntılı hizmet kapsamımızı [AI sohbet asistanı geliştirme](/ai-sohbet-asistani-gelistirme) sayfasında inceleyebilirsiniz.

## Güvenli ve şeffaf asistan kurulumunda 4 kritik katman

Kurumsal bir web sitesine sohbet asistanı eklerken yalnızca arayüz tasarımına odaklanmak yeterli değildir. Güvenilir bir kurulum şu dört katmanı birlikte çalıştırır:

1. **Kaynak Temizliği ve Sürüm Kontrolü:** Eski fiyatlar, kapanmış kampanyalar veya taslak sayfalar bilgi tabanına dahil edilmez. Site güncellendiğinde asistanın bilgi indeksi de kontrollü biçimde yenilenir.
2. **Yapay Zekâ Şeffaflık Beyanı:** Ziyaretçinin bir insanla değil yapay zekâ asistanıyla konuştuğu ilk ekranda açıkça belirtilir; sahte insan adı veya portresi kullanılmaz.
3. **Sınır ve Devir (*Handoff*) Kuralları:** Tıbbi teşhis, hukuki görüş, özel fiyat indirimi veya sözleşme taahhüdü gibi hassas sorular doğrudan durdurulur ve ilgili insan uzmanına aktarılır.
4. **Hız ve Core Web Vitals Koruması:** Asistan betiği ana sayfa içeriğinden sonra, tercihen kullanıcı etkileşimiyle yüklenir; böylece mobil açılış hızı ve görsel kararlılık (`CLS`) olumsuz etkilenmez.

## Sohbet asistanı hangi sitelerde en yüksek faydayı sağlar?

Her web sitesi aynı sohbet kurgusuna ihtiyaç duymaz. Yalnızca birkaç sayfalık sade bir tanıtım sitesinde iyi düzenlenmiş bir SSS bölümü çoğu zaman yeterlidir. Buna karşılık şu dört senaryoda kontrollü site asistanı belirgin zaman ve dönüşüm kazancı sunar:

- **Çok hizmetli B2B ve ajans siteleri:** Doğru uzmanlık sayfasını ve ilgili vaka çalışmasını ziyaretçiye saniyeler içinde gösterir.
- **Sağlık turizmi ve klinik platformları:** Çok dilli süreç, ulaşım ve tedavi akışı sorularına onaylı sınırlar içinde yanıt verip randevu talebine yönlendirir (tıbbi tanı koymadan).
- **E-ticaret ve teknik kataloglar:** Yüzlerce ürün özelliği, uyumluluk ve teslimat şartı arasında doğru sayfaya köprü kurar.
- **Kurumsal bilgi merkezleri:** Uzun politika, KVKK ve destek dokümanlarını sade Türkçe veya İngilizce özetlerle erişilebilir kılar.

## Kurulum öncesi kontrol listesi

Sitenizde asistanı yayına almadan önce şu beş doğrulamayı tamamlayın:

- **İlk temas metni açıkça "Yapay Zekâ Asistanı" diyor mu?** Mevzuat ve etik güven standardı için bu beyan zorunludur.
- **Kapsam dışı 10 zor soru test edildi mi?** Fiyat pazarlığı, rakip karşılaştırması ve ilgisiz konularda asistanın sınırını koruduğunu doğrulayın.
- **Mobil klavye ve kapatma düğmesi rahat çalışıyor mu?** Küçük ekranlarda sohbet penceresi kritik içeriği ve form düğmelerini kapatmamalıdır.
- **KVKK ve çerez aydınlatması bağlantılı mı?** Kişisel veri girilmesi ihtimaline karşı kullanıcıya [KVKK aydınlatma metni](/kvkk) bağlantısı sunulmalıdır.
- **Geri bildirim ve ölçüm bağlı mı?** Yanıtsız kalan sorular düzenli incelenerek web sitesindeki içerik eksikleri kapatılır.

## Yayın sonrası bakım ve bilgi tabanı tazeliği nasıl yönetilir?

Bir sohbet asistanının kalitesi ilk kurulum günü değil, üç ay sonra sitenizde hizmet kapsamı veya çalışma saatleri değiştiğinde test edilir. Site güncellendiğinde bilgi tabanının otomatik yeniden indekslenmesi ve yanıtsız kalan gerçek kullanıcı sorularının haftalık gözden geçirilmesi gerekir. Sık sorulan ama yanıtsız kalan her soru, aynı zamanda web sitesinin ana sayfalarında ve SSS bölümünde eksiksiz anlatılması gereken yeni bir içerik fırsatına işaret eder. Böylece hem asistan hem de organik sayfa kalitesi aynı anda güçlenir.

Projeniz için değerlendirme almak üzere [iletişim](/iletisim) veya [teklif al](/teklif-al) sayfalarımızdan bize ulaşabilirsiniz. İlgili diğer geliştirme notları için [hatırlayan AI bilgi sistemi](/blog/hatirlayan-ai-bilgi-sistemi) yazımıza da göz atabilirsiniz.

## Sık sorulan sorular

**Asistanın yanlış veya uydurma bilgi verme riski tamamen sıfırlanabilir mi?**
Hiçbir dil modelinde risk mutlak sıfır değildir; bu nedenle mimari, riski en aza indirmek üzere kurulur. Yanıtlar yalnızca onaylı site içeriğiyle kısıtlanır, kesin fiyat ve yasal taahhüt üretmesi engellenir, emin olunmayan sorularda doğrudan iletişim kanalına yönlendirme yapılır.

**Mevcut bir web sitesine eklenmesi siteyi yavaşlatır mı?**
Doğru kurgulandığında hayır. Asistan kodu sayfanın ana içeriği yüklendikten sonra ertelenerek (lazy/etkileşim odaklı) devreye alınır. Bu sayede ilk ekran boyama süresi ve mobil performans ölçütleri korunur.

**Kurulum süresi ne kadar sürer ve hangi aşamada zaman harcanır?**
Arayüz entegrasyonu genellikle kısa sürer; asıl özen isteyen bölüm bilgi tabanının temizlenmesi, onaylı yanıt sınırlarının yazılması ve kapsam dışı test sorularının geçilmesidir. Temiz ve güncel içeriğe sahip sitelerde süreç çok daha hızlı tamamlanır.
