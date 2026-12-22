/// <reference lib="webworker" />
/**
 * Tarayıcı İçi Vektör Logo Dönüştürücü Web Worker (ESM · 0 Bayt Sunucu Aktarımı)
 * Motor: wasm_vtracer@0.2.0 (MIT · visioncortex VTracer)
 * Türkçe İ / i Nokta Koruması: filter_speckle varsayılanı kesinlikle 0'dır.
 */

const CDN_ADRESLERI = [
  'https://cdn.jsdelivr.net/npm/wasm_vtracer@0.2.0',
  'https://unpkg.com/wasm_vtracer@0.2.0',
];
const CDN_ZAMAN_ASIMI_MS = 15_000;

export interface VektorAyarlari {
  colorMode: 'color' | 'binary';
  hierarchical: 'stacked' | 'cutout';
  pathSimplifyMode: 'spline' | 'polygon' | 'none';
  filterSpeckle: number;
  colorPrecision: number;
  layerDifference: number;
  cornerThreshold: number;
  lengthThreshold: number;
  maxIterations: number;
  spliceThreshold: number;
  pathPrecision: number;
}

interface YukluVTracer {
  bg: any;
  surum: string;
  kaynak: string;
}

let motorPromise: Promise<YukluVTracer> | null = null;
let islemKuyrugu: Promise<void> = Promise.resolve();

function zamanAsimliPromise<T>(soz: Promise<T>, ms: number, mesaj: string): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const zamanlayici = setTimeout(() => reject(new Error(mesaj)), ms);
    soz.then(
      (deger) => {
        clearTimeout(zamanlayici);
        resolve(deger);
      },
      (hata) => {
        clearTimeout(zamanlayici);
        reject(hata);
      },
    );
  });
}

async function wasmModuluYukle(tabanUrl: string): Promise<YukluVTracer> {
  const bgUrl = `${tabanUrl}/wasm_vtracer_bg.js`;
  const wasmUrl = `${tabanUrl}/wasm_vtracer_bg.wasm`;

  const bg = await zamanAsimliPromise(
    import(/* @vite-ignore */ bgUrl),
    CDN_ZAMAN_ASIMI_MS,
    `CDN modül yüklemesi zaman aşımına uğradı (${tabanUrl})`,
  );

  const controller = new AbortController();
  const fetchTimer = setTimeout(() => controller.abort(), CDN_ZAMAN_ASIMI_MS);
  let yanit: Response;
  try {
    yanit = await fetch(wasmUrl, { signal: controller.signal });
  } finally {
    clearTimeout(fetchTimer);
  }
  if (!yanit.ok) {
    throw new Error(`WASM indirilemedi (${yanit.status}): ${wasmUrl}`);
  }

  const imports = { './wasm_vtracer_bg.js': bg };
  let instance: WebAssembly.Instance;

  if (typeof WebAssembly.instantiateStreaming === 'function') {
    try {
      const sonuc = await WebAssembly.instantiateStreaming(yanit.clone(), imports);
      instance = sonuc.instance;
    } catch {
      const tampon = await yanit.arrayBuffer();
      const sonuc = await WebAssembly.instantiate(tampon, imports);
      instance = sonuc.instance;
    }
  } else {
    const tampon = await yanit.arrayBuffer();
    const sonuc = await WebAssembly.instantiate(tampon, imports);
    instance = sonuc.instance;
  }

  bg.__wbg_set_wasm(instance.exports);
  if (typeof (instance.exports as any).__wbindgen_start === 'function') {
    (instance.exports as any).__wbindgen_start();
  }
  if (typeof bg.init === 'function') {
    bg.init();
  }

  const surum = typeof bg.getVersion === 'function' ? String(bg.getVersion()) : '0.2.0';
  return { bg, surum, kaynak: tabanUrl };
}

async function motoruAl(): Promise<YukluVTracer> {
  if (!motorPromise) {
    motorPromise = (async () => {
      self.postMessage({
        type: 'STATUS',
        stage: 'loading',
        message: 'VTracer MIT WASM motoru yükleniyor (~143 KB)...',
      });

      let sonHata: unknown = null;
      for (const tabanUrl of CDN_ADRESLERI) {
        try {
          const yuklu = await wasmModuluYukle(tabanUrl);
          self.postMessage({
            type: 'READY',
            version: yuklu.surum,
          });
          return yuklu;
        } catch (err) {
          sonHata = err;
        }
      }
      motorPromise = null;
      throw sonHata instanceof Error ? sonHata : new Error('VTracer WASM motoru yüklenemedi.');
    })();
  }
  return motorPromise;
}

