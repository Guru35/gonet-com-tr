---
title: "Projeleri oturumlar arası hatırlayan AI-yerel bilgi tabanı mimarisi"
description: "Proje bilgisini sade Markdown dosyalarında tutan, oturumlar arası süreklilik sağlayan ve kendini güncel tutan LLM-Wiki bilgi tabanı mimarisi."
h1: "Hatırlayan AI"
published: 2026-07-13
author:
  name: "Gonet"
  role: "Creative AI Ajansı — Geliştirme Günlüğü (Kurucu Operatör Onaylı)"
category: "Geliştirme Günlüğü"
tags: ["ai", "mimari", "karpathy"]
readingMinutes: 5
sliderLines:
  - HATIRLAYAN
  - AI
sliderEtiket: "Mimari"
ogImage: "/blog/blog-hatirlayan-ai-bilgi-sistemi.jpg"
ogImageLight: "/blog/blog-hatirlayan-ai-bilgi-sistemi-light.jpg"
updated: 2026-12-23
draft: false
---

Yapay zekâ araçlarıyla çalışırken en sık yaşanan verimlilik kaybı, her yeni oturumda "nerede kalmıştık, hangi kararları neden almıştık?" sorusuna geri dönmektir. Model önceki sohbeti kendiliğinden hatırlamaz; ekip her seferinde uzun bağlamı yeniden anlatmak zorunda kalır ve kritik kısıtlar unutulur.

Biz bu sorunu, her projenin bilgisini sade metin (Markdown) dosyalarında tutan, oturumlar arası süreklilik sağlayan ve kendini düzenli denetleyen bir çalışma hafızasıyla çözdük. Andrej Karpathy'nin **LLM-Wiki** yaklaşımından ilham alan bu mimaride yapay zekâ ajanları her oturumda güncel kararları, dersleri ve sıradaki adımı doğrudan diskten okuyarak kaldığı yerden devam eder.

## Hatırlayan AI bilgi sistemi klasik not tutmaktan nasıl ayrılır?

Klasik not klasörleri zamanla arama yapması zor, birbiriyle çelişen belgeler yığınına dönüşür. LLM-Wiki tabanlı bir bilgi sisteminde ise her kavram tek bir kanonik dosyada yaşar, ham kaynaklar dokunulmadan saklanır, çelişen bilgi sessizce ezilmez ve indeks ile kırık bağlantı kontrolleri mekanik olarak denetlenir.

| Özellik | Dağınık Sohbet Geçmişi | Klasik Not Klasörü | Hatırlayan AI (LLM-Wiki) |
| --- | --- | --- | --- |
| **Oturum Sürekliliği** | Her sohbette sıfırlanır | Elle arama ve kopyalama gerekir | Devir notu ve indeksle otomatik açılış |
| **Veri Formatı** | Platforma kilitli kayıt | Karışık dosya biçimleri | Sürüm takipli düz Markdown + üstveri |
| **Çelişki Yönetimi** | Eski bilgi unutulur | Eski ve yeni not yan yana kalır | Açık kaynak bağı ve tarih damgası |
| **İnsan + AI Erişimi** | Sadece arama kutusu | İnsan odaklı | Hem insanın hem ajanın doğrudan okuyacağı yapı |
| **Kalite Denetimi** | Yok | Yok | Otomatik lint, kırık link ve yetim sayfa kontrolü |

## Örnek çıktı ve çalışma akışı

Her uzmanlık alanı veya proje için oluşturulan bilgi kasası, anlaşılır ve katmanlı bir dizin düzeniyle tutulur:

```text
uzman-kasa/
├── raw/                # Değiştirilmeyen ham kaynaklar ve araştırma notları
├── wiki/
│   ├── index.md        # Hangi soruda hangi sayfanın açılacağını gösteren harita
│   ├── log.md          # Tarih damgalı işlem ve değişiklik günlüğü
│   ├── concepts/       # Tek kavram = tek kanonik dosya
│   └── entities/       # Marka, ürün, araç ve sistem kayıtları
├── outputs/            # Müşteri ve proje çıktıları
└── devir-notu.md       # Yeni oturumda hızlı devam için güncel özet
```

