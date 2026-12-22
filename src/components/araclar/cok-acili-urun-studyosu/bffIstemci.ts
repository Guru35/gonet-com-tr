/**
 * Gonet Labs — Çok Açılı Ürün Stüdyosu BFF Vekil Uç İstemcisi
 * Yalnızca aynı origin BFF vekil ucu (/api/araclar/cok-acili-urun-studyosu) üzerinden haberleşir.
 * Dış model barındırıcılarına tarayıcıdan doğrudan istek atılmaz.
 */

import type { IsikProfili, ZeminTemasi } from './studyoMotoru';

export const BFF_UCU = '/api/araclar/cok-acili-urun-studyosu';
/** Operatör kararı A2: Canlıda /api/araclar/* henüz aktif olmadığından sunucu modu pasif tutulur. */
export const BFF_MODU_AKTIF = false;

export type BffDurumKodu =
  | 'basarili'
  | 'hiz-siniri'
  | 'gecici-kesinti'
  | 'yedek-aktif';

export interface BffStudyoIstegi {
  dosya: Blob;
  zemin: ZeminTemasi;
  isik: IsikProfili;
  cozunurluk: 1024 | 1600;
}

export interface BffAciOgesi {
  kod: string;
  ad: string;
  url: string;
}

export interface BffStudyoSonucu {
  ok: boolean;
  durum: BffDurumKodu;
  httpKodu?: number;
  mesaj: string;
  acilar?: BffAciOgesi[];
  lisans?: string;
}

function guvenliGorselUrlMi(ham: string): boolean {
  const temiz = ham.trim();
  return (
    temiz.startsWith('blob:') ||
    temiz.startsWith('data:image/png;base64,') ||
    temiz.startsWith('data:image/webp;base64,') ||
    temiz.startsWith('/')
  );
}

function base64ToBlobUrl(base64: string, mime = 'image/png'): string {
  const temiz = base64.includes(',') ? base64.split(',')[1] : base64;
  const ikili = atob(temiz);
  const baytlar = new Uint8Array(ikili.length);
  for (let i = 0; i < ikili.length; i++) {
    baytlar[i] = ikili.charCodeAt(i);
  }
  return URL.createObjectURL(new Blob([baytlar], { type: mime }));
}

/**
 * İsteğe bağlı ortak monolit BFF vekil ucuna sıfır-saklama stüdyo isteği gönderir.
 * HTTP 429 ve 502/503/504 yanıtlarında yerel tarayıcı stüdyo motoruna güvenli geri çekilme bildirir.
 */
