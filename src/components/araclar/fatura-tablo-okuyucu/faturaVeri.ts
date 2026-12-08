export type CiktiKaynagi = 'ornek' | 'webgpu' | 'bff';

export interface FaturaUstBilgi {
  saticiUnvani: string;
  vknTckn: string;
  faturaNo: string;
  faturaTarihi: string;
  paraBirimi: string;
}

export interface FaturaKalemi {
  id: string;
  aciklama: string;
  miktar: number;
  birim: string;
  birimFiyat: number;
  kdvOrani: number;
}

export interface FaturaBelgesi {
  kaynak: CiktiKaynagi;
  ustBilgiler: FaturaUstBilgi;
  kalemler: FaturaKalemi[];
  hamCikti: string;
}

export interface FaturaToplamlari {
  araToplam: number;
  kdvToplam: number;
  genelToplam: number;
}

export const ORNEK_FATURA: FaturaBelgesi = {
  kaynak: 'ornek',
  ustBilgiler: {
    saticiUnvani: 'Göksu Dijital Tasarım ve Stüdyo A.Ş.',
    vknTckn: '4120893456',
    faturaNo: 'HFR-2026-008',
    faturaTarihi: '2026-11-18',
    paraBirimi: 'TRY',
  },
  kalemler: [
    {
      id: 'kalem-1',
      aciklama: 'Kurumsal Web Arayüz Tasarım ve Erişilebilirlik Denetimi',
      miktar: 1,
      birim: 'Adet',
      birimFiyat: 18500,
      kdvOrani: 20,
    },
    {
      id: 'kalem-2',
      aciklama: 'Yapısal Veri (Schema.org JSON-LD) Kurulum Paketi',
      miktar: 2,
      birim: 'Modül',
      birimFiyat: 4200,
      kdvOrani: 20,
    },
    {
      id: 'kalem-3',
      aciklama: 'Çok Dilli İçerik Yerelleştirme ve Teknik Editörlük',
      miktar: 12,
      birim: 'Saat',
      birimFiyat: 950,
      kdvOrani: 20,
    },
  ],
  hamCikti: `<doctag>
<section_header_level_1>FATURA — ÖRNEK SENTETİK BELGE</section_header_level_1>
<text>Satıcı: Göksu Dijital Tasarım ve Stüdyo A.Ş.</text>
<text>VKN: 4120893456 | Fatura No: HFR-2026-008 | Tarih: 2026-11-18 | Para Birimi: TRY</text>
<otsl>
<ched>Hizmet / Açıklama<ched>Miktar<ched>Birim<ched>Birim Fiyat<ched>KDV (%)<ched>Tutar<nl>
<fcel>Kurumsal Web Arayüz Tasarım ve Erişilebilirlik Denetimi<fcel>1<fcel>Adet<fcel>18.500,00<fcel>20<fcel>18.500,00<nl>
<fcel>Yapısal Veri (Schema.org JSON-LD) Kurulum Paketi<fcel>2<fcel>Modül<fcel>4.200,00<fcel>20<fcel>8.400,00<nl>
<fcel>Çok Dilli İçerik Yerelleştirme ve Teknik Editörlük<fcel>12<fcel>Saat<fcel>950,00<fcel>20<fcel>11.400,00<nl>
</otsl>
<text>Ara Toplam: 38.300,00 TRY | KDV (%20): 7.660,00 TRY | Genel Toplam: 45.960,00 TRY</text>
</doctag>`,
};

/**
 * Sentetik test faturasının önizleme SVG görselini data URI olarak üretir.
 * Gerçek kişi veya kurum verisi içermez.
 */
