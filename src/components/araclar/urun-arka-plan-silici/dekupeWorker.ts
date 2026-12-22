/// <reference lib="webworker" />
/**
 * Tarayıcı İçi Ürün Arka Plan Silici Web Worker (ESM · 0 Bayt Sunucu Aktarımı)
 * Motor: Xenova/modnet (Apache-2.0) — @huggingface/transformers ESM CDN
 * Not: Ticari kısıtlı RMBG-1.4 / RMBG-2.0 modelleri kesinlikle kullanılmaz.
 */

const TRANSFORMERS_CDN =
  'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1/dist/transformers.min.js';
const MODEL_ID = 'Xenova/modnet';
const MAKS_DOSYA_BAYT = 20 * 1024 * 1024;
const MAKS_PIKSEL = 16_777_216; // 4096 x 4096 tavan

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

function kaynakDispose(nesne: any) {
  if (!nesne || typeof nesne !== 'object') return;
  try {
    if (typeof nesne.dispose === 'function') nesne.dispose();
  } catch {
    // Serbest bırakma sırasında oluşan ikincil hataları yut
  }
}

async function motoruTemizle() {
  if (!motorPromise) return;
  try {
    const motor = await motorPromise;
    kaynakDispose(motor.model);
    kaynakDispose(motor.processor);
  } catch {
    // Yüklenememiş motor için ek işlem gerekmez
  } finally {
    motorPromise = null;
  }
}

async function gorseliIsle(id: string, blob: Blob) {
  const baslangic = performance.now();

  if (blob.size > MAKS_DOSYA_BAYT) {
    throw new Error('Görsel boyutu 20 MB sınırını aşıyor. Lütfen daha küçük bir dosya seçin.');
  }

  let motor = await motoruAl(false);
  self.postMessage({
    type: 'STATUS',
    stage: 'inferring',
    backend: motor.backend,
    dtype: motor.dtype,
  });

  const kaynakGorsel = await motor.RawImage.fromBlob(blob);
  const { width, height } = kaynakGorsel;
  if (!width || !height || width * height > MAKS_PIKSEL) {
    kaynakDispose(kaynakGorsel);
    throw new Error('Görsel çözünürlüğü güvenli 16 megapiksel (4096×4096) sınırını aşıyor.');
  }

  let cikis: any = null;
  let maskTensor: any = null;
  let maskeGorsel: any = null;
  let rgbaGorsel: any = null;
  let pixelValues: any = null;

  try {
    try {
      const girdi = await motor.processor(kaynakGorsel);
      pixelValues = girdi?.pixel_values ?? null;
      cikis = await motor.model({ input: pixelValues });
    } catch (gpuHatasi) {
      if (motor.backend === 'webgpu') {
        kaynakDispose(pixelValues);
        pixelValues = null;
        await motoruTemizle();
        motor = await motoruAl(true);
        self.postMessage({
          type: 'STATUS',
          stage: 'inferring',
          backend: motor.backend,
          dtype: motor.dtype,
        });
        const girdi = await motor.processor(kaynakGorsel);
        pixelValues = girdi?.pixel_values ?? null;
        cikis = await motor.model({ input: pixelValues });
      } else {
        throw gpuHatasi;
      }
    }

    maskTensor = cikis?.output?.[0] ?? Object.values(cikis || {})[0];
    if (!maskTensor) {
      throw new Error('Model maske çıktısı üretemedi.');
    }

    const olceklenmis = maskTensor.mul(255).to('uint8');
    try {
      const hamMaske = await motor.RawImage.fromTensor(olceklenmis);
      maskeGorsel = await hamMaske.resize(width, height);
      if (hamMaske !== maskeGorsel) kaynakDispose(hamMaske);
    } finally {
      kaynakDispose(olceklenmis);
    }

    rgbaGorsel =
      kaynakGorsel.channels === 4
        ? kaynakGorsel
        : kaynakGorsel.channels === 1 && typeof kaynakGorsel.rgba === 'function'
          ? kaynakGorsel.rgba()
          : kaynakGorsel.rgba();

    const ciktiPiksel = new Uint8ClampedArray(width * height * 4);
    ciktiPiksel.set(rgbaGorsel.data);

    const alfaVeri = maskeGorsel.data;
    const maskeKanal = Number(maskeGorsel.channels) > 0 ? Number(maskeGorsel.channels) : 1;
    const pikselSayisi = width * height;
    for (let i = 0; i < pikselSayisi; i++) {
      const orijinalAlfa = ciktiPiksel[i * 4 + 3];
      const yeniAlfa = maskeKanal === 1 ? alfaVeri[i] : alfaVeri[i * maskeKanal];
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
  } finally {
    if (rgbaGorsel && rgbaGorsel !== kaynakGorsel) kaynakDispose(rgbaGorsel);
    kaynakDispose(maskeGorsel);
    kaynakDispose(maskTensor);
    kaynakDispose(pixelValues);
    if (cikis && typeof cikis === 'object') {
      for (const deger of Object.values(cikis)) {
        if (deger !== maskTensor) kaynakDispose(deger);
      }
    }
    kaynakDispose(kaynakGorsel);
  }
}

self.addEventListener('message', (event: MessageEvent) => {
  const veri = event.data;
  if (!veri) return;

  if (veri.type === 'DISPOSE') {
    islemKuyrugu = islemKuyrugu.then(async () => {
      await motoruTemizle();
      self.postMessage({ type: 'DISPOSED' });
    });
    return;
  }

  if (veri.type !== 'PROCESS' || !veri.blob) return;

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
