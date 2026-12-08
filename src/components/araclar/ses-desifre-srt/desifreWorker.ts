/// <reference lib="webworker" />
/**
 * Tarayıcı İçi Ses Deşifre ve SRT Altyazı Web Worker (ESM · 0 Bayt Sunucu Aktarımı)
 * Motorlar:
 *   - Hızlı Kademe: onnx-community/whisper-base_timestamped (MIT / Apache-2.0)
 *   - Pro Kademe: onnx-community/whisper-large-v3-turbo (MIT / Apache-2.0)
 * Not: Dış *.hf.space adreslerine kesinlikle istek atılmaz.
 */

const TRANSFORMERS_CDN =
  'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1/dist/transformers.min.js';

type KademeTuru = 'hizli' | 'pro';
type BackendTuru = 'webgpu' | 'wasm';

interface ModelYapilandirmasi {
  modelId: string;
  etiket: string;
  webgpuF16Dtype: Record<string, string>;
  webgpuF32Dtype: Record<string, string>;
  wasmDtype: Record<string, string>;
}

const MODEL_HARITASI: Record<KademeTuru, ModelYapilandirmasi> = {
  hizli: {
    modelId: 'onnx-community/whisper-base_timestamped',
    etiket: 'whisper-base_timestamped',
    webgpuF16Dtype: { encoder_model: 'fp16', decoder_model_merged: 'q4f16' },
    webgpuF32Dtype: { encoder_model: 'fp32', decoder_model_merged: 'q4' },
    wasmDtype: { encoder_model: 'q8', decoder_model_merged: 'q8' },
  },
  pro: {
    modelId: 'onnx-community/whisper-large-v3-turbo',
    etiket: 'whisper-large-v3-turbo',
    webgpuF16Dtype: { encoder_model: 'fp16', decoder_model_merged: 'q4f16' },
    webgpuF32Dtype: { encoder_model: 'fp32', decoder_model_merged: 'q4' },
    wasmDtype: { encoder_model: 'q8', decoder_model_merged: 'q8' },
  },
};

const DIL_HARITASI: Record<string, string | undefined> = {
  tr: 'turkish',
  en: 'english',
  de: 'german',
  fr: 'french',
  es: 'spanish',
  ar: 'arabic',
  auto: undefined,
};

interface YuklenmisMotor {
  kademe: KademeTuru;
  modelId: string;
  transcriber: any;
  backend: BackendTuru;
  dtypeEtiketi: string;
}

let kutuphanePromise: Promise<any> | null = null;
const motorOnbellegi = new Map<string, Promise<YuklenmisMotor>>();
let islemKuyrugu: Promise<void> = Promise.resolve();

async function kutuphaneyiGetir() {
  if (!kutuphanePromise) {
    kutuphanePromise = import(/* @vite-ignore */ TRANSFORMERS_CDN).then((mod) => {
      if (mod?.env) {
        mod.env.allowLocalModels = false;
        mod.env.useBrowserCache = true;
      }
      return mod;
    });
  }
  return kutuphanePromise;
}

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

async function motorYukle(kademe: KademeTuru, zorlaWasm = false): Promise<YuklenmisMotor> {
  const { pipeline } = await kutuphaneyiGetir();
  const ayar = MODEL_HARITASI[kademe];
  const gpu = zorlaWasm ? { uygun: false, f16: false } : await webgpuYeteneginiOku();

  const denenecekler: Array<{
    backend: BackendTuru;
    dtype: Record<string, string>;
    dtypeEtiketi: string;
  }> = gpu.uygun
    ? [
        {
          backend: 'webgpu',
          dtype: gpu.f16 ? ayar.webgpuF16Dtype : ayar.webgpuF32Dtype,
          dtypeEtiketi: gpu.f16 ? 'fp16+q4f16' : 'fp32+q4',
        },
        {
          backend: 'wasm',
          dtype: ayar.wasmDtype,
          dtypeEtiketi: 'q8',
        },
      ]
    : [
        {
          backend: 'wasm',
          dtype: ayar.wasmDtype,
          dtypeEtiketi: 'q8',
        },
      ];

  let sonHata: unknown = null;

  for (const secenek of denenecekler) {
    try {
      self.postMessage({
        type: 'STATUS',
        stage: 'loading',
        kademe,
        modelId: ayar.modelId,
        backend: secenek.backend,
        dtype: secenek.dtypeEtiketi,
      });

      const progress_callback = (bilgi: any) => {
        if (!bilgi) return;
        self.postMessage({
          type: 'PROGRESS',
          status: bilgi.status || 'progress',
          file: bilgi.file || '',
          progress: typeof bilgi.progress === 'number' ? bilgi.progress : null,
          loaded: typeof bilgi.loaded === 'number' ? bilgi.loaded : null,
          total: typeof bilgi.total === 'number' ? bilgi.total : null,
        });
      };

      const transcriber = await pipeline('automatic-speech-recognition', ayar.modelId, {
        device: secenek.backend,
        dtype: secenek.dtype,
        progress_callback,
      });

      return {
        kademe,
        modelId: ayar.modelId,
        transcriber,
        backend: secenek.backend,
        dtypeEtiketi: secenek.dtypeEtiketi,
      };
    } catch (hata) {
      sonHata = hata;
    }
  }

  throw sonHata instanceof Error
    ? sonHata
    : new Error('Whisper tarayıcı modeli yüklenemedi.');
}

