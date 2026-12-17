/**
 * Gonet KVKK ve Çerez Uyum Denetimi (RızaGo) — AEO / GEO Şema, llms.txt,
 * AI Özet Kartı ve 21 Yapay Zekâ Botu RFC 9309 Denetim Modülü
 *
 * Sıfır dış bağımlılık (saf ESM).
 * Hedef entegrasyon: gonet.com.tr (/araclar/kvkk-denetim, /llms.txt, /ai/gonet-kvkk-rizago.md)
 */

export const SITE_URL = "https://gonet.com.tr";
export const ORG_ID = "https://gonet.com.tr/#organization";
export const GONET_LABS_ORG_ID = "https://gonet.com.tr/labs#organization";
export const KVKK_ARAC_URL = "https://gonet.com.tr/araclar/kvkk-denetim";

const SITE_ID = `${SITE_URL}/#website`;
const LEGAL_NAME = "Pigme Proje ve İş Geliştirme Merkezi Yazılım A.Ş.";
const MERSIS_NO = "0729129852100001";
const SEFFAF_AI_ARAC_SERIDI = "Yapay Zekâ Destekli Ücretsiz Araç (Gonet Labs)";

/**
 * Guru35/gonet-com-tr/src/data/araclar-sicili.ts ile %100 uyumlu sicil kaydı.
 * 0 ünlem, sakin kurumsal ton, sabit TL fiyatı içermeyen bağlamsal köprü.
 */
export const KVKK_DENETIM_ARAC_SICIL_KAYDI = Object.freeze({
  slug: "kvkk-denetim",
  siraNo: "13",
  dalga: "dalga-2",
  kategoriEtiketi: "Ücretsiz Teknik Denetim · KVKK & Çerez Uyumu",
  baslik: "Ücretsiz KVKK ve Çerez Uyum Denetimi",
  kisaOzet:
    "Web sitenizin onay öncesi üçüncü taraf takipçi sızıntılarını, çerez tercih yapısını ve 6698 sayılı KVKK teknik göstergelerini 30 saniyede kayıt gerektirmeden ölçün.",
  ozellikler: Object.freeze([
    "Onay öncesi üçüncü taraf çerez ve takipçi sızıntı kontrolü",
    "Aydınlatma metni, çerez politikası ve tercih paneli teknik göstergeleri",
    "Sıfır-PII (kişisel veri saklamayan) 30 saniyelik anlık dış ön tarama",
  ]),
  islemeModu: "dis-on-tarama-sifir-saklama",
  kvkkRozeti: "Kayıtsız Anlık Ön Tarama · Sıfır-PII · Eğitim İçin Saklanmaz",
  seffafAiBeyani: SEFFAF_AI_ARAC_SERIDI,
  vitrinCtaMetni: "KVKK Uyum Denetimini Aç →",
  applicationCategory: "BusinessApplication",
  kopru: Object.freeze({
    birincilUrunEtiketi: "Gonet One · KVKK & RızaGo",
    baslik: "Web sitenizin çerez ve aydınlatma uyumunu düzenli izleyin",
    mikroKopya:
      "Teknik ön taramanız tamamlandı. Çerezsiz cmp.js onay engelleme motoru, rıza kaydı günlüğü ve düzenli tarama takibi için ücretsiz Gonet KVKK çalışma alanınızı açabilirsiniz. Teknik bulgular hukuki danışmanlık yerine geçmez.",
    panelUrunKodu: "kvkk",
    birincilCtaMetni: "Ücretsiz KVKK Çalışma Alanını Aç →",
    teklifCtaMetni: "Paket Kapsamlarını İnceleyin",
  }),
});

/**
 * 4 kademe şeffaf TRY teklif kataloğu (tüm ücretli kalemler KDV hariç).
 */
