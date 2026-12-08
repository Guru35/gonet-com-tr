/**
 * Gonet Labs — Çok Açılı Ürün Stüdyosu Tarayıcı Motoru (MIT Uyumlu Saf Web API)
 * WebGL2 3B perspektif dönüşümü + Canvas 2D yüksek kaliteli stüdyo aydınlatma/gölge/yansıma
 * ve isteğe bağlı düz arka plan temizleme katmanı sağlar. Sunucuya 0 bayt görsel gönderir.
 */

export type AciKodu = 'on-studyo' | 'sag-45' | 'sol-45' | 'ust-izometrik' | 'arka-yansima';

export type ZeminTemasi = 'saf-beyaz' | 'sicak-krem' | 'koyu-vitrin' | 'seffaf';

export type IsikProfili = 'yumusak-gun' | 'dramatik-yan' | 'katalog-net';

export type OrnekUrunTuru = 'kupa' | 'sisecam' | 'kulaklik';

export interface AciTanimi {
  kod: AciKodu;
  ad: string;
  kisaAciklama: string;
  yawDerece: number;
  pitchDerece: number;
  olcek: number;
  yansimaVar: boolean;
}

export interface StudyoAyarlari {
  zemin: ZeminTemasi;
  isik: IsikProfili;
  cozunurluk: 1024 | 1600;
  acikZeminiTemizle: boolean;
  zeminEsigi: number;
}

export interface UretilenAciCiktisi {
  kod: AciKodu;
  ad: string;
  kisaAciklama: string;
  blob: Blob;
  url: string;
  genislik: number;
  yukseklik: number;
  motor: 'webgl2' | 'canvas2d';
}

export interface MotorYetenekBilgisi {
  webgl2: boolean;
  webgpu: boolean;
  etiket: string;
}

export const ACI_TANIMLARI: readonly AciTanimi[] = [
  {
    kod: 'on-studyo',
    ad: 'Ön Stüdyo (0°)',
    kisaAciklama: 'Tam karşıdan merkezlenmiş pazaryeri ana karesi',
    yawDerece: 0,
    pitchDerece: 0,
    olcek: 0.78,
    yansimaVar: false,
  },
  {
    kod: 'sag-45',
    ad: 'Sağ 45° Perspektif',
    kisaAciklama: 'Sağa dönük 3B vitrin ve yan derinlik açısı',
    yawDerece: -34,
    pitchDerece: 4,
    olcek: 0.76,
    yansimaVar: false,
  },
  {
    kod: 'sol-45',
    ad: 'Sol 45° Perspektif',
    kisaAciklama: 'Sola dönük simetrik 3B ürün açısı',
    yawDerece: 34,
    pitchDerece: 4,
    olcek: 0.76,
    yansimaVar: false,
  },
  {
    kod: 'ust-izometrik',
    ad: 'Üst / İzometrik (30°)',
    kisaAciklama: 'Yukarıdan açılı katalog ve kutu sunum karesi',
    yawDerece: -22,
    pitchDerece: 24,
    olcek: 0.74,
    yansimaVar: false,
  },
  {
    kod: 'arka-yansima',
    ad: 'Yansıma & Vitrin',
    kisaAciklama: 'Alt ayna zemin yansımalı reklam kampanya karesi',
    yawDerece: 14,
    pitchDerece: 6,
    olcek: 0.66,
    yansimaVar: true,
  },
] as const;

interface ZeminRenkPaleti {
  ust: string;
  alt: string;
  spot: string;
  golgeRgba: string;
  yansimaOpaklik: number;
}

const ZEMIN_PALETLERI: Record<Exclude<ZeminTemasi, 'seffaf'>, ZeminRenkPaleti> = {
  'saf-beyaz': {
    ust: '#ffffff',
    alt: '#f4f6f8',
    spot: 'rgba(255,255,255,0.95)',
    golgeRgba: 'rgba(15, 23, 42, 0.22)',
    yansimaOpaklik: 0.2,
  },
  'sicak-krem': {
    ust: '#fbf7f0',
    alt: '#efe5d6',
    spot: 'rgba(255, 251, 242, 0.9)',
    golgeRgba: 'rgba(68, 48, 28, 0.24)',
    yansimaOpaklik: 0.24,
  },
  'koyu-vitrin': {
    ust: '#1b1d22',
    alt: '#0b0c0f',
    spot: 'rgba(255, 255, 255, 0.14)',
    golgeRgba: 'rgba(0, 0, 0, 0.65)',
    yansimaOpaklik: 0.34,
  },
};