export function ornekFaturaGorselUriOlustur(): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="840" height="580" viewBox="0 0 840 580">
  <rect width="840" height="580" fill="#ffffff"/>
  <rect x="24" y="24" width="792" height="532" fill="#ffffff" stroke="#0f172a" stroke-width="2"/>
  <rect x="24" y="24" width="792" height="72" fill="#0f172a"/>
  <text x="48" y="68" fill="#ffffff" font-family="sans-serif" font-size="22" font-weight="700">GÖKSU DİJİTAL TASARIM VE STÜDYO A.Ş.</text>
  <text x="640" y="68" fill="#ff4d4d" font-family="monospace" font-size="16" font-weight="700">ÖRNEK BELGE</text>
  <text x="48" y="132" fill="#0f172a" font-family="sans-serif" font-size="14" font-weight="700">Fatura No: HFR-2026-008</text>
  <text x="320" y="132" fill="#0f172a" font-family="sans-serif" font-size="14">Tarih: 2026-11-18</text>
  <text x="560" y="132" fill="#0f172a" font-family="sans-serif" font-size="14">VKN: 4120893456 (Sentetik)</text>
  <line x1="48" y1="156" x2="792" y2="156" stroke="#cbd5e1" stroke-width="1"/>
  <rect x="48" y="176" width="744" height="36" fill="#f1f5f9"/>
  <text x="60" y="199" fill="#0f172a" font-family="sans-serif" font-size="12" font-weight="700">HİZMET / AÇIKLAMA</text>
  <text x="420" y="199" fill="#0f172a" font-family="sans-serif" font-size="12" font-weight="700">MİKTAR</text>
  <text x="515" y="199" fill="#0f172a" font-family="sans-serif" font-size="12" font-weight="700">BİRİM FİYAT</text>
  <text x="635" y="199" fill="#0f172a" font-family="sans-serif" font-size="12" font-weight="700">KDV</text>
  <text x="710" y="199" fill="#0f172a" font-family="sans-serif" font-size="12" font-weight="700">TUTAR</text>
  <text x="60" y="242" fill="#0f172a" font-family="sans-serif" font-size="13">Kurumsal Web Arayüz Tasarım ve Erişilebilirlik Denetimi</text>
  <text x="425" y="242" fill="#0f172a" font-family="sans-serif" font-size="13">1 Adet</text>
  <text x="515" y="242" fill="#0f172a" font-family="sans-serif" font-size="13">18.500,00</text>
  <text x="635" y="242" fill="#0f172a" font-family="sans-serif" font-size="13">%20</text>
  <text x="710" y="242" fill="#0f172a" font-family="sans-serif" font-size="13">18.500,00</text>
  <line x1="48" y1="262" x2="792" y2="262" stroke="#e2e8f0" stroke-width="1"/>
  <text x="60" y="294" fill="#0f172a" font-family="sans-serif" font-size="13">Yapısal Veri (Schema.org JSON-LD) Kurulum Paketi</text>
  <text x="425" y="294" fill="#0f172a" font-family="sans-serif" font-size="13">2 Modül</text>
  <text x="515" y="294" fill="#0f172a" font-family="sans-serif" font-size="13">4.200,00</text>
  <text x="635" y="294" fill="#0f172a" font-family="sans-serif" font-size="13">%20</text>
  <text x="710" y="294" fill="#0f172a" font-family="sans-serif" font-size="13">8.400,00</text>
  <line x1="48" y1="314" x2="792" y2="314" stroke="#e2e8f0" stroke-width="1"/>
  <text x="60" y="346" fill="#0f172a" font-family="sans-serif" font-size="13">Çok Dilli İçerik Yerelleştirme ve Teknik Editörlük</text>
  <text x="425" y="346" fill="#0f172a" font-family="sans-serif" font-size="13">12 Saat</text>
  <text x="515" y="346" fill="#0f172a" font-family="sans-serif" font-size="13">950,00</text>
  <text x="635" y="346" fill="#0f172a" font-family="sans-serif" font-size="13">%20</text>
  <text x="710" y="346" fill="#0f172a" font-family="sans-serif" font-size="13">11.400,00</text>
  <line x1="48" y1="378" x2="792" y2="378" stroke="#0f172a" stroke-width="1.5"/>
  <text x="520" y="420" fill="#475569" font-family="sans-serif" font-size="14">Ara Toplam:</text>
  <text x="690" y="420" fill="#0f172a" font-family="sans-serif" font-size="14" font-weight="600">38.300,00 TRY</text>
  <text x="520" y="452" fill="#475569" font-family="sans-serif" font-size="14">KDV Toplam (%20):</text>
  <text x="690" y="452" fill="#0f172a" font-family="sans-serif" font-size="14" font-weight="600">7.660,00 TRY</text>
  <text x="520" y="492" fill="#0f172a" font-family="sans-serif" font-size="17" font-weight="700">GENEL TOPLAM:</text>
  <text x="680" y="492" fill="#d40000" font-family="sans-serif" font-size="17" font-weight="700">45.960,00 TRY</text>
</svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export function sayiAyristir(girdi: string | number | undefined | null, varsayilan = 0): number {
  if (typeof girdi === 'number') {
    return Number.isFinite(girdi) ? girdi : varsayilan;
  }
  if (!girdi) return varsayilan;
  let temiz = String(girdi)
    .replace(/[^\d.,-]/g, '')
    .trim();
  if (!temiz) return varsayilan;

  const sonVirgul = temiz.lastIndexOf(',');
  const sonNokta = temiz.lastIndexOf('.');
  if (sonVirgul > sonNokta) {
    // Türkçe biçim: 18.500,00
    temiz = temiz.replace(/\./g, '').replace(',', '.');
  } else if (sonNokta > sonVirgul && sonVirgul !== -1) {
    // İngilizce biçim: 18,500.00
    temiz = temiz.replace(/,/g, '');
  } else if (sonNokta !== -1 && /\.\d{3}$/.test(temiz)) {
    // Binlik ayırıcı nokta: 18.500
    temiz = temiz.replace(/\./g, '');
  } else if (sonVirgul !== -1 && !/,\d{3}$/.test(temiz)) {
    temiz = temiz.replace(',', '.');
  } else if (sonVirgul !== -1 && /,\d{3}$/.test(temiz)) {
    temiz = temiz.replace(/,/g, '');
  }

  const sayi = Number.parseFloat(temiz);
  return Number.isFinite(sayi) ? sayi : varsayilan;
}

