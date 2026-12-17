const SITE_URL = 'https://gonet.com.tr';
const ORG_ID = `${SITE_URL}/#organization`;

export interface KarsilastirmaSssOgesi {
  readonly question: string;
  readonly answer: string;
}

export interface KarsilastirmaSecimRehberi {
  readonly alternatifBaslik: string;
  readonly alternatifAciklama: string;
  readonly gonetBaslik: string;
  readonly gonetAciklama: string;
}

export interface KarsilastirmaSayfasi {
  readonly slug: string;
  readonly seriKodu: string;
  readonly kisaBaslik: string;
  readonly h1: string;
  readonly metaDescription: string;
  readonly yoneticiOzeti: string;
  readonly yayinTarihi: string;
  readonly odakEtiketi: string;
  readonly ctaVaryant: 'varsayilan' | 'saglik' | 'eticaret' | 'b2b';
  readonly tabloBaslik: string;
  readonly tabloSutunlar: readonly [string, string, string];
  readonly tabloSatirlar: readonly (readonly [string, string, string])[];
  readonly secimRehberi: KarsilastirmaSecimRehberi;
  readonly sss: readonly KarsilastirmaSssOgesi[];
}

export const KARSILASTIRMA_YASAL_VE_SEFFAF_AI_SERHLERI: readonly string[] = [
  'Tarafsız Kategori Karşılaştırması (6502 s. TKHK m. 61 ve Ticari Reklam Yönetmeliği m. 8): Bu sayfada hiçbir rakip ürün adı, marka, logo veya ticaret unvanı hedef alınmadan yazılım ve ajans hizmet modelleri nesnel ölçütlerle karşılaştırılmıştır; döviz bazlı piyasa aralıkları Aralık 2026 genel kategori gözlemidir.',
  'Anlık Görüntü ve Sıralama Sınırı: Yapay zekâ motorlarında sıralama veya kesin önerilme garantisi verilmez; tüm raporlar ilgili ölçüm günündeki anlık API yanıt görüntüsünü yansıtır.',
  "Onaylı Paket Kapsamı ve Dönemsel Fiyat: Başlangıç (4.500 TL/ay + %20 KDV · 15 soru · ayda 2 ölçüm · 3 motor: ChatGPT, Gemini, Perplexity), Standart (9.500 TL/ay + %20 KDV · 15 soru · haftalık ölçüm · 4 motor: ChatGPT, Gemini, Perplexity, Claude) ve Kurumsal (18.000 TL/ay + %20 KDV · 30 soru · haftalık ölçüm · 4 motor) paketleri ölçüm ve raporlama hizmetidir; TL fiyatları ilgili abonelik dönemi için geçerlidir. 'Gonet uygulasın' teknik düzeltmeleri panel.gonet.com.tr teklif köprüsü üzerinden ek kapsam ve ücret onayıyla yürütülür.",
  'Şeffaf Yapay Zekâ ve Operatör Onayı: Bu karşılaştırma rehberi Gonet Yapay Zekâ Ajanları (AEO ve Pazarlama Stratejisi birimi) tarafından hazırlanmış, kurucu Operatör Gökhan Kazancı incelemesi ve onayıyla yayımlanmıştır.',
];

