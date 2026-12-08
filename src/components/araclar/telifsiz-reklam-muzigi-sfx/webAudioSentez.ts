/**
 * Gonet Labs — Tarayıcı İçi WebAudio Sentetik Ses Üreticisi ve WAV Kodlayıcısı
 * Sıfır harici bağımlılık · MIT uyumlu · 0 bayt sunucu aktarımı.
 */

export type SesKategorisi = 'muzik' | 'sfx';

export type RuhHali = 'kurumsal' | 'enerjik' | 'sinematik' | 'minimal' | 'lofi';

export type SfxTuru =
  | 'logo-sting'
  | 'whoosh'
  | 'bildirim-chime'
  | 'yukselis-riser'
  | 'tiklama-pop';

export interface UretimParametreleri {
  kategori: SesKategorisi;
  ruhHali: RuhHali;
  sfxTuru: SfxTuru;
  bpm: number;
  sureSn: number;
  tohum?: number;
}

const ORNEKLEME_HIZI = 44100;

const AKOR_ILERLEYISLERI: Record<
  RuhHali,
  { akorlar: number[][]; basKokleri: number[]; dalga: OscillatorType; parlaklik: number }
> = {
  kurumsal: {
    akorlar: [
      [261.63, 329.63, 392.0, 493.88], // Cmaj7
      [220.0, 261.63, 329.63, 392.0],  // Am7
      [174.61, 220.0, 261.63, 349.23], // Fmaj7
      [196.0, 246.94, 293.66, 392.0],  // G6
    ],
    basKokleri: [130.81, 110.0, 87.31, 98.0],
    dalga: 'triangle',
    parlaklik: 2200,
  },
  enerjik: {
    akorlar: [
      [293.66, 349.23, 440.0, 523.25], // Dm7
      [233.08, 293.66, 349.23, 440.0], // Bbmaj7
      [261.63, 329.63, 392.0, 523.25], // C
      [220.0, 277.18, 329.63, 440.0],  // A
    ],
    basKokleri: [146.83, 116.54, 130.81, 110.0],
    dalga: 'sawtooth',
    parlaklik: 2800,
  },
  sinematik: {
    akorlar: [
      [220.0, 261.63, 329.63, 493.88], // Am9
      [174.61, 220.0, 261.63, 392.0],  // Fmaj9
      [196.0, 246.94, 293.66, 440.0],  // G9
      [164.81, 196.0, 246.94, 329.63], // Em7
    ],
    basKokleri: [110.0, 87.31, 98.0, 82.41],
    dalga: 'sawtooth',
    parlaklik: 1300,
  },
  minimal: {
    akorlar: [
      [261.63, 329.63, 392.0],
      [246.94, 293.66, 392.0],
      [220.0, 261.63, 329.63],
      [196.0, 261.63, 329.63],
    ],
    basKokleri: [130.81, 123.47, 110.0, 98.0],
    dalga: 'sine',
    parlaklik: 1800,
  },
  lofi: {
    akorlar: [
      [261.63, 311.13, 392.0, 466.16], // Cm7
      [174.61, 207.65, 261.63, 311.13], // Fm7
      [233.08, 293.66, 349.23, 415.3],  // Bb7
      [155.56, 196.0, 233.08, 293.66],  // Ebmaj7
    ],
    basKokleri: [130.81, 87.31, 116.54, 77.78],
    dalga: 'triangle',
    parlaklik: 1150,
  },
};

