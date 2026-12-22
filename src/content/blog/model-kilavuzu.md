---
title: "Claude Model Kılavuzu: Hangi Model, Hangi İş İçin?"
description: "Claude modellerini yetenek, hız ve token ekonomisi açısından karşılaştırın. İş akışınız için doğru modeli, Thinking ve effort ayarını seçme rehberi."
h1: '<span lang="en">Claude</span> Model Kılavuzu'
keywords:
  - "Claude model seçimi"
  - "Fable Opus Sonnet Haiku"
  - "yapay zeka model karşılaştırma"
  - "Claude effort thinking"
  - "token ekonomisi"
published: 2026-06-12
updated: 2026-12-23
author:
  name: "Gökhan Kazancı"
  role: "Kurucu Operatör · Gonet"
category: "Rehber"
tags: ["rehber", "yapay-zeka", "claude", "model-secimi", "interaktif"]
readingMinutes: 5
draft: false
interactive: "model-kilavuzu"
ogImage: "/blog/blog-model-kilavuzu.png"
---

Doğru yapay zekâ modelini seçmek, doğru soruyu sormak kadar önemlidir: aynı işi yanlış modele yaptırmak ya kaliteden ya da bütçeden kaybettirir.

Anthropic'in dört Claude ailesi — **Fable**, **Opus**, **Sonnet** ve **Haiku** — farklı muhakeme, hız ve maliyet profilleri için tasarlandı. Bu kılavuz modelleri iki mercekten gösterir: **Yetenek** (hangi model hangi karmaşıklığı çözer) ve **Token Ekonomisi** (hangi token nerede feda edilir). Her modelin effort seviyelerini ve "Thinking" modunun ne değiştirdiğini aşağıdaki interaktif araç ve karar çerçevesiyle tek sayfada değerlendirebilirsiniz.

## İki mercekten model seçimi: Yetenek ve Token Ekonomisi

Bir ekip yapay zekâyı günlük iş akışına aldığında en sık yapılan hata, her görevi en güçlü veya en ucuz tek bir modele göndermektir. Basit sınıflandırma, etiketleme ve özetleme işleri hızlı modellerle saniyeler içinde çözülebilir. Buna karşılık çok adımlı mimari kararlar, çelişki yakalama, güvenlik incelemesi veya karmaşık strateji kurgusu yüksek muhakeme kapasitesi ister.

Doğru yönlendirme yapılmadığında iki uç risk doğar. İlk risk, rutin işlerin yüksek maliyetli modele gitmesi sonucu bütçenin hızla erimesi ve yanıt sürelerinin uzamasıdır. İkinci risk, hukuki veya teknik doğruluk gerektiren kritik görevlerin düşük kapasiteli modele verilmesi nedeniyle eksik analiz ve gizli hata üretilmesidir.

## Hangi iş için hangi Claude modeli seçilmelidir?

Model seçimi görevin belirsizlik düzeyine, hata maliyetine ve bağlam uzunluğuna göre yapılmalıdır. Rutin sınıflandırma ve yüksek hacimli ön tarama işlerinde Haiku, dengeli üretim ve günlük geliştirme işlerinde Sonnet, derin analiz ve kritik karar aşamalarında Opus, üst düzey yaratıcı sentez ve geniş araştırma kurgularında Fable tercih edilir.

| Model Ailesi | Güçlü Olduğu Görev Tipi | Token ve Hız Profili | Tipik Gonet Kullanım Alanı | Onay ve Kontrol Katmanı |
| --- | --- | --- | --- | --- |
| **Haiku** | Sınıflandırma, etiketleme, kısa özet, biçim dönüştürme | En düşük maliyet, yüksek hız | Çoklu dosya ön tarama, sinyal süzme, veri ayıklama | Otomatik şema kontrolü + örneklem inceleme |
| **Sonnet** | Günlük yazılım, içerik üretimi, teknik doküman derleme | Dengeli maliyet ve güçlü kalite | Blog taslağı, Astro bileşen geliştirme, AEO/SEO teknik kontrol | Mekanik test + bağımsız kalite doğrulaması |
| **Opus** | Çok dosyalı mimari tasarım, çelişki bulma, derin denetim | Yüksek token tüketimi, derin muhakeme | Strateji planı, güvenlik incelemesi, karmaşık hata analizi | Bağımsız QA ve kurucu operatör onayı |
| **Fable** | Geniş kapsamlı araştırma sentezi ve üst düzey yaratıcı kurgu | Uzun bağlamda tutarlılık odaklı | Kavramsal kampanya çerçevesi, uzun soluklu bilgi mimarisi | Editoryal denetim ve insan onay kapısı |

Bu ayrım statik değildir. Aynı projenin içinde bir görevi küçük parçalara ayırdığınızda, toplama ve ayıklama adımlarını ekonomik modele, birleştirme ve yargı adımlarını üst modele devretmek toplam kaliteyi yükseltirken maliyeti dengeler.

## Sektöre göre interaktif kılavuz nasıl kullanılır?

