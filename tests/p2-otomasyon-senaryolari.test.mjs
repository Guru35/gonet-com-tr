import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { basliklar, jsonLd, metin, oku, sayfa } from './yardimci.mjs';
import { OTOMASYON_SENARYOLARI } from '../src/data/otomasyon-senaryolari.ts';

const distDir = path.resolve(process.cwd(), 'dist');

const YASAKLI_IFADELER = [
  '#24214',
  '(M11)',
  '/ MCP',
  'Dış Otorite Kayıplarını Yakalayın',
  'henüz trafik düşmeden yakalayın',
  'hem takip edilir hem de uygulanır',
  'GNWEBG1',
  'AEOGEG2',
  'CMOPZG2',
  '/Users/gonet',
];

function kelimeSayisi(metinDegeri) {
  return metinDegeri.trim().split(/\s+/).filter(Boolean).length;
}

test('P2 Otomasyon Senaryoları: kök dizin sayfası CollectionPage + ItemList + 3 bağlantı ile derlenmiş olmalı', () => {
  const indexHtml = sayfa('/otomasyon-senaryolari');
  assert.ok(indexHtml, 'dist/otomasyon-senaryolari/index.html üretilmiş olmalı');

  const dugumler = jsonLd(indexHtml);
  const collection = dugumler.find((d) => d['@type'] === 'CollectionPage');
  const itemList = dugumler.find((d) => d['@type'] === 'ItemList');
  assert.ok(collection, 'CollectionPage JSON-LD eksik');
  assert.ok(collection.breadcrumb?.['@type'] === 'BreadcrumbList', 'CollectionPage BreadcrumbList eksik');
  assert.ok(itemList, 'ItemList JSON-LD eksik');
  assert.equal(itemList.numberOfItems, 3, 'ItemList 3 senaryo içermeli');
  assert.equal(
    dugumler.some((d) => d['@type'] === 'SoftwareApplication'),
    false,
    'Dizin sayfasında SoftwareApplication olmamalı',
  );

  for (const s of OTOMASYON_SENARYOLARI) {
    assert.ok(indexHtml.includes(`/otomasyon-senaryolari/${s.slug}`), `Dizin sayfasında ${s.slug} bağlantısı olmalı`);
  }
  for (const yasak of YASAKLI_IFADELER) {
    assert.equal(indexHtml.includes(yasak), false, `Dizin sayfasında yasaklı ifade bulundu: ${yasak}`);
  }
  const indexGorunur = metin(indexHtml);
  assert.equal(basliklar(indexHtml).filter((h) => h === 1).length, 1, 'Dizin sayfası tek h1 taşımalı');
  assert.ok(indexGorunur.includes('Gökhan Kazancı'), 'Dizin sayfasında kurucu Operatör onayı görünür metinde olmalı');
  assert.ok(indexGorunur.includes('Yapay Zekâ Ajanları'), 'Dizin sayfasında şeffaf AI beyanı görünür metinde olmalı');
});