/** Ana iş parçacığını (INP) kilitlememek için modern scheduler.yield() + setTimeout yedeği */
async function anaParcayaBirak(): Promise<void> {
  const win = window as Window & { scheduler?: { yield?: () => Promise<void> } };
  if (win.scheduler && typeof win.scheduler.yield === 'function') {
    await win.scheduler.yield();
    return;
  }
  await new Promise<void>((resolve) => window.setTimeout(resolve, 0));
}

/** Tarayıcının WebGPU ve WebGL2 yeteneklerini algılar. */
export function motorYetenekleriniAlgila(): MotorYetenekBilgisi {
  const webgpu = typeof navigator !== 'undefined' && 'gpu' in navigator;
  let webgl2 = false;
  if (typeof document !== 'undefined') {
    try {
      const testTuval = document.createElement('canvas');
      webgl2 = Boolean(testTuval.getContext('webgl2'));
    } catch {
      webgl2 = false;
    }
  }

  if (webgl2 && webgpu) {
    return { webgl2, webgpu, etiket: 'WebGL2 + WebGPU Hazır (0 Bayt Aktarım)' };
  }
  if (webgl2) {
    return { webgl2, webgpu, etiket: 'WebGL2 Stüdyo Hazır (0 Bayt Aktarım)' };
  }
  return { webgl2, webgpu, etiket: 'Canvas 2D Stüdyo Hazır (0 Bayt Aktarım)' };
}

function tuvalOlustur(genislik: number, yukseklik: number): HTMLCanvasElement {
  const tuval = document.createElement('canvas');
  tuval.width = genislik;
  tuval.height = yukseklik;
  return tuval;
}

function canvasToPngBlob(tuval: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    tuval.toBlob((blob) => {
      if (blob) {
        resolve(blob);
      } else {
        reject(new Error('PNG çıktısı oluşturulamadı.'));
      }
    }, 'image/png');
  });
}

/**
 * Kaynak ürün görselini kırpıp kare çalışma tuvaline oturtur ve isteğe bağlı olarak
 * köşelerden bağlı açık/beyaz arka plan piksellerini yumuşak alfa eşiğiyle temizler.
 */
export function kaynakUrunuHazirla(
  kaynak: HTMLImageElement | HTMLCanvasElement,
  acikZeminiTemizle: boolean,
  zeminEsigi: number
): HTMLCanvasElement {
  const kaynakW = kaynak instanceof HTMLImageElement ? kaynak.naturalWidth || kaynak.width : kaynak.width;
  const kaynakH = kaynak instanceof HTMLImageElement ? kaynak.naturalHeight || kaynak.height : kaynak.height;
  const boyut = Math.min(1024, Math.max(512, Math.max(kaynakW, kaynakH)));

  const tuval = tuvalOlustur(boyut, boyut);
  const ctx = tuval.getContext('2d', { willReadFrequently: acikZeminiTemizle });
  if (!ctx) return tuval;

  const icBosluk = Math.round(boyut * 0.08);
  const hedefAlan = boyut - icBosluk * 2;
  const oran = Math.min(hedefAlan / Math.max(1, kaynakW), hedefAlan / Math.max(1, kaynakH));
  const cizW = Math.round(kaynakW * oran);
  const cizH = Math.round(kaynakH * oran);
  const dx = Math.round((boyut - cizW) / 2);
  const dy = Math.round((boyut - cizH) / 2);

  ctx.clearRect(0, 0, boyut, boyut);
  ctx.drawImage(kaynak, dx, dy, cizW, cizH);

  if (acikZeminiTemizle) {
    acikArkaPlaniYumusakSil(ctx, boyut, boyut, zeminEsigi);
  }

  return tuval;
}