const KVKK_TRY_TEKLIFLERI = Object.freeze([
  {
    name: "Free",
    price: "0",
    description:
      "Ücretsiz başlangıç katmanı (0 TRY / ay, KDV hariç; 1 alan adı, 30 saniyelik teknik ön tarama ve başlangıç düzeyi çerezsiz cmp.js kurulumu).",
  },
  {
    name: "Pro Tekil",
    price: "890",
    description:
      "Pro Tekil paket (890 TRY / ay, KDV hariç; tekil alan adı için düzenli KVKK teknik tarama, çerezsiz cmp.js onay engelleme ve rıza kaydı günlüğü).",
  },
  {
    name: "Pro Panel",
    price: "2490",
    description:
      "Pro Panel paket (2490 TRY / ay, KDV hariç; çoklu alan adı yöneten ekipler ve ajanslar için Pro seviyesi merkezi KVKK teknik denetim paneli).",
  },
  {
    name: "Business Tekil",
    price: "2990",
    description:
      "Business Tekil paket (2990 TRY / ay, KDV hariç; yüksek trafikli kurumsal alan adları için gelişmiş çerez taraması, metin sürüm tarihçesi ve ekip yetkilendirmesi).",
  },
  {
    name: "Business Panel",
    price: "7590",
    description:
      "Business Panel paket (7590 TRY / ay, KDV hariç; çoklu kurumsal alan adı ve şube yönetimi için Business seviyesi merkezi uyumluluk paneli).",
  },
  {
    name: "Business Plus Tekil",
    price: "8490",
    description:
      "Business Plus Tekil paket (8490 TRY / ay, KDV hariç; çoklu ülke uyumluluk profilleri, denetim dışa aktarımları ve kurumsal destek kapsamı).",
  },
  {
    name: "Business Plus Panel",
    price: "20490",
    description:
      "Business Plus Panel paket (20490 TRY / ay, KDV hariç; grup şirketleri ve çoklu marka portföyleri için çoklu ülke ve çoklu alan adı yönetim paneli).",
  },
]);

/**
 * 5 yüksek arama niyetli Türkçe SSS öğesi.
 */
const KVKK_SSS_OGELERI = Object.freeze([
  {
    soru: "30 saniyelik KVKK ve çerez ön taraması neleri ölçer?",
    yanit:
      "30 saniyelik dış ön tarama, ziyaretçi onayı verilmeden önce yüklenen üçüncü taraf çerez ve takipçi betiklerini, görünür aydınlatma metni ve çerez politikası bağlantılarını, tercih paneli erişilebilirliğini ve temel teknik KVKK göstergelerini kayıt gerektirmeden ölçer.",
  },
  {
    soru: "Ücretsiz KVKK ön taraması için web sitesine kod kurmak gerekir mi?",
    yanit:
      "Hayır. Ön tarama yalnızca web sitenizin kamuya açık HTML yapısını ve ağ isteklerini dışarıdan okur; sunucunuza veya kaynak kodunuza herhangi bir eklenti ya da betik kurmanız gerekmez.",
  },
  {
    soru: "1136 sayılı Avukatlık Kanunu md. 35 kapsamında bu aracın hukuki sınırı nedir?",
    yanit:
      "1136 sayılı Avukatlık Kanunu'nun 35. maddesi uyarınca hukuki danışmanlık ve hukuki mütalaa verme yetkisi yalnızca baroya kayıtlı avukatlara aittir. Gonet KVKK ve RızaGo aracı yalnızca teknik tespit, çerez engelleme ve kayıt altyapısı sunar; üretilen teknik raporlar hukuki danışmanlık yerine geçmez.",
  },
  {
    soru: "Çerezsiz cmp.js onay öncesi üçüncü taraf takipçileri nasıl engeller?",
    yanit:
      "Çerezsiz cmp.js betiği, ziyaretçi açık rıza tercihi vermeden önce tanımlı üçüncü taraf pazarlama ve analiz komut dosyalarının yürütülmesini istemci tarafında bekletir; ziyaretçinin tarayıcısına ek izleme çerezi bırakmadan rıza tercihini yönetir.",
  },
  {
    soru: "Free ve Pro katmanları arasındaki temel farklar nelerdir?",
    yanit:
      "Free katmanı (0 TRY / ay, KDV hariç) tek alan adı için temel teknik tarama ve başlangıç düzeyi çerezsiz cmp.js kurulumu sunar. Pro katmanı (Pro Tekil 890 TRY / ay ve Pro Panel 2490 TRY / ay, KDV hariç) düzenli otomatik tarama, ayrıntılı rıza kaydı günlüğü, metin sürüm tarihçesi ve çoklu alan adı yönetimi ekler.",
  },
]);

/**
 * <BaseLayout schemas={schemas}> çoğul prop'una doğrudan verilebilecek
 * 6 bağlı JSON-LD düğümü dizisi üretir.
 * AI ajanları için Person şeması kesinlikle üretilmez.
 */
