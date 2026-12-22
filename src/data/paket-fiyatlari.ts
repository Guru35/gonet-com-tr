/**
 * Gonet paket ve fiyatlandırma için tek kanonik veri kaynağı.
 *
 * AEO/GEO (Gonet Görünürlük) 3 paket: 2026-11-29 / 2026-12-05 onaylı fiyatlar (facts.astro & karsilastirmalar.ts uyumlu).
 * RızaGo 4 kademeli çift-kanal: 2026-12-17 KVKK-G1 onaylı Tekil Site Admin ve Merkezi Panel fiyatları.
 * Tüm ücretli tutarlar KDV hariçtir (+ %20 KDV, TRY).
 */

export const SITE_URL = 'https://gonet.com.tr';
export const PARA_BIRIMI = 'TRY' as const;
export const KDV_ORANI = 20 as const;
export const KDV_ETIKETI = '+ %20 KDV' as const;

export interface AeoGeoPaketi {
  readonly id: 'baslangic' | 'standart' | 'kurumsal';
  readonly ad: string;
  readonly etiket: string;
  readonly aylikNetTl: number;
  readonly fiyatMetni: string;
  readonly kdvMetni: string;
  readonly soruKotasi: number;
  readonly olcumSikligi: string;
  readonly olcumSikligiKisa: string;
  readonly motorSayisi: number;
  readonly motorlar: readonly string[];
  readonly oneCikan: boolean;
  readonly ozet: string;
  readonly maddeler: readonly string[];
}

export interface RizagoPaketi {
  readonly id: 'free' | 'pro' | 'business' | 'business_plus';
  readonly ad: string;
  readonly tekilAylikNetTl: number;
  readonly panelAylikNetTl: number;
  readonly tekilFiyatMetni: string;
  readonly panelFiyatMetni: string;
  readonly tekilKurusMetni: string;
  readonly panelKurusMetni: string;
  readonly kdvNotu: string;
  readonly kapsamOzeti: string;
  readonly crmgoKisaNot: string;
}

