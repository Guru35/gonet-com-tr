export interface OtomasyonAdimi {
  readonly baslik: string;
  readonly aciklama: string;
  readonly anchorId: string;
}

export interface OtomasyonSssOgesi {
  readonly question: string;
  readonly answer: string;
}

export interface OtomasyonSenaryosu {
  readonly slug: string;
  readonly seriKodu: string;
  readonly kisaBaslik: string;
  readonly h1: string;
  readonly metaDescription: string;
  readonly yoneticiOzeti: string;
  readonly yayinTarihi: string;
  readonly odakEtiketi: string;
  readonly ctaVaryant: 'varsayilan' | 'saglik' | 'eticaret' | 'b2b';
  readonly adimlar: readonly OtomasyonAdimi[];
  readonly sss: readonly OtomasyonSssOgesi[];
}

export const OTOMASYON_YASAL_VE_SEFFAF_AI_SERHLERI: readonly string[] = [
  'Temsili Otomasyon Mimarisi: Bu sayfadaki iş akışı örnek n8n otomasyon mimarisi (temsili kurgu ve özel kurulum referansı) olarak paylaşılmıştır; n8n dahil üçüncü parti yazılım markalarıyla resmî ortaklık veya sponsorluk iddiası içermez.',
  'Anlık Görüntü ve Sıralama Sınırı: Yapay zekâ motorlarında sıralama veya kesin önerilme taahhüdü verilmez; tüm ölçümler ilgili ölçüm günündeki anlık API yanıt görüntüsünü yansıtır.',
  "Onaylı Paket ve Uygulama Kapsamı: Gonet Görünürlük izleme paketleri (Başlangıç: 4.500 TL/ay + %20 KDV · 15 soru · ayda 2 ölçüm · 3 motor; Standart: 9.500 TL/ay + %20 KDV · 15 soru · haftalık ölçüm · 4 motor; Kurumsal: 18.000 TL/ay + %20 KDV · 30 soru · haftalık ölçüm · 4 motor) ölçüm ve raporlama sunar. Özel otomasyon kurulumu ve 'Gonet uygulasın' teknik düzeltmeleri panel.gonet.com.tr üzerindeki teklif köprüsünden ek kapsam ve ücret onayıyla yürütülür.",
  'Şeffaf Yapay Zekâ ve Operatör Onayı: Bu teknik rehber Gonet Yapay Zekâ Ajanları (AEO & Otomasyon birimi) tarafından hazırlanmış, kurucu Operatör Gökhan Kazancı incelemesi ve onayıyla yayımlanmıştır.',
];