function olusturSozdeRastgele(tohum: number): () => number {
  let s = (tohum >>> 0) || 1337;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function gurultuTamponuOlustur(ctx: BaseAudioContext, sureSn: number, rand: () => number): AudioBuffer {
  const ornekSayisi = Math.max(1, Math.floor(ctx.sampleRate * sureSn));
  const buf = ctx.createBuffer(2, ornekSayisi, ctx.sampleRate);
  for (let kanal = 0; kanal < 2; kanal++) {
    const veri = buf.getChannelData(kanal);
    for (let i = 0; i < ornekSayisi; i++) {
      veri[i] = rand() * 2 - 1;
    }
  }
  return buf;
}

function muzikSentezle(ctx: OfflineAudioContext, param: UretimParametreleri, cikis: AudioNode): void {
  const sure = Math.min(30, Math.max(3, param.sureSn));
  const bpm = Math.min(150, Math.max(70, param.bpm));
  const vurusSn = 60 / bpm;
  const ayar = AKOR_ILERLEYISLERI[param.ruhHali] ?? AKOR_ILERLEYISLERI.kurumsal;
  const rand = olusturSozdeRastgele(param.tohum ?? 2026);

  const masterFiltre = ctx.createBiquadFilter();
  masterFiltre.type = 'lowpass';
  masterFiltre.frequency.value = ayar.parlaklik;
  masterFiltre.Q.value = 0.7;
  masterFiltre.connect(cikis);

  const toplamVurus = Math.ceil(sure / vurusSn);
  for (let v = 0; v < toplamVurus; v++) {
    const t = v * vurusSn;
    if (t >= sure - 0.05) break;

    const olcu = Math.floor(v / 4) % ayar.akorlar.length;
    const vurusIci = v % 4;

    // Ölçü başında sıcak akor + bas
    if (vurusIci === 0) {
      const akor = ayar.akorlar[olcu];
      const akorSure = Math.min(vurusSn * 3.85, sure - t);
      for (const frek of akor) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = ayar.dalga;
        osc.frequency.setValueAtTime(frek, t);
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.linearRampToValueAtTime(0.065, t + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.001, t + Math.max(0.12, akorSure));
        osc.connect(gain);
        gain.connect(masterFiltre);
        osc.start(t);
        osc.stop(t + akorSure);
      }

      const basOsc = ctx.createOscillator();
      const basGain = ctx.createGain();
      basOsc.type = 'sine';
      basOsc.frequency.setValueAtTime(ayar.basKokleri[olcu], t);
      basGain.gain.setValueAtTime(0.0001, t);
      basGain.gain.linearRampToValueAtTime(0.22, t + 0.02);
      basGain.gain.exponentialRampToValueAtTime(0.001, t + Math.max(0.15, akorSure));
      basOsc.connect(basGain);
      basGain.connect(cikis);
      basOsc.start(t);
      basOsc.stop(t + akorSure);
    }

    // Minimal veya enerjik arpej notası
    const akorNotlari = ayar.akorlar[olcu];
    const arpFrek = akorNotlari[(v + (rand() > 0.7 ? 1 : 0)) % akorNotlari.length] * 2;
    const arpOsc = ctx.createOscillator();
    const arpGain = ctx.createGain();
    arpOsc.type = 'sine';
    arpOsc.frequency.setValueAtTime(arpFrek, t);
    const arpSure = Math.min(vurusSn * 0.65, sure - t);
    arpGain.gain.setValueAtTime(0.0001, t);
    arpGain.gain.linearRampToValueAtTime(param.ruhHali === 'minimal' ? 0.09 : 0.055, t + 0.015);
    arpGain.gain.exponentialRampToValueAtTime(0.0008, t + Math.max(0.08, arpSure));
    arpOsc.connect(arpGain);
    arpGain.connect(masterFiltre);
    arpOsc.start(t);
    arpOsc.stop(t + arpSure);

    // Kick darbesi (1 ve 3. vuruşlar, sinematik/minimal hariç hafif)
    if (param.ruhHali !== 'minimal' && (vurusIci === 0 || vurusIci === 2)) {
      const kickOsc = ctx.createOscillator();
      const kickGain = ctx.createGain();
      kickOsc.type = 'sine';
      kickOsc.frequency.setValueAtTime(125, t);
      kickOsc.frequency.exponentialRampToValueAtTime(44, t + 0.14);
      kickGain.gain.setValueAtTime(0.28, t);
      kickGain.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
      kickOsc.connect(kickGain);
      kickGain.connect(cikis);
      kickOsc.start(t);
      kickOsc.stop(t + Math.min(0.2, sure - t));
    }
  }
}