Bu yapı sayesinde yeni bir oturum açıldığında model tüm arşivi tarayarak bağlamını doldurmak yerine yalnızca güncel devir notunu, indeks haritasını ve ilgili 2–5 kanonik sayfayı okur. Operasyonel süreçlerimizde bu bilgi disiplini [panel.gonet.com.tr](https://panel.gonet.com.tr) ve [ekibimiz](/ekibimiz) sayfasındaki görev sınırlarıyla birlikte çalışır.

## Neden özel veritabanı yerine düz Markdown dosyaları tercih edilmelidir?

Düz Markdown dosyaları hem insanın hem de dil modellerinin ek bir arayüz olmadan doğrudan okuyabildiği en dayanıklı ortak formattır. Git sürüm takibiyle her satırın ne zaman, kim tarafından ve hangi gerekçeyle değiştirildiği şeffaf biçimde izlenebilir; gerektiğinde tek komutla önceki güvenli sürüme dönülür.

Ayrıca özel bir bulut aracına kilitlenme riski yoktur. Yıllar sonra hangi yapay zekâ modeli veya editör kullanılırsa kullanılsın düz metin dosyaları eksiksiz açılmaya devam eder. Uzun vadeli kurumsal bilgi birikimi, geçici yazılım arayüzlerinden bağımsız olmalıdır.

## Bilgi tabanının kirlenmesini önleyen 4 temel disiplin

Bir bilgi tabanını kurmak kadar temiz tutmak da kritiktir. Şu dört kural uygulanmadığında sistem birkaç hafta içinde şişer:

1. **Ham Kaynak Dokunulmazlığı (`raw/`):** Gelen orijinal rapor, toplantı notu veya bildirim değiştirilmez; derlenmiş bilgi ayrı `wiki/` sayfalarına işlenir.
2. **Tek Kavram, Tek Dosya:** Aynı konuyu üç farklı dosyada tekrar yazmak çelişki üretir. Yeni bir sayfa açmadan önce mevcut dizinde eş anlamlı ve başlık taraması yapılır.
3. **Sınırlandırma ve Bağlantı:** Her sayfa kendi ana konusuna odaklanır; ilgili ayrıntılar kopyalanmak yerine kök-göreli bağlantıyla kanonik sayfaya bağlanır.
4. **Mekanik Lint ve Doğrulama:** Her yazma turu sonunda kırık bağlantı, eksik üstveri, yetim sayfa ve yanlış dizin kaydı betikle otomatik taranır.

Bu yaklaşımın kültürümüzdeki karşılığını [yapay zekâ kültür sayfamızda](/ik) ve [Yalın Bilinç Felsefesi](/labs/ybf) laboratuvar sayfamızda ayrıntılı inceleyebilirsiniz.

## Kurulum kontrol listesi

Kendi şirketinizde oturumlar arası hatırlayan bir AI bilgi sistemi kurarken aşağıdaki adımları izleyin:

- **Her kasa için net görev sınırı yazıldı mı?** Teknik doküman, pazarlama ve finans bilgisini tek torbaya koymak yanıt kalitesini düşürür.
- **Devir notu kısa ve güncel mi?** Uzun günlükler yeni oturumun hafızasını gereksiz doldurur; özet kısa, detay kanonik sayfalarda kalmalıdır.
- **Sır ve kişisel veri yasağı uygulanıyor mu?** API anahtarları, şifreler ve yetkisiz kişisel veriler asla bilgi kasasına yazılmaz.
- **Düzenli yedekleme ve değişiklik kontrolü var mı?** Değişiklikler küçük, anlamlı kayıtlarla sürüm kontrolünde saklanır.

## Çoklu ekip ve uzmanlık kasalarında bilgi paylaşımı

Kurum büyüdükçe tek bir bilgi klasörü yetersiz kalır; yazılım, kalite kontrol, arama optimizasyonu ve pazarlama ekiplerinin farklı derinlikte kuralları ve terimleri vardır. Her uzmanlık alanı için ayrı ama aynı standartla biçimlenmiş kasalar kurulduğunda, çapraz bir iş gerektiğinde tüm bilgiyi kopyalamak yerine ilgili uzman kasanın yalnızca görevle alakalı birkaç sayfası geçici olarak okunur.

Bu yaklaşımın iki büyük kazancı vardır: birinci kazanç her oturumda modelin gereksiz bağlamla boğulmaması, ikinci kazanç ise bir alanda öğrenilen teknik dersin tekrarlanmadan tüm ilgili ekiplere temiz biçimde aktarılmasıdır. Düzenli tarama ve kırık bağlantı denetimleri yapıldığında kurumsal hafıza zamanla dağılan bir arşiv değil, sürekli tazelenen bir çalışma kaynağına dönüşür.

Benzer bir kurumsal bilgi mimarisi kurmak isterseniz [yapay zekâ dijital ajans](/yapay-zeka-dijital-ajans), [uzmanlık](/uzmanlik) ve [teklif al](/teklif-al) sayfalarımızdan bize ulaşabilirsiniz.

## Sık sorulan sorular

**Bu sistemde bilgi kaybı veya eski verinin üstüne yazma riski var mı?**
Ham kaynaklar `raw/` katmanında değiştirilmeden korunduğu ve tüm proje sürüm takibinde tutulduğu için bilgi kaybı riski düşüktür. Çelişen bir bulgu ortaya çıktığında eski kaydı sessizce silmek yerine yeni tarihli kanıtla birlikte işaretlenir.

**Hangi tür işlerde LLM-Wiki bilgi tabanı gerçekten değer üretir?**
Uzun soluklu, çok oturumlu ve karar gerekçelerinin aylar sonra da hatırlanması gereken projelerde yüksek fayda sağlar. Tek seferlik kısa görevlerde kurulum maliyeti getirisini karşılamaz; belirleyici soru "üç ay sonra bu kararı neden aldığımızı bilmemiz gerekecek mi?" sorusudur.

**Küçük bir ekip bu düzeni nasıl başlatabilir?**
Karmaşık araçlar kurmadan önce tek bir proje klasöründe `raw/`, `wiki/` ve kısa bir `devir-notu.md` dosyasıyla başlamak yeterlidir. İlk birkaç hafta sonunda her tekrar eden karar ve hata dersi tek kanonik sayfada toplandığında oturum açılış hızındaki fark hemen hissedilir.