function ayarlariSinirla(ham: Partial<VektorAyarlari>): VektorAyarlari {
  const speckle = Number.isFinite(Number(ham.filterSpeckle))
    ? Math.max(0, Math.min(32, Math.round(Number(ham.filterSpeckle))))
    : 0;

  return {
    colorMode: ham.colorMode === 'binary' ? 'binary' : 'color',
    hierarchical: ham.hierarchical === 'cutout' ? 'cutout' : 'stacked',
    pathSimplifyMode:
      ham.pathSimplifyMode === 'polygon' || ham.pathSimplifyMode === 'none'
        ? ham.pathSimplifyMode
        : 'spline',
    filterSpeckle: speckle,
    colorPrecision: Math.max(1, Math.min(8, Math.round(Number(ham.colorPrecision ?? 6)))),
    layerDifference: Math.max(0, Math.min(255, Math.round(Number(ham.layerDifference ?? 16)))),
    cornerThreshold: Math.max(0, Math.min(180, Math.round(Number(ham.cornerThreshold ?? 60)))),
    lengthThreshold: Math.max(1, Math.min(16, Number(ham.lengthThreshold ?? 4.0))),
    maxIterations: Math.max(1, Math.min(30, Math.round(Number(ham.maxIterations ?? 10)))),
    spliceThreshold: Math.max(0, Math.min(180, Math.round(Number(ham.spliceThreshold ?? 45)))),
    pathPrecision: Math.max(0, Math.min(8, Math.round(Number(ham.pathPrecision ?? 2)))),
  };
}

function vektoreDonustur(
  bg: any,
  rgba: Uint8Array,
  width: number,
  height: number,
  ayarlar: VektorAyarlari,
): string {
  const config = new bg.TracerConfig();
  try {
    config.setColorMode(ayarlar.colorMode === 'binary' ? 1 : 0);
    config.setHierarchical(ayarlar.hierarchical === 'cutout' ? 1 : 0);
    config.setPathSimplifyMode(
      ayarlar.pathSimplifyMode === 'polygon' ? 0 : ayarlar.pathSimplifyMode === 'none' ? 2 : 1,
    );
    config.setFilterSpeckle(ayarlar.filterSpeckle);
    config.setColorPrecision(ayarlar.colorPrecision);
    config.setLayerDifference(ayarlar.layerDifference);
    config.setCornerThreshold(ayarlar.cornerThreshold);
    config.setLengthThreshold(ayarlar.lengthThreshold);
    config.setMaxIterations(ayarlar.maxIterations);
    config.setSpliceThreshold(ayarlar.spliceThreshold);
    config.setPathPrecision(ayarlar.pathPrecision);

    return String(bg.convertImageToSvg(rgba, width, height, config));
  } finally {
    if (typeof config.free === 'function') {
      config.free();
    }
  }
}

self.addEventListener('message', (event: MessageEvent) => {
  const veri = event.data;
  if (!veri) return;

  if (veri.type === 'WARMUP') {
    motoruAl().catch((err) => {
      self.postMessage({
        type: 'ERROR',
        id: veri.id || 'warmup',
        message: err instanceof Error ? err.message : String(err),
      });
    });
    return;
  }

  if (veri.type === 'TRACE') {
    islemKuyrugu = islemKuyrugu.then(async () => {
      const id = String(veri.id || '');
      try {
        const baslangic = performance.now();
        const { bg, surum } = await motoruAl();

        self.postMessage({
          type: 'STATUS',
          stage: 'tracing',
          message: 'Pikseller yerel bellekte vektör eğrilerine dönüştürülüyor...',
        });

        const width = Number(veri.width);
        const height = Number(veri.height);
        const rgba =
          veri.rgba instanceof Uint8Array
            ? veri.rgba
            : new Uint8Array(veri.rgbaBuffer || veri.rgba);

        if (!width || !height || rgba.byteLength !== width * height * 4) {
          throw new Error('Piksel tamponu boyutları görselle uyuşmuyor.');
        }

        const ayarlar = ayarlariSinirla(veri.options || {});
        const svg = vektoreDonustur(bg, rgba, width, height, ayarlar);
        const sureMs = Math.round(performance.now() - baslangic);

        self.postMessage({
          type: 'RESULT',
          id,
          svg,
          width,
          height,
          sureMs,
          version: surum,
          filterSpeckle: ayarlar.filterSpeckle,
        });
      } catch (err) {
        self.postMessage({
          type: 'ERROR',
          id,
          message: err instanceof Error ? err.message : 'Vektörleştirme sırasında beklenmeyen hata oluştu.',
        });
      }
    });
  }
});
