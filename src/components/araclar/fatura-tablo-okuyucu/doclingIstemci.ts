import { normalizeBffResponse, parseDoclingOutput, type FaturaBelgesi } from './faturaVeri';

export const MODEL_KIMLIGI = 'onnx-community/granite-docling-258M-ONNX';
export const TRANSFORMERS_ESM_URL = 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3/+esm';
export const BFF_UC_NOKTASI = '/api/araclar/tablo-oku';
/** Operatör kararı A2: Canlıda /api/araclar/* henüz aktif olmadığından sunucu modu pasif tutulur. */
export const BFF_MODU_AKTIF = false;
const MAKS_DOSYA_BAYT = 20 * 1024 * 1024;
const MAKS_PIKSEL = 16_777_216;

export interface WebGpuDurumu {
  destekli: boolean;
  f16Destekli: boolean;
  neden: string;
}

export interface IlerlemeBilgisi {
  durumMesaji: string;
  yuzde?: number;
  belirsiz?: boolean;
}

type YuklenenModel = {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  processor: any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  model: any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  RawImage: any;
  backend: 'webgpu' | 'wasm';
  dtype: 'fp16' | 'q8';
};

let yuklenenModelPromise: Promise<YuklenenModel> | null = null;
let gpuHazirlananAdapter = false;

function kaynakDispose(nesne: unknown) {
  if (!nesne || typeof nesne !== 'object') return;
  const aday = nesne as { dispose?: () => void };
  try {
    if (typeof aday.dispose === 'function') aday.dispose();
  } catch {
    // Temizleme hatası asıl hata mesajını ezmemeli
  }
}

export async function doclingModelDispose(): Promise<void> {
  if (!yuklenenModelPromise) return;
  try {
    const yuklu = await yuklenenModelPromise;
    kaynakDispose(yuklu.model);
    kaynakDispose(yuklu.processor);
  } catch {
    // Model yüklemesi başarısız olmuşsa sessiz geç
  } finally {
    yuklenenModelPromise = null;
  }
}

/**
 * Sayfa açılışında ağ trafiği üretmeden yalnızca donanım/WebGPU yeteneğini kontrol eder.
 */
export async function webgpuDurumunuDenetle(): Promise<WebGpuDurumu> {
  if (typeof navigator === 'undefined' || !('gpu' in navigator) || !navigator.gpu) {
    return {
      destekli: false,
      f16Destekli: false,
      neden:
        'Tarayıcınızda WebGPU arayüzü bulunmuyor. Güncel Chrome/Edge/Safari kullanabilir veya Gonet sunucu yedeğiyle (BFF) belge okuyabilirsiniz.',
    };
  }

  try {
    const adapter = await navigator.gpu.requestAdapter();
    if (!adapter) {
      return {
        destekli: false,
        f16Destekli: false,
        neden:
          'Cihazınızda kullanılabilir bir WebGPU grafik bağdaştırıcısı bulunamadı. Gonet sunucu yedeğiyle (BFF) devam edebilirsiniz.',
      };
    }

    const f16Destekli = Boolean(adapter.features?.has('shader-f16'));
    const device = await adapter.requestDevice({
      requiredFeatures: f16Destekli ? ['shader-f16'] : [],
    });

    // Yetenek doğrulandıktan sonra test cihazını serbest bırak
    device.destroy();
    gpuHazirlananAdapter = true;

    return {
      destekli: true,
      f16Destekli,
      neden: f16Destekli
        ? 'WebGPU ve shader-f16 hazır. Model (~609 MiB, fp16) yalnızca siz başlattığınızda indirilir.'
        : 'WebGPU bağdaştırıcısı hazır (standart fp16 bellek profili). Model yalnızca siz başlattığınızda indirilir.',
    };
  } catch {
    return {
      destekli: false,
      f16Destekli: false,
      neden:
        'WebGPU cihazı başlatılamadı veya tarayıcı politikasıyla kısıtlandı. Gonet sunucu yedeğini (BFF) kullanabilirsiniz.',
    };
  }
}

