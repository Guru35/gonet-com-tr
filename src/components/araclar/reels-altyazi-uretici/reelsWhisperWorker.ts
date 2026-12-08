/// <reference lib="webworker" />
/**
 * Gonet Labs — Reels & Dikey Video Altyazı Tarayıcı İçi Yedek Web Worker
 * Motor: MIT lisanslı onnx-community/whisper-base_timestamped (WebGPU / WASM q8)
 * Kural: Sayfa açılışında otomatik indirme yapılmaz; yalnız kullanıcı yerel modu seçtiğinde
 *        veya BFF yedeği devreye girdiğinde yüklenir. Dış *.hf.space isteği kesinlikle YASAK.
 */

const TRANSFORMERS_CDN =
  'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1/dist/transformers.min.js';

const MODEL_ID = 'onnx-community/whisper-base_timestamped';

type BackendTuru = 'webgpu' | 'wasm';

interface YuklenmisMotor {
  modelId: string;
  transcriber: any;
  backend: BackendTuru;
  dtypeEtiketi: string;
}

const DIL_HARITASI: Record<string, string | undefined> = {
  tr: 'turkish',
  en: 'english',
  de: 'german',
  fr: 'french',
  es: 'spanish',
  ar: 'arabic',
  auto: undefined,
};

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