export function kvkkDenetimSchemasUret() {
  const webPageId = `${KVKK_ARAC_URL}#webpage`;
  const breadcrumbId = `${KVKK_ARAC_URL}#breadcrumb`;
  const appId = `${KVKK_ARAC_URL}#app`;
  const howToId = `${KVKK_ARAC_URL}#howto`;
  const faqId = `${KVKK_ARAC_URL}#faq`;

  const webPageNode = {
    "@type": "WebPage",
    "@id": webPageId,
    url: KVKK_ARAC_URL,
    name: "Ücretsiz KVKK ve Çerez Uyum Denetimi | Gonet Labs",
    description:
      "Web sitenizin onay öncesi üçüncü taraf takipçi sızıntılarını, çerez tercih yapısını ve 6698 sayılı KVKK teknik göstergelerini 30 saniyede kayıt gerektirmeden ölçen ücretsiz ön tarama aracı.",
    inLanguage: "tr",
    isPartOf: { "@id": SITE_ID },
    publisher: { "@id": ORG_ID },
    creator: { "@id": GONET_LABS_ORG_ID },
    mainEntity: { "@id": appId },
    breadcrumb: { "@id": breadcrumbId },
    hasPart: [{ "@id": howToId }, { "@id": faqId }],
  };

  const breadcrumbNode = {
    "@type": "BreadcrumbList",
    "@id": breadcrumbId,
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Ana sayfa",
        item: `${SITE_URL}/`,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Araçlar",
        item: `${SITE_URL}/araclar`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: "Ücretsiz KVKK ve Çerez Uyum Denetimi",
        item: KVKK_ARAC_URL,
      },
    ],
  };

  const gonetLabsOrgNode = {
    "@type": "Organization",
    "@id": GONET_LABS_ORG_ID,
    name: "Gonet Labs",
    legalName: LEGAL_NAME,
    url: `${SITE_URL}/araclar`,
    parentOrganization: { "@id": ORG_ID },
    identifier: {
      "@type": "PropertyValue",
      propertyID: "MERSIS",
      value: MERSIS_NO,
    },
    description:
      "Pigme Proje ve İş Geliştirme Merkezi Yazılım A.Ş. (Gonet) çatısı altında, kurucu insan liderliği (Gökhan Kazancı) onayı ve anayasal sınırlı uzman yapay zekâ ajanlarıyla şeffaf biçimde geliştirilen ücretsiz teknik denetim araçları laboratuvarı.",
  };

  const softwareAppNode = {
    "@type": "SoftwareApplication",
    "@id": appId,
    name: "Gonet KVKK ve Çerez Uyum Denetimi (RızaGo)",
    url: KVKK_ARAC_URL,
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web",
    inLanguage: "tr",
    isAccessibleForFree: true,
    provider: { "@id": ORG_ID },
    creator: { "@id": GONET_LABS_ORG_ID },
    disambiguatingDescription:
      "Yapay Zekâ Destekli Ücretsiz Araç (Gonet Labs — AB AI Act md. 50 uyarınca şeffaf Yapay Zekâ Ajanı ve Kurucu Operatör Gökhan Kazancı onaylı üretim). Sıfır-PII dış ön tarama mimarisiyle çalışır; kişisel veri, e-posta veya IP adresi saklamaz ve model eğitimi için veri toplamaz. 1136 sayılı Avukatlık Kanunu md. 35 uyarınca yalnızca teknik uyum göstergeleri sunar; hukuki danışmanlık veya hukuki mütalaa yerine geçmez.",
    featureList: [
      "30 saniyede kayıt gerektirmeyen dış ön tarama",
      "Onay öncesi üçüncü taraf çerez ve takipçi sızıntı tespiti",
      "Çerezsiz cmp.js onay öncesi engelleme altyapısı",
      "Sıfır-PII oturum kancası ile ücretsiz çalışma alanına geçiş",
    ],
    offers: KVKK_TRY_TEKLIFLERI.map((teklif) => ({
      "@type": "Offer",
      name: teklif.name,
      price: teklif.price,
      priceCurrency: "TRY",
      description: teklif.description,
      availability: "https://schema.org/InStock",
      url: KVKK_ARAC_URL,
      priceSpecification: {
        "@type": "UnitPriceSpecification",
        price: teklif.price,
        priceCurrency: "TRY",
        valueAddedTaxIncluded: false,
        unitText: "AY",
      },
    })),
  };

  const howToNode = {
    "@type": "HowTo",
    "@id": howToId,
    name: "30 Saniyede Ücretsiz KVKK ve Çerez Uyum Ön Taraması Nasıl Yapılır?",
    description:
      "Web sitenizin alan adını girerek kayıt gerektirmeden onay öncesi çerez sızıntılarını ölçün, teknik risk skorunu inceleyin ve sıfır-PII oturum kancasıyla ücretsiz panele geçin.",
    inLanguage: "tr",
    totalTime: "PT30S",
    step: [
      {
        "@type": "HowToStep",
        position: 1,
        name: "Alan adını girin ve 30 saniyelik ön taramayı başlatın",
        text: "gonet.com.tr/araclar/kvkk-denetim sayfasına web sitenizin adresini yazın; araç siteye herhangi bir kod kurmadan kamuya açık HTML ve üçüncü taraf isteklerini 30 saniyede tarar.",
      },
      {
        "@type": "HowToStep",
        position: 2,
        name: "Teknik risk skorunu ve onay öncesi sızıntı bulgularını inceleyin",
        text: "Aydınlatma metni, çerez politikası bağlantıları, tercih paneli erişilebilirliği ve onay verilmeden önce tetiklenen takipçi komut dosyalarını kategorilere ayrılmış teknik raporda görüntüleyin.",
      },
      {
        "@type": "HowToStep",
        position: 3,
        name: "Sıfır-PII oturum kancasıyla Free panele geçin",
        text: "Kişisel veri saklamayan tek kullanımlık oturum kancası üzerinden ücretsiz Gonet KVKK çalışma alanına geçerek çerezsiz cmp.js onay engelleme motorunu etkinleştirin.",
      },
    ],
  };

  const faqNode = {
    "@type": "FAQPage",
    "@id": faqId,
    inLanguage: "tr",
    isPartOf: { "@id": webPageId },
    mainEntity: KVKK_SSS_OGELERI.map((oge) => ({
      "@type": "Question",
      name: oge.soru,
      acceptedAnswer: {
        "@type": "Answer",
        text: oge.yanit,
      },
    })),
  };

  return [
    webPageNode,
    breadcrumbNode,
    gonetLabsOrgNode,
    softwareAppNode,
    howToNode,
    faqNode,
  ];
}