function sfxSentezle(ctx: OfflineAudioContext, param: UretimParametreleri, cikis: AudioNode): void {
  const sure = Math.min(10, Math.max(1.2, param.sureSn));
  const rand = olusturSozdeRastgele(param.tohum ?? 404);

  switch (param.sfxTuru) {
    case 'logo-sting': {
      const notalar = [523.25, 659.25, 783.99, 1046.5];
      notalar.forEach((f, idx) => {
        const t = idx * 0.14;
        if (t >= sure - 0.1) return;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(f, t);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(0.18, t + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0008, Math.min(sure, t + 0.85));
        osc.connect(g);
        g.connect(cikis);
        osc.start(t);
        osc.stop(Math.min(sure, t + 0.9));
      });
      break;
    }
    case 'whoosh': {
      const src = ctx.createBufferSource();
      src.buffer = gurultuTamponuOlustur(ctx, sure, rand);
      const filtre = ctx.createBiquadFilter();
      filtre.type = 'bandpass';
      filtre.Q.value = 2.4;
      filtre.frequency.setValueAtTime(180, 0);
      filtre.frequency.exponentialRampToValueAtTime(3400, sure * 0.45);
      filtre.frequency.exponentialRampToValueAtTime(240, sure);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, 0);
      g.gain.linearRampToValueAtTime(0.45, sure * 0.42);
      g.gain.exponentialRampToValueAtTime(0.001, sure);
      src.connect(filtre);
      filtre.connect(g);
      g.connect(cikis);
      src.start(0);
      src.stop(sure);
      break;
    }
    case 'bildirim-chime': {
      [880, 1318.51].forEach((f, i) => {
        const t = i * 0.11;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, t);
        g.gain.setValueAtTime(0.001, t);
        g.gain.linearRampToValueAtTime(0.24, t + 0.01);
        g.gain.exponentialRampToValueAtTime(0.0008, Math.min(sure, t + 0.9));
        osc.connect(g);
        g.connect(cikis);
        osc.start(t);
        osc.stop(Math.min(sure, t + 0.95));
      });
      break;
    }
    case 'yukselis-riser': {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(95, 0);
      osc.frequency.exponentialRampToValueAtTime(1180, sure * 0.92);
      const f = ctx.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.setValueAtTime(320, 0);
      f.frequency.exponentialRampToValueAtTime(4800, sure * 0.92);
      g.gain.setValueAtTime(0.005, 0);
      g.gain.linearRampToValueAtTime(0.26, sure * 0.88);
      g.gain.exponentialRampToValueAtTime(0.001, sure);
      osc.connect(f);
      f.connect(g);
      g.connect(cikis);
      osc.start(0);
      osc.stop(sure);
      break;
    }
    case 'tiklama-pop':
    default: {
      const tekrar = Math.min(3, Math.max(1, Math.floor(sure / 0.45)));
      for (let i = 0; i < tekrar; i++) {
        const t = i * 0.35;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(760, t);
        osc.frequency.exponentialRampToValueAtTime(220, t + 0.06);
        g.gain.setValueAtTime(0.32, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
        osc.connect(g);
        g.connect(cikis);
        osc.start(t);
        osc.stop(t + 0.09);
      }
      break;
    }
  }
}

