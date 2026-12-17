import test from 'node:test';
import assert from 'node:assert/strict';
import { oku, sayfa, jsonLd, coz } from './yardimci.mjs';

function gizliBloklariSoy(html) {
  let temiz = html
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<script\b[\s\S]*?<\/script\s*>/gi, ' ')
    .replace(/<style\b[\s\S]*?<\/style\s*>/gi, ' ')
    .replace(/<template\b[\s\S]*?<\/template\s*>/gi, ' ');
  let onceki;
  do {
    onceki = temiz;
    temiz = temiz.replace(/<details\b[^>]*>(?:(?!<details\b)[\s\S])*?<\/details\s*>/gi, ' ');
    temiz = temiz.replace(
      /<([a-z0-9]+)\b[^>]*(?:(?<![a-z0-9-])hidden(?=\s*=|\s|>|\/)|class\s*=\s*["'][^"']*\bhidden\b[^"']*["']|style\s*=\s*["'][^"']*display\s*:\s*none[^"']*["']|aria-hidden\s*=\s*["']true["'])[^>]*>(?:(?!<\1\b)[\s\S])*?<\/\1\s*>/gi,
      ' ',
    );
  } while (temiz !== onceki);
  return temiz;
}

function acikGorunurMetin(html) {
  return coz(gizliBloklariSoy(html).replace(/<[^>]+>/g, ' '))
    .replace(/\s+/g, ' ')
    .trim();
}

function seffafBeyanAsideMetni(html) {
  const soyulmus = gizliBloklariSoy(html);
  const eslesme = /<aside\b[^>]*\bdata-seffaf-ai-operator-beyani=["']true["'][^>]*>([\s\S]*?)<\/aside\s*>/i.exec(soyulmus);
  if (!eslesme) return '';
  return coz(eslesme[1].replace(/<[^>]+>/g, ' '))
    .replace(/\s+/g, ' ')
    .trim();
}
import {
  alanAdiNormalizeEt,
  alanAdiSha256,
  plgRiskSkoruHesapla,
  piiOnTaramaDogrula,
  faturaTutarHesaplaKurus,
  sessionStorageOzetYaz,
  sessionStorageOzetOku,
} from '../src/components/araclar/kvkk-denetim/plg-vitrin-motoru.mjs';
import {
  kvkkDenetimSchemasUret,
  llmsTxtKesitiUret,
  aiMarkdownKartiUret,
  aeoPaketiniDogrula,
} from '../src/components/araclar/kvkk-denetim/aeo-schema-ve-llms.mjs';

test('KVKKSG1-010 motor: SSRF koruma, 0-Float tevkifat ve 0-PII sessionStorage TTL', () => {
  assert.equal(alanAdiNormalizeEt('https://Ornek-Sirket.COM.TR/kvkk?a=1'), 'ornek-sirket.com.tr');
  assert.throws(() => alanAdiNormalizeEt('localhost'), /Geçerli ve halka açık/);
  assert.throws(() => alanAdiNormalizeEt('app.local'), /Yerel veya iç ağ/);
  assert.throws(() => alanAdiNormalizeEt('127.0.0.1'), /Özel veya geçersiz/);

  const sha = alanAdiSha256('ornek-sirket.com.tr');
  assert.match(sha, /^[0-9a-f]{64}$/);
  assert.equal(piiOnTaramaDogrula({ alan_adi_sha256: sha, skor: 50 }), true);
  assert.throws(() => piiOnTaramaDogrula({ not: 'test@ornek.com.tr' }), /PII/);

  const skor = plgRiskSkoruHesapla({
    alanAdi: 'ornek-sirket.com.tr',
    onayOncesiIzleyiciSayisi: 3,
    aydinlatmaMetniDurumu: 'eksik_muhur',
    hamEtiketler: ['GTM-1', 'G-2', 'FB-3'],
  });
  assert.equal(skor.skor, 50);
  assert.equal(skor.risk_sinifi, 'YUKSEK_RISK');
  assert.equal(skor.maskelenen_etiket_sayisi, 3);

  const fatura = faturaTutarHesaplaKurus({
    kademe: 'pro',
    kanal: 'tekil',
    adet: 12,
    belirlenmisAlici: true,
  });
  assert.equal(fatura.tevkifatUygulanir, true);
  assert.equal(fatura.tahsilEdilecekKurus, 1089360n);

  const depo = new Map();
  const sahteStorage = {
    getItem: (k) => depo.get(k) ?? null,
    setItem: (k, v) => depo.set(k, v),
    removeItem: (k) => depo.delete(k),
  };
  const yazilan = sessionStorageOzetYaz(sahteStorage, {
    alan_adi_sha256: sha,
    skor: 50,
    risk_sinifi: 'YUKSEK_RISK',
    olusma_epoch_sn: 1000,
    bitis_epoch_sn: 1900,
  });
  assert.equal(yazilan.bitis_epoch_sn, 1900);
  assert.ok(sessionStorageOzetOku(sahteStorage, 1500));
  assert.equal(sessionStorageOzetOku(sahteStorage, 1901), null);
});

test('KVKKSG1-010 AEO ve canlı HTML: 6 düğüm, 0 HTML entity, Chromium /v pattern ve şerhler', () => {
  const schemas = kvkkDenetimSchemasUret();
  const aeoSonuc = aeoPaketiniDogrula({
    schemas,
    llmsTxt: llmsTxtKesitiUret(),
    aiMarkdown: aiMarkdownKartiUret(),
  });
  assert.equal(aeoSonuc.gecti, true, `AEO ihlalleri: ${aeoSonuc.ihlaller.join('; ')}`);

  const html = sayfa('/araclar/kvkk-denetim');
  assert.ok(html, 'dist/araclar/kvkk-denetim/index.html üretilmiş olmalı');
  assert.ok(html.includes('pattern="^(?:https?://)?[A-Za-z0-9\\-]+(?:\\.[A-Za-z0-9\\-]+)+(?:/.*)?$"'), 'Chromium /v uyumlu pattern korunmalı');
  const gorunur = acikGorunurMetin(html);
  const asideMetni = seffafBeyanAsideMetni(html);
  assert.match(asideMetni, /\b1136\b/, '1136 sayılı Avukatlık Kanunu şerhi görünür <aside> içinde olmalı');
  assert.ok(gorunur.includes('0729129852100001'), 'MERSİS numarası açık görünür metinde olmalı');
  assert.ok(asideMetni.includes('Gökhan Kazancı'), 'Operatör onay bağı görünür <aside> içinde olmalı');
  assert.ok(asideMetni.includes('Yapay Zekâ Ajanı'), 'Yapay Zekâ Ajanı beyanı görünür <aside> içinde olmalı');

  const dugumler = jsonLd(html);
  const app = dugumler.find((d) => d['@id'] === 'https://gonet.com.tr/araclar/kvkk-denetim#app');
  const howto = dugumler.find((d) => d['@id'] === 'https://gonet.com.tr/araclar/kvkk-denetim#howto');
  const faq = dugumler.find((d) => d['@id'] === 'https://gonet.com.tr/araclar/kvkk-denetim#faq');
  assert.ok(app, 'SoftwareApplication JSON-LD düğümü bulunmalı');
  assert.ok(howto, 'HowTo JSON-LD düğümü bulunmalı');
  assert.ok(faq, 'FAQPage JSON-LD düğümü bulunmalı');

  const llmsTxt = oku('public/llms.txt');
  const aiKart = oku('public/ai/gonet-kvkk-rizago.md');
  assert.ok(llmsTxt.includes('https://gonet.com.tr/araclar/kvkk-denetim'));
  assert.ok(llmsTxt.includes('https://gonet.com.tr/ai/gonet-kvkk-rizago.md'));
  assert.ok(!/&#0?39;|&quot;|&amp;|\{\{|\}\}/.test(llmsTxt), 'llms.txt içinde HTML entity olmamalı');
  assert.ok(!/&#0?39;|&quot;|&amp;|\{\{|\}\}/.test(aiKart), 'gonet-kvkk-rizago.md içinde HTML entity olmamalı');
});
