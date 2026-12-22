/**
 * Gonet Labs — Ortak Monolit BFF Vekil Uç İstemcisi
 * Yalnız aynı origin BFF vekil ucu (/api/araclar/konusan-urun-sunucusu) üzerinden haberleşir.
 * Dış model barındırıcılarına tarayıcıdan doğrudan istek atılmaz.
 */

import type { SentetikKarakterId, SunumTonu } from './sentetikSunucuMotoru';

export const BFF_UCU = '/api/araclar/konusan-urun-sunucusu';
/** Operatör kararı A2: Canlıda /api/araclar/* henüz aktif olmadığından sunucu modu pasif tutulur. */
export const BFF_MODU_AKTIF = false;

export interface BffSunucuIstegi {
  karakterId: SentetikKarakterId;
  urunAdi: string;
  senaryoMetni: string;
  ton: SunumTonu;
}

export type BffDurumKodu =
  | 'basarili'
  | 'hiz-siniri'
  | 'gecici-kesinti'
  | 'yedek-aktif';

export interface BffSunucuSonucu {
  ok: boolean;
  durum: BffDurumKodu;
  httpKodu?: number;
  mesaj: string;
  videoUrl?: string;
  audioUrl?: string;
  lisans?: string;
}

function base64ToBlob(base64: string, mime: string): Blob {
  const temiz = base64.includes(',') ? base64.split(',')[1] : base64;
  const ikili = atob(temiz);
  const baytlar = new Uint8Array(ikili.length);
  for (let i = 0; i < ikili.length; i++) {
    baytlar[i] = ikili.charCodeAt(i);
  }
  return new Blob([baytlar], { type: mime });
}

export async function bffSunumUret(
  istek: BffSunucuIstegi,
  hariciSignal?: AbortSignal
): Promise<BffSunucuSonucu> {
  if (!BFF_MODU_AKTIF) {
    return {
      ok: false,
      durum: 'yedek-aktif',
      mesaj:
        'Sunucu modu yakında — şu an tarayıcı içi yerel mod aktif. Sentetik sunum ve .WAV ses çıktısını 0 bayt aktarımla doğrudan cihazınızda oluşturabilirsiniz.',
    };
  }

  const kontrol = new AbortController();
  const zamanAsimi = window.setTimeout(() => kontrol.abort(), 30000);
  const bagla = () => kontrol.abort();
  hariciSignal?.addEventListener('abort', bagla, { once: true });

  try {
    const yanit = await fetch(BFF_UCU, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json, video/webm, video/mp4, audio/wav',
      },
      body: JSON.stringify({
        karakterId: istek.karakterId,
        urunAdi: istek.urunAdi.trim().slice(0, 80),
        senaryoMetni: istek.senaryoMetni.trim().slice(0, 500),
        ton: istek.ton,
      }),
      signal: kontrol.signal,
    });

    if (yanit.status === 429) {
      return {
        ok: false,
        durum: 'hiz-siniri',
        httpKodu: 429,
        mesaj:
          'Stüdyo BFF yoğunluk sınırına (HTTP 429) ulaştı. Biraz sonra yeniden deneyebilir veya hemen tarayıcı içi sentetik sunucu önizlemesini kullanabilirsiniz.',
      };
    }

    if (yanit.status === 502 || yanit.status === 503 || yanit.status === 504) {
      return {
        ok: false,
        durum: 'gecici-kesinti',
        httpKodu: yanit.status,
        mesaj: `Stüdyo BFF geçici olarak yanıt vermiyor (HTTP ${yanit.status}). Tarayıcı içi sentetik sunucu kesintisiz çalışmaya devam eder.`,
      };
    }

    if (!yanit.ok) {
      return {
        ok: false,
        durum: 'yedek-aktif',
        httpKodu: yanit.status,
        mesaj: `Stüdyo BFF şu an devreye alınmadı (HTTP ${yanit.status}). Tarayıcı içi sentetik sunucu ile anında önizleme ve .WAV/.WEBM çıktısı üretebilirsiniz.`,
      };
    }

    const icerikTipi = (yanit.headers.get('content-type') ?? '').toLowerCase();
    if (icerikTipi.startsWith('video/')) {
      const blob = await yanit.blob();
      return {
        ok: true,
        durum: 'basarili',
        httpKodu: 200,
        mesaj: 'Stüdyo BFF üzerinden konuşan ürün sunucu videosu üretildi.',
        videoUrl: URL.createObjectURL(blob),
        lisans: 'MIT / Apache-2.0',
      };
    }

    const veri = (await yanit.json()) as {
      videoUrl?: string;
      videoBase64?: string;
      audioBase64?: string;
      mime?: string;
      lisans?: string;
    };

    if (veri.videoBase64) {
      const blob = base64ToBlob(veri.videoBase64, veri.mime ?? 'video/webm');
      return {
        ok: true,
        durum: 'basarili',
        httpKodu: 200,
        mesaj: 'Stüdyo BFF üzerinden konuşan ürün sunucu videosu üretildi.',
        videoUrl: URL.createObjectURL(blob),
        lisans: veri.lisans ?? 'MIT / Apache-2.0',
      };
    }

    if (veri.videoUrl && veri.videoUrl.startsWith('/')) {
      return {
        ok: true,
        durum: 'basarili',
        httpKodu: 200,
        mesaj: 'Stüdyo BFF üzerinden konuşan ürün sunucu videosu üretildi.',
        videoUrl: veri.videoUrl,
        lisans: veri.lisans ?? 'MIT / Apache-2.0',
      };
    }

    if (veri.audioBase64) {
      const blob = base64ToBlob(veri.audioBase64, 'audio/wav');
      return {
        ok: true,
        durum: 'basarili',
        httpKodu: 200,
        mesaj: 'Stüdyo BFF üzerinden sentetik sunucu sesi üretildi.',
        audioUrl: URL.createObjectURL(blob),
        lisans: veri.lisans ?? 'MIT / Apache-2.0',
      };
    }

    return {
      ok: false,
      durum: 'yedek-aktif',
      httpKodu: 200,
      mesaj: 'BFF yanıtı medya akışı içermedi; tarayıcı içi sentetik moda geçildi.',
    };
  } catch {
    return {
      ok: false,
      durum: 'yedek-aktif',
      mesaj:
        'Stüdyo BFF bağlantısına şu an ulaşılamıyor. Tarayıcı içi sentetik sunucu ile sıfır aktarımla önizleme oluşturabilirsiniz.',
    };
  } finally {
    window.clearTimeout(zamanAsimi);
    hariciSignal?.removeEventListener('abort', bagla);
  }
}