export async function sentetikAudioBufferUret(param: UretimParametreleri): Promise<AudioBuffer> {
  const sure =
    param.kategori === 'muzik'
      ? Math.min(30, Math.max(3, param.sureSn))
      : Math.min(10, Math.max(1.2, param.sureSn));
  const ornekSayisi = Math.floor(ORNEKLEME_HIZI * sure);

  const OfflineCtx =
    window.OfflineAudioContext ||
    (window as unknown as { webkitOfflineAudioContext: typeof OfflineAudioContext })
      .webkitOfflineAudioContext;

  const ctx = new OfflineCtx(2, ornekSayisi, ORNEKLEME_HIZI);
  const master = ctx.createGain();
  master.gain.setValueAtTime(0.001, 0);
  master.gain.linearRampToValueAtTime(0.85, 0.02);
  master.gain.setValueAtTime(0.85, Math.max(0.03, sure - 0.12));
  master.gain.linearRampToValueAtTime(0.0001, sure);
  master.connect(ctx.destination);

  if (param.kategori === 'muzik') {
    muzikSentezle(ctx, { ...param, sureSn: sure }, master);
  } else {
    sfxSentezle(ctx, { ...param, sureSn: sure }, master);
  }

  return ctx.startRendering();
}

export function audioBufferToWavBlob(buffer: AudioBuffer): Blob {
  const kanalSayisi = buffer.numberOfChannels;
  const ornekSayisi = buffer.length;
  const bitDerinligi = 16;
  const blokHizalama = (kanalSayisi * bitDerinligi) / 8;
  const veriBoyutu = ornekSayisi * blokHizalama;
  const toplamBoyut = 44 + veriBoyutu;

  const arrayBuffer = new ArrayBuffer(toplamBoyut);
  const view = new DataView(arrayBuffer);

  const metinYaz = (offset: number, metin: string) => {
    for (let i = 0; i < metin.length; i++) {
      view.setUint8(offset + i, metin.charCodeAt(i));
    }
  };

  metinYaz(0, 'RIFF');
  view.setUint32(4, 36 + veriBoyutu, true);
  metinYaz(8, 'WAVE');
  metinYaz(12, 'fmt ');
  view.setUint32(16, 16, true); // PCM alt parça boyutu
  view.setUint16(20, 1, true); // PCM = 1
  view.setUint16(22, kanalSayisi, true);
  view.setUint32(24, buffer.sampleRate, true);
  view.setUint32(28, buffer.sampleRate * blokHizalama, true);
  view.setUint16(32, blokHizalama, true);
  view.setUint16(34, bitDerinligi, true);
  metinYaz(36, 'data');
  view.setUint32(40, veriBoyutu, true);

  const kanallar: Float32Array[] = [];
  for (let k = 0; k < kanalSayisi; k++) {
    kanallar.push(buffer.getChannelData(k));
  }

  let yazmaOfseti = 44;
  for (let i = 0; i < ornekSayisi; i++) {
    for (let k = 0; k < kanalSayisi; k++) {
      const ornek = Math.max(-1, Math.min(1, kanallar[k][i]));
      view.setInt16(yazmaOfseti, ornek < 0 ? ornek * 0x8000 : ornek * 0x7fff, true);
      yazmaOfseti += 2;
    }
  }

  return new Blob([arrayBuffer], { type: 'audio/wav' });
}

export function dalgaFormuOrnekle(buffer: AudioBuffer, cubukSayisi = 64): number[] {
  const kanal = buffer.getChannelData(0);
  const adim = Math.max(1, Math.floor(kanal.length / cubukSayisi));
  const sonuc: number[] = [];
  let tepe = 0.001;

  for (let i = 0; i < cubukSayisi; i++) {
    const bas = i * adim;
    const son = Math.min(kanal.length, bas + adim);
    let maks = 0;
    for (let j = bas; j < son; j++) {
      const mutlak = Math.abs(kanal[j]);
      if (mutlak > maks) maks = mutlak;
    }
    if (maks > tepe) tepe = maks;
    sonuc.push(maks);
  }

  return sonuc.map((v) => Math.max(0.08, Math.min(1, v / tepe)));
}

export function dosyaAdiUret(param: UretimParametreleri): string {
  const etiket = param.kategori === 'muzik' ? `muzik-${param.ruhHali}` : `sfx-${param.sfxTuru}`;
  return `gonet-telifsiz-${etiket}-${Math.round(param.sureSn)}sn.wav`.toLowerCase();
}
