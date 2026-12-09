/**
 * Tarayıcı İçi Akustik DSP, Spektral Gürültü Giderme ve PCM16 WAV Kodlayıcı
 * - 0 dış bağımlılık (Web Worker ve Node --test uyumlu saf TypeScript)
 * - 80 Hz 2. derece yüksek geçiren süzgeç + Radix-2 STFT Wiener gürültü bastırma
 * - 3.5–8 kHz Türkçe sürtünmeli ünsüz (Ş, ş, ç, s, z) koruma kalkanı
 */

export type TemizlemeSiddeti = 'hafif' | 'dengeli' | 'guclu';

export interface AkustikOlcum {
  genelRmsDbfs: number;
  gurultuTabaniDbfs: number;
  tepeDbfs: number;
  tahminiSnrDb: number;
  sureSn: number;
}

export interface TemizlemeSecenekleri {
  siddet?: TemizlemeSiddeti;
  normalize?: boolean;
  ilerlemeBildir?: (yuzde: number) => void;
}

const MIN_DBFS = -120;

function genlikToDbfs(genlik: number): number {
  if (!Number.isFinite(genlik) || genlik <= 1e-6) return MIN_DBFS;
  return Math.max(MIN_DBFS, 20 * Math.log10(genlik));
}

/**
 * İki farklı örnekleme hızı arasında doğrusal ara değerleme (16 kHz ↔ 48 kHz).
 */
export function lineerYenidenOrnekle(
  ornekler: Float32Array,
  kaynakHz: number,
  hedefHz: number,
): Float32Array {
  if (ornekler.length === 0 || kaynakHz <= 0 || hedefHz <= 0 || kaynakHz === hedefHz) {
    return new Float32Array(ornekler);
  }
  const oran = kaynakHz / hedefHz;
  const yeniUzunluk = Math.max(1, Math.round(ornekler.length / oran));
  const cikti = new Float32Array(yeniUzunluk);

  for (let i = 0; i < yeniUzunluk; i++) {
    const kaynakKonum = i * oran;
    const alt = Math.floor(kaynakKonum);
    const ust = Math.min(ornekler.length - 1, alt + 1);
    const kesir = kaynakKonum - alt;
    cikti[i] = ornekler[alt] * (1 - kesir) + ornekler[ust] * kesir;
  }
  return cikti;
}

/**
 * Ses sinyalinin genel RMS, gürültü tabanı (en sessiz %15 pencere), tepe ve tahmini SNR değerlerini hesaplar.
 */
export function akustikOlcumHesapla(ornekler: Float32Array, orneklemeHz: number): AkustikOlcum {
  if (ornekler.length === 0 || orneklemeHz <= 0) {
    return {
      genelRmsDbfs: MIN_DBFS,
      gurultuTabaniDbfs: MIN_DBFS,
      tepeDbfs: MIN_DBFS,
      tahminiSnrDb: 0,
      sureSn: 0,
    };
  }

  let kareToplam = 0;
  let tepe = 0;
  for (let i = 0; i < ornekler.length; i++) {
    const v = Number.isFinite(ornekler[i]) ? ornekler[i] : 0;
    kareToplam += v * v;
    const absV = Math.abs(v);
    if (absV > tepe) tepe = absV;
  }

  const genelRms = Math.sqrt(kareToplam / ornekler.length);
  const genelRmsDbfs = genlikToDbfs(genelRms);
  const tepeDbfs = genlikToDbfs(tepe);

  const pencereBoyutu = Math.max(64, Math.floor(orneklemeHz * 0.05));
  const pencereRmsListesi: number[] = [];
  for (let bas = 0; bas + pencereBoyutu <= ornekler.length; bas += pencereBoyutu) {
    let pKare = 0;
    for (let j = 0; j < pencereBoyutu; j++) {
      const s = ornekler[bas + j];
      pKare += s * s;
    }
    pencereRmsListesi.push(Math.sqrt(pKare / pencereBoyutu));
  }

  let gurultuRms = genelRms;
  if (pencereRmsListesi.length > 0) {
    pencereRmsListesi.sort((a, b) => a - b);
    const indeks = Math.min(
      pencereRmsListesi.length - 1,
      Math.max(0, Math.floor(pencereRmsListesi.length * 0.12)),
    );
    gurultuRms = pencereRmsListesi[indeks];
  }

  const gurultuTabaniDbfs = genlikToDbfs(gurultuRms);
  const tahminiSnrDb = Math.max(0, Number((genelRmsDbfs - gurultuTabaniDbfs).toFixed(2)));
  const sureSn = Number((ornekler.length / orneklemeHz).toFixed(2));

  return {
    genelRmsDbfs: Number(genelRmsDbfs.toFixed(2)),
    gurultuTabaniDbfs: Number(gurultuTabaniDbfs.toFixed(2)),
    tepeDbfs: Number(tepeDbfs.toFixed(2)),
    tahminiSnrDb,
    sureSn,
  };
}

