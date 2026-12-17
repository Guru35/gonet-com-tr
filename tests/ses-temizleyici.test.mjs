import test from 'node:test';
import assert from 'node:assert/strict';
import { oku, sayfa, jsonLd } from './yardimci.mjs';
import {
  lineerYenidenOrnekle,
  akustikOlcumHesapla,
  yerelSpektralTemizle,
  pcm16WavOlustur,
} from '../src/components/araclar/ses-temizleyici/wavKodlayici.ts';

test('wavKodlayici: lineerYenidenOrnekle 16 kHz -> 48 kHz uzunluğu 3 katına çıkarır', () => {
  const girdi = new Float32Array(1600);
  for (let i = 0; i < girdi.length; i++) {
    girdi[i] = Math.sin((2 * Math.PI * 440 * i) / 16000);
  }
  const cikti = lineerYenidenOrnekle(girdi, 16000, 48000);
  assert.equal(cikti.length, 4800);
  for (let i = 0; i < cikti.length; i++) {
    assert.ok(Number.isFinite(cikti[i]), 'Örnek değeri sonlu olmalı');
  }
});

test('wavKodlayici: yerelSpektralTemizle gürültü tabanını düşürür ve NaN üretmez', () => {
  const hz = 16000;
  const sureSn = 2;
  const toplam = hz * sureSn;
  const girdi = new Float32Array(toplam);

  for (let i = 0; i < toplam; i++) {
    const t = i / hz;
    const ugultu = 0.04 * Math.sin(2 * Math.PI * 55 * t) + 0.02 * Math.sin(2 * Math.PI * 120 * t);
    const konusma = t > 0.5 && t < 1.5 ? 0.35 * Math.sin(2 * Math.PI * 440 * t) : 0;
    girdi[i] = ugultu + konusma;
  }

  const once = akustikOlcumHesapla(girdi, hz);
  const temiz = yerelSpektralTemizle(girdi, hz, { siddet: 'dengeli', normalize: false });
  const sonra = akustikOlcumHesapla(temiz, hz);

  assert.equal(temiz.length, girdi.length);
  for (let i = 0; i < temiz.length; i++) {
    assert.ok(Number.isFinite(temiz[i]), 'Temizlenmiş örnek sonlu olmalı');
  }
  assert.ok(
    sonra.gurultuTabaniDbfs < once.gurultuTabaniDbfs,
    `Gürültü tabanı düşmeli (önce=${once.gurultuTabaniDbfs}, sonra=${sonra.gurultuTabaniDbfs})`,
  );
});

test('wavKodlayici: pcm16WavOlustur geçerli RIFF/WAVE başlığı üretir', () => {
  const ornek = new Float32Array([0, 0.5, -0.5, 1, -1]);
  const buf = pcm16WavOlustur(ornek, 16000);
  assert.equal(buf.byteLength, 44 + ornek.length * 2);

  const bytes = new Uint8Array(buf);
  const riff = String.fromCharCode(bytes[0], bytes[1], bytes[2], bytes[3]);
  const wave = String.fromCharCode(bytes[8], bytes[9], bytes[10], bytes[11]);
  assert.equal(riff, 'RIFF');
  assert.equal(wave, 'WAVE');
});

test('/araclar/ses-temizleyici: derlenmiş sayfa, KVKK kalkanı, dönüşüm kancası ve JSON-LD doğrulanır', () => {
  const html = sayfa('/araclar/ses-temizleyici');
  assert.ok(html, 'dist/araclar/ses-temizleyici/index.html üretilmiş olmalı');
  assert.ok(html.includes('KVKK Sıfır-Saklama Beyanı'), 'KVKK sıfır-saklama beyanı görünür olmalı');
  assert.ok(
    html.includes('https://panel.gonet.com.tr/api/halka-acik/arac-lead'),
    'AracDonusumKancasi halka açık lead kapısı sayfada bulunmalı',
  );
  assert.ok(
    html.includes('aria-label="KVKK ve Şeffaf Yapay Zekâ Güvencesi"'),
    'RızaGo KVKK ters-kancası sayfada bulunmalı',
  );

  const dugumler = jsonLd(html);
  const swApp = dugumler.find(
    (d) => d['@type'] === 'SoftwareApplication' && d['@id']?.includes('/araclar/ses-temizleyici#app'),
  );
  assert.ok(swApp, 'SoftwareApplication şeması bulunmalı');
  assert.equal(swApp.creator?.name, 'Gonet Labs');

  const bc = dugumler.find(
    (d) => d['@type'] === 'BreadcrumbList' && d['@id']?.includes('/araclar/ses-temizleyici#breadcrumb'),
  );
  assert.ok(bc, 'BreadcrumbList şeması bulunmalı');

  const faq = dugumler.find((d) => d['@type'] === 'FAQPage');
  assert.ok(faq, 'FAQPage şeması bulunmalı');

  const workerKaynak = oku('src/components/araclar/ses-temizleyici/sesTemizleyiciWorker.ts');
  assert.ok(!/https?:\/\/[^'"\s]*hf\.space/i.test(workerKaynak), 'Worker içinde dış hf.space çağrısı olmamalı');
  assert.ok(!/https?:\/\/[^'"\s]*mrfake\.name/i.test(workerKaynak), 'Worker içinde dış telemetri çağrısı olmamalı');
});