function acikArkaPlaniYumusakSil(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  esik: number
): void {
  const veri = ctx.getImageData(0, 0, w, h);
  const px = veri.data;
  const koseRenk = [px[0], px[1], px[2]];
  const koseParlaklik = (koseRenk[0] + koseRenk[1] + koseRenk[2]) / 3;
  // Köşe zaten şeffafsa veya koyu renkliyse agresif silme yapma
  if (px[3] < 20 || koseParlaklik < 175) return;

  const sertSinir = Math.max(12, esik);
  const yumusakSinir = sertSinir + 28;

  for (let i = 0; i < px.length; i += 4) {
    const a = px[i + 3];
    if (a === 0) continue;
    const fark =
      Math.abs(px[i] - koseRenk[0]) * 0.34 +
      Math.abs(px[i + 1] - koseRenk[1]) * 0.34 +
      Math.abs(px[i + 2] - koseRenk[2]) * 0.32;

    if (fark <= sertSinir) {
      px[i + 3] = 0;
    } else if (fark < yumusakSinir) {
      const oran = (fark - sertSinir) / (yumusakSinir - sertSinir);
      px[i + 3] = Math.round(a * oran);
    }
  }
  ctx.putImageData(veri, 0, 0);
}

/**
 * WebGL2 3B perspektif dönüşümü ile ürünü alt-bölünmüş düzlem üzerinde döndürür
 * ve ışık yönü şiddetine göre kenar/yüzey aydınlatması uygular.
 */
function webgl2PerspektifCiz(
  kaynakTuval: HTMLCanvasElement,
  boyut: number,
  aci: AciTanimi,
  isik: IsikProfili
): HTMLCanvasElement | null {
  const glTuval = tuvalOlustur(boyut, boyut);
  const gl = glTuval.getContext('webgl2', {
    alpha: true,
    premultipliedAlpha: false,
    preserveDrawingBuffer: true,
    antialias: true,
  });
  if (!gl) return null;

  const vsKaynak = `#version 300 es
    in vec2 aPos;
    in vec2 aUv;
    uniform float uYaw;
    uniform float uPitch;
    uniform float uScale;
    out vec2 vUv;
    void main() {
      float cy = cos(uYaw);
      float sy = sin(uYaw);
      float cp = cos(uPitch);
      float sp = sin(uPitch);

      vec3 p = vec3(aPos.x * uScale, aPos.y * uScale, 0.0);
      // Y ekseni dönüşü (sağ/sol 45°)
      vec3 py = vec3(p.x * cy + p.z * sy, p.y, -p.x * sy + p.z * cy);
      // X ekseni dönüşü (üst/izometrik eğim)
      vec3 pr = vec3(py.x, py.y * cp - py.z * sp, py.y * sp + py.z * cp);

      float camDist = 2.6;
      float w = camDist / (camDist - pr.z);
      gl_Position = vec4(pr.x * w, pr.y * w, pr.z * 0.1, 1.0);
      vUv = aUv;
    }
  `;

  const fsKaynak = `#version 300 es
    precision highp float;
    in vec2 vUv;
    uniform sampler2D uTex;
    uniform float uLightBias;
    uniform float uContrast;
    out vec4 outColor;
    void main() {
      vec4 c = texture(uTex, vUv);
      if (c.a < 0.01) discard;
      // Kenar ve yönlü stüdyo ışığı gradyanı
      float grad = mix(1.0 - uLightBias, 1.0 + uLightBias, vUv.x * 0.65 + (1.0 - vUv.y) * 0.35);
      vec3 lit = (c.rgb - 0.5) * uContrast + 0.5;
      lit = clamp(lit * grad, 0.0, 1.0);
      outColor = vec4(lit, c.a);
    }
  `;

  const derle = (tur: number, src: string): WebGLShader | null => {
    const sh = gl.createShader(tur);
    if (!sh) return null;
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      gl.deleteShader(sh);
      return null;
    }
    return sh;
  };

  const vs = derle(gl.VERTEX_SHADER, vsKaynak);
  const fs = derle(gl.FRAGMENT_SHADER, fsKaynak);
  if (!vs || !fs) return null;

  const prog = gl.createProgram();
  if (!prog) return null;
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;

  // 24x24 alt-bölünmüş grid ile perspektif bozulma olmadan pürüzsüz eğim
  const seg = 24;
  const verteksler: number[] = [];
  for (let y = 0; y < seg; y++) {
    for (let x = 0; x < seg; x++) {
      const u0 = x / seg;
      const u1 = (x + 1) / seg;
      const v0 = y / seg;
      const v1 = (y + 1) / seg;
      const x0 = u0 * 2 - 1;
      const x1 = u1 * 2 - 1;
      const y0 = 1 - v0 * 2;
      const y1 = 1 - v1 * 2;
      verteksler.push(
        x0, y0, u0, v0,
        x1, y0, u1, v0,
        x0, y1, u0, v1,
        x1, y0, u1, v0,
        x1, y1, u1, v1,
        x0, y1, u0, v1
      );
    }
  }

  const vbo = gl.createBuffer();
  const vao = gl.createVertexArray();
  const tex = gl.createTexture();
  if (!vbo || !vao || !tex) return null;

  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verteksler), gl.STATIC_DRAW);

  const aPos = gl.getAttribLocation(prog, 'aPos');
  const aUv = gl.getAttribLocation(prog, 'aUv');
  gl.enableVertexAttribArray(aPos);
  gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 16, 0);
  gl.enableVertexAttribArray(aUv);
  gl.vertexAttribPointer(aUv, 2, gl.FLOAT, false, 16, 8);

  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, kaynakTuval);
  gl.generateMipmap(gl.TEXTURE_2D);

  gl.viewport(0, 0, boyut, boyut);
  gl.clearColor(0, 0, 0, 0);
  gl.clear(gl.COLOR_BUFFER_BIT);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

  gl.useProgram(prog);
  const rad = Math.PI / 180;
  gl.uniform1f(gl.getUniformLocation(prog, 'uYaw'), aci.yawDerece * rad);
  gl.uniform1f(gl.getUniformLocation(prog, 'uPitch'), aci.pitchDerece * rad);
  gl.uniform1f(gl.getUniformLocation(prog, 'uScale'), aci.olcek);

  const isikAyar =
    isik === 'dramatik-yan'
      ? { bias: 0.14, kontrast: 1.09 }
      : isik === 'katalog-net'
        ? { bias: 0.05, kontrast: 1.06 }
        : { bias: 0.08, kontrast: 1.01 };

  gl.uniform1f(gl.getUniformLocation(prog, 'uLightBias'), isikAyar.bias);
  gl.uniform1f(gl.getUniformLocation(prog, 'uContrast'), isikAyar.kontrast);

  gl.drawArrays(gl.TRIANGLES, 0, (verteksler.length / 4) | 0);

  gl.deleteTexture(tex);
  gl.deleteBuffer(vbo);
  gl.deleteVertexArray(vao);
  gl.deleteProgram(prog);
  gl.deleteShader(vs);
  gl.deleteShader(fs);

  return glTuval;
}

