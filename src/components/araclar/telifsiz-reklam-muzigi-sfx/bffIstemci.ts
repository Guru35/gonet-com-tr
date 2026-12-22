/**
 * Gonet Labs — Ortak Monolit BFF Vekil Uç İstemcisi
 * Yalnız aynı origin BFF vekil ucu (/api/araclar/reklam-muzigi-sfx) üzerinden haberleşir.
 * Dış model barındırıcılarına tarayıcıdan doğrudan istek atılmaz.
 */

import type { RuhHali, SesKategorisi, SfxTuru } from './webAudioSentez';

export const BFF_UCU = '/api/araclar/reklam-muzigi-sfx';
/** Operatör kararı A2: Canlıda /api/araclar/* henüz aktif olmadığından sunucu modu pasif tutulur. */
export const BFF_MODU_AKTIF = false;

export interface BffSesIstegi {
  kategori: SesKategorisi;
  ruhHali: RuhHali;
  sfxTuru: SfxTuru;
  bpm: number;
  sureSn: number;
  istem?: string;
}

export type BffDurumKodu =
  | 'basarili'
  | 'hiz-siniri'
  | 'gecici-kesinti'
  | 'yedek-aktif';

export interface BffSesSonucu {
  ok: boolean;
  durum: BffDurumKodu;
  httpKodu?: number;
  mesaj: string;
  audioUrl?: string;
  lisans?: string;
}

function base64ToBlob(base64: string, mime = 'audio/wav'): Blob {
  const temiz = base64.includes(',') ? base64.split(',')[1] : base64;
  const ikili = atob(temiz);
  const baytlar = new Uint8Array(ikili.length);
  for (let i = 0; i < ikili.length; i++) {
    baytlar[i] = ikili.charCodeAt(i);
  }
  return new Blob([baytlar], { type: mime });
}

export async function bffSesUret(
  istek: BffSesIstegi,
  hariciSignal?: AbortSignal
): Promise<BffSesSonucu> {
  if (!BFF_MODU_AKTIF) {
    return {
      ok: false,
      durum: 'yedek-aktif',
      mesaj:
        'Sunucu modu yakında — şu an tarayıcı içi yerel mod aktif. Telifsiz .WAV müzik ve SFX çıktınızı 0 bayt aktarımla doğrudan cihazınızda üretebilirsiniz.',
    };
  }

  const kontrol = new AbortController();
  const zamanAsimi = window.setTimeout(() => kontrol.abort(), 25000);
  const bagla = () => kontrol.abort();
  hariciSignal?.addEventListener('abort', bagla, { once: true });

  try {
    const yanit = await fetch(BFF_UCU, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'audio/wav, audio/mpeg, application/json',
      },
      body: JSON.stringify({
        kategori: istek.kategori,
        ruhHali: istek.ruhHali,
        sfxTuru: istek.sfxTuru,
        bpm: istek.bpm,
        sureSn: istek.sureSn,
        istem: (istek.istem ?? '').trim().slice(0, 240),
      }),
      signal: kontrol.signal,
    });

    if (yanit.status === 429) {
      return {
        ok: false,
        durum: 'hiz-siniri',
        httpKodu: 429,
        mesaj:
          'Stüdyo BFF yoğunluk sınırına (HTTP 429) ulaştı. Biraz sonra yeniden deneyebilir veya hemen aşağıdaki tarayıcı içi WebAudio sentetik önizleme ile telifsiz .WAV üretebilirsiniz.',
      };
    }

    if (yanit.status === 502 || yanit.status === 503 || yanit.status === 504) {
      return {
        ok: false,
        durum: 'gecici-kesinti',
        httpKodu: yanit.status,
        mesaj: `Stüdyo BFF geçici olarak yanıt vermiyor (HTTP ${yanit.status}). Tarayıcı içi WebAudio sentetik önizleme kesintisiz çalışmaya devam eder.`,
      };
    }

    if (!yanit.ok) {
      return {
        ok: false,
        durum: 'yedek-aktif',
        httpKodu: yanit.status,
        mesaj: `Stüdyo BFF şu an devreye alınmadı (HTTP ${yanit.status}). Tarayıcı içi WebAudio sentetik önizleme ile anında .WAV üretebilirsiniz.`,
      };
    }

    const icerikTipi = (yanit.headers.get('content-type') ?? '').toLowerCase();
    if (icerikTipi.startsWith('audio/')) {
      const blob = await yanit.blob();
      return {
        ok: true,
        durum: 'basarili',
        httpKodu: 200,
        mesaj: 'Stüdyo BFF üzerinden telifsiz ses dosyası üretildi.',
        audioUrl: URL.createObjectURL(blob),
        lisans: 'Apache-2.0 / MIT',
      };
    }

    const veri = (await yanit.json()) as {
      audioUrl?: string;
      audioBase64?: string;
      mime?: string;
      lisans?: string;
    };

    if (veri.audioBase64) {
      const blob = base64ToBlob(veri.audioBase64, veri.mime ?? 'audio/wav');
      return {
        ok: true,
        durum: 'basarili',
        httpKodu: 200,
        mesaj: 'Stüdyo BFF üzerinden telifsiz ses dosyası üretildi.',
        audioUrl: URL.createObjectURL(blob),
        lisans: veri.lisans ?? 'Apache-2.0 / MIT',
      };
    }

    if (veri.audioUrl && veri.audioUrl.startsWith('/')) {
      return {
        ok: true,
        durum: 'basarili',
        httpKodu: 200,
        mesaj: 'Stüdyo BFF üzerinden telifsiz ses dosyası üretildi.',
        audioUrl: veri.audioUrl,
        lisans: veri.lisans ?? 'Apache-2.0 / MIT',
      };
    }

    return {
      ok: false,
      durum: 'yedek-aktif',
      httpKodu: 200,
      mesaj: 'BFF yanıtı oynatılabilir ses akışı içermedi; tarayıcı içi WebAudio sentetik moda geçildi.',
    };
  } catch {
    return {
      ok: false,
      durum: 'yedek-aktif',
      mesaj:
        'Stüdyo BFF bağlantısına şu an ulaşılamıyor. Tarayıcı içi WebAudio sentetik önizleme ile sıfır bekleme ile .WAV üretebilirsiniz.',
    };
  } finally {
    window.clearTimeout(zamanAsimi);
    hariciSignal?.removeEventListener('abort', bagla);
  }
}