/**
 * 80 Hz 2. derece Butterworth yüksek geçiren süzgeç (klima/fan uğultusu ve DC kayması temizliği).
 */
function yuksekGecirenSuzgec(girdi: Float32Array, orneklemeHz: number, kesimHz = 80): Float32Array {
  const cikti = new Float32Array(girdi.length);
  if (girdi.length === 0 || orneklemeHz <= kesimHz * 2) {
    cikti.set(girdi);
    return cikti;
  }

  const omega = (2 * Math.PI * kesimHz) / orneklemeHz;
  const sn = Math.sin(omega);
  const cs = Math.cos(omega);
  const alpha = sn / Math.SQRT2;
  const a0 = 1 + alpha;

  const b0 = (1 + cs) / 2 / a0;
  const b1 = -(1 + cs) / a0;
  const b2 = (1 + cs) / 2 / a0;
  const a1 = (-2 * cs) / a0;
  const a2 = (1 - alpha) / a0;

  let x1 = 0;
  let x2 = 0;
  let y1 = 0;
  let y2 = 0;

  for (let i = 0; i < girdi.length; i++) {
    const x0 = Number.isFinite(girdi[i]) ? girdi[i] : 0;
    const y0 = b0 * x0 + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2;
    cikti[i] = y0;
    x2 = x1;
    x1 = x0;
    y2 = y1;
    y1 = y0;
  }
  return cikti;
}

/**
 * Yerinde Radix-2 Cooley-Tukey FFT / IFFT.
 */
function fftInPlace(re: Float32Array, im: Float32Array, ters: boolean): void {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) {
      j ^= bit;
    }
    j ^= bit;
    if (i < j) {
      const tr = re[i];
      re[i] = re[j];
      re[j] = tr;
      const ti = im[i];
      im[i] = im[j];
      im[j] = ti;
    }
  }

  for (let len = 2; len <= n; len <<= 1) {
    const aci = ((ters ? 2 : -2) * Math.PI) / len;
    const wLenRe = Math.cos(aci);
    const wLenIm = Math.sin(aci);
    for (let i = 0; i < n; i += len) {
      let wRe = 1;
      let wIm = 0;
      const yari = len >> 1;
      for (let j = 0; j < yari; j++) {
        const uRe = re[i + j];
        const uIm = im[i + j];
        const vRe = re[i + j + yari] * wRe - im[i + j + yari] * wIm;
        const vIm = re[i + j + yari] * wIm + im[i + j + yari] * wRe;

        re[i + j] = uRe + vRe;
        im[i + j] = uIm + vIm;
        re[i + j + yari] = uRe - vRe;
        im[i + j + yari] = uIm - vIm;

        const sonrakiWRe = wRe * wLenRe - wIm * wLenIm;
        wIm = wRe * wLenIm + wIm * wLenRe;
        wRe = sonrakiWRe;
      }
    }
  }

  if (ters) {
    for (let i = 0; i < n; i++) {
      re[i] /= n;
      im[i] /= n;
    }
  }
}