Aşağıdaki kılavuz interaktiftir. **Sektörünüzü seçin** — kartlardaki örnek görevler işinize göre değişsin. Sektörünüz listede yoksa "Diğer" seçeneğine dokunup kendi işinizi yazın; ekibimiz uygun iş akışı örneklerini hazırlasın. Bu yapıyı kendi markanızın süreçlerine uyarlamak için [yapay zekâ dijital ajans](/yapay-zeka-dijital-ajans), [uzmanlık alanlarımız](/uzmanlik) ve [otomasyon senaryoları](/otomasyon-senaryolari) sayfalarımızı da inceleyebilirsiniz.

## Thinking modu ve effort ayarı bütçeyi nasıl etkiler?

Thinking modu ve effort seviyesi, modelin yanıt üretmeden önce ayırdığı içsel muhakeme bütçesini doğrudan belirler. Yüksek effort ayarı karmaşık mantık hatalarını ve gizli çelişkileri yakalamakta büyük fayda sağlarken, basit özetleme veya biçimlendirme işlerinde gereksiz token tüketimi ve bekleme süresi yaratır.

Pratik ölçüm kuralı olarak şu üç adımı izleyebilirsiniz:

1. **Taban ölçümü düşük ayarda alın:** Rutin metin düzenleme, tablo çevirme ve JSON temizleme işlerinde düşük effort seviyesiyle çıktı kalitesini sınayın.
2. **Yalnız belirsizlik arttığında yükseltin:** Kaynaklar birbiriyle çelişiyorsa, birden fazla dosya aynı anda değişiyorsa veya hata maliyeti yüksekse Thinking modunu devreye alın.
3. **Görev bazlı maliyet kaydı tutun:** Her oturum veya iş paketi için üretilen token miktarını değil, kabul edilen hatasız çıktı sayısını ölçün. İlk seferde doğru üretilen yüksek kaliteli çıktı, üç kez yeniden yaptırılan ucuz çıktıdan her zaman daha ekonomiktir.

## Çoklu ajan akışında model yönlendirme mimarisi

Tek bir modelle baştan sona çalışan sistemler, karmaşık kurumsal işlerde kısa sürede darboğaza girer. Gonet bünyesinde uygulanan şeffaf çalışma düzeninde (**Yapay Zekâ Ajanı** kadrosu ve kurucu operatör **Gökhan Kazancı** onayı), görevler katmanlara ayrılır:

- **Katman 1 (Mekanik Araçlar):** Dosya doğrulama, kırık link tarama, kelime sayımı ve biçim testleri modele hiç gitmeden yerel komutlarla çalıştırılır.
- **Katman 2 (Hızlı Uzman Tarama):** Çok sayıda belgeyi tarayıp özet çıkaran paralel işler hızlı ve ekonomik modellere verilir.
- **Katman 3 (Karar ve Kalite Kapısı):** Birleştirme, mimari değerlendirme ve bağımsız denetim yüksek muhakemeli modellerde yürütülür; son yayın onayı insanda kalır.

## Model seçimi karar kontrol listesi

Yeni bir otomasyon veya içerik hattı kurarken aşağıdaki listeyi sırayla kontrol edin:

- **Hata maliyeti tanımlandı mı?** Yanlış bir çıktı doğrudan müşteriye veya canlı siteye yansıyorsa yüksek muhakeme ve insan onayı zorunlu tutulmalıdır.
- **Kaynak bağlamı temiz mi?** Gereksiz log ve tekrarlı metinleri göndermek en güçlü modelin bile odaklanmasını zayıflatır.
- **Değerlendirme ölçütü yazılı mı?** Modeli değiştirmeden önce aynı 5–10 gerçek görev üzerinde doğruluk, biçim uyumu ve tamamlanma süresini kıyaslayın.
- **Maliyet tavanı belirlendi mi?** Tekrarlı çalışan akışlarda beklenmedik döngülere karşı üst sınır ve izleme uyarısı tanımlayın.

Bu yapıyı sitenizde denetlemek isterseniz [AEO/GEO denetimi](/aeo-geo-denetimi), [araçlar merkezi](/araclar) ve [teklif al](/teklif-al) sayfalarından doğrudan destek alabilirsiniz.

## Sık sorulan sorular

**Her iş için en gelişmiş modeli kullanmak daha mı iyidir?**
Hayır. Basit ve tekrar eden işlerde en büyük modeli kullanmak yanıt süresini uzatır ve bütçeyi gereksiz yere büyütür. Doğru yaklaşım, görevin zorluk derecesine ve hata riskine göre kademeli model yönlendirmesi yapmaktır.

**Thinking (düşünme) modu ne zaman açılmalıdır?**
Çok dosyalı kod inceleme, mantık çelişkisi yakalama, stratejik senaryo kıyaslama veya hukuki/teknik risk analizi gerektiren görevlerde açılmalıdır. Rutin metin düzenleme ve kısa sınıflandırma işlerinde kapalı veya düşük seviyede tutulması daha verimlidir.

**Gonet projelerinde model seçimi ve onay süreci nasıl işliyor?**
Gonet, tarama ve tasnif görevlerini hızlı modellere, mimari karar ve kalite doğrulamasını yüksek muhakemeli modellere, son kabul yetkisini ise kurucu operatör onayına bağlar. Çalışma kültürümüzün ayrıntıları [yapay zekâ kültür sayfamızda](/ik) ve [ekibimiz](/ekibimiz) sayfasında şeffaf biçimde yayınlanır.