async function motoruAl(kademe: KademeTuru, zorlaWasm = false): Promise<YuklenmisMotor> {
  const anahtar = `${kademe}:${zorlaWasm ? 'wasm' : 'auto'}`;
  if (!motorOnbellegi.has(anahtar)) {
    motorOnbellegi.set(anahtar, motorYukle(kademe, zorlaWasm));
  }
  try {
    return await motorOnbellegi.get(anahtar)!;
  } catch (err) {
    motorOnbellegi.delete(anahtar);
    throw err;
  }
}

interface HamChunk {
  text?: string;
  timestamp?: [number | null, number | null];
}

function satirlaraDonustur(sonuc: any, toplamSureSn: number) {
  const chunks: HamChunk[] = Array.isArray(sonuc?.chunks) ? sonuc.chunks : [];
  const satirlar: Array<{ id: string; baslangicSn: number; bitisSn: number; metin: string }> = [];

  for (let i = 0; i < chunks.length; i++) {
    const ch = chunks[i];
    const metin = typeof ch?.text === 'string' ? ch.text.trim() : '';
    if (!metin) continue;
    const hamBas = ch.timestamp?.[0];
    const hamBit = ch.timestamp?.[1];
    const baslangicSn = typeof hamBas === 'number' && Number.isFinite(hamBas) ? Math.max(0, hamBas) : 0;
    const varsayilanBit = Math.min(toplamSureSn, baslangicSn + 3);
    const bitisSn =
      typeof hamBit === 'number' && Number.isFinite(hamBit) && hamBit > baslangicSn
        ? hamBit
        : varsayilanBit > baslangicSn
          ? varsayilanBit
          : baslangicSn + 1.5;

    satirlar.push({
      id: `satir-${i + 1}`,
      baslangicSn: Number(baslangicSn.toFixed(3)),
      bitisSn: Number(bitisSn.toFixed(3)),
      metin,
    });
  }

  if (satirlar.length === 0 && typeof sonuc?.text === 'string' && sonuc.text.trim().length > 0) {
    satirlar.push({
      id: 'satir-1',
      baslangicSn: 0,
      bitisSn: Number(Math.max(1.5, toplamSureSn).toFixed(3)),
      metin: sonuc.text.trim(),
    });
  }

  return satirlar;
}

async function sesiDesifreEt(payload: {
  id: string;
  audioBuffer: ArrayBuffer;
  sampleRate: number;
  durationSec: number;
  kademe: KademeTuru;
  dil: string;
}) {
  const baslangic = performance.now();
  const sesVerisi = new Float32Array(payload.audioBuffer);

  let motor = await motoruAl(payload.kademe, false);
  self.postMessage({
    type: 'STATUS',
    stage: 'transcribing',
    kademe: motor.kademe,
    modelId: motor.modelId,
    backend: motor.backend,
    dtype: motor.dtypeEtiketi,
  });

  const dilAdi = DIL_HARITASI[payload.dil];
  const opsiyonlar: Record<string, unknown> = {
    task: 'transcribe',
    return_timestamps: true,
    chunk_length_s: 30,
    stride_length_s: 5,
  };
  if (dilAdi) {
    opsiyonlar.language = dilAdi;
  }

  let sonuc: any;
  try {
    sonuc = await motor.transcriber(sesVerisi, opsiyonlar);
  } catch (gpuHatasi) {
    if (motor.backend === 'webgpu') {
      motor = await motoruAl(payload.kademe, true);
      self.postMessage({
        type: 'STATUS',
        stage: 'transcribing',
        kademe: motor.kademe,
        modelId: motor.modelId,
        backend: motor.backend,
        dtype: motor.dtypeEtiketi,
      });
      sonuc = await motor.transcriber(sesVerisi, opsiyonlar);
    } else {
      throw gpuHatasi;
    }
  }

  const satirlar = satirlaraDonustur(sonuc, payload.durationSec);
  const sureMs = Math.round(performance.now() - baslangic);

  self.postMessage({
    type: 'RESULT',
    id: payload.id,
    kademe: motor.kademe,
    modelId: motor.modelId,
    backend: motor.backend,
    dtype: motor.dtypeEtiketi,
    durationMs: sureMs,
    audioDurationSec: payload.durationSec,
    satirlar,
    tamMetin: typeof sonuc?.text === 'string' ? sonuc.text.trim() : '',
  });
}

self.addEventListener('message', (event: MessageEvent) => {
  const veri = event.data;
  if (!veri || veri.type !== 'TRANSCRIBE' || !veri.audioBuffer) return;

  islemKuyrugu = islemKuyrugu.then(async () => {
    try {
      await sesiDesifreEt({
        id: String(veri.id || '0'),
        audioBuffer: veri.audioBuffer as ArrayBuffer,
        sampleRate: Number(veri.sampleRate || 16000),
        durationSec: Number(veri.durationSec || 0),
        kademe: veri.kademe === 'pro' ? 'pro' : 'hizli',
        dil: String(veri.dil || 'tr'),
      });
    } catch (hata) {
      self.postMessage({
        type: 'ERROR',
        id: String(veri.id || '0'),
        message:
          hata instanceof Error
            ? hata.message
            : 'Tarayıcı içi ses deşifre sırasında beklenmeyen bir hata oluştu.',
      });
    }
  });
});
