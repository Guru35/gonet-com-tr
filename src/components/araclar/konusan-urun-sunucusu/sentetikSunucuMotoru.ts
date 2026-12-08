/**
 * Gonet Labs — Tarayıcı İçi Sentetik Konuşan Ürün Sunucusu Motoru (MIT)
 * Gerçek insan fotoğrafı yükleme veya ses klonlama içermez (KVKK & Deepfake Kalkanı).
 * Yalnızca 3 sabit sentetik vektörel/tuval karakterle dudak-senkronlu ürün sunumu üretir.
 */

export type SentetikKarakterId = 'elif' | 'demir' | 'lara';

export type SunumTonu = 'kurumsal' | 'enerjik' | 'teknik';

export interface SentetikKarakter {
  readonly id: SentetikKarakterId;
  readonly ad: string;
  readonly rol: string;
  readonly aciklama: string;
  readonly ceketRenk: string;
  readonly vurguRenk: string;
  readonly tenRenk: string;
  readonly sacRenk: string;
  readonly temelFrekansHz: number;
  readonly konusmaHizi: number;
}

export const SABIT_SENTETIK_KARAKTERLER: readonly SentetikKarakter[] = [
  {
    id: 'elif',
    ad: 'Elif (Sentetik-01)',
    rol: 'Kurumsal Ürün Sunucusu',
    aciklama: 'Güven veren, net ve dengeli kurumsal tanıtım tonu.',
    ceketRenk: '#0f172a',
    vurguRenk: '#c80000',
    tenRenk: '#f1c7a6',
    sacRenk: '#1e293b',
    temelFrekansHz: 215,
    konusmaHizi: 1.0,
  },
  {
    id: 'demir',
    ad: 'Demir (Sentetik-02)',
    rol: 'Teknik Ürün Anlatıcısı',
    aciklama: 'Donanım, SaaS ve B2B çözümler için otoriter anlatım.',
    ceketRenk: '#1e293b',
    vurguRenk: '#0369a1',
    tenRenk: '#e5b895',
    sacRenk: '#0f172a',
    temelFrekansHz: 132,
    konusmaHizi: 0.96,
  },
  {
    id: 'lara',
    ad: 'Lara (Sentetik-03)',
    rol: 'Kampanya & Reels Sunucusu',
    aciklama: 'Hızlı, dinamik e-ticaret ve lansman sunum temposu.',
    ceketRenk: '#312e81',
    vurguRenk: '#c80000',
    tenRenk: '#f4cfb3',
    sacRenk: '#3b2417',
    temelFrekansHz: 235,
    konusmaHizi: 1.08,
  },
] as const;

export function karakterGetir(id: string): SentetikKarakter {
  return SABIT_SENTETIK_KARAKTERLER.find((k) => k.id === id) ?? SABIT_SENTETIK_KARAKTERLER[0];
}

export interface HeceZamanDilimi {
  baslangicSn: number;
  bitisSn: number;
  agizAcikligi: number; // 0..1
  heceMetni: string;
}

/**
 * Türkçe metni dudak-senkron zaman dilimlerine ve altyazı satırlarına ayırır.
 */
export function metindenHeceZamanCizelgesiUret(
  metin: string,
  ton: SunumTonu,
  karakter: SentetikKarakter
): { toplamSureSn: number; dilimler: HeceZamanDilimi[] } {
  const temiz = metin.trim().replace(/\s+/g, ' ');
  const kelimeler = temiz ? temiz.split(' ') : ['Merhaba'];
  const tonCarpani = ton === 'enerjik' ? 0.88 : ton === 'teknik' ? 1.08 : 1.0;
  const hiz = (1 / karakter.konusmaHizi) * tonCarpani;

  const dilimler: HeceZamanDilimi[] = [];
  let imlec = 0.15;

  for (const kelime of kelimeler) {
    const uzunluk = Math.max(2, kelime.length);
    const parcaSayisi = Math.max(1, Math.min(4, Math.ceil(uzunluk / 3)));
    const kelimeSuresi = Math.max(0.24, uzunluk * 0.068 * hiz);
    const parcaSuresi = kelimeSuresi / parcaSayisi;

    for (let i = 0; i < parcaSayisi; i++) {
      const sesliVar = /[aeıioöuüAEIİOÖUÜ]/.test(kelime[Math.min(kelime.length - 1, i * 2)] ?? 'a');
      const aciklik = sesliVar ? 0.55 + ((i + uzunluk) % 3) * 0.15 : 0.25 + (i % 2) * 0.18;
      dilimler.push({
        baslangicSn: imlec,
        bitisSn: imlec + parcaSuresi * 0.86,
        agizAcikligi: Math.min(1, aciklik),
        heceMetni: kelime,
      });
      imlec += parcaSuresi;
    }
    imlec += /[.,!?;:]$/.test(kelime) ? 0.22 * hiz : 0.06 * hiz;
  }

  return {
    toplamSureSn: Math.min(30, Math.max(2.5, imlec + 0.35)),
    dilimler,
  };
}

