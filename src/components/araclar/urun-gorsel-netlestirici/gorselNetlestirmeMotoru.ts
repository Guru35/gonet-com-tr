// Araç 5 — Ürün Görsel Netleştirici yardımcı motoru (CEOYNG1-049A).
// Model kilidi: Kandinsky-ImageSR-2.0 (MIT), creativity = 0 (ürün etiketi ve yazısı bozulmaz).
// Yalnız ortak modüler monolit BFF (/api/araclar/gorsel-netlestirici) veya %100 tarayıcı içi
// deterministik yedek motor kullanır; doğrudan dış uzay bağlantısı içermez.

export type NetlestirmeOlcegi = 2 | 4;

export type NetlestirmeSonucu = {
  readonly onceVeriUrl: string;
  readonly sonraVeriUrl: string;
  readonly onceGenislik: number;
  readonly onceYukseklik: number;
  readonly sonraGenislik: number;
  readonly sonraYukseklik: number;
  readonly kaynak: "bff" | "tarayici";
  readonly sureMs: number;
};

export type SentetikDemoGorsel = {
  readonly veriUrl: string;
  readonly genislik: number;
  readonly yukseklik: number;
  readonly dosyaAdi: string;
};

const BFF_UC_YOLU = "/api/araclar/gorsel-netlestirici";
/** Operatör kararı A2: Canlıda /api/araclar/* henüz aktif olmadığından doğrudan yerel motor çalışır. */
export const BFF_MODU_AKTIF = false;
const MAKS_KENAR_PX = 2400;
const GUVENLI_GORSEL_VERI_URL = /^data:image\/(png|jpeg|webp);base64,/i;

/**
 * Kullanıcı dosya yüklemeden de test edebilmesi için ürün ambalajı, Türkçe etiket
 * metni ve barkod içeren düşük çözünürlüklü sentetik örnek ürün görseli üretir.
 */
export function sentetikUrunGorseliUret(): SentetikDemoGorsel {
  const w = 360;
  const h = 270;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Tarayıcı 2B tuval bağlamı başlatılamadı.");
  }

  // Yumuşak stüdyo arka planı
  const arkaPlan = ctx.createLinearGradient(0, 0, w, h);
  arkaPlan.addColorStop(0, "#f3f4f6");
  arkaPlan.addColorStop(1, "#e5e7eb");
  ctx.fillStyle = arkaPlan;
  ctx.fillRect(0, 0, w, h);

  // Hafif zemin gölgesi
  ctx.fillStyle = "rgba(15, 23, 42, 0.12)";
  ctx.beginPath();
  ctx.ellipse(180, 234, 86, 12, 0, 0, Math.PI * 2);
  ctx.fill();

  // Ürün şişe/ambalaj gövdesi
  ctx.fillStyle = "#14532d";
  ctx.fillRect(114, 52, 132, 174);
  ctx.fillStyle = "#166534";
  ctx.fillRect(114, 52, 42, 174);

  // Kapak
  ctx.fillStyle = "#111827";
  ctx.fillRect(150, 26, 60, 28);
  ctx.fillStyle = "#374151";
  ctx.fillRect(154, 29, 18, 22);

  // Ön ürün etiketi (netleştirme farkını gösteren metin + barkod)
  ctx.fillStyle = "#fafaf9";
  ctx.fillRect(126, 76, 108, 128);
  ctx.strokeStyle = "#d97706";
  ctx.lineWidth = 2;
  ctx.strokeRect(128, 78, 104, 124);

  ctx.fillStyle = "#0f172a";
  ctx.font = "bold 16px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("EGE HASAT", 180, 104);

  ctx.fillStyle = "#b45309";
  ctx.font = "600 9px system-ui, sans-serif";
  ctx.fillText("SOĞUK SIKIM · 250 ml", 180, 120);

  ctx.fillStyle = "#334155";
  ctx.font = "8px system-ui, sans-serif";
  ctx.fillText("İÇİNDEKİLER: %100 DOĞAL", 180, 140);
  ctx.fillText("ETİKET KORUMALI · 0 KATKI", 180, 152);

  // Basit barkod çizgileri
  ctx.fillStyle = "#0f172a";
  for (let i = 0; i < 20; i += 1) {
    const x = 142 + i * 4;
    const kalinlik = i % 3 === 0 ? 2 : 1;
    ctx.fillRect(x, 168, kalinlik, 20);
  }

  // Gerçekçi hafif sıkıştırma/bulanıklık simülasyonu (küçültüp büyütme)
  const kucuk = document.createElement("canvas");
  kucuk.width = Math.round(w * 0.65);
  kucuk.height = Math.round(h * 0.65);
  const kCtx = kucuk.getContext("2d");
  if (kCtx) {
    kCtx.drawImage(canvas, 0, 0, kucuk.width, kucuk.height);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "low";
    ctx.clearRect(0, 0, w, h);
    ctx.drawImage(kucuk, 0, 0, w, h);
  }

  return {
    veriUrl: canvas.toDataURL("image/png"),
    genislik: w,
    yukseklik: h,
    dosyaAdi: "ornek-urun-ambalaj.png",
  };
}

function gorselYukle(veriUrl: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Görsel dosyası çözümlenemedi."));
    img.src = veriUrl;
  });
}