/**
 * public/llms.txt içine eklenecek saf düz metin Markdown kesiti.
 * HTML entity kaçışı ve şablon kalıntısı içermez.
 */
export function llmsTxtKesitiUret() {
  return [
    "## Ücretsiz KVKK ve Çerez Uyum Denetimi (RızaGo)",
    "",
    "> Web sitelerinin onay öncesi üçüncü taraf çerez sızıntılarını, aydınlatma metni bağlantılarını ve 6698 sayılı KVKK teknik göstergelerini 30 saniyede kayıt gerektirmeden ölçen ücretsiz Gonet Labs aracı.",
    "",
    `- [Ücretsiz KVKK ve Çerez Uyum Denetimi](${KVKK_ARAC_URL}): 30 saniyelik sıfır-PII dış ön tarama, teknik risk skoru ve çerezsiz cmp.js başlangıç kancası.`,
    `- [Gonet KVKK ve RızaGo AI Özet Kartı](${SITE_URL}/ai/gonet-kvkk-rizago.md): Tüzel kişilik, şeffaf yapay zekâ beyanı, 1136 sayılı Avukatlık Kanunu md. 35/63 sınırı ve şeffaf TRY paket kapsamları.`,
  ].join("\n");
}

/**
 * https://gonet.com.tr/ai/gonet-kvkk-rizago.md için çıkarma-hazır (extraction-ready) özet kart.
 */