async function modelYukle(
  ilerleme: (bilgi: IlerlemeBilgisi) => void,
  zorlaWasm = false,
): Promise<YuklenenModel> {
  ilerleme({
    durumMesaji: 'Tarayıcı yapay zekâ çalışma zamanı (@huggingface/transformers) yükleniyor...',
    belirsiz: true,
  });

  // Vite dışındaki resmi ESM modülünü yalnızca kullanıcı başlattığında dinamik yükle
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const tf: any = await import(/* @vite-ignore */ TRANSFORMERS_ESM_URL);
  if (tf?.env) {
    tf.env.allowLocalModels = false;
    tf.env.useBrowserCache = true;
  }

  const dosyaIlerlemesi = new Map<string, number>();

  const progress_callback = (olay: {
    status?: string;
    file?: string;
    progress?: number;
    loaded?: number;
    total?: number;
  }) => {
    if (!olay) return;
    if (olay.status === 'progress' && typeof olay.progress === 'number') {
      const dosyaAdi = olay.file ? String(olay.file).split('/').pop() || 'ağırlıklar' : 'ağırlıklar';
      dosyaIlerlemesi.set(dosyaAdi, olay.progress);
      let toplam = 0;
      for (const p of dosyaIlerlemesi.values()) toplam += p;
      const ortalama = Math.min(99, Math.round(toplam / Math.max(1, dosyaIlerlemesi.size)));
      ilerleme({
        durumMesaji: `Model indiriliyor (${MODEL_KIMLIGI}): %${ortalama} — ${dosyaAdi}`,
        yuzde: ortalama,
        belirsiz: false,
      });
    } else if (olay.status === 'ready') {
      ilerleme({
        durumMesaji: 'Model ağırlıkları tarayıcı belleğine hazırlanıyor...',
        yuzde: 95,
        belirsiz: false,
      });
    }
  };

  const processor = await tf.AutoProcessor.from_pretrained(MODEL_KIMLIGI, {
    progress_callback,
  });

  const ModelSinifi = tf.AutoModelForImageTextToText ?? tf.AutoModelForVision2Seq;
  if (!ModelSinifi) {
    kaynakDispose(processor);
    throw new Error('Transformers.js içinde görüntü-metin model sınıfı bulunamadı.');
  }

  const profiller: Array<{ backend: 'webgpu' | 'wasm'; dtype: 'fp16' | 'q8' }> = zorlaWasm
    ? [{ backend: 'wasm', dtype: 'q8' }]
    : [
        { backend: 'webgpu', dtype: 'fp16' },
        { backend: 'wasm', dtype: 'q8' },
      ];

  let sonHata: unknown = null;
  for (const profil of profiller) {
    try {
      ilerleme({
        durumMesaji:
          profil.backend === 'webgpu'
            ? `${MODEL_KIMLIGI} (WebGPU fp16, ~609 MiB) hazırlanıyor...`
            : `${MODEL_KIMLIGI} (WASM q8 yedeği) hazırlanıyor...`,
        yuzde: 5,
        belirsiz: false,
      });
      const model = await ModelSinifi.from_pretrained(MODEL_KIMLIGI, {
        dtype: profil.dtype,
        device: profil.backend,
        progress_callback,
      });
      return {
        processor,
        model,
        RawImage: tf.RawImage,
        backend: profil.backend,
        dtype: profil.dtype,
      };
    } catch (hata) {
      sonHata = hata;
    }
  }

  kaynakDispose(processor);
  throw sonHata instanceof Error ? sonHata : new Error('Model WebGPU ve WASM ile yüklenemedi.');
}

/**
 * Seçilen görsel faturayı cihaz içi WebGPU (uygun değilse WASM q8 yedeği) ile okur.
 */
export async function webgpuIleBelgeOku(
  dosya: File,
  ilerleme: (bilgi: IlerlemeBilgisi) => void,
): Promise<FaturaBelgesi> {
  if (dosya.size > MAKS_DOSYA_BAYT) {
    throw new Error('Belge boyutu 20 MB sınırını aşıyor. Lütfen daha küçük bir dosya seçin.');
  }

  if (dosya.type === 'application/pdf' || dosya.name.toLowerCase().endsWith('.pdf')) {
    throw new Error(
      'Tarayıcı içi yerel mod PNG, JPG veya WebP fatura görselleriyle çalışır. PDF dosyaları için sayfa görüntüsü yükleyebilirsiniz.',
    );
  }

  let zorlaWasm = false;
  if (!gpuHazirlananAdapter) {
    const durum = await webgpuDurumunuDenetle();
    if (!durum.destekli) {
      zorlaWasm = true;
    }
  }

  let hamGorsel: unknown = null;
  let gorsel: unknown = null;
  let girdiler: Record<string, unknown> | null = null;
  let ciktilar: unknown = null;
  let uretilenTokenlar: unknown = null;

  try {
    yuklenenModelPromise ??= modelYukle(ilerleme, zorlaWasm);
    let yuklu = await yuklenenModelPromise;

    ilerleme({
      durumMesaji: `Belge görseli cihaz belleğinde okunuyor (${yuklu.backend}/${yuklu.dtype})...`,
      belirsiz: true,
    });

    hamGorsel = await yuklu.RawImage.fromBlob(dosya);
    const ham = hamGorsel as { width?: number; height?: number; channels?: number; rgb?: () => unknown };
    if (!ham.width || !ham.height || ham.width * ham.height > MAKS_PIKSEL) {
      throw new Error('Belge görseli güvenli 16 megapiksel (4096×4096) sınırını aşıyor.');
    }
    // Tek kanallı (gri ton) görselleri model için RGB'ye normalize et
    gorsel = ham.channels === 1 && typeof ham.rgb === 'function' ? ham.rgb() : hamGorsel;

    const mesajlar = [
      {
        role: 'user',
        content: [
          { type: 'image' },
          { type: 'text', text: 'Convert this page to docling.' },
        ],
      },
    ];

    const metinIstemi = yuklu.processor.apply_chat_template(mesajlar, {
      add_generation_prompt: true,
    });
    girdiler = await yuklu.processor(metinIstemi, [gorsel], {
      do_image_splitting: true,
    });

    try {
      ciktilar = await yuklu.model.generate({
        ...girdiler,
        max_new_tokens: 2048,
      });
    } catch (cikarimHatasi) {
      if (yuklu.backend === 'webgpu') {
        await doclingModelDispose();
        yuklenenModelPromise = modelYukle(ilerleme, true);
        yuklu = await yuklenenModelPromise;
        ciktilar = await yuklu.model.generate({
          ...girdiler,
          max_new_tokens: 2048,
        });
      } else {
        throw cikarimHatasi;
      }
    }

    const inputIds = (girdiler as { input_ids?: { dims?: number[] } } | null)?.input_ids;
    const girisUzunlugu = inputIds?.dims?.[1] ?? 0;
    const ciktiObj = ciktilar as { slice?: (a: null, b: [number, null]) => unknown };
    uretilenTokenlar =
      typeof ciktiObj.slice === 'function' ? ciktiObj.slice(null, [girisUzunlugu, null]) : ciktilar;
    const cozulmus = yuklu.processor.batch_decode(uretilenTokenlar, {
      skip_special_tokens: false,
    });

    const hamMetin = Array.isArray(cozulmus) ? cozulmus.join('\n') : String(cozulmus ?? '');
    ilerleme({
      durumMesaji: 'Tablo ve fatura kalemleri düzenlenebilir önizlemeye aktarıldı.',
      yuzde: 100,
      belirsiz: false,
    });

    return parseDoclingOutput(hamMetin, yuklu.backend === 'webgpu' ? 'webgpu' : 'bff');
  } catch (hata) {
    // Model yükleme yarıda kaldıysa belleği temizleyip yeniden denemeye izin ver
    await doclingModelDispose();
    const mesaj = hata instanceof Error ? hata.message : 'Bilinmeyen yerel çıkarım hatası.';
    throw new Error(`Belge okuma tamamlanamadı: ${mesaj}`);
  } finally {
    if (uretilenTokenlar && uretilenTokenlar !== ciktilar) kaynakDispose(uretilenTokenlar);
    kaynakDispose(ciktilar);
    if (girdiler) {
      for (const deger of Object.values(girdiler)) {
        kaynakDispose(deger);
      }
    }
    if (gorsel && gorsel !== hamGorsel) kaynakDispose(gorsel);
    kaynakDispose(hamGorsel);
  }
}

