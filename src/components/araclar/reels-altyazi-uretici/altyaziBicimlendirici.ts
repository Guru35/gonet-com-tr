export interface KelimeParcasi {
  metin: string;
  baslangicSn: number;
  bitisSn: number;
}

export interface ReelsAltyaziSatiri {
  id: string;
  baslangicSn: number;
  bitisSn: number;
  metin: string;
  kelimeler?: KelimeParcasi[];
}

export type AltyaziStilKodu = 'kurumsal-sade' | 'yuksek-kontrast' | 'karaoke-vurgu';

export const STIL_SECENEKLERI: ReadonlyArray<{
  kod: AltyaziStilKodu;
  baslik: string;
  aciklama: string;
  assStilAdi: string;
}> = [
  {
    kod: 'kurumsal-sade',
    baslik: 'Kurumsal Sade',
    aciklama: 'Alt-orta temiz tipografi ve yarı saydam koyu arka plan kutusu',
    assStilAdi: 'KurumsalSade',
  },
  {
    kod: 'yuksek-kontrast',
    baslik: 'Yüksek Kontrast',
    aciklama: 'Kalın metin, güçlü siyah dış kontur ve WCAG dostu yüksek okunurluk',
    assStilAdi: 'YuksekKontrast',
  },
  {
    kod: 'karaoke-vurgu',
    baslik: 'Karaoke Kelime Vurgusu',
    aciklama: 'Aktif kelimeyi Gonet kırmızısı ve altın vurguyla anlık öne çıkaran Reels stili',
    assStilAdi: 'KaraokeVurgu',
  },
];

/**
 * Saniye değerini SRT zaman damgasına (SS:DD:SN,mmm) çevirir.
 */
export function zamanDamgasiSrt(saniye: number): string {
  return zamanDamgasiOlustur(saniye, ',');
}

/**
 * Saniye değerini kısa oynatıcı zamanına (DD:SN.o) çevirir.
 */
export function zamanDamgasiKisa(saniye: number): string {
  const guvenli = Number.isFinite(saniye) && saniye >= 0 ? saniye : 0;
  const dk = Math.floor(guvenli / 60);
  const sn = Math.floor(guvenli % 60);
  const onda = Math.floor((guvenli - Math.floor(guvenli)) * 10);
  return `${String(dk).padStart(2, '0')}:${String(sn).padStart(2, '0')}.${onda}`;
}

/**
 * Saniye değerini ASS zaman damgasına (S:DD:SN.ss) çevirir.
 */
export function zamanDamgasiAss(saniye: number): string {
  const guvenli = Number.isFinite(saniye) && saniye >= 0 ? saniye : 0;
  const toplamCs = Math.round(guvenli * 100);
  const saat = Math.floor(toplamCs / 360_000);
  const dakika = Math.floor((toplamCs % 360_000) / 6_000);
  const sn = Math.floor((toplamCs % 6_000) / 100);
  const cs = toplamCs % 100;

  return (
    String(saat) +
    ':' +
    String(dakika).padStart(2, '0') +
    ':' +
    String(sn).padStart(2, '0') +
    '.' +
    String(cs).padStart(2, '0')
  );
}

function zamanDamgasiOlustur(saniye: number, msAyirici: ',' | '.'): string {
  const guvenli = Number.isFinite(saniye) && saniye >= 0 ? saniye : 0;
  const toplamMs = Math.round(guvenli * 1000);
  const saat = Math.floor(toplamMs / 3_600_000);
  const dakika = Math.floor((toplamMs % 3_600_000) / 60_000);
  const sn = Math.floor((toplamMs % 60_000) / 1000);
  const ms = toplamMs % 1000;

  return (
    String(saat).padStart(2, '0') +
    ':' +
    String(dakika).padStart(2, '0') +
    ':' +
    String(sn).padStart(2, '0') +
    msAyirici +
    String(ms).padStart(3, '0')
  );
}

/**
 * "00:01:12,450", "01:12.450" veya "72.45" biçimindeki zaman girdisini saniyeye çözer.
 */
export function zamanDamgasiGirdiCoz(metin: string): number | null {
  const temiz = metin.trim().replace(',', '.');
  if (!temiz) return null;

  if (/^\d+(?:\.\d+)?$/.test(temiz)) {
    const sayi = Number(temiz);
    return Number.isFinite(sayi) && sayi >= 0 ? sayi : null;
  }

  const parcalar = temiz.split(':');
  if (parcalar.length === 2) {
    const dk = Number(parcalar[0]);
    const sn = Number(parcalar[1]);
    if (Number.isFinite(dk) && Number.isFinite(sn) && dk >= 0 && sn >= 0 && sn < 60) {
      return dk * 60 + sn;
    }
    return null;
  }

  if (parcalar.length === 3) {
    const saat = Number(parcalar[0]);
    const dk = Number(parcalar[1]);
    const sn = Number(parcalar[2]);
    if (
      Number.isFinite(saat) &&
      Number.isFinite(dk) &&
      Number.isFinite(sn) &&
      saat >= 0 &&
      dk >= 0 &&
      dk < 60 &&
      sn >= 0 &&
      sn < 60
    ) {
      return saat * 3600 + dk * 60 + sn;
    }
  }

  return null;
}