/**
 * Kısa pencereli FFT (STFT) tabanlı yerel ses temizleyici.
 * - 3.5–8 kHz Türkçe sürtünmeli ünsüz (Ş, ş, ç, s, z) bandında aşırı bastırmayı önler.
 * - İsteğe bağlı -16 dBFS normalizasyon ve -1 dBFS yumuşak tavan sınırlayıcı uygular.
 */
export function yerelSpektralTemizle(
  girdi: Float32Array,
  orneklemeHz: number,
  secenek: TemizlemeSecenekleri = {},
): Float32Array {
  if (girdi.length === 0) return new Float32Array(0);

  const siddet: TemizlemeSiddeti = secenek.siddet ?? 'dengeli';
  const normalize = secenek.normalize ?? true;
  const bildir = secenek.ilerlemeBildir;

  const suzulmus = yuksekGecirenSuzgec(girdi, orneklemeHz, 80);
  const fftBoyutu = orneklemeHz >= 32000 ? 1024 : 512;
  const hop = fftBoyutu >> 1;
  const yari = fftBoyutu >> 1;

  // Hann penceresi (%50 örtüşme için COLA uyumlu)
  const pencere = new Float32Array(fftBoyutu);
  for (let i = 0; i < fftBoyutu; i++) {
    pencere[i] = 0.5 * (1 - Math.cos((2 * Math.PI * i) / fftBoyutu));
  }

  const cerceveSayisi = Math.max(1, Math.ceil((suzulmus.length - fftBoyutu) / hop) + 1);
  const gucSpektrogram: Float32Array[] = new Array(cerceveSayisi);
  const reList: Float32Array[] = new Array(cerceveSayisi);
  const imList: Float32Array[] = new Array(cerceveSayisi);
  const cerceveEnerjileri: Array<{ idx: number; enerji: number }> = new Array(cerceveSayisi);

  for (let c = 0; c < cerceveSayisi; c++) {
    const bas = c * hop;
    const re = new Float32Array(fftBoyutu);
    const im = new Float32Array(fftBoyutu);
    let enerji = 0;

    for (let i = 0; i < fftBoyutu; i++) {
      const ornek = bas + i < suzulmus.length ? suzulmus[bas + i] : 0;
      const wOrnek = ornek * pencere[i];
      re[i] = wOrnek;
      enerji += wOrnek * wOrnek;
    }

    fftInPlace(re, im, false);
    const guc = new Float32Array(yari + 1);
    for (let k = 0; k <= yari; k++) {
      guc[k] = re[k] * re[k] + im[k] * im[k];
    }

    reList[c] = re;
    imList[c] = im;
    gucSpektrogram[c] = guc;
    cerceveEnerjileri[c] = { idx: c, enerji };
  }

  if (bildir) bildir(35);

  // En sessiz %15 çerçeveden gürültü güç spektrumu tahmini
  cerceveEnerjileri.sort((a, b) => a.enerji - b.enerji);
  const sessizAdet = Math.max(1, Math.min(cerceveSayisi, Math.ceil(cerceveSayisi * 0.15)));
  const gurultuGucu = new Float32Array(yari + 1);
  for (let s = 0; s < sessizAdet; s++) {
    const g = gucSpektrogram[cerceveEnerjileri[s].idx];
    for (let k = 0; k <= yari; k++) {
      gurultuGucu[k] += g[k];
    }
  }
  for (let k = 0; k <= yari; k++) {
    gurultuGucu[k] /= sessizAdet;
  }

  const parametreler =
    siddet === 'hafif'
      ? { alpha: 1.15, taban: 0.22 }
      : siddet === 'guclu'
        ? { alpha: 2.35, taban: 0.08 }
        : { alpha: 1.75, taban: 0.13 };

  const frekansAdimi = orneklemeHz / fftBoyutu;
  const oncekiKazanc = new Float32Array(yari + 1).fill(1);
  const cikti = new Float32Array(suzulmus.length);
  const pencereAgirlik = new Float32Array(suzulmus.length);

  for (let c = 0; c < cerceveSayisi; c++) {
    const re = reList[c];
    const im = imList[c];
    const guc = gucSpektrogram[c];

    for (let k = 0; k <= yari; k++) {
      const freq = k * frekansAdimi;
      const surtunmeliBand = freq >= 3500 && freq <= 8000;
      const alpha = surtunmeliBand ? parametreler.alpha * 0.72 : parametreler.alpha;
      const minKazanc = surtunmeliBand ? Math.max(parametreler.taban, 0.22) : parametreler.taban;

      const p = guc[k];
      const n = gurultuGucu[k];
      const hamKazanc = p > 1e-12 ? Math.max(minKazanc, (p - alpha * n) / p) : minKazanc;
      const yumusakKazanc = 0.65 * oncekiKazanc[k] + 0.35 * hamKazanc;
      oncekiKazanc[k] = yumusakKazanc;

      re[k] *= yumusakKazanc;
      im[k] *= yumusakKazanc;
      if (k > 0 && k < yari) {
        re[fftBoyutu - k] *= yumusakKazanc;
        im[fftBoyutu - k] *= yumusakKazanc;
      }
    }

    fftInPlace(re, im, true);

    const bas = c * hop;
    for (let i = 0; i < fftBoyutu && bas + i < cikti.length; i++) {
      const w = pencere[i];
      cikti[bas + i] += re[i] * w;
      pencereAgirlik[bas + i] += w * w;
    }
  }

  for (let i = 0; i < cikti.length; i++) {
    const agirlik = pencereAgirlik[i];
    cikti[i] = agirlik > 1e-6 ? cikti[i] / agirlik : suzulmus[i];
    if (!Number.isFinite(cikti[i])) cikti[i] = 0;
  }

  if (bildir) bildir(80);

  if (normalize) {
    let kare = 0;
    for (let i = 0; i < cikti.length; i++) {
      kare += cikti[i] * cikti[i];
    }
    const mevcutRms = Math.sqrt(kare / Math.max(1, cikti.length));
    const hedefRms = Math.pow(10, -16 / 20); // -16 dBFS
    if (mevcutRms > 1e-5) {
      const kazanc = Math.min(4.0, Math.max(0.5, hedefRms / mevcutRms));
      const tavan = Math.pow(10, -1 / 20); // -1 dBFS
      for (let i = 0; i < cikti.length; i++) {
        const v = cikti[i] * kazanc;
        cikti[i] = Math.abs(v) > tavan ? Math.sign(v) * tavan : v;
      }
    }
  }

  if (bildir) bildir(95);
  return cikti;
}

