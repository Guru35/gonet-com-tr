import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const distDir = path.resolve(process.cwd(), 'dist');

const aiKanitDosyalari = [
  'ai/gonet-company.md',
  'ai/gonet-product.md',
  'ai/gonet-services.md',
  'ai/gonet-proof.md',
  'facts.md',
];

test('AEOGEG2 Dalga 3: /facts HTML sayfasi kanonik, JSON-LD, ad ayristirma, fiyat ve KVKK icerir', () => {
  const factsHtmlPath = path.join(distDir, 'facts/index.html');
  assert.ok(fs.existsSync(factsHtmlPath), 'dist/facts/index.html derlenmis olmali');
  const html = fs.readFileSync(factsHtmlPath, 'utf8');

  assert.ok(html.includes('https://gonet.com.tr/facts'), 'canonical /facts olmali');
  assert.ok(html.includes('"@type":"AboutPage"'), 'AboutPage JSON-LD eksik');
  assert.ok(html.includes('"@type":"Organization"'), 'Organization JSON-LD eksik');
  assert.ok(html.includes('"@type":"BreadcrumbList"'), 'BreadcrumbList JSON-LD eksik');

  assert.ok(html.includes('GoNetspeed'), 'Ad ayristirma GoNetspeed icermeli');
  assert.ok(html.includes('GoNet USA'), 'Ad ayristirma GoNet USA icermeli');
  assert.ok(html.includes('Gonet &amp; Cie') || html.includes('Gonet & Cie'), 'Ad ayristirma Gonet & Cie icermeli');

  assert.ok(html.includes('4.500 TL/ay'), 'Baslangic paketi fiyati eksik');
  assert.ok(html.includes('9.500 TL/ay'), 'Standart paket fiyati eksik');
  assert.ok(html.includes('18.000 TL/ay'), 'Kurumsal paket fiyati eksik');

  assert.ok(html.includes('13 ay'), 'KVKK 13 ay saklama bilgisi eksik');
  assert.ok(html.includes('30 gün'), 'KVKK 30 gun disa aktarim bilgisi eksik');

  for (const dosya of aiKanitDosyalari) {
    assert.ok(html.includes(`/${dosya}`), `/facts sayfasinda /${dosya} baglantisi olmali`);
  }
});

test('AEOGEG2 Dalga 3: /facts.md ve 4 adet /ai/*.md kanit dosyasi derlenmis olmalidir', () => {
  for (const dosya of aiKanitDosyalari) {
    const tamYol = path.join(distDir, dosya);
    assert.ok(fs.existsSync(tamYol), `dist/${dosya} mevcut olmali`);
    const icerik = fs.readFileSync(tamYol, 'utf8');
    assert.ok(icerik.trim().length > 100, `dist/${dosya} bos olmamali`);
  }
});

test('AEOGEG2 Dalga 3: schemamap.xml, robots.txt Content-Signal ve llms.txt kanit linkleri gecerli olmalidir', () => {
  const schemamapPath = path.join(distDir, 'schemamap.xml');
  assert.ok(fs.existsSync(schemamapPath), 'dist/schemamap.xml mevcut olmali');
  const schemamap = fs.readFileSync(schemamapPath, 'utf8');
  assert.ok(schemamap.includes('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'));
  assert.ok(schemamap.includes('<loc>https://gonet.com.tr/facts</loc>'));
  assert.ok(schemamap.includes('<loc>https://gonet.com.tr/facts.md</loc>'));
  assert.ok(schemamap.includes('<loc>https://gonet.com.tr/ai/gonet-company.md</loc>'));
  assert.ok(schemamap.includes('<loc>https://gonet.com.tr/ai/gonet-product.md</loc>'));
  assert.ok(schemamap.includes('<loc>https://gonet.com.tr/ai/gonet-services.md</loc>'));
  assert.ok(schemamap.includes('<loc>https://gonet.com.tr/ai/gonet-proof.md</loc>'));

  const robots = fs.readFileSync(path.join(distDir, 'robots.txt'), 'utf8');
  assert.ok(
    robots.includes('Content-Signal: ai-train=yes, search=yes, ai-input=yes'),
    'robots.txt Content-Signal eksik',
  );
  assert.ok(
    robots.includes('schemamap: https://gonet.com.tr/schemamap.xml'),
    'robots.txt aktif schemamap satiri eksik',
  );

  const llms = fs.readFileSync(path.join(distDir, 'llms.txt'), 'utf8');
  assert.ok(llms.includes('https://gonet.com.tr/facts'), 'llms.txt /facts linki eksik');
  for (const dosya of ['ai/gonet-company.md', 'ai/gonet-product.md', 'ai/gonet-services.md', 'ai/gonet-proof.md']) {
    assert.ok(llms.includes(`https://gonet.com.tr/${dosya}`), `llms.txt ${dosya} linki eksik`);
  }
});