/** WebGL2 kullanılamazsa dikey şerit bazlı Canvas 2D perspektif yedeği */
function canvas2dPerspektifCiz(
  kaynakTuval: HTMLCanvasElement,
  boyut: number,
  aci: AciTanimi
): HTMLCanvasElement {
  const tuval = tuvalOlustur(boyut, boyut);
  const ctx = tuval.getContext('2d');
  if (!ctx) return tuval;

  const rad = Math.PI / 180;
  const cosYaw = Math.cos(aci.yawDerece * rad);
  const sinYaw = Math.sin(aci.yawDerece * rad);
  const pitchOran = Math.cos(aci.pitchDerece * rad);

  const temelW = boyut * aci.olcek * Math.max(0.58, cosYaw);
  const temelH = boyut * aci.olcek * pitchOran;
  const basX = (boyut - temelW) / 2;
  const basY = (boyut - temelH) / 2;
  const dilimSayisi = 64;
  const sW = kaynakTuval.width;
  const sH = kaynakTuval.height;

  for (let i = 0; i < dilimSayisi; i++) {
    const t = i / dilimSayisi;
    const persp = 1 + sinYaw * (t - 0.5) * 0.28;
    const dstX = basX + t * temelW;
    const dstW = temelW / dilimSayisi + 0.7;
    const dstH = temelH * persp;
    const dstY = basY + (temelH - dstH) / 2;

    ctx.drawImage(
      kaynakTuval,
      t * sW,
      0,
      sW / dilimSayisi,
      sH,
      dstX,
      dstY,
      dstW,
      dstH
    );
  }

  return tuval;
}