export const GONET_GORUNURLUK_PAKET_OFFERS = [
  {
    '@type': 'Offer',
    name: 'Gonet Görünürlük — Başlangıç Paketi',
    description:
      '15 soru kotası, ayda 2 ölçüm (15 günde 1), 3 AI motoru (ChatGPT, Gemini, Perplexity). Aylık 4.500 TL + %20 KDV hariç izleme ve raporlama paketi.',
    price: '4500',
    priceCurrency: 'TRY',
    availability: 'https://schema.org/InStock',
    url: `${SITE_URL}/teklif-al`,
    priceSpecification: {
      '@type': 'UnitPriceSpecification',
      price: '4500',
      priceCurrency: 'TRY',
      valueAddedTaxIncluded: false,
      unitCode: 'MON',
      billingIncrement: 1,
    },
  },
  {
    '@type': 'Offer',
    name: 'Gonet Görünürlük — Standart Paketi',
    description:
      '15 soru kotası, haftalık ölçüm, 4 AI motoru (ChatGPT, Gemini, Perplexity, Claude). Aylık 9.500 TL + %20 KDV hariç izleme ve raporlama paketi.',
    price: '9500',
    priceCurrency: 'TRY',
    availability: 'https://schema.org/InStock',
    url: `${SITE_URL}/teklif-al`,
    priceSpecification: {
      '@type': 'UnitPriceSpecification',
      price: '9500',
      priceCurrency: 'TRY',
      valueAddedTaxIncluded: false,
      unitCode: 'MON',
      billingIncrement: 1,
    },
  },
  {
    '@type': 'Offer',
    name: 'Gonet Görünürlük — Kurumsal Paketi',
    description:
      '30 soru kotası, haftalık ölçüm, 4 AI motoru (ChatGPT, Gemini, Perplexity, Claude). Aylık 18.000 TL + %20 KDV hariç izleme ve raporlama paketi.',
    price: '18000',
    priceCurrency: 'TRY',
    availability: 'https://schema.org/InStock',
    url: `${SITE_URL}/teklif-al`,
    priceSpecification: {
      '@type': 'UnitPriceSpecification',
      price: '18000',
      priceCurrency: 'TRY',
      valueAddedTaxIncluded: false,
      unitCode: 'MON',
      billingIncrement: 1,
    },
  },
] as const;

export function karsilastirmaProductSchema(url: string) {
  return {
    '@type': 'Product',
    '@id': `${url}#product`,
    name: 'Gonet Görünürlük AEO ve GEO İzleme Paketleri',
    description:
      'ChatGPT, Gemini, Perplexity ve Claude yanıtlarında marka görünürlüğü ölçümü, Hayalet Atıf analizi ve panel.gonet.com.tr raporlama paketleri (teknik uygulama ek kapsam onayına tabidir).',
    brand: { '@id': ORG_ID },
    url: `${SITE_URL}/teklif-al`,
    offers: GONET_GORUNURLUK_PAKET_OFFERS,
  };
}