export const OTOMASYON_SENARYOLARI: readonly OtomasyonSenaryosu[] = [
  {
    slug: 'n8n-ile-haftalik-ai-gorunurluk-izleme',
    seriKodu: 'OS-01',
    kisaBaslik: 'Haftalık AI Görünürlük İzleme',
    h1: 'n8n ile Haftalık AI Görünürlük İzleme: ChatGPT, Perplexity ve Gemini Takibi',
    metaDescription:
      'Örnek n8n otomasyon mimarisiyle ChatGPT, Perplexity, Gemini ve Claude yanıtlarında marka görünürlüğü takibi, 4 adımlı kurulum akışı ve Gonet paket kapsamları.',
    yoneticiOzeti:
      'Örnek n8n iş akışı mimarisiyle (temsili kurgudur) markanızın ChatGPT, Perplexity, Gemini ve Claude yanıtlarındaki görünürlüğünü düzenli izleyin; anılma düşüşü veya rakip değişimlerinde ekibinize otomatik bildirim üretecek özel kurulum yapısını kurgulayın.',
    yayinTarihi: '2026-12-17',
    odakEtiketi: 'Çoklu Motor İzleme · Temsili n8n Mimarisi',
    ctaVaryant: 'b2b',
    adimlar: [
      {
        anchorId: 'adim-1',
        baslik: 'Zamanlayıcı Tetikleyicisini Kurgulayın',
        aciklama:
          'n8n üzerinde ölçüm periyodunuza uygun zamanlayıcı (Cron) tetikleyicisini ayarlayın (Gonet hazır paketlerinde Standart ve Kurumsal haftalık, Başlangıç paketi ayda 2 kez ölçüm yapar).',
      },
      {
        anchorId: 'adim-2',
        baslik: 'Coğrafya-Kilitli Soruları API Düğümlerine Bağlayın',
        aciklama:
          'İl ve ilçe niyetini içeren 15 veya 30 takip sorusunu resmî yapay zekâ sağlayıcı API düğümlerine bağlayarak tekrarlı sorgu akışını tanımlayın.',
      },
      {
        anchorId: 'adim-3',
        baslik: 'Marka Anılması ve Kaynak Bağlantılarını Puanlayın',
        aciklama:
          'Gelen yanıtları marka anılması, ilk 3 sıra görünürlüğü ve doğrudan URL atfı açısından ayrıştırarak önceki dönem kayıtlarıyla karşılaştırın.',
      },
      {
        anchorId: 'adim-4',
        baslik: 'Özet Raporu Ekip Kanallarına Aktarın',
        aciklama:
          'Örnek mimari çıktısını Slack veya e-posta kanallarına iletin; dış n8n akışından panel.gonet.com.tr üzerine doğrudan webhook aktarımı standart pakette yer almadığından entegrasyon ihtiyaçlarını özel kurulum hizmeti olarak planlayın.',
      },
    ],
    sss: [
      {
        question: 'n8n kurmadan da düzenli AI görünürlük takibi yapabilir miyim?',
        answer:
          'Evet. Kod veya otomasyon sunucusu kurmadan panel.gonet.com.tr üzerinden Başlangıç paketinde (4.500 TL/ay + %20 KDV, 15 soru) ayda 2 kez 3 motoru (ChatGPT, Gemini, Perplexity); Standart (9.500 TL/ay + %20 KDV, 15 soru) ve Kurumsal (18.000 TL/ay + %20 KDV, 30 soru) paketlerde ise haftalık 4 motoru (ChatGPT, Gemini, Perplexity, Claude) otomatik izleyebilirsiniz.',
      },
      {
        question: 'Çoklu yapay zekâ API maliyeti nasıl kontrol altında tutulur?',
        answer:
          'Takip edilen soru adedi, ölçüm sıklığı ve yanıt uzunluğu üst sınırları iş akışında sabitlenerek aylık API harcaması öngörülebilir bütçe tavanı içinde tutulur.',
      },
      {
        question: 'Hangi yapay zekâ motorları hangi paket kapsamlarında desteklenir?',
        answer:
          'Gonet Görünürlük Başlangıç paketinde ChatGPT, Gemini ve Perplexity (3 motor, ayda 2 ölçüm); Standart ve Kurumsal paketlerde ise ChatGPT, Gemini, Perplexity ve Claude (4 motor, haftalık ölçüm) resmî API uç noktalarıyla desteklenir.',
      },
    ],
  },
  {
    slug: '21-ai-bot-ve-llms-txt-otomatik-saglik-kontrolu',
    seriKodu: 'OS-02',
    kisaBaslik: '21 AI Botu ve llms.txt Sağlık Kontrolü',
    h1: 'Yayın Sonrası Otomatik Sağlık Kontrolü: 21 AI Botu, llms.txt ve JSON-LD',
    metaDescription:
      'Site yayını sonrası 21 yapay zekâ botunun erişimini, /llms.txt dosyasını ve JSON-LD şemalarını temsili n8n akışıyla denetleme rehberi ve ücretsiz canlı test araçları.',
    yoneticiOzeti:
      'Her site yayını veya güvenlik duvarı kural değişikliği sonrasında 21 yapay zekâ botunun erişimini, /llms.txt dosyasını ve JSON-LD yapısal verilerini temsili n8n akışıyla otomatik denetleyerek erişim ve şema hatalarını erken aşamada tespit edin.',
    yayinTarihi: '2026-12-17',
    odakEtiketi: 'Teknik Sağlık Denetimi · Temsili n8n Mimarisi',
    ctaVaryant: 'varsayilan',
    adimlar: [
      {
        anchorId: 'adim-1',
        baslik: 'Yayın Kancasını veya Günlük Zamanlayıcıyı Tetikleyin',
        aciklama:
          'Temsili n8n otomasyon akışında site yayın (deploy) bildirimini veya günlük zamanlayıcı düğümünü başlangıç tetikleyicisi olarak tanımlayın.',
      },
      {
        anchorId: 'adim-2',
        baslik: '21 AI Botu İçin robots.txt ve HTTP 200 Yanıtını Doğrulayın',
        aciklama:
          'GPTBot, ClaudeBot, PerplexityBot ve Google-Extended dahil 21 yapay zekâ bot kimliği için robots.txt kurallarını ve canlı HTTP 200 erişimini kontrol edin.',
      },
      {
        anchorId: 'adim-3',
        baslik: 'llms.txt ve JSON-LD Şema Geçerliliğini Denetleyin',
        aciklama:
          '/llms.txt dosyasının karakter bütünlüğünü ve sayfalardaki application/ld+json bloklarının geçerli JSON yapısında döndüğünü doğrulayın.',
      },
      {
        anchorId: 'adim-4',
        baslik: 'Erişim Engeli veya E-posta Gizleme Uyarısı Üretin',
        aciklama:
          '4xx/5xx yanıt kodu veya Cloudflare e-posta gizleme (/cdn-cgi/l/email-protection) kaynaklı metin bozulması saptandığında teknik ekibe anında uyarı gönderin.',
      },
    ],
    sss: [
      {
        question: 'Cloudflare veya güvenlik duvarı ayarları yapay zekâ botlarını nasıl etkiler?',
        answer:
          'Agresif bot koruma kuralları veya e-posta gizleme filtreleri yapay zekâ tarayıcılarına 403 engeli döndürebilir ya da iletişim bilgilerini maskeleyerek kaynak doğrulamasını zorlaştırabilir.',
      },
      {
        question: 'Bu teknik sağlık kontrolünü ücretsiz ve tek seferlik çalıştırabilir miyim?',
        answer:
          'Evet. Kayıt olmadan seo.gonet.com.tr/ucretsiz-araclar/ üzerindeki ücretsiz mikro araçlarla 21 AI bot erişimini, llms.txt dosyasını ve JSON-LD sameAs şemasını test edebilir; ayrıca 1 ücretsiz teknik site ön taraması başlatabilirsiniz.',
      },
      {
        question: 'Denetimde teknik hata çıktığında Gonet düzeltme desteği veriyor mu?',
        answer:
          "İzleme paketleri ölçüm ve teknik bulgu raporu sunar; tespit edilen hatalar için panel.gonet.com.tr üzerindeki 'Gonet uygulasın' teklif köprüsü üzerinden kapsam ve ücret onayı sonrası teknik düzeltme ekibimizce yapılır.",
      },
    ],
  },
  {
    slug: 'marka-bahsi-ve-hayalet-atif-alarm-akisi',
    seriKodu: 'OS-03',
    kisaBaslik: 'Marka Bahsi ve Hayalet Atıf Alarmı',
    h1: 'Marka Bahsi ve Hayalet Atıf Alarm Akışı: Dış Otorite Boşluklarını İzleyin',
    metaDescription:
      'Yapay zekâ yanıtlarında markanız anılıp URL bağlantısı verilmediğinde (Hayalet Atıf) alarm üreten temsili n8n otomasyon mimarisi ve 4 adımlı izleme rehberi.',
    yoneticiOzeti:
      'Örnek n8n otomasyon mimarisiyle (temsili akıştır) yapay zekâ yanıtlarında markanızın metin içinde anılıp doğrudan URL bağlantısı alamadığı Hayalet Atıf durumlarını ve sektörünüzdeki dış otorite boşluklarını düzenli izleyerek aksiyon önceliklerinizi belirleyin.',
    yayinTarihi: '2026-12-17',
    odakEtiketi: 'Hayalet Atıf & Dış Otorite · Temsili n8n Mimarisi',
    ctaVaryant: 'eticaret',
    adimlar: [
      {
        anchorId: 'adim-1',
        baslik: 'Dönemsel Kaynak URL Listelerini Karşılaştırın',
        aciklama:
          'Örnek n8n otomasyon mimarisinde (özel kurulum hizmetidir) düzenli AI ölçüm çıktılarındaki kaynak URL listesini bir önceki ölçüm dönemiyle karşılaştırın.',
      },
      {
        anchorId: 'adim-2',
        baslik: 'Hayalet Atıf Kayıtlarını Ayrıştırın',
        aciklama:
          'Marka adınızın yanıt metninde geçtiği ancak resmî alan adınızın kaynak bağlantısı olarak verilmediği Hayalet Atıf kayıtlarını ayrı bir tabloda toplayın.',
      },
      {
        anchorId: 'adim-3',
        baslik: 'Sektörel Dış Otorite Mecralarını Listeleyin',
        aciklama:
          'Yapay zekâ motorlarının ilgili sektörde sık atıf yaptığı ilk 10 bağımsız dizin, inceleme ve sektörel referans mecrasını sınıflandırın.',
      },
      {
        anchorId: 'adim-4',
        baslik: 'Profil ve sameAs İyileştirme Görev Kartı Açın',
        aciklama:
          'Eksik dış otorite profilleri veya JSON-LD sameAs bağlantı eşitlemeleri için içerik ve teknik ekibe öncelikli görev kartı oluşturun.',
      },
    ],
    sss: [
      {
        question: 'Hayalet Atıf neden izlenmelidir?',
        answer:
          'Yapay zekâ motoru markanızı metin içinde andığı halde resmî sitenize doğrudan bağlantı vermiyorsa, doğrulama arayan ziyaretçi trafiği üçüncü parti dizin veya inceleme sitelerine yönelir.',
      },
      {
        question: 'Hayalet Atıf durumu doğrudan kaynak bağlantısına nasıl yaklaştırılır?',
        answer:
          'Kurumsal JSON-LD sameAs bağlantılarının, /llms.txt kanıt sayfalarının ve bağımsız dış otorite profillerindeki marka bilgilerinin tutarlı biçimde eşitlenmesi doğrudan atıf alma olasılığını güçlendirir.',
      },
      {
        question: 'Gonet bu süreci benim yerime takip edip teknik uygulamasını yapıyor mu?',
        answer:
          "Ücretli paketlerde Hayalet Atıf sinyalleri raporlanır; dış profil ve şema düzeltmeleri paneldeki 'Gonet uygulasın' teklif köprüsü üzerinden ek uygulama hizmeti olarak planlanır.",
      },
    ],
  },
];