function siraliGecerliSatirlar(satirlar: ReelsAltyaziSatiri[]): ReelsAltyaziSatiri[] {
  return satirlar
    .map((s) => {
      const bas = Number.isFinite(s.baslangicSn) && s.baslangicSn >= 0 ? s.baslangicSn : 0;
      const bit = Number.isFinite(s.bitisSn) && s.bitisSn > bas ? s.bitisSn : bas + 0.5;
      return {
        ...s,
        baslangicSn: bas,
        bitisSn: bit,
        metin: s.metin.trim(),
      };
    })
    .filter((s) => s.metin.length > 0)
    .sort((a, b) => a.baslangicSn - b.baslangicSn);
}

/**
 * Satır içindeki kelimelerin başlangıç ve bitiş zamanlarını hesaplar.
 * Varsa ham model kelime zaman damgalarını korur; kullanıcı metni düzenlediyse
 * karakter uzunluğu ağırlıklı akıllı dağılım üretir.
 */
export function kelimeZamanlariniHesapla(satir: ReelsAltyaziSatiri): KelimeParcasi[] {
  const kelimelerMetin = satir.metin.trim().split(/\s+/).filter(Boolean);
  if (kelimelerMetin.length === 0) return [];

  if (
    Array.isArray(satir.kelimeler) &&
    satir.kelimeler.length === kelimelerMetin.length &&
    satir.kelimeler.every((k, i) => k.metin.trim() === kelimelerMetin[i])
  ) {
    return satir.kelimeler;
  }

  const bas = Number.isFinite(satir.baslangicSn) && satir.baslangicSn >= 0 ? satir.baslangicSn : 0;
  const bit = Number.isFinite(satir.bitisSn) && satir.bitisSn > bas ? satir.bitisSn : bas + 0.5;
  const toplamSure = bit - bas;

  const agirliklar = kelimelerMetin.map((k) =>
    Math.max(2, k.replace(/[^\p{L}\p{N}]/gu, '').length)
  );
  const toplamAgirlik = agirliklar.reduce((t, a) => t + a, 0) || kelimelerMetin.length;

  let imlec = bas;
  return kelimelerMetin.map((metin, idx) => {
    const oran = agirliklar[idx] / toplamAgirlik;
    const sonMu = idx === kelimelerMetin.length - 1;
    const bitis = sonMu ? bit : Number((imlec + toplamSure * oran).toFixed(3));
    const parca: KelimeParcasi = {
      metin,
      baslangicSn: Number(imlec.toFixed(3)),
      bitisSn: Math.max(Number((imlec + 0.05).toFixed(3)), bitis),
    };
    imlec = parca.bitisSn;
    return parca;
  });
}

/**
 * SubRip (.srt) altyazı dosyası metni üretir.
 */
export function srtUret(satirlar: ReelsAltyaziSatiri[]): string {
  const gecerliler = siraliGecerliSatirlar(satirlar);
  return (
    gecerliler
      .map(
        (s, idx) =>
          `${idx + 1}\n${zamanDamgasiSrt(s.baslangicSn)} --> ${zamanDamgasiSrt(s.bitisSn)}\n${s.metin}`
      )
      .join('\n\n') + (gecerliler.length > 0 ? '\n' : '')
  );
}

function assMetinTemizle(metin: string): string {
  return metin.replace(/[\r\n]+/g, '\\N').replace(/[{}]/g, '');
}

/**
 * Advanced SubStation Alpha (.ass) dikey 9:16 (1080x1920) altyazı dosyası üretir.
 * Karaoke stilinde aktif kelimeler için {\kf} zamanlama etiketlerini gömer.
 */
export function assUret(
  satirlar: ReelsAltyaziSatiri[],
  stil: AltyaziStilKodu = 'karaoke-vurgu',
  baslik = 'Gonet Reels Altyazi'
): string {
  const gecerliler = siraliGecerliSatirlar(satirlar);
  const seciliStil = STIL_SECENEKLERI.find((s) => s.kod === stil) ?? STIL_SECENEKLERI[2];

  const ustBilgi = [
    '[Script Info]',
    `Title: ${baslik.replace(/[\r\n]+/g, ' ')}`,
    'ScriptType: v4.00+',
    'WrapStyle: 0',
    'ScaledBorderAndShadow: yes',
    'YCbCr Matrix: TV.709',
    'PlayResX: 1080',
    'PlayResY: 1920',
    '',
    '[V4+ Styles]',
    'Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding',
    'Style: KurumsalSade,Inter,62,&H00FFFFFF,&H00CCCCCC,&H80000000,&H99000000,-1,0,0,0,100,100,0,0,3,18,0,2,80,80,320,1',
    'Style: YuksekKontrast,Inter,68,&H0000FFFF,&H00FFFFFF,&H00000000,&HCC000000,-1,0,0,0,100,100,0,0,1,5,3,2,80,80,320,1',
    'Style: KaraokeVurgu,Inter,70,&H001CE0FF,&H00FFFFFF,&H000000C8,&H80000000,-1,0,0,0,100,100,0,0,1,4,2,2,80,80,320,1',
    '',
    '[Events]',
    'Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text',
  ];

  const olaylar = gecerliler.map((s) => {
    const basAss = zamanDamgasiAss(s.baslangicSn);
    const bitAss = zamanDamgasiAss(s.bitisSn);
    let govde = '';

    if (seciliStil.kod === 'karaoke-vurgu') {
      const kelimeler = kelimeZamanlariniHesapla(s);
      govde = kelimeler
        .map((k, idx) => {
          const cs = Math.max(10, Math.round((k.bitisSn - k.baslangicSn) * 100));
          const bosluk = idx < kelimeler.length - 1 ? ' ' : '';
          return `{\\kf${cs}}${assMetinTemizle(k.metin)}${bosluk}`;
        })
        .join('');
    } else {
      govde = assMetinTemizle(s.metin);
    }

    return `Dialogue: 0,${basAss},${bitAss},${seciliStil.assStilAdi},,0,0,0,,${govde}`;
  });

  return [...ustBilgi, ...olaylar, ''].join('\n');
}

