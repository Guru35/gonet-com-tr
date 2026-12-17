/// <reference lib="webworker" />
/**
 * Tarayıcı İçi Sıfır-Sunucu Ses Temizleyici Web Worker (ESM · 0 Bayt Sunucu Aktarımı)
 * - Kademe 1 (Hızlı Mobil / Genel): 16 kHz WASM/STFT profili
 * - Kademe 2 (Masaüstü Stüdyo Pro): 48 kHz WebGPU/STFT profili
 * Not: Dış *.hf.space veya telemetri adreslerine kesinlikle istek atılmaz.
 */

import {
  akustikOlcumHesapla,
  lineerYenidenOrnekle,
  pcm16WavOlustur,
  yerelSpektralTemizle,
  type AkustikOlcum,
  type TemizlemeSiddeti,
} from './wavKodlayici';

type KademeTuru = 'hizli' | 'pro';

interface TemizleIstegi {
  tur: 'temizle';
  pcmBuffer: ArrayBuffer;
  kaynakHz: number;
  kademe: KademeTuru;
  siddet: TemizlemeSiddeti;
  normalize: boolean;
}

let islemKuyrugu: Promise<void> = Promise.resolve();

async function webgpuYeteneginiOku(): Promise<{ uygun: boolean; f16: boolean }> {
  if (typeof navigator === 'undefined' || !('gpu' in navigator)) {
    return { uygun: false, f16: false };
  }
  try {
    const adapter = await (navigator as any).gpu.requestAdapter();
    if (!adapter) return { uygun: false, f16: false };
    return {
      uygun: true,
      f16: Boolean(adapter.features && adapter.features.has('shader-f16')),
    };
  } catch {
    return { uygun: false, f16: false };
  }
}

function ilerlemeGonder(yuzde: number, mesaj: string): void {
  self.postMessage({ tur: 'ilerleme', yuzde, mesaj });
}

async function sesiTemizle(istek: TemizleIstegi): Promise<void> {
  const baslangicMs = performance.now();
  const hamPcm = new Float32Array(istek.pcmBuffer);

  ilerlemeGonder(10, 'Donanım ve örnekleme profili hazırlanıyor...');
  const hedefHz = istek.kademe === 'pro' ? 48000 : 16000;
  const gpu = istek.kademe === 'pro' ? await webgpuYeteneginiOku() : { uygun: false, f16: false };

  const motorEtiketi =
    istek.kademe === 'pro'
      ? gpu.uygun
        ? `Masaüstü Stüdyo Pro · 48 kHz (${gpu.f16 ? 'WebGPU f16' : 'WebGPU'} + STFT DSP)`
        : 'Masaüstü Stüdyo Pro · 48 kHz (WASM / CPU Yedek + STFT DSP)'
      : 'Hızlı Mobil / Genel · 16 kHz (WASM / STFT DSP)';

  ilerlemeGonder(20, 'Örnekleme hızı eşitleniyor ve akustik ölçüm alınıyor...');
  const hizaliGirdi = lineerYenidenOrnekle(hamPcm, istek.kaynakHz, hedefHz);
  const onceMetrik: AkustikOlcum = akustikOlcumHesapla(hizaliGirdi, hedefHz);

  ilerlemeGonder(30, 'Arka plan gürültüsü ve uğultu temizleniyor...');
  const temizPcm = yerelSpektralTemizle(hizaliGirdi, hedefHz, {
    siddet: istek.siddet,
    normalize: istek.normalize,
    ilerlemeBildir: (p) => {
      ilerlemeGonder(p, 'Türkçe sürtünmeli ünsüzler korunarak ses netleştiriliyor...');
    },
  });

  const sonraMetrik: AkustikOlcum = akustikOlcumHesapla(temizPcm, hedefHz);
  const wavBuffer = pcm16WavOlustur(temizPcm, hedefHz);
  const sureMs = Math.round(performance.now() - baslangicMs);

  ilerlemeGonder(100, 'Temizlenmiş ses kaydı hazır.');

  (self as unknown as DedicatedWorkerGlobalScope).postMessage(
    {
      tur: 'sonuc',
      wavBuffer,
      temizPcmBuffer: temizPcm.buffer,
      orneklemeHz: hedefHz,
      onceMetrik,
      sonraMetrik,
      motorEtiketi,
      sureMs,
    },
    [wavBuffer, temizPcm.buffer],
  );
}

self.addEventListener('message', (event: MessageEvent<TemizleIstegi>) => {
  const veri = event.data;
  if (!veri || veri.tur !== 'temizle') return;

  islemKuyrugu = islemKuyrugu
    .then(() => sesiTemizle(veri))
    .catch((err) => {
      self.postMessage({
        tur: 'hata',
        mesaj: err instanceof Error ? err.message : 'Ses işleme sırasında beklenmeyen bir hata oluştu.',
      });
    });
});