test('P2 Otomasyon Senaryoları: 3 detay sayfası CMO-G2 revizeleri, HowTo + FAQPage eşitliği ve bileşenleri sağlar', () => {
  assert.equal(OTOMASYON_SENARYOLARI.length, 3, 'Tam 3 otomasyon senaryosu tanımlı olmalı');

  for (const s of OTOMASYON_SENARYOLARI) {
    const ozetKelime = kelimeSayisi(s.yoneticiOzeti);
    assert.ok(ozetKelime <= 41, `${s.slug}: Yönetici özeti <= 41 kelime olmalı (bulunan: ${ozetKelime})`);

    const htmlPath = path.join(distDir, 'otomasyon-senaryolari', s.slug, 'index.html');
    assert.ok(fs.existsSync(htmlPath), `${s.slug}/index.html derlenmiş olmalı`);
    const html = fs.readFileSync(htmlPath, 'utf8');
    const gorunur = metin(html);

    const dugumler = jsonLd(html);
    const webpage = dugumler.find((d) => d['@type'] === 'WebPage');
    const howto = dugumler.find((d) => d['@type'] === 'HowTo');
    const faq = dugumler.find((d) => d['@type'] === 'FAQPage');

    assert.ok(webpage, `${s.slug}: WebPage JSON-LD eksik`);
    assert.ok(webpage.breadcrumb?.['@type'] === 'BreadcrumbList', `${s.slug}: BreadcrumbList eksik`);
    assert.ok(howto, `${s.slug}: HowTo JSON-LD eksik`);
    assert.equal(howto.step?.length, 4, `${s.slug}: HowTo tam 4 adım içermeli`);
    assert.ok(faq, `${s.slug}: FAQPage JSON-LD eksik`);
    assert.equal(faq.mainEntity?.length, 3, `${s.slug}: FAQPage tam 3 soru içermeli`);
    assert.equal(
      dugumler.some((d) => d['@type'] === 'SoftwareApplication'),
      false,
      `${s.slug}: CMO-G2 gereği SoftwareApplication olmamalı`,
    );

    // Görünür SSS === JSON-LD birebir metin eşitliği
    for (let i = 0; i < s.sss.length; i += 1) {
      const q = s.sss[i].question;
      const a = s.sss[i].answer;
      assert.equal(faq.mainEntity[i].name, q, `${s.slug}: SSS #${i + 1} soru JSON-LD eşit değil`);
      assert.equal(faq.mainEntity[i].acceptedAnswer.text, a, `${s.slug}: SSS #${i + 1} cevap JSON-LD eşit değil`);
      assert.ok(gorunur.includes(q), `${s.slug}: SSS #${i + 1} sorusu görünür metinde yok`);
      assert.ok(gorunur.includes(a), `${s.slug}: SSS #${i + 1} cevabı görünür metinde yok`);
    }

    // SSS dışında <details> yasağı (<article> içinde tam 3 adet <details>)
    const articleParca = html.match(/<article\b[\s\S]*?<\/article>/i)?.[0] ?? '';
    const detailsSayisi = (articleParca.match(/<details\b/gi) || []).length;
    assert.equal(detailsSayisi, 3, `${s.slug}: <article> içinde yalnız 3 SSS <details> olmalı (bulunan: ${detailsSayisi})`);

    // Zorunlu bileşenler ve şerhler
    assert.ok(html.includes('data-yasal-uyarilar="true"'), `${s.slug}: Yasal uyarı kutusu eksik`);
    assert.ok(html.includes('data-yonetici-ozeti="true"'), `${s.slug}: Yönetici özeti kutusu eksik`);
    assert.ok(html.includes(`data-on-denetim-cta="${s.ctaVaryant}"`), `${s.slug}: OnDenetimCta eksik`);
    assert.ok(html.includes('data-ai-ozet-butonlari="true"'), `${s.slug}: AiOzetButonlari eksik`);
    assert.equal(basliklar(html).filter((h) => h === 1).length, 1, `${s.slug}: tek h1 taşımalı`);
    assert.ok(gorunur.includes('Gökhan Kazancı'), `${s.slug}: Operatör onay bağı görünür metinde olmalı`);
    assert.ok(gorunur.includes('Yapay Zekâ Ajanları'), `${s.slug}: Şeffaf AI beyanı görünür metinde olmalı`);
    assert.ok(html.includes('panel.gonet.com.tr'), `${s.slug}: panel.gonet.com.tr referansı eksik`);
    assert.ok(html.includes('seo.gonet.com.tr/ucretsiz-araclar/'), `${s.slug}: ücretsiz araçlar bağlantısı eksik`);

    for (const yasak of YASAKLI_IFADELER) {
      assert.equal(html.includes(yasak), false, `${s.slug}: yasaklı ifade bulundu -> ${yasak}`);
    }
  }
});

test('P2 Otomasyon Senaryoları: navigasyon ve public/llms.txt bağlantıları eksiksiz ve temiz olmalı', () => {
  const anaSayfaHtml = sayfa('/');
  assert.ok(anaSayfaHtml, 'dist/index.html üretilmiş olmalı');
  assert.ok(anaSayfaHtml.includes('href="/otomasyon-senaryolari"'), 'Ana sayfa menüsünde /otomasyon-senaryolari olmalı');

  const llmsTxt = oku('public/llms.txt');
  assert.ok(llmsTxt.includes('https://gonet.com.tr/otomasyon-senaryolari'), 'llms.txt dizin linki eksik');
  for (const s of OTOMASYON_SENARYOLARI) {
    assert.ok(llmsTxt.includes(`https://gonet.com.tr/otomasyon-senaryolari/${s.slug}`), `llms.txt ${s.slug} linki eksik`);
  }
  for (const yasak of YASAKLI_IFADELER) {
    assert.equal(llmsTxt.includes(yasak), false, `llms.txt içinde yasaklı ifade bulundu: ${yasak}`);
  }
});
