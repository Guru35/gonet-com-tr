export interface DesifreSatiri {
  id: string;
  baslangicSn: number;
  bitisSn: number;
  metin: string;
}

/**
 * Saniye değerini SRT zaman damgasına (SS:DD:SN,mmm) çevirir.
 */
export function zamanDamgasiSrt(saniye: number): string {
  return zamanDamgasiOlustur(saniye, ',');
}

/**
 * Saniye değerini WebVTT zaman damgasına (SS:DD:SN.mmm) çevirir.
 */
export function zamanDamgasiVtt(saniye: number): string {
  return zamanDamgasiOlustur(saniye, '.');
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

function siraliGecerliSatirlar(satirlar: DesifreSatiri[]): DesifreSatiri[] {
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
    .filter((s) => s.metin.length > 0);
}

/**
 * SubRip (.srt) altyazı dosyası metni üretir.
 */
export function srtUret(satirlar: DesifreSatiri[]): string {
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

/**
 * WebVTT (.vtt) altyazı dosyası metni üretir.
 */
export function vttUret(satirlar: DesifreSatiri[]): string {
  const gecerliler = siraliGecerliSatirlar(satirlar);
  if (gecerliler.length === 0) return 'WEBVTT\n';
  const govde = gecerliler
    .map(
      (s, idx) =>
        `${idx + 1}\n${zamanDamgasiVtt(s.baslangicSn)} --> ${zamanDamgasiVtt(s.bitisSn)}\n${s.metin}`
    )
    .join('\n\n');
  return `WEBVTT\n\n${govde}\n`;
}

/**
 * Düz veya zaman damgalı metin (.txt) üretir.
 */
export function txtUret(satirlar: DesifreSatiri[], zamanDamgali = false): string {
  const gecerliler = siraliGecerliSatirlar(satirlar);
  if (gecerliler.length === 0) return '';
  if (!zamanDamgali) {
    return gecerliler.map((s) => s.metin).join(' ') + '\n';
  }
  return (
    gecerliler
      .map((s) => `[${zamanDamgasiVtt(s.baslangicSn)} - ${zamanDamgasiVtt(s.bitisSn)}] ${s.metin}`)
      .join('\n') + '\n'
  );
}

/**
 * İndirilecek altyazı/metin dosyası adını güvenli biçimde normalize eder.
 */
export function dosyaAdiTemizle(ad: string, uzanti: 'srt' | 'vtt' | 'txt'): string {
  const kok = ad
    .replace(/\.[^.]+$/, '')
    .replace(/[^a-zA-Z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return `${(kok || 'ses-desifre').toLowerCase()}.${uzanti}`;
}