/** Seçilen açı için arka plan, stüdyo spotu, temas gölgesi ve yansıma katmanını birleştirir. */
async function tekAciRenderEt(
  hazirUrun: HTMLCanvasElement,
  aci: AciTanimi,
  ayarlar: StudyoAyarlari
): Promise<UretilenAciCiktisi> {
  const boyut = ayarlar.cozunurluk;
  const sahne = tuvalOlustur(boyut, boyut);
  const ctx = sahne.getContext('2d');
  if (!ctx) throw new Error('2D stüdyo tuvali başlatılamadı.');

  // 1. Zemin katmanı
  if (ayarlar.zemin !== 'seffaf') {
    const palet = ZEMIN_PALETLERI[ayarlar.zemin];
    const dikeyGrad = ctx.createLinearGradient(0, 0, 0, boyut);
    dikeyGrad.addColorStop(0, palet.ust);
    dikeyGrad.addColorStop(0.72, palet.ust);
    dikeyGrad.addColorStop(1, palet.alt);
    ctx.fillStyle = dikeyGrad;
    ctx.fillRect(0, 0, boyut, boyut);

    // Stüdyo tepe yumuşak spot ışığı
    const spotGrad = ctx.createRadialGradient(
      boyut * 0.5,
      boyut * 0.36,
      boyut * 0.05,
      boyut * 0.5,
      boyut * 0.44,
      boyut * 0.55
    );
    spotGrad.addColorStop(0, palet.spot);
    spotGrad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = spotGrad;
    ctx.fillRect(0, 0, boyut, boyut);
  }

  // 2. Ürün perspektif projeksiyonu (WebGL2 birincil, Canvas2D yedek)
  const webglSonuc = webgl2PerspektifCiz(hazirUrun, boyut, aci, ayarlar.isik);
  const motor: 'webgl2' | 'canvas2d' = webglSonuc ? 'webgl2' : 'canvas2d';
  const urunKatmani = webglSonuc ?? canvas2dPerspektifCiz(hazirUrun, boyut, aci);

  const urunDikeyKayma = aci.yansimaVar ? -boyut * 0.08 : 0;

  // 3. Yansıma katmanı (sadece yansıma açısında)
  if (aci.yansimaVar) {
    const yansimaTuval = tuvalOlustur(boyut, boyut);
    const yCtx = yansimaTuval.getContext('2d');
    if (yCtx) {
      yCtx.save();
      yCtx.translate(0, boyut * 1.48);
      yCtx.scale(1, -0.58);
      yCtx.drawImage(urunKatmani, 0, 0);
      yCtx.restore();

      yCtx.globalCompositeOperation = 'destination-in';
      const yGrad = yCtx.createLinearGradient(0, boyut * 0.62, 0, boyut * 0.94);
      const yOpaklik =
        ayarlar.zemin === 'seffaf' ? 0.22 : ZEMIN_PALETLERI[ayarlar.zemin].yansimaOpaklik;
      yGrad.addColorStop(0, `rgba(0,0,0,${yOpaklik})`);
      yGrad.addColorStop(1, 'rgba(0,0,0,0)');
      yCtx.fillStyle = yGrad;
      yCtx.fillRect(0, 0, boyut, boyut);

      ctx.drawImage(yansimaTuval, 0, 0);
    }
  }

  // 4. Temas gölgesi (elips)
  const golgeMerkezX = boyut * (0.5 + (aci.yawDerece / 360) * 0.25);
  const golgeMerkezY = boyut * (aci.yansimaVar ? 0.72 : 0.83);
  const golgeYariX = boyut * (aci.kod === 'on-studyo' ? 0.27 : 0.25);
  const golgeYariY = boyut * 0.048;

  ctx.save();
  ctx.translate(golgeMerkezX, golgeMerkezY);
  ctx.scale(1, golgeYariY / golgeYariX);
  const golgeRenk =
    ayarlar.zemin === 'seffaf'
      ? 'rgba(15, 23, 42, 0.24)'
      : ZEMIN_PALETLERI[ayarlar.zemin].golgeRgba;
  const gGrad = ctx.createRadialGradient(0, 0, golgeYariX * 0.1, 0, 0, golgeYariX);
  gGrad.addColorStop(0, golgeRenk);
  gGrad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = gGrad;
  ctx.beginPath();
  ctx.arc(0, 0, golgeYariX, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 5. Ana ürün katmanı
  ctx.drawImage(urunKatmani, 0, urunDikeyKayma);

  const blob = await canvasToPngBlob(sahne);
  return {
    kod: aci.kod,
    ad: aci.ad,
    kisaAciklama: aci.kisaAciklama,
    blob,
    url: URL.createObjectURL(blob),
    genislik: boyut,
    yukseklik: boyut,
    motor,
  };
}

/** Seçilen ürün fotoğrafından 5 farklı kamera açılı stüdyo paketi üretir. */
export async function cokAciliPaketUret(
  kaynak: HTMLImageElement | HTMLCanvasElement,
  ayarlar: StudyoAyarlari,
  onIlerleme?: (tamamlanan: number, toplam: number, aciAdi: string) => void
): Promise<UretilenAciCiktisi[]> {
  const hazirUrun = kaynakUrunuHazirla(
    kaynak,
    ayarlar.acikZeminiTemizle,
    ayarlar.zeminEsigi
  );

  const sonuclar: UretilenAciCiktisi[] = [];
  for (let i = 0; i < ACI_TANIMLARI.length; i++) {
    const aci = ACI_TANIMLARI[i];
    onIlerleme?.(i, ACI_TANIMLARI.length, aci.ad);
    await anaParcayaBirak();
    const cikti = await tekAciRenderEt(hazirUrun, aci, ayarlar);
    sonuclar.push(cikti);
  }
  onIlerleme?.(ACI_TANIMLARI.length, ACI_TANIMLARI.length, 'Tamamlandı');
  return sonuclar;
}

/** 5 açıyı tek bir sunum/katalog iletişim panosu (Contact Sheet) PNG'sinde birleştirir. */
export async function iletisimPanosuOlustur(
  ciktilar: readonly UretilenAciCiktisi[],
  zemin: ZeminTemasi
): Promise<Blob> {
  const hucre = 600;
  const bosluk = 24;
  const ustBaslik = 84;
  const sutun = 3;
  const satir = 2;
  const genislik = sutun * hucre + (sutun + 1) * bosluk;
  const yukseklik = ustBaslik + satir * (hucre + 44) + (satir + 1) * bosluk;

  const pano = tuvalOlustur(genislik, yukseklik);
  const ctx = pano.getContext('2d');
  if (!ctx) throw new Error('İletişim panosu oluşturulamadı.');

  const koyu = zemin === 'koyu-vitrin';
  ctx.fillStyle = koyu ? '#0f1115' : '#ffffff';
  ctx.fillRect(0, 0, genislik, yukseklik);

  ctx.fillStyle = koyu ? '#ffffff' : '#000000';
  ctx.font = '600 28px Inter, system-ui, sans-serif';
  ctx.fillText('GONET LABS · ÇOK AÇILI ÜRÜN STÜDYOSU PAKETİ', bosluk, 46);
  ctx.font = '400 16px Inter, system-ui, sans-serif';
  ctx.fillStyle = koyu ? '#cbd5e1' : '#475569';
  ctx.fillText('Tarayıcı İçi 0-Bayt Aktarım · Ticari Kullanıma Uygun Stüdyo Çıktısı', bosluk, 72);

  for (let i = 0; i < ciktilar.length; i++) {
    const c = ciktilar[i];
    const col = i % sutun;
    const row = Math.floor(i / sutun);
    const x = bosluk + col * (hucre + bosluk);
    const y = ustBaslik + bosluk + row * (hucre + 44 + bosluk);

    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Önizleme karesi okunamadı.'));
      el.src = c.url;
    });

    ctx.strokeStyle = koyu ? '#334155' : '#cbd5e1';
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, hucre, hucre);
    ctx.drawImage(img, x, y, hucre, hucre);

    ctx.fillStyle = koyu ? '#f8fafc' : '#0f172a';
    ctx.font = '600 18px Inter, system-ui, sans-serif';
    ctx.fillText(`${i + 1}. ${c.ad}`, x, y + hucre + 28);
  }

  return canvasToPngBlob(pano);
}