export const KARSILASTIRMA_SAYFALARI: readonly KarsilastirmaSayfasi[] = [
  {
    slug: 'self-serve-aeo-araclari-vs-anahtar-teslim-ajans',
    seriKodu: 'KR-01',
    kisaBaslik: 'Self-Serve AEO Yazılımları vs Gonet',
    h1: 'Self-Serve AEO İzleme Yazılımları mı, Ölçüm ve Uygulama Destekli Ajans Modeli mi?',
    metaDescription:
      'Kendi kendine kullanılan AEO izleme yazılımları ile şeffaf TL paketli ölçüm ve onaylı ek teknik uygulama sunan Gonet ajans modelinin nesnel karşılaştırması.',
    yoneticiOzeti:
      "Kendi kendine kullanılan AEO yazılımları döviz bazlı abonelikle yalnızca görünürlük raporu üretir; teknik düzeltmeyi müşteriye bırakır. Gonet, şeffaf TL paketleriyle Başlangıç'ta 3, Standart ve Kurumsal'da 4 yapay zekâ motorunda ölçüm sunar ve panelden onaylı ek uygulama desteği sağlar.",
    yayinTarihi: '2026-12-18',
    odakEtiketi: 'Self-Serve Yazılım vs Uygulama Destekli Model',
    ctaVaryant: 'b2b',
    tabloBaslik: 'Self-Serve AEO Yazılımları ile Gonet Modelinin Karşılaştırması',
    tabloSutunlar: ['Ölçüt', 'Self-Serve AEO Yazılımları', 'Gonet (panel.gonet.com.tr)'],
    tabloSatirlar: [
      [
        'Fiyatlandırma ve Paketleme',
        'Aylık döviz (USD/EUR) abonelik modeli; kura göre değişken bütçe (Aralık 2026 kategori gözlemi)',
        'Başlangıç 4.500 TL, Standart 9.500 TL, Kurumsal 18.000 TL/ay + %20 KDV (ilgili abonelik dönemi için geçerli)',
      ],
      [
        'Motor ve Ölçüm Sıklığı',
        'Pakete göre değişen motor sayısı ve genel küresel sorgu havuzu',
        'Başlangıç: 15 soru, ayda 2 ölçüm, 3 motor; Standart: 15 soru, haftalık, 4 motor; Kurumsal: 30 soru, haftalık, 4 motor',
      ],
      [
        'Yerel Coğrafya ve Dil Uyumu',
        'Ağırlıklı İngilizce arayüz ve ülke düzeyinde genel sorgular',
        'Türkçe panel, il ve ilçe coğrafi niyetine uyarlı soru mimarisi',
      ],
      [
        'Teknik Uygulama (İcra)',
        'Yalnızca izleme raporu ve görev listesi; uygulama müşteri ekibine kalır',
        "İzleme paketlerine ek olarak paneldeki 'Gonet uygulasın' teklif köprüsüyle onaylı ek uygulama desteği",
      ],
      [
        'Ücretsiz Ön Kontrol',
        'Süre veya kart kısıtlı deneme hesapları',
        'seo.gonet.com.tr ve /araclar/seo-analiz üzerinden 1 ücretsiz teknik site ön taraması',
      ],
    ],
    secimRehberi: {
      alternatifBaslik: 'Self-Serve AEO Yazılımları Kimin İçin Uygundur?',
      alternatifAciklama:
        'Kendi bünyesinde teknik SEO, yapısal veri ve geliştirici ekibi bulunan; yalnızca İngilizce panel üzerinden görünürlük verisi toplayıp aksiyonları tamamen kendi içinde uygulamak isteyen ekipler için uygundur.',
      gonetBaslik: 'Gonet Modeli Kimin İçin Uygundur?',
      gonetAciklama:
        'Türkçe raporlama ve il/ilçe odaklı düzenli ölçüm alırken, tespit edilen şema, robots.txt, llms.txt ve dış mecra eksiklerini gerektiğinde panel içi teklif onayıyla uzman ajans ekibine devretmek isteyen Türkiye merkezli markalar için uygundur.',
    },
    sss: [
      {
        question: 'Self-serve AEO yazılımları ile Gonet arasındaki temel fark nedir?',
        answer:
          "Self-serve yazılımlar yalnızca izleme raporu ve öneri listesi sunar. Gonet, izleme paketleriyle düzenli ölçüm verirken tespit edilen teknik eksikler için panel.gonet.com.tr üzerindeki 'Gonet uygulasın' teklif köprüsüyle ek kapsam ve ücret onayı sonrası uygulama desteği sunar.",
      },
      {
        question: 'Gonet izleme paketlerinde hangi motorlar ve ölçüm sıklıkları bulunur?',
        answer:
          'Başlangıç paketi (4.500 TL/ay + %20 KDV) 15 soruda ayda 2 ölçüm ve 3 motor (ChatGPT, Gemini, Perplexity) içerir. Standart (9.500 TL/ay + %20 KDV, 15 soru) ve Kurumsal (18.000 TL/ay + %20 KDV, 30 soru) paketler haftalık 4 motor (ChatGPT, Gemini, Perplexity, Claude) ölçümü sunar.',
      },
      {
        question: 'Paket ücretine teknik site düzeltmeleri dahil midir?',
        answer:
          "Hayır. Aylık TL paket bedelleri izleme, ölçüm ve raporlama kapsamıdır. Teknik şema, llms.txt veya dış varlık düzeltmeleri panel.gonet.com.tr içindeki 'Gonet uygulasın' teklif köprüsünden ayrı kapsam ve bütçe onayıyla yürütülür.",
      },
      {
        question: 'Satın almadan önce ücretsiz teknik kontrol yapabilir miyim?',
        answer:
          'Evet. seo.gonet.com.tr veya /araclar/seo-analiz üzerinden 1 ücretsiz teknik site ön taraması başlatabilir, seo.gonet.com.tr/ucretsiz-araclar/ adresindeki mikro araçları kayıt olmadan kullanabilirsiniz.',
      },
    ],
  },
  {
    slug: 'ham-veri-aeo-platformlari-vs-guven-aralikli-raporlama',
    seriKodu: 'KR-02',
    kisaBaslik: 'Ham Veri AEO Platformları vs Gonet',
    h1: 'Ham Veri Odaklı AEO Platformları mı, Güven Aralıklı Türkçe Raporlama mı?',
    metaDescription:
      'Geliştirici ve API odaklı standart veri panelleri ile Wilson yüzde 95 güven aralıklı Hayalet Atıf raporu sunan Gonet yaklaşımının karşılaştırması.',
    yoneticiOzeti:
      "Veri odaklı AEO platformları standart panel metriklerini geliştirici ekiplerine sunar; yorumlama ve teknik düzeltme iç ekibe kalır. Gonet, Başlangıç'ta 3, Standart ve Kurumsal'da 4 motorda Wilson yüzde 95 güven aralıklı Türkçe raporlama ve ek uygulama köprüsü sunar.",
    yayinTarihi: '2026-12-18',
    odakEtiketi: 'Veri Panelleri vs Güven Aralıklı Raporlama',
    ctaVaryant: 'varsayilan',
    tabloBaslik: 'Veri Odaklı AEO Platformları ile Gonet Raporlama Modeli',
    tabloSutunlar: ['Ölçüt', 'Veri Odaklı AEO Platformları', 'Gonet (panel.gonet.com.tr)'],
    tabloSatirlar: [
      [
        'Fiyatlandırma Yapısı',
        'Aylık EUR/USD abonelik kademeleri (Aralık 2026 kategori gözlemi)',
        'Başlangıç 4.500 TL, Standart 9.500 TL, Kurumsal 18.000 TL/ay + %20 KDV',
      ],
      [
        'Kapsanan AI Motorları',
        'Temel paketlerde genellikle 3 motor, üst paketlerde ek motor seçenekleri',
        'Başlangıçta 3 motor (ayda 2 ölçüm), Standart ve Kurumsalda 4 motor (haftalık ölçüm)',
      ],
      [
        'Raporlama Şeffaflığı',
        'Standart panel metrikleri ve ham yanıt dökümleri',
        'Hayalet Atıf ayrımı, Wilson %95 güven aralığı ve sade Türkçe yönetici özeti',
      ],
      [
        'Teknik İcra Köprüsü',
        'Yok; veri çıktısı müşterinin geliştirici ekibince işlenir',
        "Panel içi 'Gonet uygulasın' teklif köprüsüyle ek kapsam onaylı şema, robots.txt ve llms.txt uygulaması",
      ],
      [
        'Ön Denetim Erişimi',
        'Demo veya ücretli başlangıç katmanı',
        'seo.gonet.com.tr üzerinden 1 ücretsiz teknik site ön taraması',
      ],
    ],
    secimRehberi: {
      alternatifBaslik: 'Veri Odaklı AEO Platformları Kimin İçin Uygundur?',
      alternatifAciklama:
        'Kendi veri mühendisliği veya geliştirici ekibine sahip, standart panel metriklerini API üzerinden çekip iç iş zekâsı panolarında yorumlamak isteyen döviz bütçeli ekipler için uygundur.',
      gonetBaslik: 'Gonet Raporlama Modeli Kimin İçin Uygundur?',
      gonetAciklama:
        'Küçük örneklem dalgalanmalarını Wilson %95 güven aralığıyla ayrıştıran sade Türkçe raporlar görmek ve gerekli teknik düzeltmeleri onaylı ek hizmetle hızla hayata geçirmek isteyen yönetim ve pazarlama ekipleri için uygundur.',
    },
    sss: [
      {
        question: 'Wilson %95 güven aralığı AEO raporlarında neden kullanılır?',
        answer:
          'Yapay zekâ yanıtları tek bir sorguda dalgalanabilir. Wilson %95 güven aralığı, küçük örneklem oynaklığını gerçek görünürlük eğiliminden ayırarak raporların ölçüm günündeki anlık görüntü sınırları içinde daha nesnel okunmasını sağlar.',
      },
      {
        question: 'Hayalet Atıf metriği raporda neyi gösterir?',
        answer:
          'Markanızın yapay zekâ yanıtında isim olarak anıldığı ancak doğrudan web sitenize URL bağlantısı verilmediği durumları ayrıştırır. Böylece hangi dış kaynak ve teknik yapısal veri eksiklerinin öncelikli olduğu netleşir.',
      },
      {
        question: 'Başlangıç ve Standart paketler arasındaki temel fark nedir?',
        answer:
          'Başlangıç paketi (4.500 TL/ay + %20 KDV) 15 soruda ayda 2 ölçüm ve 3 motor (ChatGPT, Gemini, Perplexity) kapsar. Standart paket (9.500 TL/ay + %20 KDV) aynı 15 soruyu haftalık olarak ve Claude dahil 4 motorda ölçer.',
      },
      {
        question: 'Ücretsiz ön kontrol kapsamı nedir?',
        answer:
          'seo.gonet.com.tr ve /araclar/seo-analiz üzerinden 1 ücretsiz teknik site ön taraması yapabilir; 21 AI bot erişimi, llms.txt ve şema kontrollerini tek seferlik ücretsiz görebilirsiniz.',
      },
    ],
  },
  {
    slug: 'klasik-seo-yazilimlari-vs-odakli-aeo-geo-izleme',
    seriKodu: 'KR-03',
    kisaBaslik: 'Klasik SEO Yazılımları vs Gonet',
    h1: 'Çok Modüllü Klasik SEO Yazılımları mı, Odaklı AEO ve GEO Görünürlük İzleme mi?',
    metaDescription:
      'Koltuk bazlı klasik SEO yazılım paketleri ile şeffaf TL fiyatlı, 21 AI bot denetimli ve Türkiye odaklı Gonet AEO/GEO izleme modelinin karşılaştırması.',
    yoneticiOzeti:
      'Genel amaçlı klasik SEO yazılımları anahtar kelime ve bağlantı veritabanlarına odaklanır; koltuk başına döviz maliyeti oluşturur. Gonet, koltuk ücreti olmadan şeffaf TL paketleriyle yapay zekâ yanıtlarındaki marka atıflarını, 21 AI bot erişimini ve yapısal veri sağlığını odaklı biçimde izler.',
    yayinTarihi: '2026-12-18',
    odakEtiketi: 'Klasik SEO Paketleri vs Odaklı AEO/GEO',
    ctaVaryant: 'eticaret',
    tabloBaslik: 'Klasik SEO Yazılımları ile Odaklı AEO/GEO Modelinin Karşılaştırması',
    tabloSutunlar: ['Ölçüt', 'Çok Modüllü Klasik SEO Yazılımları', 'Gonet (panel.gonet.com.tr)'],
    tabloSatirlar: [
      [
        'Maliyet ve Koltuk Yapısı',
        'Döviz bazlı ana abonelik + kullanıcı/eklenti modülleri (Aralık 2026 kategori gözlemi)',
        'Koltuk başı ek ücret olmadan 4.500 / 9.500 / 18.000 TL/ay + %20 KDV net paketler',
      ],
      [
        'Ana Uzmanlık Alanı',
        'Klasik arama motoru sıralaması, backlink ve reklam veritabanı',
        'Türkiye odaklı AEO/GEO yanıt izleme, 21 AI bot erişimi ve dış atıf analizi',
      ],
      [
        'AI Bot ve llms.txt Denetimi',
        'Genel SEO denetimi içinde sınırlı teknik kontroller',
        '21 AI bot erişim testi, /llms.txt bütünlüğü ve sameAs yapısal veri denetimi',
      ],
      [
        'Motor ve Ölçüm Periyodu',
        'Klasik SERP taraması; AI özellikleri ayrı modüllerde',
        'Başlangıç: 3 motor ayda 2 ölçüm; Standart ve Kurumsal: 4 motor haftalık ölçüm',
      ],
      [
        'Teknik Uygulama Desteği',
        'Yalnızca denetim çıktısı ve öneri listesi',
        "İzleme paketlerine ek olarak paneldeki 'Gonet uygulasın' teklif köprüsüyle onaylı teknik uygulama",
      ],
    ],
    secimRehberi: {
      alternatifBaslik: 'Çok Modüllü Klasik SEO Yazılımları Kimin İçin Uygundur?',
      alternatifAciklama:
        'Çok ülkeli geniş anahtar kelime araştırması, kapsamlı backlink arşivi ve klasik arama reklamı veritabanına yoğun ihtiyaç duyan büyük iç SEO ekipleri için uygundur.',
      gonetBaslik: 'Gonet Odaklı AEO/GEO Modeli Kimin İçin Uygundur?',
      gonetAciklama:
        'Klasik SEO paketlerinin kullanılmayan modüllerine döviz bütçesi ayırmadan doğrudan ChatGPT, Gemini, Perplexity ve Claude yanıtlarındaki marka görünürlüğünü ölçmek ve gerektiğinde teknik uygulama desteği almak isteyen markalar için uygundur.',
    },
    sss: [
      {
        question: 'Klasik bir SEO aracı kullanırken Gonet neden tamamlayıcı olabilir?',
        answer:
          'Klasik SEO yazılımları arama motoru sıralama ve backlink verilerine odaklanır. Gonet ise doğrudan yapay zekâ motorlarının yanıtlarındaki marka anılmalarını, kaynak URL atıflarını ve 21 AI bot erişimini ölçer.',
      },
      {
        question: 'Gonet paketlerinde kullanıcı veya koltuk başına ek ücret var mı?',
        answer:
          'Hayır. Başlangıç (4.500 TL/ay + %20 KDV), Standart (9.500 TL/ay + %20 KDV) ve Kurumsal (18.000 TL/ay + %20 KDV) paketleri koltuk başına ek bedel olmadan şeffaf aylık TL + KDV modeliyle sunulur.',
      },
      {
        question: '21 yapay zekâ botu erişim kontrolünü ücretsiz test edebilir miyim?',
        answer:
          'Evet. seo.gonet.com.tr/ucretsiz-araclar/ üzerindeki ücretsiz mikro araçlarla 21 AI bot erişimini ve llms.txt durumunu kayıt olmadan kontrol edebilir, ayrıca 1 ücretsiz teknik site ön taraması başlatabilirsiniz.',
      },
      {
        question: 'Teknik düzeltmeleri kendi ekibim uygulayabilir mi?',
        answer:
          "Evet. İzleme paketlerindeki raporlarla düzeltmeleri kendi ekibiniz yapabilir; dilediğiniz teknik işleri ise panel.gonet.com.tr üzerindeki 'Gonet uygulasın' teklif köprüsüyle ek kapsam onayı vererek devredebilirsiniz.",
      },
    ],
  },
  {
    slug: 'ek-ucretli-marka-radari-modulleri-vs-sabit-tl-paketler',
    seriKodu: 'KR-04',
    kisaBaslik: 'Ek Ücretli Marka Radarı Modülleri vs Gonet',
    h1: 'Motor Başına Ek Ücretli Marka Radarı Modülleri mi, Şeffaf TL Paketli AEO İzleme mi?',
    metaDescription:
      'Ana SEO aboneliğine motor başına ayrı döviz eklentisi gerektiren marka radarı modülleri ile 4 motoru şeffaf TL paketinde sunan Gonet modelinin karşılaştırması.',
    yoneticiOzeti:
      'Kurumsal SEO platformlarındaki ek marka radarı modülleri ana aboneliğin üzerine yapay zekâ motoru başına ayrı döviz maliyeti ekler. Gonet ise Standart ve Kurumsal TL paketlerinde 4 yapay zekâ motorunu ve Türkiye dikey dış mecra atıf analizini birleştirir.',
    yayinTarihi: '2026-12-18',
    odakEtiketi: 'Ek Ücretli Modüller vs Şeffaf TL Paketler',
    ctaVaryant: 'saglik',
    tabloBaslik: 'Ek Ücretli Marka Radarı Modülleri ile Gonet Paket Yapısı',
    tabloSutunlar: ['Ölçüt', 'Ek Ücretli Marka Radarı Modülleri', 'Gonet (panel.gonet.com.tr)'],
    tabloSatirlar: [
      [
        'Toplam Maliyet Yapısı',
        'Ana SEO aboneliği + motor başına ek döviz modülü (Aralık 2026 kategori gözlemi)',
        'Tek çatı altında 4.500 / 9.500 / 18.000 TL/ay + %20 KDV şeffaf paketler',
      ],
      [
        'Çoklu AI Motor Kapsamı',
        'Her ek yapay zekâ motoru için ayrı eklenti bütçesi gerekebilir',
        'Başlangıçta 3 motor (ayda 2 ölçüm), Standart ve Kurumsalda 4 motor (haftalık ölçüm) pakete dahil',
      ],
      [
        'Dış Marka Bahsi ve Otorite',
        'Geniş küresel web indeksi',
        'Türkiye dikey sektörleri için kaynak mecra ve dış atıf öncelik listesi',
      ],
      [
        'Teknik İcra ve Şema',
        'Yalnızca veri ve uyarı; uygulama müşteriye ait',
        "İzleme raporuna ek olarak paneldeki 'Gonet uygulasın' teklif köprüsüyle ek kapsam onaylı teknik uygulama",
      ],
      [
        'Soru Kotası ve Şeffaflık',
        'Kredi veya eklenti katmanlarına bağlı değişken kotalar',
        'Başlangıç ve Standartta 15 soru, Kurumsalda 30 soru net kota; anlık görüntü şerhli raporlama',
      ],
    ],
    secimRehberi: {
      alternatifBaslik: 'Ek Ücretli Marka Radarı Modülleri Kimin İçin Uygundur?',
      alternatifAciklama:
        'Halihazırda yüksek bütçeli global SEO ve backlink paketleri kullanan, tüm teknik uygulamaları kendi iç ekibiyle yürüten uluslararası içerik ekipleri için uygundur.',
      gonetBaslik: 'Gonet Şeffaf TL Paketleri Kimin İçin Uygundur?',
      gonetAciklama:
        'Motor başına katlanan döviz eklentilerine girmeden Türkiye pazarında hem 3 veya 4 AI motorunda düzenli ölçüm almak hem de gerektiğinde onaylı ek hizmetle teknik eksikleri kapattırmak isteyen işletmeler için uygundur.',
    },
    sss: [
      {
        question: 'Ek ücretli marka radarı modülleri ile Gonet maliyet yapısı nasıl ayrışır?',
        answer:
          'Kurumsal SEO platformlarında yapay zekâ takibi çoğu zaman ana aboneliğe eklenen döviz bazlı modüllerle ücretlendirilir. Gonet Standart (9.500 TL/ay + %20 KDV) ve Kurumsal (18.000 TL/ay + %20 KDV) paketlerinde 4 motor haftalık ölçüm tek paket içinde sunulur.',
      },
      {
        question: 'Gonet dış marka bahislerini ve kaynak siteleri raporluyor mu?',
        answer:
          'Evet. Yapay zekâ motorlarının sektörünüzde hangi üçüncü parti mecraları kaynak gösterdiğini ve markanızın hangi dış profillerde eksik kaldığını ölçüm günündeki anlık görüntü olarak raporlar.',
      },
      {
        question: 'Hangi teknik düzeltmeler için ek uygulama desteği alınabilir?',
        answer:
          "İzleme paketlerinde tespit edilen robots.txt, /llms.txt, JSON-LD yapısal veri ve dış varlık profili eksikleri için panel.gonet.com.tr üzerindeki 'Gonet uygulasın' teklif köprüsünden ayrı kapsam ve bütçe onayıyla uygulama talep edilebilir.",
      },
      {
        question: 'Gonet hangi sektörlerde AEO görünürlük ölçümü yapar?',
        answer:
          'Sağlık turizmi, diş klinikleri, e-ticaret, B2B yazılım ve kurumsal hizmetler başta olmak üzere Türkiye pazarındaki tüm sektörlerde ölçüm yapılır; hiçbir sektörde sıralama veya kesin tavsiye edilme garantisi verilmez.',
      },
    ],
  },
];
