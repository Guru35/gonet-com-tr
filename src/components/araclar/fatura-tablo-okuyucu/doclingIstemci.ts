import { normalizeBffResponse, parseDoclingOutput, type FaturaBelgesi } from './faturaVeri';

export const MODEL_KIMLIGI = 'onnx-community/granite-docling-258M-ONNX';
export const TRANSFORMERS_ESM_URL = 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3/+esm';
export const BFF_UC_NOKTASI = '/api/araclar/tablo-oku';
/** Operatör kararı A2: Canlıda /api/araclar/* henüz aktif olmadığından sunucu modu pasif tutulur. */
export const BFF_MODU_AKTIF = false;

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
};

let yuklenenModelPromise: Promise<YuklenenModel> | null = null;
let gpuHazirlananAdapter = false;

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

async function modelYukle(ilerleme: (bilgi: IlerlemeBilgisi) => void): Promise<YuklenenModel> {
  ilerleme({
    durumMesaji: 'Tarayıcı yapay zekâ çalışma zamanı (@huggingface/transformers) yükleniyor...',
    belirsiz: true,
  });

  // Vite dışındaki resmi ESM modülünü yalnızca kullanıcı başlattığında dinamik yükle
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const tf: any = await import(/* @vite-ignore */ TRANSFORMERS_ESM_URL);
  if (tf?.env) {
    tf.env.allowLocalModels = false;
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
        durumMesaji: `Model indiriliyor (${MODEL_KIMLIGI} · fp16): %${ortalama} — ${dosyaAdi}`,
        yuzde: ortalama,
        belirsiz: false,
      });
    } else if (olay.status === 'ready') {
      ilerleme({
        durumMesaji: 'Model ağırlıkları WebGPU belleğine hazırlanıyor...',
        yuzde: 95,
        belirsiz: false,
      });
    }
  };

  ilerleme({
    durumMesaji: `${MODEL_KIMLIGI} (dtype: fp16, ~609 MiB) hazırlanıyor. Tarayıcı önbelleği sonraki kullanımlarda yeniden indirmeyi önler...`,
    yuzde: 5,
    belirsiz: false,
  });

  const processor = await tf.AutoProcessor.from_pretrained(MODEL_KIMLIGI, {
    progress_callback,
  });

  const ModelSinifi = tf.AutoModelForImageTextToText ?? tf.AutoModelForVision2Seq;
  if (!ModelSinifi) {
    throw new Error('Transformers.js içinde görüntü-metin model sınıfı bulunamadı.');
  }

  const model = await ModelSinifi.from_pretrained(MODEL_KIMLIGI, {
    dtype: 'fp16',
    device: 'webgpu',
    progress_callback,
  });

  return { processor, model, RawImage: tf.RawImage };
}

/**
 * Seçilen görsel faturayı cihaz içi WebGPU ile okur.
 */
export async function webgpuIleBelgeOku(
  dosya: File,
  ilerleme: (bilgi: IlerlemeBilgisi) => void,
): Promise<FaturaBelgesi> {
  if (!gpuHazirlananAdapter) {
    const durum = await webgpuDurumunuDenetle();
    if (!durum.destekli) {
      throw new Error(durum.neden);
    }
  }

  if (dosya.type === 'application/pdf' || dosya.name.toLowerCase().endsWith('.pdf')) {
    throw new Error(
      'Tarayıcı içi WebGPU modu PNG, JPG veya WebP fatura görselleriyle çalışır. PDF dosyaları için sayfa görüntüsü yükleyebilir veya «Sunucu Yedeğiyle Oku (BFF)» düğmesini kullanabilirsiniz.',
    );
  }

  try {
    yuklenenModelPromise ??= modelYukle(ilerleme);
    const { processor, model, RawImage } = await yuklenenModelPromise;

    ilerleme({
      durumMesaji: 'Belge görseli cihaz belleğinde okunuyor ve tablo çıkarımı çalıştırılıyor...',
      belirsiz: true,
    });

    const gorsel = await RawImage.fromBlob(dosya);
    const mesajlar = [
      {
        role: 'user',
        content: [
          { type: 'image' },
          { type: 'text', text: 'Convert this page to docling.' },
        ],
      },
    ];

    const metinIstemi = processor.apply_chat_template(mesajlar, {
      add_generation_prompt: true,
    });
    const girdiler = await processor(metinIstemi, [gorsel], {
      do_image_splitting: true,
    });

    const ciktilar = await model.generate({
      ...girdiler,
      max_new_tokens: 2048,
    });

    const girisUzunlugu = girdiler.input_ids?.dims?.[1] ?? 0;
    const uretilenTokenlar =
      typeof ciktilar.slice === 'function' ? ciktilar.slice(null, [girisUzunlugu, null]) : ciktilar;
    const cozulmus = processor.batch_decode(uretilenTokenlar, {
      skip_special_tokens: false,
    });

    const hamMetin = Array.isArray(cozulmus) ? cozulmus.join('\n') : String(cozulmus ?? '');
    ilerleme({
      durumMesaji: 'Tablo ve fatura kalemleri düzenlenebilir önizlemeye aktarıldı.',
      yuzde: 100,
      belirsiz: false,
    });

    return parseDoclingOutput(hamMetin, 'webgpu');
  } catch (hata) {
    // Model yükleme yarıda kaldıysa yeniden denenebilsin
    yuklenenModelPromise = null;
    const mesaj = hata instanceof Error ? hata.message : 'Bilinmeyen WebGPU çıkarım hatası.';
    throw new Error(`WebGPU okuma tamamlanamadı: ${mesaj}`);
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