/**
 * İndirilecek altyazı dosyası adını güvenli biçimde normalize eder.
 */
export function dosyaAdiTemizle(ad: string, uzanti: 'srt' | 'ass'): string {
  const kok = ad
    .replace(/\.[^.]+$/, '')
    .replace(/[^a-zA-Z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return `${(kok || 'reels-altyazi').toLowerCase()}.${uzanti}`;
}

/**
 * Model indirmeden 9:16 dikey sahneyi, canlı kelime vurgusunu ve .SRT/.ASS ihracını
 * anında test etmek için sentetik Türkçe Reels klip verisi üretir.
 */
export function sentetikReelsOrnegiOlustur(): {
  sureSn: number;
  satirlar: ReelsAltyaziSatiri[];
} {
  const satirlar: ReelsAltyaziSatiri[] = [
    {
      id: 'sentetik-1',
      baslangicSn: 0.2,
      bitisSn: 3.1,
      metin: 'Dikey videolarda ilk üç saniye',
      kelimeler: [
        { metin: 'Dikey', baslangicSn: 0.2, bitisSn: 0.75 },
        { metin: 'videolarda', baslangicSn: 0.75, bitisSn: 1.55 },
        { metin: 'ilk', baslangicSn: 1.55, bitisSn: 1.95 },
        { metin: 'üç', baslangicSn: 1.95, bitisSn: 2.35 },
        { metin: 'saniye', baslangicSn: 2.35, bitisSn: 3.1 },
      ],
    },
    {
      id: 'sentetik-2',
      baslangicSn: 3.2,
      bitisSn: 6.1,
      metin: 'izleyicinin dikkatini yakalamak için kritiktir.',
      kelimeler: [
        { metin: 'izleyicinin', baslangicSn: 3.2, bitisSn: 4.0 },
        { metin: 'dikkatini', baslangicSn: 4.0, bitisSn: 4.75 },
        { metin: 'yakalamak', baslangicSn: 4.75, bitisSn: 5.4 },
        { metin: 'için', baslangicSn: 5.4, bitisSn: 5.65 },
        { metin: 'kritiktir.', baslangicSn: 5.65, bitisSn: 6.1 },
      ],
    },
    {
      id: 'sentetik-3',
      baslangicSn: 6.25,
      bitisSn: 9.2,
      metin: 'Kelime vurgulu Türkçe altyazıyla erişimi artırın.',
      kelimeler: [
        { metin: 'Kelime', baslangicSn: 6.25, bitisSn: 6.85 },
        { metin: 'vurgulu', baslangicSn: 6.85, bitisSn: 7.45 },
        { metin: 'Türkçe', baslangicSn: 7.45, bitisSn: 8.05 },
        { metin: 'altyazıyla', baslangicSn: 8.05, bitisSn: 8.65 },
        { metin: 'erişimi', baslangicSn: 8.65, bitisSn: 8.95 },
        { metin: 'artırın.', baslangicSn: 8.95, bitisSn: 9.2 },
      ],
    },
    {
      id: 'sentetik-4',
      baslangicSn: 9.35,
      bitisSn: 12.0,
      metin: 'Tek tıkla dokuz onaltı ASS ve SRT indirin.',
      kelimeler: [
        { metin: 'Tek', baslangicSn: 9.35, bitisSn: 9.75 },
        { metin: 'tıkla', baslangicSn: 9.75, bitisSn: 10.2 },
        { metin: 'dokuz', baslangicSn: 10.2, bitisSn: 10.65 },
        { metin: 'onaltı', baslangicSn: 10.65, bitisSn: 11.1 },
        { metin: 'ASS', baslangicSn: 11.1, bitisSn: 11.4 },
        { metin: 've', baslangicSn: 11.4, bitisSn: 11.55 },
        { metin: 'SRT', baslangicSn: 11.55, bitisSn: 11.75 },
        { metin: 'indirin.', baslangicSn: 11.75, bitisSn: 12.0 },
      ],
    },
  ];

  return { sureSn: 12.0, satirlar };
}