/**
 * Mono Float32Array PCM verisinden 44 bayt başlıklı standart 16-bit WAV dosyası üretir.
 */
export function pcm16WavOlustur(ornekler: Float32Array, orneklemeHz: number): ArrayBuffer {
  const kanalSayisi = 1;
  const bitDerinligi = 16;
  const veriBayt = ornekler.length * 2;
  const buffer = new ArrayBuffer(44 + veriBayt);
  const view = new DataView(buffer);

  const asciiYaz = (offset: number, metin: string) => {
    for (let i = 0; i < metin.length; i++) {
      view.setUint8(offset + i, metin.charCodeAt(i));
    }
  };

  asciiYaz(0, 'RIFF');
  view.setUint32(4, 36 + veriBayt, true);
  asciiYaz(8, 'WAVE');
  asciiYaz(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, kanalSayisi, true);
  view.setUint32(24, orneklemeHz, true);
  view.setUint32(28, (orneklemeHz * kanalSayisi * bitDerinligi) / 8, true);
  view.setUint16(32, (kanalSayisi * bitDerinligi) / 8, true);
  view.setUint16(34, bitDerinligi, true);
  asciiYaz(36, 'data');
  view.setUint32(40, veriBayt, true);

  let pos = 44;
  for (let i = 0; i < ornekler.length; i++) {
    const s = Number.isFinite(ornekler[i]) ? Math.max(-1, Math.min(1, ornekler[i])) : 0;
    view.setInt16(pos, s < 0 ? s * 0x8000 : s * 0x7fff, true);
    pos += 2;
  }

  return buffer;
}