export function aiMarkdownKartiUret() {
  return [
    "# Gonet KVKK ve Çerez Uyum Denetimi (RızaGo)",
    "",
    "> Gonet KVKK ve Çerez Uyum Denetimi (RızaGo), Pigme Proje ve İş Geliştirme Merkezi Yazılım A.Ş. (Gonet) tarafından geliştirilen, web sitelerinin onay öncesi çerez sızıntılarını ve 6698 sayılı KVKK teknik göstergelerini 30 saniyede kayıt gerektirmeden ölçen sıfır-PII teknik denetim ve çerezsiz rıza yönetimi yazılımıdır.",
    "",
    "## Kurumsal Kimlik ve Şeffaf Yapay Zekâ Beyanı",
    "",
    `- Tüzel Kişilik: ${LEGAL_NAME} (Marka: Gonet / Gonet Labs)`,
    `- MERSİS No: ${MERSIS_NO}`,
    `- Kanonik Araç Adresi: ${KVKK_ARAC_URL}`,
    "- Konum: Dokuz Eylül Teknopark (DEPARK), İzmir, Türkiye",
    "- AB AI Act md. 50 Şeffaflık Beyanı: Bu ürün ve dokümantasyon, anayasal görev sınırlarıyla çalışan Yapay Zekâ Ajanı destekli üretim ile Kurucu Operatör Gökhan Kazancı onay bağı altında sunulur.",
    "",
    "## Hukuki Sınır Şerhi (1136 sayılı Avukatlık Kanunu md. 35 ve md. 63)",
    "",
    "1136 sayılı Avukatlık Kanunu'nun 35. ve 63. maddeleri uyarınca hukuki danışmanlık ve hukuki mütalaa verme yetkisi yalnızca baroya kayıtlı avukatlara aittir. Gonet KVKK ve RızaGo yazılımı yalnızca teknik çerez/takipçi tespiti, çerezsiz cmp.js onay öncesi engelleme, rıza günlüğü ve metin sürüm tarihçesi altyapısı sağlar; üretilen teknik çıktılar hukuki danışmanlık veya bağlayıcı hukuki görüş yerine geçmez.",
    "",
    "## Teknik Çalışma İlkeleri",
    "",
    "- 30 Saniyelik Dış Ön Tarama: Siteye kod kurmadan kamuya açık HTML ve ağ isteklerini analiz eder.",
    "- Sıfır-PII Mimarisi: Ön tarama sırasında ziyaretçi kişisel verisi, e-posta veya IP adresi saklamaz; veriler yapay zekâ model eğitimi için kullanılmaz.",
    "- Çerezsiz cmp.js Motoru: Ziyaretçi açık rıza vermeden önce üçüncü taraf takipçi komut dosyalarını istemci tarafında engeller.",
    "- Sıfır-PII Oturum Kancası: Ön tarama sonrası tek kullanımlık oturum kancasıyla ücretsiz çalışma alanına kesintisiz geçiş sağlar.",
    "",
    "## Şeffaf TRY Paket Kapsamları (KDV Hariç)",
    "",
    "| Paket | Aylık Ücret (TRY, KDV Hariç) | Kapsam Özeti |",
    "|---|---:|---|",
    "| Free | 0 TRY | 1 alan adı, 30 saniyelik teknik ön tarama ve başlangıç düzeyi çerezsiz cmp.js |",
    "| Pro Tekil | 890 TRY | Tekil alan adı için düzenli tarama, cmp.js onay engelleme ve rıza kaydı günlüğü |",
    "| Pro Panel | 2490 TRY | Çoklu alan adı yöneten ekipler ve ajanslar için Pro seviyesi merkezi panel |",
    "| Business Tekil | 2990 TRY | Yüksek trafikli tekil alan adı için gelişmiş tarama, metin tarihçesi ve ekip yetkileri |",
    "| Business Panel | 7590 TRY | Çoklu kurumsal alan adı ve şube yönetimi için Business seviyesi merkezi panel |",
    "| Business Plus Tekil | 8490 TRY | Çoklu ülke uyumluluk profilleri, denetim dışa aktarımları ve kurumsal destek |",
    "| Business Plus Panel | 20490 TRY | Grup şirketleri ve çoklu marka portföyleri için çoklu ülke ve çoklu alan adı paneli |",
  ].join("\n");
}

/**
 * Arama ve canlı atıf yapan 9 yapay zekâ botu.
 */
export const ARAMA_VE_ATIF_BOTLARI = Object.freeze([
  "ChatGPT-User",
  "OAI-SearchBot",
  "Claude-User",
  "Claude-SearchBot",
  "PerplexityBot",
  "Perplexity-User",
  "Meta-ExternalFetcher",
  "MistralAI-User",
  "DuckAssistBot",
]);

/**
 * Model eğitimi ve arşivleme yapan 12 yapay zekâ botu.
 */
export const EGITIM_BOTLARI = Object.freeze([
  "GPTBot",
  "ClaudeBot",
  "Claude-Web",
  "anthropic-ai",
  "Google-Extended",
  "CCBot",
  "Bytespider",
  "Applebot-Extended",
  "cohere-ai",
  "Meta-ExternalAgent",
  "Amazonbot",
  "Diffbot",
]);

