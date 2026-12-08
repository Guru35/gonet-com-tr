/// <reference lib="webworker" />
/**
 * Tarayıcı İçi Ürün Arka Plan Silici Web Worker (ESM · 0 Bayt Sunucu Aktarımı)
 * Motor: Xenova/modnet (Apache-2.0) — @huggingface/transformers ESM CDN
 * Not: Ticari kısıtlı RMBG-1.4 / RMBG-2.0 modelleri kesinlikle kullanılmaz.
 */

const TRANSFORMERS_CDN =
  'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1/dist/transformers.min.js';
const MODEL_ID = 'Xenova/modnet';

type BackendTuru = 'webgpu' | 'wasm';

interface YuklenmisMotor {
  AutoModel: any;
  AutoProcessor: any;
  RawImage: any;
  model: any;
  processor: any;
  backend: BackendTuru;
  dtype: string;
}

let kutuphanePromise: Promise<any> | null = null;
let motorPromise: Promise<YuklenmisMotor> | null = null;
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
  const { AutoModel, AutoProcessor, RawImage } = await kutuphaneyiGetir();
  const gpu = zorlaWasm ? { uygun: false, f16: false } : await webgpuYeteneginiOku();

  const denenecekler: Array<{ backend: BackendTuru; dtype: string }> = gpu.uygun
    ? [
        { backend: 'webgpu', dtype: gpu.f16 ? 'fp16' : 'fp32' },
        { backend: 'wasm', dtype: 'q8' },
      ]
    : [{ backend: 'wasm', dtype: 'q8' }];

  let sonHata: unknown = null;

  for (const secenek of denenecekler) {
    try {
      self.postMessage({
        type: 'STATUS',
        stage: 'loading',
        backend: secenek.backend,
        dtype: secenek.dtype,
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

      const [model, processor] = await Promise.all([
        AutoModel.from_pretrained(MODEL_ID, {
          device: secenek.backend,
          dtype: secenek.dtype,
          progress_callback,
        }),
        AutoProcessor.from_pretrained(MODEL_ID, {
          progress_callback,
        }),
      ]);

      return {
        AutoModel,
        AutoProcessor,
        RawImage,
        model,
        processor,
        backend: secenek.backend,
        dtype: secenek.dtype,
      };
    } catch (hata) {
      sonHata = hata;
    }
  }

  throw sonHata instanceof Error
    ? sonHata
    : new Error('Tarayıcı modeli yüklenemedi.');
}

async function motoruAl(zorlaWasm = false): Promise<YuklenmisMotor> {
  if (zorlaWasm || !motorPromise) {
    motorPromise = motorYukle(zorlaWasm);
  }
  try {
    return await motorPromise;
  } catch (err) {
    motorPromise = null;
    throw err;
  }
}

async function gorseliIsle(id: string, blob: Blob) {
  const baslangic = performance.now();

  let motor = await motoruAl(false);
  self.postMessage({
    type: 'STATUS',
    stage: 'inferring',
    backend: motor.backend,
    dtype: motor.dtype,
  });

  const kaynakGorsel = await motor.RawImage.fromBlob(blob);
  const { width, height } = kaynakGorsel;

  let cikis: any;
  try {
    const { pixel_values } = await motor.processor(kaynakGorsel);
    cikis = await motor.model({ input: pixel_values });
  } catch (gpuHatasi) {
    if (motor.backend === 'webgpu') {
      motor = await motoruAl(true);
      self.postMessage({
        type: 'STATUS',
        stage: 'inferring',
        backend: motor.backend,
        dtype: motor.dtype,
      });
      const { pixel_values } = await motor.processor(kaynakGorsel);
      cikis = await motor.model({ input: pixel_values });
    } else {
      throw gpuHatasi;
    }
  }

  const maskTensor = cikis?.output?.[0] ?? Object.values(cikis || {})[0];
  if (!maskTensor) {
    throw new Error('Model maske çıktısı üretemedi.');
  }

  const maskeGorsel = await motor.RawImage.fromTensor(
    maskTensor.mul(255).to('uint8')
  ).resize(width, height);

  const rgbaGorsel = kaynakGorsel.channels === 4 ? kaynakGorsel : kaynakGorsel.rgba();
  const ciktiPiksel = new Uint8ClampedArray(width * height * 4);
  ciktiPiksel.set(rgbaGorsel.data);

  const alfaVeri = maskeGorsel.data;
  const pikselSayisi = width * height;
  for (let i = 0; i < pikselSayisi; i++) {
    const orijinalAlfa = ciktiPiksel[i * 4 + 3];
    const yeniAlfa = alfaVeri[i];
    ciktiPiksel[i * 4 + 3] = Math.round((orijinalAlfa * yeniAlfa) / 255);
  }

  const sureMs = Math.round(performance.now() - baslangic);

  self.postMessage(
    {
      type: 'RESULT',
      id,
      width,
      height,
      backend: motor.backend,
      dtype: motor.dtype,
      durationMs: sureMs,
      rgbaBuffer: ciktiPiksel.buffer,
    },
    [ciktiPiksel.buffer]
  );
}

self.addEventListener('message', (event: MessageEvent) => {
  const veri = event.data;
  if (!veri || veri.type !== 'PROCESS' || !veri.blob) return;

  islemKuyrugu = islemKuyrugu.then(async () => {
    try {
      await gorseliIsle(String(veri.id || '0'), veri.blob as Blob);
    } catch (hata) {
      self.postMessage({
        type: 'ERROR',
        id: String(veri.id || '0'),
        message:
          hata instanceof Error
            ? hata.message
            : 'Arka plan silme sırasında beklenmeyen bir hata oluştu.',
      });
    }
  });
});