export function paraBicimle(deger: number, paraBirimi = 'TRY'): string {
  const guvenli = Number.isFinite(deger) ? deger : 0;
  try {
    return new Intl.NumberFormat('tr-TR', {
      style: 'currency',
      currency: paraBirimi || 'TRY',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(guvenli);
  } catch {
    return `${guvenli.toFixed(2)} ${paraBirimi || 'TRY'}`;
  }
}

export function toplamlariHesapla(kalemler: FaturaKalemi[]): FaturaToplamlari {
  let araToplam = 0;
  let kdvToplam = 0;
  for (const kalem of kalemler) {
    const satirTutar = (Number(kalem.miktar) || 0) * (Number(kalem.birimFiyat) || 0);
    const satirKdv = satirTutar * ((Number(kalem.kdvOrani) || 0) / 100);
    araToplam += satirTutar;
    kdvToplam += satirKdv;
  }
  return {
    araToplam: Math.round(araToplam * 100) / 100,
    kdvToplam: Math.round(kdvToplam * 100) / 100,
    genelToplam: Math.round((araToplam + kdvToplam) * 100) / 100,
  };
}

function hucreTemizle(metin: string): string {
  return metin
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function otslTablolariAyristir(ham: string): string[][][] {
  const tablolar: string[][][] = [];
  const eslesmeler = ham.matchAll(/<otsl>([\s\S]*?)<\/otsl>/gi);
  for (const m of eslesmeler) {
    const icerik = m[1];
    const satirHamlar = icerik.split(/<nl>/i).map((s) => s.trim()).filter(Boolean);
    const satirlar: string[][] = [];
    for (const s of satirHamlar) {
      const parcalar = s
        .split(/<(?:ched|rhed|fcel|ecel|lcel|ucel|xcel)>/i)
        .slice(1)
        .map((h) => hucreTemizle(h));
      if (parcalar.some((p) => p.length > 0)) {
        satirlar.push(parcalar);
      }
    }
    if (satirlar.length > 0) tablolar.push(satirlar);
  }
  return tablolar;
}

function htmlTablolariAyristir(ham: string): string[][][] {
  const tablolar: string[][][] = [];
  const tabloEslesmeleri = ham.matchAll(/<table[\s\S]*?>([\s\S]*?)<\/table>/gi);
  for (const tm of tabloEslesmeleri) {
    const satirlar: string[][] = [];
    for (const rm of tm[1].matchAll(/<tr[\s\S]*?>([\s\S]*?)<\/tr>/gi)) {
      const hucreler: string[] = [];
      for (const cm of rm[1].matchAll(/<(?:th|td)[\s\S]*?>([\s\S]*?)<\/(?:th|td)>/gi)) {
        hucreler.push(hucreTemizle(cm[1]));
      }
      if (hucreler.some((h) => h.length > 0)) satirlar.push(hucreler);
    }
    if (satirlar.length > 0) tablolar.push(satirlar);
  }
  return tablolar;
}

function markdownTablolariAyristir(ham: string): string[][][] {
  const satirlar = ham.split(/\r?\n/);
  const tablolar: string[][][] = [];
  let aktif: string[][] = [];

  for (const satir of satirlar) {
    const temiz = satir.trim();
    if (temiz.startsWith('|') && temiz.includes('|', 1)) {
      // Ayırıcı satır (|---|---|) ise atla
      if (/^\|[\s:|-]+\|$/.test(temiz)) continue;
      const hucreler = temiz
        .replace(/^\|/, '')
        .replace(/\|$/, '')
        .split('|')
        .map((h) => h.trim());
      aktif.push(hucreler);
    } else if (aktif.length > 0) {
      tablolar.push(aktif);
      aktif = [];
    }
  }
  if (aktif.length > 0) tablolar.push(aktif);
  return tablolar;
}

function baslikIndeksleriniBul(baslikSatiri: string[]): {
  aciklamaIdx: number;
  miktarIdx: number;
  birimIdx: number;
  birimFiyatIdx: number;
  kdvIdx: number;
  tutarIdx: number;
  baslikVar: boolean;
} {
  const kucuk = baslikSatiri.map((b) => b.toLocaleLowerCase('tr-TR'));
  const bul = (kaliplar: RegExp[]) => kucuk.findIndex((b) => kaliplar.some((k) => k.test(b)));

  const aciklamaIdx = bul([/açıklama|hizmet|ürün|mal|kalem|description|item|name/]);
  const miktarIdx = bul([/miktar|adet|qty|quantity/]);
  const birimIdx = bul([/^birim$|ölçü|unit/]);
  const birimFiyatIdx = bul([/birim\s*fiyat|fiyat|unit\s*price|price|rate/]);
  const kdvIdx = bul([/kdv|vergi|vat|tax/]);
  const tutarIdx = bul([/tutar|toplam|amount|total/]);

  const baslikVar =
    aciklamaIdx !== -1 || miktarIdx !== -1 || birimFiyatIdx !== -1 || tutarIdx !== -1;

  return {
    aciklamaIdx: aciklamaIdx !== -1 ? aciklamaIdx : 0,
    miktarIdx,
    birimIdx,
    birimFiyatIdx,
    kdvIdx,
    tutarIdx,
    baslikVar,
  };
}

function miktarVeBirimAyir(hucre: string): { miktar: number; birim: string } {
  const eslesme = hucre.trim().match(/^([\d.,]+)\s*([a-zA-ZçğıöşüÇĞİÖŞÜ.]+)?$/);
  if (eslesme) {
    return {
      miktar: sayiAyristir(eslesme[1], 1),
      birim: eslesme[2]?.trim() || 'Adet',
    };
  }
  return { miktar: sayiAyristir(hucre, 1), birim: 'Adet' };
}

export function parseDoclingOutput(hamMetin: string, kaynak: CiktiKaynagi = 'webgpu'): FaturaBelgesi {
  const duzMetin = hucreTemizle(hamMetin);

  // Üst alanları regex ile ayıkla
  const saticiEslesme =
    hamMetin.match(/(?:Satıcı|Firma|Unvan|Ünvan|Vendor|Supplier)\s*[:\-]\s*([^\n<|]+)/i) ??
    duzMetin.match(/^([A-ZÇĞİÖŞÜ][^|\n]{4,60}(?:A\.Ş\.|Ltd\. Şti\.|Şti\.|A\.S\.))/m);
  const vknEslesme = hamMetin.match(/(?:VKN|TCKN|Vergi\s*(?:No|Numarası)|Tax\s*ID)\s*[:\-#]?\s*(\d{10,11})/i);
  const faturaNoEslesme = hamMetin.match(
    /(?:Fatura\s*(?:No|Numarası)|Belge\s*No|Invoice\s*(?:No|Number|#))\s*[:\-#]?\s*([A-Z0-9-]{4,32})/i,
  );
  const tarihEslesme = hamMetin.match(
    /(?:Fatura\s*Tarihi|Tarih|Date)\s*[:\-]?\s*(\d{4}[-./]\d{2}[-./]\d{2}|\d{2}[-./]\d{2}[-./]\d{4})/i,
  );
  const paraBirimiEslesme = hamMetin.match(/\b(TRY|USD|EUR|GBP)\b/i);

  let tarihDeger = tarihEslesme?.[1]?.trim() || '';
  if (/^\d{2}[./]\d{2}[./]\d{4}$/.test(tarihDeger)) {
    const [g, a, y] = tarihDeger.split(/[./]/);
    tarihDeger = `${y}-${a}-${g}`;
  } else if (tarihDeger) {
    tarihDeger = tarihDeger.replace(/\./g, '-').replace(/\//g, '-');
  }

  const ustBilgiler: FaturaUstBilgi = {
    saticiUnvani: saticiEslesme?.[1]?.trim() || 'Belgeden Ayıklanan Kurum',
    vknTckn: vknEslesme?.[1]?.trim() || '',
    faturaNo: faturaNoEslesme?.[1]?.trim() || '',
    faturaTarihi: tarihDeger,
    paraBirimi: (paraBirimiEslesme?.[1] || 'TRY').toUpperCase(),
  };

  // Tablo ayıklama sırası: OTSL -> HTML -> Markdown
  const tablolar = [
    ...otslTablolariAyristir(hamMetin),
    ...htmlTablolariAyristir(hamMetin),
    ...markdownTablolariAyristir(hamMetin),
  ];

  const kalemler: FaturaKalemi[] = [];
  if (tablolar.length > 0) {
    // En fazla satırlı tabloyu ana kalem tablosu olarak seç
    const anaTablo = tablolar.reduce((enIyi, simdiki) =>
      simdiki.length > enIyi.length ? simdiki : enIyi,
    );
    const indeksler = baslikIndeksleriniBul(anaTablo[0]);
    const veriSatirlari = indeksler.baslikVar ? anaTablo.slice(1) : anaTablo;

    veriSatirlari.forEach((satir, i) => {
      const aciklama = satir[indeksler.aciklamaIdx] || satir[0] || '';
      if (!aciklama || /^(ara\s*toplam|genel\s*toplam|toplam|kdv)$/i.test(aciklama)) return;

      let miktar = 1;
      let birim = 'Adet';
      if (indeksler.miktarIdx !== -1 && satir[indeksler.miktarIdx]) {
        const ayrilan = miktarVeBirimAyir(satir[indeksler.miktarIdx]);
        miktar = ayrilan.miktar || 1;
        birim = ayrilan.birim;
      }
      if (indeksler.birimIdx !== -1 && satir[indeksler.birimIdx]) {
        birim = satir[indeksler.birimIdx] || birim;
      }

      const kdvOrani =
        indeksler.kdvIdx !== -1 ? sayiAyristir(satir[indeksler.kdvIdx], 20) : 20;

      let birimFiyat = 0;
      if (indeksler.birimFiyatIdx !== -1 && satir[indeksler.birimFiyatIdx]) {
        birimFiyat = sayiAyristir(satir[indeksler.birimFiyatIdx], 0);
      } else if (indeksler.tutarIdx !== -1 && satir[indeksler.tutarIdx]) {
        const tutar = sayiAyristir(satir[indeksler.tutarIdx], 0);
        birimFiyat = miktar > 0 ? Math.round((tutar / miktar) * 100) / 100 : tutar;
      }

      kalemler.push({
        id: `kalem-${i + 1}`,
        aciklama,
        miktar,
        birim,
        birimFiyat,
        kdvOrani,
      });
    });
  }

  if (kalemler.length === 0) {
    // Tablo bulunamadıysa düzenlenebilir başlangıç satırı üret
    const satirlar = hamMetin
      .split(/\r?\n/)
      .map((s) => hucreTemizle(s))
      .filter((s) => s.length > 3)
      .slice(0, 5);
    if (satirlar.length > 0) {
      satirlar.forEach((s, i) => {
        kalemler.push({
          id: `kalem-${i + 1}`,
          aciklama: s,
          miktar: 1,
          birim: 'Adet',
          birimFiyat: 0,
          kdvOrani: 20,
        });
      });
    } else {
      kalemler.push({
        id: 'kalem-1',
        aciklama: 'Belgeden okunan kalem (düzenleyebilirsiniz)',
        miktar: 1,
        birim: 'Adet',
        birimFiyat: 0,
        kdvOrani: 20,
      });
    }
  }

  return {
    kaynak,
    ustBilgiler,
    kalemler,
    hamCikti: hamMetin,
  };
}

export function normalizeBffResponse(yanit: unknown): FaturaBelgesi {
  if (!yanit || typeof yanit !== 'object') {
    throw new Error('Sunucu yanıtı beklenen JSON biçiminde değil.');
  }
  const veri = yanit as Record<string, unknown>;

  if (Array.isArray(veri.kalemler)) {
    const ust = (veri.ustBilgiler ?? {}) as Record<string, unknown>;
    const kalemler: FaturaKalemi[] = veri.kalemler.map((k, idx) => {
      const item = (k ?? {}) as Record<string, unknown>;
      return {
        id: `kalem-${idx + 1}`,
        aciklama: String(item.aciklama ?? item.description ?? `Kalem ${idx + 1}`),
        miktar: sayiAyristir(item.miktar as string | number, 1),
        birim: String(item.birim ?? item.unit ?? 'Adet'),
        birimFiyat: sayiAyristir((item.birimFiyat ?? item.unitPrice) as string | number, 0),
        kdvOrani: sayiAyristir((item.kdvOrani ?? item.vatRate) as string | number, 20),
      };
    });

    return {
      kaynak: 'bff',
      ustBilgiler: {
        saticiUnvani: String(ust.saticiUnvani ?? ust.vendor ?? ''),
        vknTckn: String(ust.vknTckn ?? ust.taxId ?? ''),
        faturaNo: String(ust.faturaNo ?? ust.invoiceNo ?? ''),
        faturaTarihi: String(ust.faturaTarihi ?? ust.date ?? ''),
        paraBirimi: String(ust.paraBirimi ?? ust.currency ?? 'TRY').toUpperCase(),
      },
      kalemler,
      hamCikti: typeof veri.hamCikti === 'string' ? veri.hamCikti : JSON.stringify(yanit, null, 2),
    };
  }

  const hamMetin = String(veri.doctags ?? veri.markdown ?? veri.text ?? '');
  if (!hamMetin.trim()) {
    throw new Error('Sunucu yanıtında ayıklanabilir tablo veya metin bulunamadı.');
  }
  return parseDoclingOutput(hamMetin, 'bff');
}

function csvHucreKacis(deger: string | number): string {
  let metin = String(deger ?? '');
  // CSV formül enjeksiyon koruması (=, +, -, @ ile başlayan metinler)
  if (/^[=+\-@\t\r]/.test(metin) && !/^-\d/.test(metin)) {
    metin = `'${metin}`;
  }
  if (/[;"\r\n]/.test(metin)) {
    return `"${metin.replace(/"/g, '""')}"`;
  }
  return metin;
}

/**
 * Türkçe Excel uyumlu UTF-8 BOM (\uFEFF) ve noktalı virgül (;) ayırıcılı CSV üretir.
 */
export function faturaCsvOlustur(belge: FaturaBelgesi): string {
  const toplamlar = toplamlariHesapla(belge.kalemler);
  const satirlar: string[] = [
    ['Satıcı Unvanı', belge.ustBilgiler.saticiUnvani].map(csvHucreKacis).join(';'),
    ['VKN / TCKN', belge.ustBilgiler.vknTckn].map(csvHucreKacis).join(';'),
    ['Fatura No', belge.ustBilgiler.faturaNo].map(csvHucreKacis).join(';'),
    ['Fatura Tarihi', belge.ustBilgiler.faturaTarihi].map(csvHucreKacis).join(';'),
    ['Para Birimi', belge.ustBilgiler.paraBirimi].map(csvHucreKacis).join(';'),
    '',
    ['Sıra', 'Açıklama / Hizmet', 'Miktar', 'Birim', 'Birim Fiyat', 'KDV (%)', 'KDV Tutarı', 'Satır Tutarı']
      .map(csvHucreKacis)
      .join(';'),
  ];

  belge.kalemler.forEach((kalem, idx) => {
    const satirTutar = (Number(kalem.miktar) || 0) * (Number(kalem.birimFiyat) || 0);
    const kdvTutar = satirTutar * ((Number(kalem.kdvOrani) || 0) / 100);
    satirlar.push(
      [
        idx + 1,
        kalem.aciklama,
        kalem.miktar.toFixed(2).replace('.', ','),
        kalem.birim,
        kalem.birimFiyat.toFixed(2).replace('.', ','),
        kalem.kdvOrani,
        kdvTutar.toFixed(2).replace('.', ','),
        satirTutar.toFixed(2).replace('.', ','),
      ]
        .map(csvHucreKacis)
        .join(';'),
    );
  });

  satirlar.push('');
  satirlar.push(['Ara Toplam', toplamlar.araToplam.toFixed(2).replace('.', ',')].map(csvHucreKacis).join(';'));
  satirlar.push(['KDV Toplam', toplamlar.kdvToplam.toFixed(2).replace('.', ',')].map(csvHucreKacis).join(';'));
  satirlar.push(['Genel Toplam', toplamlar.genelToplam.toFixed(2).replace('.', ',')].map(csvHucreKacis).join(';'));

  return `\uFEFF${satirlar.join('\r\n')}`;
}

export function faturaJsonOlustur(belge: FaturaBelgesi): string {
  const toplamlar = toplamlariHesapla(belge.kalemler);
  return JSON.stringify(
    {
      arac: 'Gonet Fatura ve Tablo Okuyucu',
      kaynakModu: belge.kaynak,
      olusturulmaTarihi: new Date().toISOString(),
      ustBilgiler: belge.ustBilgiler,
      kalemler: belge.kalemler.map((k, idx) => {
        const satirTutari = Math.round(k.miktar * k.birimFiyat * 100) / 100;
        const kdvTutari = Math.round(satirTutari * (k.kdvOrani / 100) * 100) / 100;
        return {
          sira: idx + 1,
          aciklama: k.aciklama,
          miktar: k.miktar,
          birim: k.birim,
          birimFiyat: k.birimFiyat,
          kdvOrani: k.kdvOrani,
          kdvTutari,
          satirTutari,
        };
      }),
      ozet: toplamlar,
    },
    null,
    2,
  );
}