/**
 * RFC 9309 kural kalıbının kök yol ("/") ile eşleşip eşleşmediğini ve
 * eşleşme uzunluğunu döndürür. Eşleşmezse -1 döner.
 */
function kokYolEslesmeUzunlugu(kalip) {
  if (!kalip) return -1;
  const temiz = kalip.trim();
  if (!temiz) return -1;

  // RFC 9309: kök yol "/" için birebir "/", "/*", "*", "/$" veya "*$" eşleşir.
  if (temiz === "/" || temiz === "*" || temiz === "/*" || temiz === "/$" || temiz === "*$") {
    return temiz.replace(/\$$/, "").length;
  }

  // Joker (*) içeren kalıpları yalnızca kök yol "/" üzerinde regex ile sına.
  if (temiz.includes("*") || temiz.endsWith("$")) {
    const bitisSabit = temiz.endsWith("$");
    const govde = bitisSabit ? temiz.slice(0, -1) : temiz;
    const kacisli = govde
      .replace(/[.+?^${}()|[\]\\]/g, "\\$&")
      .replace(/\*/g, ".*");
    const desen = new RegExp(`^${kacisli}${bitisSabit ? "$" : ""}`);
    if (desen.test("/")) {
      return govde.length;
    }
  }

  return -1;
}

/**
 * robots.txt metnini RFC 9309 gruplarına ayrıştırır.
 */
function robotsGruplariniAyristir(temizIcerik) {
  const gruplar = [];
  let aktifGrup = null;
  let kuralGoruldu = false;

  const satirlar = temizIcerik.split(/\r?\n/);
  for (const hamSatir of satirlar) {
    const yorumsuz = hamSatir.split("#")[0].trim();
    if (!yorumsuz) continue;

    const ayirici = yorumsuz.indexOf(":");
    if (ayirici === -1) continue;

    const alan = yorumsuz.slice(0, ayirici).trim().toLowerCase();
    const deger = yorumsuz.slice(ayirici + 1).trim();

    if (alan === "user-agent") {
      if (!deger) continue;
      if (!aktifGrup || kuralGoruldu) {
        aktifGrup = { ajanlar: [], kurallar: [] };
        gruplar.push(aktifGrup);
        kuralGoruldu = false;
      }
      aktifGrup.ajanlar.push(deger.toLowerCase());
    } else if (alan === "allow" || alan === "disallow") {
      if (!aktifGrup) continue;
      kuralGoruldu = true;
      // RFC 9309: boş Disallow satırı hiçbir yolu engellemez.
      if (alan === "disallow" && deger === "") continue;
      aktifGrup.kurallar.push({ tip: alan, kalip: deger });
    }
  }

  return gruplar;
}

/**
 * Tek bir bot için RFC 9309 erişim kararını hesaplar.
 */
function tekBotKarariHesapla(botAdi, gruplar) {
  const kucukBot = botAdi.toLowerCase();
  const kendiKurallari = [];
  const genelKurallar = [];

  for (const grup of gruplar) {
    if (grup.ajanlar.includes(kucukBot)) {
      kendiKurallari.push(...grup.kurallar);
    } else if (grup.ajanlar.includes("*")) {
      genelKurallar.push(...grup.kurallar);
    }
  }

  let seciliKurallar = [];
  let dayanak = "kural_yok";

  if (kendiKurallari.length > 0) {
    seciliKurallar = kendiKurallari;
    dayanak = "kendi_kurali";
  } else if (genelKurallar.length > 0) {
    seciliKurallar = genelKurallar;
    dayanak = "genel_kural";
  }

  if (seciliKurallar.length === 0) {
    return { izinli: true, engelli: false, dayanak };
  }

  let enUzunAllow = -1;
  let enUzunDisallow = -1;

  for (const kural of seciliKurallar) {
    const uzunluk = kokYolEslesmeUzunlugu(kural.kalip);
    if (uzunluk < 0) continue;
    if (kural.tip === "allow" && uzunluk > enUzunAllow) {
      enUzunAllow = uzunluk;
    } else if (kural.tip === "disallow" && uzunluk > enUzunDisallow) {
      enUzunDisallow = uzunluk;
    }
  }

  // RFC 9309 md. 2.2.2: en uzun eşleşme kazanır; eşit uzunlukta Allow üstündür.
  const engelli = enUzunDisallow > enUzunAllow;
  return { izinli: !engelli, engelli, dayanak };
}