/**
 * Gonet BFF yedek uç noktası (/api/araclar/tablo-oku) üzerinden belge okur.
 * Doğrudan harici Hugging Face Space adresine istek atılmaz.
 */
export async function bffIleBelgeOku(
  dosya: File,
  ilerleme: (bilgi: IlerlemeBilgisi) => void,
): Promise<FaturaBelgesi> {
  if (!BFF_MODU_AKTIF) {
    throw new Error(
      'Sunucu modu yakında — şu an tarayıcı içi yerel mod aktif. Fatura görselinizi (PNG/JPG/WebP) WebGPU yerel moduyla okuyabilir veya «Örnek Faturayı Yükle ve Dene» düğmesiyle tabloyu inceleyebilirsiniz.',
    );
  }

  ilerleme({
    durumMesaji: 'Belge Gonet BFF sunucu yedek ucuna (/api/araclar/tablo-oku) iletiliyor...',
    belirsiz: true,
  });

  const formData = new FormData();
  formData.append('file', dosya);
  formData.append('source', 'gonet-fatura-tablo-okuyucu');

  let yanit: Response;
  try {
    yanit = await fetch(BFF_UC_NOKTASI, {
      method: 'POST',
      body: formData,
      headers: {
        Accept: 'application/json',
      },
    });
  } catch {
    throw new Error(
      'Gonet BFF sunucu ucuna (/api/araclar/tablo-oku) şu anda erişilemedi. Bağlantınızı kontrol edebilir, WebGPU yerel modunu kullanabilir veya örnek fatura ile arayüzü deneyebilirsiniz.',
    );
  }

  if (yanit.status === 404) {
    throw new Error(
      'Gonet sunucu yedek ucu (/api/araclar/tablo-oku) bu ortamda henüz etkin değil (HTTP 404). Tarayıcı içi WebGPU yerel modunu kullanabilir veya «Örnek Faturayı Yükle ve Dene» düğmesiyle düzenlenebilir tabloyu inceleyebilirsiniz.',
    );
  }

  if (!yanit.ok) {
    let detay = '';
    try {
      const govde = (await yanit.json()) as { error?: string; message?: string };
      detay = govde.message || govde.error || '';
    } catch {
      detay = '';
    }
    throw new Error(
      `Sunucu yedek ucu (${yanit.status}) isteği işleyemedi${detay ? `: ${detay}` : '.'} WebGPU yerel modunu deneyebilirsiniz.`,
    );
  }

  const veri: unknown = await yanit.json();
  ilerleme({
    durumMesaji: 'Sunucu yanıtı düzenlenebilir tabloya aktarıldı.',
    yuzde: 100,
    belirsiz: false,
  });
  return normalizeBffResponse(veri);
}
