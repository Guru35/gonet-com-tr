export interface GonetOneModulSicilKaydi {
  slug: 'crmgo' | 'metrikgo' | 'rizago' | 'gorunurluk';
  siraNo: string;
  etiket: string;
  baslik: string;
  ozet: string;
  ozellikler: readonly [string, string, string];
  href: string;
  cta: string;
}

/**
 * Gonet One platform modüllerinin kanonik sicili.
 * Ücretsiz Gonet Labs araçları (01..12) src/data/araclar-sicili.ts içinde tutulurken,
 * modüler platform ürünleri (/araclar/crmgo dahil) ayrı olarak buradan beslenir.
 */
export const GONET_ONE_MODULLERI_SICILI: readonly GonetOneModulSicilKaydi[] = [
  {
    slug: 'crmgo',
    siraNo: '01',
    etiket: 'Gonet One · Talep & Ölçüm',
    baslik: 'CRMgo & MetriGO',
    ozet: 'Gerçek müşteri taleplerini sahte ve test trafikten ayırın; reklam raporlarındaki şişirilmiş dönüşümleri sunucu kanıtıyla doğrulayın.',
    ozellikler: [
      'Ölçüm güvenilirlik skoru ve kırık dönüşüm sinyali teşhisi',
      'GA4 + sunucu kanıtlı gerçek CPA ve kanal atfı',
      'Ücretsiz ön tarama + Pro / Business / Business+ paketleri',
    ],
    href: '/araclar/crmgo',
    cta: 'CRMgo & MetriGO İncele →',
  },
  {
    slug: 'rizago',
    siraNo: '02',
    etiket: 'Gonet One · KVKK & Gizlilik',
    baslik: 'RızaGo (KVKK & Çerez)',
    ozet: 'Ziyaretçi "Reddet" dedikten sonra bile arka planda çalışan kaçak pikselleri yakalayın ve şirket avukatınızla SHA-256 uyum mührü oluşturun.',
    ozellikler: [
      'Reddet-sonrası sentetik kaçak çerez ve PII taraması',
      'Consent Mode v2 uyumu ve GTM piksel nöbetçisi',
      'Avukat onay koltuğu ve zaman damgalı KVKK kanıt paketi',
    ],
    href: '/araclar/crmgo#rizago',
    cta: 'RızaGo Detaylarını Gör →',
  },
  {
    slug: 'gorunurluk',
    siraNo: '03',
    etiket: 'Gonet One · AI Görünürlük',
    baslik: 'Görünürlük (AEO / GEO)',
    ozet: 'Markanızın ChatGPT, Claude, Gemini ve Perplexity yanıtlarındaki anılma payını, atıf hatalarını ve rakip konumunu haftalık izleyin.',
    ozellikler: [
      '4 büyük yapay zekâ motorunda düzenli marka ölçümü',
      'Hayalet atıf ve kaynak URL doğrulama raporları',
      'Müşteri paneli üzerinden canlı takip ve PDF raporlama',
    ],
    href: '/aeo-geo-denetimi',
    cta: 'AEO / GEO Denetimini İncele →',
  },
] as const;