/** Ağ bağımlılığı olmadan yüksek kaliteli şeffaf arka planlı örnek ürün görseli üretir. */
export function ornekUrunGorseliUret(tur: OrnekUrunTuru): HTMLCanvasElement {
  const s = 800;
  const tuval = tuvalOlustur(s, s);
  const ctx = tuval.getContext('2d');
  if (!ctx) return tuval;

  ctx.clearRect(0, 0, s, s);

  if (tur === 'kupa') {
    // Kulp
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 36;
    ctx.beginPath();
    ctx.arc(545, 420, 96, -Math.PI * 0.45, Math.PI * 0.45);
    ctx.stroke();
    ctx.strokeStyle = '#f8fafc';
    ctx.lineWidth = 22;
    ctx.stroke();

    // Kupa gövdesi
    const govdeGrad = ctx.createLinearGradient(220, 220, 520, 220);
    govdeGrad.addColorStop(0, '#e2e8f0');
    govdeGrad.addColorStop(0.28, '#ffffff');
    govdeGrad.addColorStop(0.75, '#f1f5f9');
    govdeGrad.addColorStop(1, '#94a3b8');
    ctx.fillStyle = govdeGrad;

    ctx.beginPath();
    ctx.roundRect(220, 225, 310, 395, [16, 16, 48, 48]);
    ctx.fill();

    // Üst ağız elipsi
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.ellipse(375, 232, 154, 30, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 8;
    ctx.stroke();

    // Marka rozeti
    ctx.fillStyle = '#c80000';
    ctx.fillRect(305, 360, 140, 64);
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 28px Inter, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('GONET', 375, 402);
    return tuval;
  }

  if (tur === 'sisecam') {
    // Damlalık üst başlık
    const kapakGrad = ctx.createLinearGradient(350, 130, 450, 130);
    kapakGrad.addColorStop(0, '#1e293b');
    kapakGrad.addColorStop(0.4, '#475569');
    kapakGrad.addColorStop(1, '#0f172a');
    ctx.fillStyle = kapakGrad;
    ctx.beginPath();
    ctx.roundRect(365, 130, 70, 95, [28, 28, 4, 4]);
    ctx.fill();

    // Altın yaka
    const yakaGrad = ctx.createLinearGradient(340, 225, 460, 225);
    yakaGrad.addColorStop(0, '#b45309');
    yakaGrad.addColorStop(0.45, '#fde68a');
    yakaGrad.addColorStop(1, '#92400e');
    ctx.fillStyle = yakaGrad;
    ctx.fillRect(346, 225, 108, 46);

    // Amber cam şişe
    const camGrad = ctx.createLinearGradient(270, 275, 530, 275);
    camGrad.addColorStop(0, '#451a03');
    camGrad.addColorStop(0.26, '#d97706');
    camGrad.addColorStop(0.45, '#f59e0b');
    camGrad.addColorStop(0.85, '#78350f');
    camGrad.addColorStop(1, '#290f02');
    ctx.fillStyle = camGrad;
    ctx.beginPath();
    ctx.roundRect(275, 272, 250, 385, [48, 48, 22, 22]);
    ctx.fill();

    // Ön etiket
    ctx.fillStyle = '#faf7f2';
    ctx.beginPath();
    ctx.roundRect(305, 365, 190, 220, 8);
    ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.font = '700 24px Inter, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('BOTANICAL', 400, 440);
    ctx.font = '400 18px Inter, system-ui, sans-serif';
    ctx.fillStyle = '#475569';
    ctx.fillText('SERUM · 30 ML', 400, 476);
    ctx.fillStyle = '#c80000';
    ctx.fillRect(355, 510, 90, 4);
    return tuval;
  }

  // Kablosuz kulaklık şarj kutusu (mat siyah + metal menteşe)
  const kutuGrad = ctx.createLinearGradient(210, 220, 590, 620);
  kutuGrad.addColorStop(0, '#334155');
  kutuGrad.addColorStop(0.3, '#1e293b');
  kutuGrad.addColorStop(1, '#090d16');
  ctx.fillStyle = kutuGrad;
  ctx.beginPath();
  ctx.roundRect(220, 225, 360, 370, 88);
  ctx.fill();

  // Kapak çizgisi
  ctx.strokeStyle = '#64748b';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(222, 355);
  ctx.lineTo(578, 355);
  ctx.stroke();

  // Durum ışığı
  ctx.fillStyle = '#10b981';
  ctx.beginPath();
  ctx.arc(400, 425, 9, 0, Math.PI * 2);
  ctx.fill();

  // Alt marka yazısı
  ctx.fillStyle = '#cbd5e1';
  ctx.font = '600 22px Inter, system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('PRO AUDIO', 400, 515);
  return tuval;
}