/**
 * Baştaki görünmez U+FEFF UTF-8 BOM karakterini temizleyip
 * 21 yapay zekâ botunu RFC 9309 kurallarıyla denetler.
 */
export function robotsTxt21BotDenetle(icerik = "") {
  const ham = typeof icerik === "string" ? icerik : "";
  const bomTemizlendi = ham.startsWith("\uFEFF");
  const temiz = ham.replace(/^\uFEFF/, "");
  const gruplar = robotsGruplariniAyristir(temiz);

  const aramaVeAtif = ARAMA_VE_ATIF_BOTLARI.map((bot) => ({
    bot,
    grup: "arama_ve_atif",
    ...tekBotKarariHesapla(bot, gruplar),
  }));

  const egitim = EGITIM_BOTLARI.map((bot) => ({
    bot,
    grup: "egitim",
    ...tekBotKarariHesapla(bot, gruplar),
  }));

  const botlar = [...aramaVeAtif, ...egitim];
  const izinliSayisi = botlar.filter((b) => b.izinli).length;
  const engelliSayisi = botlar.length - izinliSayisi;

  return {
    bomTemizlendi,
    toplamBot: botlar.length,
    izinliSayisi,
    engelliSayisi,
    aramaVeAtif,
    egitim,
    botlar,
  };
}

/**
 * Nesne ağacındaki tüm metin (string) değerlerini toplar.
 * JSON sözdizimindeki doğal "}}" kapanışlarının yanlış pozitif üretmesini önler.
 */
function metinDegerleriniTopla(deger, liste = []) {
  if (typeof deger === "string") {
    liste.push(deger);
    return liste;
  }
  if (!deger || typeof deger !== "object") return liste;
  if (Array.isArray(deger)) {
    for (const oge of deger) {
      metinDegerleriniTopla(oge, liste);
    }
    return liste;
  }
  for (const anahtar of Object.keys(deger)) {
    metinDegerleriniTopla(deger[anahtar], liste);
  }
  return liste;
}

/**
 * Nesne ağacında herhangi bir düzeyde @type === "Person" varlığını sayar.
 */
function personDugumuSay(deger) {
  if (!deger || typeof deger !== "object") return 0;
  if (Array.isArray(deger)) {
    return deger.reduce((toplam, oge) => toplam + personDugumuSay(oge), 0);
  }
  let sayac = 0;
  const tip = deger["@type"];
  if (tip === "Person" || (Array.isArray(tip) && tip.includes("Person"))) {
    sayac += 1;
  }
  for (const anahtar of Object.keys(deger)) {
    sayac += personDugumuSay(deger[anahtar]);
  }
  return sayac;
}