function unsharpMaskUygula(
  veri: Uint8ClampedArray,
  genislik: number,
  yukseklik: number,
  guc: number,
): Uint8ClampedArray {
  const cikti = new Uint8ClampedArray(veri.length);
  for (let y = 0; y < yukseklik; y += 1) {
    for (let x = 0; x < genislik; x += 1) {
      const idx = (y * genislik + x) * 4;
      if (x === 0 || y === 0 || x === genislik - 1 || y === yukseklik - 1) {
        cikti[idx] = veri[idx];
        cikti[idx + 1] = veri[idx + 1];
        cikti[idx + 2] = veri[idx + 2];
        cikti[idx + 3] = veri[idx + 3];
        continue;
      }

      for (let c = 0; c < 3; c += 1) {
        const merkez = veri[idx + c];
        const komsuOrtalama =
          (veri[((y - 1) * genislik + x) * 4 + c] +
            veri[((y + 1) * genislik + x) * 4 + c] +
            veri[(y * genislik + (x - 1)) * 4 + c] +
            veri[(y * genislik + (x + 1)) * 4 + c]) *
          0.25;
        const fark = merkez - komsuOrtalama;
        // Aşırı gürültü büyütmesini önlemek için yumuşak eşik
        const keskin = Math.abs(fark) > 2 ? merkez + fark * guc : merkez;
        cikti[idx + c] = Math.max(0, Math.min(255, Math.round(keskin)));
      }
      cikti[idx + 3] = veri[idx + 3];
    }
  }
  return cikti;
}

/**
 * Ürün etiketini ve yazısını değiştirmeden (creativity=0) tarayıcı içinde
 * yüksek kaliteli büyütme + kenar koruyucu keskinleştirme uygular.
 */
export async function tarayicidaNetlestir(
  onceVeriUrl: string,
  olcek: NetlestirmeOlcegi,
  hazirImg?: HTMLImageElement,
): Promise<NetlestirmeSonucu> {
  const baslangic = performance.now();
  const img = hazirImg ?? (await gorselYukle(onceVeriUrl));
  const onceGenislik = img.naturalWidth || img.width;
  const onceYukseklik = img.naturalHeight || img.height;
  if (onceGenislik <= 0 || onceYukseklik <= 0) {
    throw new Error("Görsel boyutları geçersiz.");
  }

  const hamHedefW = onceGenislik * olcek;
  const hamHedefH = onceYukseklik * olcek;
  const sinirOran = Math.min(1, MAKS_KENAR_PX / Math.max(hamHedefW, hamHedefH));
  const sonraGenislik = Math.max(1, Math.round(hamHedefW * sinirOran));
  const sonraYukseklik = Math.max(1, Math.round(hamHedefH * sinirOran));

  const canvas = document.createElement("canvas");
  canvas.width = sonraGenislik;
  canvas.height = sonraYukseklik;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Çıktı tuvali oluşturulamadı.");
  }

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(img, 0, 0, sonraGenislik, sonraYukseklik);

  const imgData = ctx.getImageData(0, 0, sonraGenislik, sonraYukseklik);
  const keskin = unsharpMaskUygula(
    imgData.data,
    sonraGenislik,
    sonraYukseklik,
    olcek === 4 ? 0.95 : 0.75,
  );
  imgData.data.set(keskin);
  ctx.putImageData(imgData, 0, 0);

  return {
    onceVeriUrl,
    sonraVeriUrl: canvas.toDataURL("image/png"),
    onceGenislik,
    onceYukseklik,
    sonraGenislik,
    sonraYukseklik,
    kaynak: "tarayici",
    sureMs: Math.max(1, Math.round(performance.now() - baslangic)),
  };
}

/**
 * Önce ortak modüler monolit BFF (/api/araclar/gorsel-netlestirici) üzerinden
 * Kandinsky-ImageSR-2.0 (creativity=0) çağrısı dener; uç henüz hazır değilse
 * cihaz içi deterministik netleştirmeye şeffaf biçimde düşer.
 */
export async function urunGorseliNetlestir(
  onceVeriUrl: string,
  olcek: NetlestirmeOlcegi,
): Promise<NetlestirmeSonucu> {
  const baslangic = performance.now();
  const img = await gorselYukle(onceVeriUrl);
  const onceGenislik = img.naturalWidth || img.width;
  const onceYukseklik = img.naturalHeight || img.height;
  if (onceGenislik <= 0 || onceYukseklik <= 0) {
    throw new Error("Görsel boyutları geçersiz.");
  }

  if (!BFF_MODU_AKTIF) {
    return tarayicidaNetlestir(onceVeriUrl, olcek, img);
  }

  try {
    const denetleyici = new AbortController();
    const zamanAsimi = window.setTimeout(() => denetleyici.abort(), 12000);
    const yanit = await fetch(BFF_UC_YOLU, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "Kandinsky-ImageSR-2.0",
        creativity: 0,
        olcek,
        gorselBase64: onceVeriUrl,
      }),
      signal: denetleyici.signal,
    }).finally(() => window.clearTimeout(zamanAsimi));

    if (yanit.ok) {
      const veri = (await yanit.json()) as {
        sonraBase64?: string;
        genislik?: number;
        yukseklik?: number;
      };
      if (typeof veri.sonraBase64 === "string" && GUVENLI_GORSEL_VERI_URL.test(veri.sonraBase64)) {
        const ciktiImg = await gorselYukle(veri.sonraBase64);
        return {
          onceVeriUrl,
          sonraVeriUrl: veri.sonraBase64,
          onceGenislik,
          onceYukseklik,
          sonraGenislik: veri.genislik ?? (ciktiImg.naturalWidth || onceGenislik * olcek),
          sonraYukseklik: veri.yukseklik ?? (ciktiImg.naturalHeight || onceYukseklik * olcek),
          kaynak: "bff",
          sureMs: Math.max(1, Math.round(performance.now() - baslangic)),
        };
      }
    }
  } catch {
    // BFF hız sınırı/erişim yokken cihaz içi deterministik yedeğe geçilir.
  }

  return tarayicidaNetlestir(onceVeriUrl, olcek, img);
}