async function motorYukle(zorlaWasm = false): Promise<YuklenmisMotor> {
  const { pipeline } = await kutuphaneyiGetir();
  const gpu = zorlaWasm ? { uygun: false, f16: false } : await webgpuYeteneginiOku();

  const denenecekler: Array<{
    backend: BackendTuru;
    dtype: Record<string, string>;
    dtypeEtiketi: string;
  }> = gpu.uygun
    ? [
        {
          backend: 'webgpu',
          dtype: gpu.f16
            ? { encoder_model: 'fp16', decoder_model_merged: 'q4f16' }
            : { encoder_model: 'fp32', decoder_model_merged: 'q4' },
          dtypeEtiketi: gpu.f16 ? 'fp16+q4f16' : 'fp32+q4',
        },
        {
          backend: 'wasm',
          dtype: { encoder_model: 'q8', decoder_model_merged: 'q8' },
          dtypeEtiketi: 'q8',
        },
      ]
    : [
        {
          backend: 'wasm',
          dtype: { encoder_model: 'q8', decoder_model_merged: 'q8' },
          dtypeEtiketi: 'q8',
        },
      ];

  let sonHata: unknown = null;

  for (const secenek of denenecekler) {
    try {
      self.postMessage({
        type: 'STATUS',
        stage: 'loading',
        modelId: MODEL_ID,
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

      const transcriber = await pipeline('automatic-speech-recognition', MODEL_ID, {
        device: secenek.backend,
        dtype: secenek.dtype,
        progress_callback,
      });

      return {
        modelId: MODEL_ID,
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
    : new Error('Yerel Whisper tarayıcı modeli yüklenemedi.');
}

async function motoruAl(zorlaWasm = false): Promise<YuklenmisMotor> {
  const anahtar = zorlaWasm ? 'wasm' : 'auto';
  if (!motorOnbellegi.has(anahtar)) {
    motorOnbellegi.set(anahtar, motorYukle(zorlaWasm));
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

function satirlaraVeKelimelereBol(sonuc: any, toplamSureSn: number) {
  const hamChunks: HamChunk[] = Array.isArray(sonuc?.chunks) ? sonuc.chunks : [];
  const satirlar: Array<{
    id: string;
    baslangicSn: number;
    bitisSn: number;
    metin: string;
    kelimeler?: Array<{ metin: string; baslangicSn: number; bitisSn: number }>;
  }> = [];

  // Eğer word-level chunk geldiyse (tekil kısa parçalar) dikey Reels için 4-6 kelimelik satırlara grupla
  const parcalar = hamChunks
    .map((ch) => ({
      metin: typeof ch?.text === 'string' ? ch.text.trim() : '',
      bas: typeof ch?.timestamp?.[0] === 'number' && Number.isFinite(ch.timestamp[0]) ? Math.max(0, ch.timestamp[0]) : null,
      bit: typeof ch?.timestamp?.[1] === 'number' && Number.isFinite(ch.timestamp[1]) ? Math.max(0, ch.timestamp[1]) : null,
    }))
    .filter((p) => p.metin.length > 0);

  const kelimeSeviyesiMi =
    parcalar.length > 1 &&
    parcalar.every((p) => p.metin.split(/\s+/).length <= 2);

  if (kelimeSeviyesiMi) {
    const grupBoyutu = 5;
    for (let i = 0; i < parcalar.length; i += grupBoyutu) {
      const dilim = parcalar.slice(i, i + grupBoyutu);
      const ilkBas = dilim[0].bas ?? (satirlar.length > 0 ? satirlar[satirlar.length - 1].bitisSn : 0);
      const sonParca = dilim[dilim.length - 1];
      const sonBit = sonParca.bit && sonParca.bit > ilkBas ? sonParca.bit : Math.min(toplamSureSn, ilkBas + 2.5);

      const kelimeler = dilim.map((k, kIdx) => {
        const kBas = k.bas ?? ilkBas + ((sonBit - ilkBas) * kIdx) / dilim.length;
        const kBit = k.bit && k.bit > kBas ? k.bit : ilkBas + ((sonBit - ilkBas) * (kIdx + 1)) / dilim.length;
        return {
          metin: k.metin,
          baslangicSn: Number(kBas.toFixed(3)),
          bitisSn: Number(kBit.toFixed(3)),
        };
      });

      satirlar.push({
        id: `satir-${satirlar.length + 1}`,
        baslangicSn: Number(ilkBas.toFixed(3)),
        bitisSn: Number(Math.max(ilkBas + 0.4, sonBit).toFixed(3)),
        metin: dilim.map((k) => k.metin).join(' '),
        kelimeler,
      });
    }
    return satirlar;
  }

  for (let i = 0; i < parcalar.length; i++) {
    const p = parcalar[i];
    const baslangicSn = p.bas ?? 0;
    const varsayilanBit = Math.min(toplamSureSn, baslangicSn + 3);
    const bitisSn =
      p.bit !== null && p.bit > baslangicSn
        ? p.bit
        : varsayilanBit > baslangicSn
          ? varsayilanBit
          : baslangicSn + 1.5;

    satirlar.push({
      id: `satir-${i + 1}`,
      baslangicSn: Number(baslangicSn.toFixed(3)),
      bitisSn: Number(bitisSn.toFixed(3)),
      metin: p.metin,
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
  dil: string;
}) {
  const baslangic = performance.now();
  const sesVerisi = new Float32Array(payload.audioBuffer);

  let motor = await motoruAl(false);
  self.postMessage({
    type: 'STATUS',
    stage: 'transcribing',
    modelId: motor.modelId,
    backend: motor.backend,
    dtype: motor.dtypeEtiketi,
  });

  const dilAdi = DIL_HARITASI[payload.dil];
  const opsiyonlar: Record<string, unknown> = {
    task: 'transcribe',
    return_timestamps: 'word',
    chunk_length_s: 30,
    stride_length_s: 5,
  };
  if (dilAdi) {
    opsiyonlar.language = dilAdi;
  }

  let sonuc: any;
  try {
    sonuc = await motor.transcriber(sesVerisi, opsiyonlar);
  } catch (ilkHata) {
    // Word timestamp desteklenmezse standart segment timestamp veya WASM yedeğine geç
    try {
      sonuc = await motor.transcriber(sesVerisi, { ...opsiyonlar, return_timestamps: true });
    } catch {
      if (motor.backend === 'webgpu') {
        motor = await motoruAl(true);
        self.postMessage({
          type: 'STATUS',
          stage: 'transcribing',
          modelId: motor.modelId,
          backend: motor.backend,
          dtype: motor.dtypeEtiketi,
        });
        sonuc = await motor.transcriber(sesVerisi, { ...opsiyonlar, return_timestamps: true });
      } else {
        throw ilkHata;
      }
    }
  }

  const satirlar = satirlaraVeKelimelereBol(sonuc, payload.durationSec);
  const sureMs = Math.round(performance.now() - baslangic);

  self.postMessage({
    type: 'RESULT',
    id: payload.id,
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
        dil: String(veri.dil || 'tr'),
      });
    } catch (hata) {
      self.postMessage({
        type: 'ERROR',
        id: String(veri.id || '0'),
        message:
          hata instanceof Error
            ? hata.message
            : 'Tarayıcı içi yerel altyazı çıkarımı sırasında beklenmeyen bir hata oluştu.',
      });
    }
  });
});
