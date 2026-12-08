/**
 * ProSigil / Gonet Labs — Tarayıcı İçi SVG Hijyen ve Normalizasyon Yardımcıları
 * Üretilen SVG çıktısından olası tehlikeli düğümleri/nitelikleri ayıklar,
 * viewBox boyutunu garanti altına alır ve istenirse tam tuval beyaz arka planı kaldırır.
 */

export interface SvgIstatistik {
  yolSayisi: number;
  boyutBayt: number;
  boyutMetni: string;
}

const TEHLIKELI_ETIKETLER = /<(?:script|foreignObject|iframe|object|embed)\b[\s\S]*?<\/(?:script|foreignObject|iframe|object|embed)>|<(?:script|foreignObject|iframe|object|embed)\b[^>]*\/?>/gi;
const TEHLIKELI_NITELIKLER = /\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi;
const TEHLIKELI_URI = /\b(?:href|xlink:href)\s*=\s*(?:"\s*javascript:[^"]*"|'\s*javascript:[^']*')/gi;

/**
 * Ham VTracer SVG metnini güvenli hale getirir, eksikse viewBox ekler ve
 * isteğe bağlı olarak tam tuval beyaz arka plan dikdörtgenini temizler.
 */
export function svgTemizleVeNormalizeEt(
  hamSvg: string,
  genislik: number,
  yukseklik: number,
  seffafArkaPlan = true,
): string {
  if (!hamSvg || typeof hamSvg !== 'string') {
    throw new Error('Geçersiz SVG çıktısı üretildi.');
  }

  let temiz = hamSvg
    .replace(TEHLIKELI_ETIKETLER, '')
    .replace(TEHLIKELI_NITELIKLER, '')
    .replace(TEHLIKELI_URI, '')
    .trim();

  if (!/<svg\b/i.test(temiz)) {
    throw new Error('Çıktı geçerli bir <svg> kökü içermiyor.');
  }

  // Responsive ölçekleme için viewBox ekle (yoksa)
  if (!/\bviewBox\s*=/i.test(temiz)) {
    temiz = temiz.replace(
      /<svg\b([^>]*)>/i,
      `<svg$1 viewBox="0 0 ${Math.max(1, Math.round(genislik))} ${Math.max(1, Math.round(yukseklik))}">`,
    );
  }

  // VTracer beyaz tuval arka planını tek başına bir <path> olarak üretir;
  // şeffaf arka plan seçeneği açıksa tam tuvali kaplayan ilk beyaz arka plan katmanını kaldır.
  if (seffafArkaPlan) {
    const w = Math.round(genislik);
    const h = Math.round(yukseklik);
    let arkaPlanKaldirildi = false;
    temiz = temiz.replace(
      /<path\b([^>]*)\/?>/gi,
      (tam, nitelikler: string) => {
        if (arkaPlanKaldirildi) return tam;
        const beyazMi = /fill=["']#(?:ffffff|fff)["']/i.test(nitelikler);
        const sifirKonumMu =
          !/transform=/i.test(nitelikler) ||
          /transform=["']translate\(\s*0(?:\.0+)?\s*,\s*0(?:\.0+)?\s*\)["']/i.test(nitelikler);
        const dEslesme = nitelikler.match(/\bd=["']([^"']+)["']/i);
        if (!beyazMi || !sifirKonumMu || !dEslesme) return tam;

        const d = dEslesme[1].trim();
        const tamTuvalDeseni = new RegExp(
          `^M\\s*0\\s+0\\b[\\s\\S]*\\b${w}\\s+0\\b[\\s\\S]*\\b${w}\\s+${h}\\b[\\s\\S]*\\b0\\s+${h}\\b`,
        );
        if (tamTuvalDeseni.test(d)) {
          arkaPlanKaldirildi = true;
          return '';
        }
        return tam;
      },
    );
  }

  return temiz.replace(/\n{2,}/g, '\n').trim();
}

export function svgIstatistikleriniHesapla(svg: string): SvgIstatistik {
  const yolSayisi = (svg.match(/<path\b/gi) || []).length;
  const boyutBayt = new TextEncoder().encode(svg).length;
  const boyutMetni =
    boyutBayt >= 1024 ? `${(boyutBayt / 1024).toFixed(1)} KB` : `${boyutBayt} B`;
  return { yolSayisi, boyutBayt, boyutMetni };
}
