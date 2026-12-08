import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const rootDir = process.cwd();
const distDir = path.join(rootDir, 'dist');

function datasetNodeOku(html) {
  const eslesmeler = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  for (const m of eslesmeler) {
    const json = JSON.parse(m[1]);
    const adaylar = Array.isArray(json['@graph']) ? json['@graph'] : [json];
    const bulunan = adaylar.find((n) => n && n['@type'] === 'Dataset');
    if (bulunan) return bulunan;
  }
  return null;
}

test('P1-1, P1-2 & P1-4: public/llms.txt 130+ marka, panel.gonet.com.tr ve /arastirma icerir', () => {
  const llms = fs.readFileSync(path.join(rootDir, 'public/llms.txt'), 'utf8');
  assert.ok(!llms.includes('190+'), 'llms.txt icinde eski 190+ ifadesi kalmamali');
  assert.ok(!llms.includes('Merhaba müşteri portalı'), 'llms.txt icinde eski Merhaba müşteri portalı kalmamali');
  assert.ok(llms.includes('130+ marka portföyü'), 'llms.txt icinde 130+ marka portföyü yer almali');
  assert.ok(llms.includes('panel.gonet.com.tr'), 'llms.txt icinde panel.gonet.com.tr yer almali');
  assert.ok(llms.includes('https://gonet.com.tr/arastirma'), 'llms.txt icinde /arastirma baglantisi yer almali');
});

test('P1-3: /blog/arama-motoru-pazarlamasi-nedir sayfasinda Google Partner CTA kalmamali', () => {
  const html = fs.readFileSync(path.join(distDir, 'blog/arama-motoru-pazarlamasi-nedir/index.html'), 'utf8');
  assert.ok(!html.includes('Google Partner ile konuşalım'), 'Blog CTA kalintisi temizlenmis olmali');
});

test('P1-4: /arastirma linki ust menu ve alt bilgide yer almali', () => {
  const html = fs.readFileSync(path.join(distDir, 'index.html'), 'utf8');
  const header = html.match(/<header[\s\S]*?<\/header>/)?.[0] ?? '';
  const footer = html.match(/<footer[\s\S]*?<\/footer>/)?.[0] ?? '';
  assert.ok(header.includes('href="/arastirma"'), '#site-header icinde /arastirma linki olmali');
  assert.ok(footer.includes('href="/arastirma"'), '#site-footer icinde /arastirma linki olmali');
});

test('P1-5: Dataset.measurementTechnique rapora ozgu olculen motorlari listeler', () => {
  const petHtml = fs.readFileSync(
    path.join(distDir, 'arastirma/turkiye-pet-eticaret-ai-gorunurluk-endeksi-2026/index.html'),
    'utf8',
  );
  const petDataset = datasetNodeOku(petHtml);
  assert.ok(petDataset, 'Pet raporunda Dataset JSON-LD bulunmali');
  assert.ok(petDataset.measurementTechnique.includes('ChatGPT, Claude, Perplexity'));
  assert.ok(!petDataset.measurementTechnique.includes('Gemini'), '2/N raporunda 0/36 kalan Gemini yazilmamali');

  const b2bHtml = fs.readFileSync(
    path.join(distDir, 'arastirma/turkiye-b2b-yazilim-kurumsal-ai-gorunurluk-endeksi-2026/index.html'),
    'utf8',
  );
  const b2bDataset = datasetNodeOku(b2bHtml);
  assert.ok(b2bDataset, 'B2B raporunda Dataset JSON-LD bulunmali');
  assert.ok(b2bDataset.measurementTechnique.includes('Claude, Perplexity, Gemini'));
  assert.ok(!b2bDataset.measurementTechnique.includes('ChatGPT'), '3/N raporunda 0/36 kalan ChatGPT yazilmamali');
});

test('P2: dist/_headers icinde .md dosyalari icin text/markdown basligi yer alir', () => {
  const headers = fs.readFileSync(path.join(distDir, '_headers'), 'utf8');
  assert.ok(headers.includes('Content-Type: text/markdown; charset=utf-8'));
});