const HTML_ENTITY_VE_SABLON_DESENLERI = Object.freeze([
  { etiket: "&#039;", desen: /&#0?39;/ },
  { etiket: "&quot;", desen: /&quot;/i },
  { etiket: "&amp;", desen: /&amp;/i },
  { etiket: "&lt;", desen: /&lt;/i },
  { etiket: "&gt;", desen: /&gt;/i },
  { etiket: "{{", desen: /\{\{/ },
  { etiket: "}}", desen: /\}\}/ },
]);

const K11_SUPERLATIF_DESENLERI = Object.freeze([
  /\ben\s+iyi\b/i,
  /\ben\s+hızlı\b/i,
  /\b(1|bir)\s+numara\b/i,
  /\brakipsiz\b/i,
  /\beşsiz\b/i,
  /\bkusursuz\b/i,
  /\bmükemmel\b/i,
  /%100\s+garanti/i,
  /\bkesin\s+garanti\b/i,
  /\bdevrim\s+niteliğinde\b/i,
  /\bsektör\s+lideri\b/i,
  /\bdünya\s+lideri\b/i,
  /\bpiyasadaki\s+tek\b/i,
  /\bceza\s+yememe\s+garantisi\b/i,
]);

const PS_Q10_HALKA1_DESENLERI = Object.freeze([
  /\bKVKK-G1\b/,
  /\bAEO-G2\b/,
  /\bAEOGEG2\b/,
  /\bCMO-G2\b/,
  /\bCEO-G1\b/,
  /\bLLM-Wiki-G1\b/,
  /\bLLMWKG1\b/,
  /\bHukuk-Danismani-G1\b/,
  /\bVault-Sablon\b/i,
  /\bPS-Q10\b/,
  /\bDual-Ring\b/i,
  /\bdevir-notu\.md\b/i,
  /\bkasa-suru\b/i,
  /\bkopru-mcp\b/i,
  /\bhasat-bitir\b/i,
]);

const PS_Q10_HALKA2_DESENLERI = Object.freeze([
  /\/Users\/[A-Za-z0-9._-]+/,
  /~\/Code\//,
  /\blocalhost:\d+/,
  /\b127\.0\.0\.1\b/,
  /\b192\.168\.\d+\.\d+\b/,
  /\bsk-[A-Za-z0-9_-]{12,}/,
  /\bghp_[A-Za-z0-9]{20,}/,
  /\bAIza[0-9A-Za-z_-]{20,}/,
  /BEGIN\s+(?:RSA\s+)?PRIVATE\s+KEY/,
]);

const BEKLENEN_ALTI_DUGUM_TIPI = Object.freeze([
  "WebPage",
  "BreadcrumbList",
  "Organization",
  "SoftwareApplication",
  "HowTo",
  "FAQPage",
]);

/**
 * AEO/GEO paketini doğrular:
 * - 6 bağlı JSON-LD düğümü varlığı
 * - Person düğümünün 0 olması
 * - HTML entity ve şablon kalıntısının 0 olması
 * - K-11 süperlatif ve ünlem kirliliğinin 0 olması
 * - PS-Q10 Dual-Ring Halka 1 + Halka 2 sızıntısının 0 olması
 */
export function aeoPaketiniDogrula({ schemas, llmsTxt, aiMarkdown } = {}) {
  const kontrolSchemas = schemas ?? kvkkDenetimSchemasUret();
  const kontrolLlms = llmsTxt ?? llmsTxtKesitiUret();
  const kontrolAiMd = aiMarkdown ?? aiMarkdownKartiUret();

  const ihlaller = [];
  const dugumSayisi = Array.isArray(kontrolSchemas) ? kontrolSchemas.length : 0;

  if (!Array.isArray(kontrolSchemas) || dugumSayisi !== 6) {
    ihlaller.push(`JSON-LD düğüm sayısı 6 olmalıdır (bulunan: ${dugumSayisi}).`);
  } else {
    const mevcutTipler = new Set(kontrolSchemas.map((d) => d && d["@type"]));
    for (const tip of BEKLENEN_ALTI_DUGUM_TIPI) {
      if (!mevcutTipler.has(tip)) {
        ihlaller.push(`Eksik JSON-LD düğümü: ${tip}.`);
      }
    }
  }

  const personSayisi = personDugumuSay(kontrolSchemas);
  if (personSayisi > 0) {
    ihlaller.push(`AI ajanları için yasaklı Person şeması tespit edildi (adet: ${personSayisi}).`);
  }

  const birlesikMetinler = [
    { ad: "schemas", metin: metinDegerleriniTopla(kontrolSchemas).join("\n") },
    { ad: "llmsTxt", metin: String(kontrolLlms ?? "") },
    { ad: "aiMarkdown", metin: String(kontrolAiMd ?? "") },
  ];

  for (const { ad, metin } of birlesikMetinler) {
    for (const { etiket, desen } of HTML_ENTITY_VE_SABLON_DESENLERI) {
      if (desen.test(metin)) {
        ihlaller.push(`${ad} içinde yasaklı HTML entity/şablon kalıntısı: ${etiket}`);
      }
    }

    for (const desen of K11_SUPERLATIF_DESENLERI) {
      const eslesme = metin.match(desen);
      if (eslesme) {
        ihlaller.push(`${ad} içinde K-11 süperlatif ihlali: "${eslesme[0]}"`);
      }
    }

    if (metin.includes("!")) {
      ihlaller.push(`${ad} içinde sakin kurumsal tonu bozan ünlem işareti (!) bulundu.`);
    }

    for (const desen of PS_Q10_HALKA1_DESENLERI) {
      const eslesme = metin.match(desen);
      if (eslesme) {
        ihlaller.push(`${ad} içinde PS-Q10 Halka 1 iç yapı sızıntısı: "${eslesme[0]}"`);
      }
    }

    for (const desen of PS_Q10_HALKA2_DESENLERI) {
      const eslesme = metin.match(desen);
      if (eslesme) {
        ihlaller.push(`${ad} içinde PS-Q10 Halka 2 altyapı/sır sızıntısı: "${eslesme[0]}"`);
      }
    }
  }

  return {
    gecti: ihlaller.length === 0,
    dugumSayisi,
    ihlaller,
  };
}