/**
 * Tarayıcı içi OfflineAudioContext ile sentetik konuşma ritmi / hece ses zarfı (.WAV) üretir.
 * Gerçek ses klonlaması yapmaz; yalnız nötr sentetik formant/armonik önizleme üretir.
 */
export async function sentetikSunumSesiUret(
  karakter: SentetikKarakter,
  dilimler: HeceZamanDilimi[],
  toplamSureSn: number
): Promise<AudioBuffer> {
  const ornekHizi = 22050;
  const kareSayisi = Math.ceil(toplamSureSn * ornekHizi);
  const ctx = new OfflineAudioContext(1, kareSayisi, ornekHizi);

  for (const d of dilimler) {
    const sure = Math.max(0.06, d.bitisSn - d.baslangicSn);
    const osc = ctx.createOscillator();
    const altOsc = ctx.createOscillator();
    const filtre = ctx.createBiquadFilter();
    const kazanc = ctx.createGain();

    const perdefark = 1 + (d.agizAcikligi - 0.5) * 0.14;
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(karakter.temelFrekansHz * perdefark, d.baslangicSn);

    altOsc.type = 'triangle';
    altOsc.frequency.setValueAtTime(karakter.temelFrekansHz * 2 * perdefark, d.baslangicSn);

    filtre.type = 'bandpass';
    filtre.frequency.setValueAtTime(550 + d.agizAcikligi * 1100, d.baslangicSn);
    filtre.Q.setValueAtTime(2.4, d.baslangicSn);

    kazanc.gain.setValueAtTime(0.0001, d.baslangicSn);
    kazanc.gain.exponentialRampToValueAtTime(0.14 * d.agizAcikligi + 0.04, d.baslangicSn + 0.02);
    kazanc.gain.exponentialRampToValueAtTime(0.0001, d.baslangicSn + sure);

    osc.connect(filtre);
    altOsc.connect(filtre);
    filtre.connect(kazanc);
    kazanc.connect(ctx.destination);

    osc.start(d.baslangicSn);
    altOsc.start(d.baslangicSn);
    osc.stop(d.baslangicSn + sure + 0.01);
    altOsc.stop(d.baslangicSn + sure + 0.01);
  }

  return ctx.startRendering();
}

export function audioBufferToWavBlob(buffer: AudioBuffer): Blob {
  const numChannels = buffer.numberOfChannels;
  const sampleRate = buffer.sampleRate;
  const bitDepth = 16;
  const samples = buffer.getChannelData(0);
  const blockAlign = (numChannels * bitDepth) / 8;
  const byteRate = sampleRate * blockAlign;
  const dataSize = samples.length * blockAlign;
  const arrayBuffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(arrayBuffer);

  const yazStr = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  yazStr(0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  yazStr(8, 'WAVE');
  yazStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, byteRate, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, bitDepth, true);
  yazStr(36, 'data');
  view.setUint32(40, dataSize, true);

  let offset = 44;
  for (let i = 0; i < samples.length; i++) {
    const clamped = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(offset, clamped < 0 ? clamped * 0x8000 : clamped * 0x7fff, true);
    offset += 2;
  }

  return new Blob([arrayBuffer], { type: 'audio/wav' });
}

export interface SahneCizimSecenekleri {
  karakter: SentetikKarakter;
  urunAdi: string;
  aktifMetin: string;
  agizAcikligi: number;
  zamanSn: number;
  azaltilmisHareket: boolean;
}

/**
 * 16:9 tuval üzerinde sentetik konuşan ürün sunucusu sahnesini ve altyazı bandını çizer.
 */