export function tlTamSayiFormatla(tutar: number): string {
  return Math.trunc(tutar)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

export function tlKurusFormatla(tutar: number): string {
  return `${tlTamSayiFormatla(tutar)},00 TL`;
}

export const AEO_GEO_PAKETLERI: readonly AeoGeoPaketi[] = [
  {
    id: 'baslangic',
    ad: 'Başlangıç',
    etiket: '3 AI Motoru · Ayda 2 Ölçüm',
    aylikNetTl: 4500,
    fiyatMetni: '4.500 TL/ay',
    kdvMetni: KDV_ETIKETI,
    soruKotasi: 15,
    olcumSikligi: 'Ayda 2 ölçüm (15 günde 1)',
    olcumSikligiKisa: 'ayda 2 ölçüm',
    motorSayisi: 3,
    motorlar: ['ChatGPT', 'Gemini', 'Perplexity'],
    oneCikan: false,
    ozet: 'Yapay zekâ yanıtlarında markanızın düzenli temel görünürlük takibini başlatmak isteyen işletmeler için.',
    maddeler: [
      '15 soru kotası',
      'Ayda 2 ölçüm (15 günde 1)',
      '3 AI motoru: ChatGPT, Gemini, Perplexity',
      '3 tekrar ve Wilson %95 güven aralıklı raporlama',
      'panel.gonet.com.tr Türkçe rapor ekranı',
    ],
  },
  {
    id: 'standart',
    ad: 'Standart',
    etiket: '4 AI Motoru · Haftalık Ölçüm',
    aylikNetTl: 9500,
    fiyatMetni: '9.500 TL/ay',
    kdvMetni: KDV_ETIKETI,
    soruKotasi: 15,
    olcumSikligi: 'Haftalık ölçüm',
    olcumSikligiKisa: 'haftalık ölçüm',
    motorSayisi: 4,
    motorlar: ['ChatGPT', 'Gemini', 'Perplexity', 'Claude'],
    oneCikan: true,
    ozet: 'Dört ana yapay zekâ motorunda haftalık görünürlük ve kaynak atıf değişimini izlemek isteyen ekipler için.',
    maddeler: [
      '15 soru kotası',
      'Haftalık ölçüm ve değişim takibi',
      '4 AI motoru: ChatGPT, Gemini, Perplexity, Claude',
      'Hayalet Atıf ayrımı ve Wilson %95 güven aralığı',
      'panel.gonet.com.tr Türkçe rapor ekranı',
    ],
  },
  {
    id: 'kurumsal',
    ad: 'Kurumsal',
    etiket: '4 AI Motoru · 30 Soru',
    aylikNetTl: 18000,
    fiyatMetni: '18.000 TL/ay',
    kdvMetni: KDV_ETIKETI,
    soruKotasi: 30,
    olcumSikligi: 'Haftalık ölçüm',
    olcumSikligiKisa: 'haftalık ölçüm',
    motorSayisi: 4,
    motorlar: ['ChatGPT', 'Gemini', 'Perplexity', 'Claude'],
    oneCikan: false,
    ozet: 'Geniş ürün veya hizmet portföyünde dört motorda haftalık 30 soruluk düzenli ölçüm isteyen kurumlar için.',
    maddeler: [
      '30 soru kotası',
      'Haftalık ölçüm ve dış atıf öncelik listesi',
      '4 AI motoru: ChatGPT, Gemini, Perplexity, Claude',
      '13 ay ham yanıt arşivi ve 30 gün veri ihracı',
      'panel.gonet.com.tr Türkçe rapor ekranı',
    ],
  },
] as const;

export const RIZAGO_PAKETLERI: readonly RizagoPaketi[] = [
  {
    id: 'free',
    ad: 'Free',
    tekilAylikNetTl: 0,
    panelAylikNetTl: 0,
    tekilFiyatMetni: '0 TL/ay',
    panelFiyatMetni: '0 TL/ay',
    tekilKurusMetni: '0,00 TL',
    panelKurusMetni: '0,00 TL',
    kdvNotu: 'Ücretsiz',
    kapsamOzeti:
      '1 alan adı, 30 sn teknik ön-tarama ve başlangıç düzeyi çerezsiz cmp.js kurulumu',
    crmgoKisaNot: 'Tekil ve Panel: 0 TL/ay (temel ön-tarama)',
  },
  {
    id: 'pro',
    ad: 'Pro',
    tekilAylikNetTl: 890,
    panelAylikNetTl: 2490,
    tekilFiyatMetni: '890 TL/ay',
    panelFiyatMetni: '2.490 TL/ay',
    tekilKurusMetni: '890,00 TL',
    panelKurusMetni: '2.490,00 TL',
    kdvNotu: KDV_ETIKETI,
    kapsamOzeti: 'Çerezsiz cmp.js onay engelleme, rıza kaydı günlüğü ve düzenli tarama',
    crmgoKisaNot: 'Tekil Site Admin: 890 TL/ay · Merkezi Panel: 2.490 TL/ay',
  },
  {
    id: 'business',
    ad: 'Business',
    tekilAylikNetTl: 2990,
    panelAylikNetTl: 7590,
    tekilFiyatMetni: '2.990 TL/ay',
    panelFiyatMetni: '7.590 TL/ay',
    tekilKurusMetni: '2.990,00 TL',
    panelKurusMetni: '7.590,00 TL',
    kdvNotu: KDV_ETIKETI,
    kapsamOzeti:
      'Çoklu alan adı, metin sürüm tarihçesi, ekip rolleri ve denetim izi dışa aktarımı',
    crmgoKisaNot: 'Tekil Site Admin: 2.990 TL/ay · Merkezi Panel: 7.590 TL/ay',
  },
  {
    id: 'business_plus',
    ad: 'Business+',
    tekilAylikNetTl: 8490,
    panelAylikNetTl: 20490,
    tekilFiyatMetni: '8.490 TL/ay',
    panelFiyatMetni: '20.490 TL/ay',
    tekilKurusMetni: '8.490,00 TL',
    panelKurusMetni: '20.490,00 TL',
    kdvNotu: KDV_ETIKETI,
    kapsamOzeti: 'Çoklu ülke uyumluluk profilleri, kurumsal destek kapsamı ve grup yönetimi',
    crmgoKisaNot: 'Tekil Site Admin: 8.490 TL/ay · Merkezi Panel: 20.490 TL/ay',
  },
] as const;

export const AEO_GEO_TEKLIF_NOTU =
  'Aylık TL paket bedelleri izleme, ölçüm ve raporlama hizmetini kapsar; teknik site düzeltmeleri panel.gonet.com.tr üzerinden ek kapsam ve ücret onayıyla yürütülür. Sıralama veya önerilme garantisi verilmez; raporlar ölçüm günündeki anlık API yanıt görüntüsünü yansıtır.';

export function aeoGeoOfferSemalari(offerUrl: string = `${SITE_URL}/teklif-al`) {
  return AEO_GEO_PAKETLERI.map((paket) => ({
    '@type': 'Offer',
    name: `Gonet Görünürlük — ${paket.ad} Paketi`,
    description: `${paket.soruKotasi} soru kotası, ${paket.olcumSikligi.toLowerCase()}, ${paket.motorSayisi} AI motoru (${paket.motorlar.join(', ')}). Aylık ${paket.fiyatMetni} ${paket.kdvMetni} izleme ve raporlama paketi.`,
    price: String(paket.aylikNetTl),
    priceCurrency: PARA_BIRIMI,
    availability: 'https://schema.org/InStock',
    url: offerUrl,
    priceSpecification: {
      '@type': 'UnitPriceSpecification',
      price: String(paket.aylikNetTl),
      priceCurrency: PARA_BIRIMI,
      valueAddedTaxIncluded: false,
      unitCode: 'MON',
      billingIncrement: 1,
    },
  }));
}

export function rizagoOfferSemalari() {
  return RIZAGO_PAKETLERI.flatMap((paket) => {
    const girisUrl = `https://panel.gonet.com.tr/giris?urun=kvkk&paket=${paket.id}`;
    if (paket.id === 'free') {
      return [
        {
          '@type': 'Offer',
          name: 'RızaGo — Free',
          description: `${paket.kapsamOzeti}. 0 TL/ay.`,
          price: '0',
          priceCurrency: PARA_BIRIMI,
          availability: 'https://schema.org/InStock',
          url: girisUrl,
          priceSpecification: {
            '@type': 'UnitPriceSpecification',
            price: '0',
            priceCurrency: PARA_BIRIMI,
            valueAddedTaxIncluded: false,
            unitCode: 'MON',
            billingIncrement: 1,
          },
        },
      ];
    }

    return [
      {
        '@type': 'Offer',
        name: `RızaGo — ${paket.ad} (Tekil Site Admin)`,
        description: `${paket.kapsamOzeti}. Tekil Site Admin kanalı: ${paket.tekilFiyatMetni} ${paket.kdvNotu}.`,
        price: String(paket.tekilAylikNetTl),
        priceCurrency: PARA_BIRIMI,
        availability: 'https://schema.org/InStock',
        url: girisUrl,
        priceSpecification: {
          '@type': 'UnitPriceSpecification',
          price: String(paket.tekilAylikNetTl),
          priceCurrency: PARA_BIRIMI,
          valueAddedTaxIncluded: false,
          unitCode: 'MON',
          billingIncrement: 1,
        },
      },
      {
        '@type': 'Offer',
        name: `RızaGo — ${paket.ad} (Merkezi Panel)`,
        description: `${paket.kapsamOzeti}. Merkezi Panel kanalı: ${paket.panelFiyatMetni} ${paket.kdvNotu}.`,
        price: String(paket.panelAylikNetTl),
        priceCurrency: PARA_BIRIMI,
        availability: 'https://schema.org/InStock',
        url: girisUrl,
        priceSpecification: {
          '@type': 'UnitPriceSpecification',
          price: String(paket.panelAylikNetTl),
          priceCurrency: PARA_BIRIMI,
          valueAddedTaxIncluded: false,
          unitCode: 'MON',
          billingIncrement: 1,
        },
      },
    ];
  });
}