export async function bffCokAciliUret(
  istek: BffStudyoIstegi,
  hariciSignal?: AbortSignal
): Promise<BffStudyoSonucu> {
  if (!BFF_MODU_AKTIF) {
    return {
      ok: false,
      durum: 'yedek-aktif',
      mesaj:
        'Sunucu modu yakında — şu an tarayıcı içi yerel mod aktif. 5 açılık görselinizi 0 bayt aktarımla doğrudan cihazınızda üretebilirsiniz.',
    };
  }

  const kontrol = new AbortController();
  const zamanAsimi = window.setTimeout(() => kontrol.abort(), 25000);
  const bagla = () => kontrol.abort();
  hariciSignal?.addEventListener('abort', bagla, { once: true });

  try {
    const form = new FormData();
    form.append('gorsel', istek.dosya, 'urun.png');
    form.append('zemin', istek.zemin);
    form.append('isik', istek.isik);
    form.append('cozunurluk', String(istek.cozunurluk));

    const yanit = await fetch(BFF_UCU, {
      method: 'POST',
      headers: {
        Accept: 'application/json, image/png',
      },
      body: form,
      signal: kontrol.signal,
    });

    if (yanit.status === 429) {
      return {
        ok: false,
        durum: 'hiz-siniri',
        httpKodu: 429,
        mesaj:
          'Stüdyo BFF yoğunluk sınırına (HTTP 429) ulaştı. Biraz sonra yeniden deneyebilir veya yerel WebGL2/Canvas stüdyosu ile 0 bayt aktarımla üretimi sürdürebilirsiniz.',
      };
    }

    if (yanit.status === 502 || yanit.status === 503 || yanit.status === 504) {
      return {
        ok: false,
        durum: 'gecici-kesinti',
        httpKodu: yanit.status,
        mesaj: `Stüdyo BFF geçici olarak yanıt vermiyor (HTTP ${yanit.status}). Yerel tarayıcı içi stüdyo motorumuz kesintisiz çalışmaya devam eder.`,
      };
    }

    if (!yanit.ok) {
      return {
        ok: false,
        durum: 'yedek-aktif',
        httpKodu: yanit.status,
        mesaj: `Stüdyo BFF şu an devreye alınmadı (HTTP ${yanit.status}). Yerel tarayıcı içi stüdyo modu otomatik olarak aktiftir.`,
      };
    }

    const icerikTipi = (yanit.headers.get('content-type') ?? '').toLowerCase();
    if (icerikTipi.startsWith('image/')) {
      const blob = await yanit.blob();
      return {
        ok: true,
        durum: 'basarili',
        httpKodu: 200,
        mesaj: 'Stüdyo BFF üzerinden görsel başarıyla üretildi.',
        acilar: [
          {
            kod: 'bff-on-studyo',
            ad: 'BFF Stüdyo Çıktısı',
            url: URL.createObjectURL(blob),
          },
        ],
        lisans: 'MIT / Apache-2.0',
      };
    }

    const veri = (await yanit.json()) as {
      acilar?: Array<{ kod?: string; ad?: string; url?: string; base64?: string }>;
      imageUrl?: string;
      base64?: string;
      lisans?: string;
    };

    const acilar: BffAciOgesi[] = [];
    if (Array.isArray(veri.acilar)) {
      for (let i = 0; i < veri.acilar.length; i++) {
        const oge = veri.acilar[i];
        const url =
          oge.url && guvenliGorselUrlMi(oge.url)
            ? oge.url
            : oge.base64
              ? base64ToBlobUrl(oge.base64)
              : null;
        if (url) {
          acilar.push({
            kod: oge.kod || `bff-aci-${i + 1}`,
            ad: oge.ad || `Stüdyo Açısı ${i + 1}`,
            url,
          });
        }
      }
    } else if (veri.imageUrl && guvenliGorselUrlMi(veri.imageUrl)) {
      acilar.push({ kod: 'bff-tek', ad: 'BFF Stüdyo Çıktısı', url: veri.imageUrl });
    } else if (veri.base64) {
      acilar.push({
        kod: 'bff-tek',
        ad: 'BFF Stüdyo Çıktısı',
        url: base64ToBlobUrl(veri.base64),
      });
    }

    if (acilar.length === 0) {
      return {
        ok: false,
        durum: 'yedek-aktif',
        httpKodu: 200,
        mesaj:
          'Stüdyo BFF yanıtı beklenen görsel verisini içermedi. Yerel tarayıcı içi stüdyo ile üretimi tamamlayabilirsiniz.',
      };
    }

    return {
      ok: true,
      durum: 'basarili',
      httpKodu: 200,
      mesaj: `Stüdyo BFF üzerinden ${acilar.length} açı başarıyla üretildi.`,
      acilar,
      lisans: veri.lisans ?? 'MIT / Apache-2.0',
    };
  } catch (hata) {
    if (hata instanceof DOMException && hata.name === 'AbortError') {
      return {
        ok: false,
        durum: 'gecici-kesinti',
        mesaj:
          'Stüdyo BFF isteği zaman aşımına uğradı. Yerel WebGL2/Canvas stüdyo motoruyla anında çıktı alabilirsiniz.',
      };
    }
    return {
      ok: false,
      durum: 'yedek-aktif',
      mesaj:
        'Stüdyo BFF bağlantısı şu an kurulamadı. Yerel tarayıcı içi stüdyo modu 0 bayt aktarımla aktif.',
    };
  } finally {
    window.clearTimeout(zamanAsimi);
    hariciSignal?.removeEventListener('abort', bagla);
  }
}