export function sentetikSahneCiz(
  ctx: CanvasRenderingContext2D,
  genislik: number,
  yukseklik: number,
  sec: SahneCizimSecenekleri
): void {
  const { karakter, urunAdi, aktifMetin, agizAcikligi, zamanSn, azaltilmisHareket } = sec;

  // Arka plan stüdyo ızgarası
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, genislik, yukseklik);

  ctx.strokeStyle = 'rgba(255,255,255,0.06)';
  ctx.lineWidth = 1;
  for (let x = 0; x < genislik; x += 40) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, yukseklik);
    ctx.stroke();
  }
  for (let y = 0; y < yukseklik; y += 40) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(genislik, y);
    ctx.stroke();
  }

  // Sol tarafta ürün vitrin kartı
  const kartX = 36;
  const kartY = 44;
  const kartW = Math.round(genislik * 0.42);
  const kartH = yukseklik - 130;

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(kartX, kartY, kartW, kartH);
  ctx.strokeStyle = '#000000';
  ctx.lineWidth = 3;
  ctx.strokeRect(kartX, kartY, kartW, kartH);

  // Üst şerit
  ctx.fillStyle = karakter.vurguRenk;
  ctx.fillRect(kartX, kartY, kartW, 10);

  ctx.fillStyle = '#475569';
  ctx.font = '600 12px Inter, system-ui, sans-serif';
  ctx.fillText('ÜRÜN VİTRİNİ · SENTETİK SUNUM', kartX + 20, kartY + 42);

  ctx.fillStyle = '#0f172a';
  ctx.font = '700 22px Inter, system-ui, sans-serif';
  const baslik = (urunAdi.trim() || 'Gonet Ürün Tanıtımı').slice(0, 34);
  ctx.fillText(baslik, kartX + 20, kartY + 78);

  // Stilize ürün kutusu
  ctx.fillStyle = '#f1f5f9';
  ctx.fillRect(kartX + 20, kartY + 102, kartW - 40, kartH - 130);
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(kartX + 20, kartY + 102, kartW - 40, kartH - 130);

  ctx.fillStyle = karakter.vurguRenk;
  ctx.fillRect(kartX + 36, kartY + 122, 46, 8);
  ctx.fillStyle = '#0f172a';
  ctx.font = '600 14px Inter, system-ui, sans-serif';
  ctx.fillText('KVKK Güvenli Sentetik Stüdyo', kartX + 36, kartY + 154);
  ctx.fillStyle = '#334155';
  ctx.font = '400 13px Inter, system-ui, sans-serif';
  ctx.fillText(`Sunucu: ${karakter.ad}`, kartX + 36, kartY + 180);

  // Sağ tarafta sentetik avatar (insan fotoğrafı değil, vektörel karakter)
  const avatarX = Math.round(genislik * 0.72);
  const nefes = azaltilmisHareket ? 0 : Math.sin(zamanSn * 2.4) * 2.5;
  const avatarY = Math.round(yukseklik * 0.45 + nefes);

  // Omuz / Ceket
  ctx.fillStyle = karakter.ceketRenk;
  ctx.beginPath();
  ctx.moveTo(avatarX - 95, yukseklik - 74);
  ctx.quadraticCurveTo(avatarX - 90, avatarY + 55, avatarX, avatarY + 52);
  ctx.quadraticCurveTo(avatarX + 90, avatarY + 55, avatarX + 95, yukseklik - 74);
  ctx.closePath();
  ctx.fill();

  // Yaka vurgusu
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(avatarX - 24, avatarY + 52);
  ctx.lineTo(avatarX, avatarY + 95);
  ctx.lineTo(avatarX + 24, avatarY + 52);
  ctx.closePath();
  ctx.fill();

  // Baş
  ctx.fillStyle = karakter.tenRenk;
  ctx.beginPath();
  ctx.arc(avatarX, avatarY, 54, 0, Math.PI * 2);
  ctx.fill();

  // Saç
  ctx.fillStyle = karakter.sacRenk;
  ctx.beginPath();
  ctx.arc(avatarX, avatarY - 12, 56, Math.PI * 0.95, Math.PI * 2.05);
  ctx.fill();

  // Gözler (periyodik göz kırpma)
  const kirpma = !azaltilmisHareket && Math.sin(zamanSn * 1.7) > 0.96;
  ctx.fillStyle = '#0f172a';
  if (kirpma) {
    ctx.fillRect(avatarX - 24, avatarY - 8, 12, 2);
    ctx.fillRect(avatarX + 12, avatarY - 8, 12, 2);
  } else {
    ctx.beginPath();
    ctx.arc(avatarX - 18, avatarY - 8, 4.5, 0, Math.PI * 2);
    ctx.arc(avatarX + 18, avatarY - 8, 4.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Dudak-senkron ağız
  const agizYukseklik = 3 + agizAcikligi * 15;
  ctx.fillStyle = '#7f1d1d';
  ctx.beginPath();
  ctx.ellipse(avatarX, avatarY + 22, 16, agizYukseklik / 2, 0, 0, Math.PI * 2);
  ctx.fill();

  // Sağ üst Sentetik AI rozeti
  ctx.fillStyle = 'rgba(255,255,255,0.95)';
  ctx.fillRect(genislik - 248, 18, 224, 28);
  ctx.fillStyle = '#0f172a';
  ctx.font = '600 11px Inter, system-ui, sans-serif';
  ctx.fillText('SENTETİK AI KARAKTER · GONET LABS', genislik - 236, 36);

  // Alt altyazı şeridi
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, yukseklik - 74, genislik, 74);
  ctx.fillStyle = karakter.vurguRenk;
  ctx.fillRect(0, yukseklik - 74, genislik, 3);

  ctx.fillStyle = '#ffffff';
  ctx.font = '500 16px Inter, system-ui, sans-serif';
  const satir = aktifMetin.trim().slice(0, 72) || 'Ürün tanıtım metninizi girerek sentetik sunumu başlatın.';
  ctx.fillText(satir, 32, yukseklik - 32);
}
