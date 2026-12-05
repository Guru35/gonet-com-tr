import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const distDir = path.resolve(process.cwd(), 'dist');

function listHtmlFiles(dir) {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...listHtmlFiles(full));
    } else if (entry.isFile() && entry.name === 'index.html') {
      results.push(full);
    }
  }
  return results;
}

test('CEOYNG1-005-REV: TR ve EN kadro kartlarinda gorunur AI beyani yer alir', () => {
  const trHtml = fs.readFileSync(path.join(distDir, 'ekibimiz/index.html'), 'utf8');
  const enHtml = fs.readFileSync(path.join(distDir, 'en/team/index.html'), 'utf8');

  const trCount = (trHtml.match(/data-ai-beyani="true"/g) || []).length;
  const enCount = (enHtml.match(/data-ai-beyani="true"/g) || []).length;

  assert.ok(trCount >= 27, `TR /ekibimiz AI beyani sayisi >= 27 olmali (bulunan: ${trCount})`);
  assert.ok(enCount >= 27, `EN /en/team AI beyani sayisi >= 27 olmali (bulunan: ${enCount})`);
  assert.ok(trHtml.includes('Yapay Zekâ Ajanı · Anayasal Sınırlı'));
  assert.ok(enHtml.includes('AI Agent · Constitution-Bound'));
});

test('CEOYNG1-005-REV: llms.txt dogrulanmamis superlatiflerden temiz ve Clutch/GitHub icerir', () => {
  const llms = fs.readFileSync(path.join(distDir, 'llms.txt'), 'utf8');

  assert.equal(llms.includes("Türkiye'nin ilk"), false, "llms.txt icinde 'Türkiye'nin ilk' gecmemeli");
  assert.equal(llms.includes("Avrupa'nın en büyük"), false, "llms.txt icinde 'Avrupa'nın en büyük' gecmemeli");
  assert.ok(llms.includes('https://clutch.co/profile/gonet-0'));
  assert.ok(llms.includes('https://github.com/Guru35'));
});

test('AEOGEG2: Organization JSON-LD sameAs icinde Clutch ve GitHub yer alir', () => {
  const indexHtml = fs.readFileSync(path.join(distDir, 'index.html'), 'utf8');

  assert.ok(indexHtml.includes('https://clutch.co/profile/gonet-0'));
  assert.ok(indexHtml.includes('https://github.com/Guru35'));
});

test('AEOGEG2 P0: Tum yayinli blog yazilarinda OnDenetimCta ve AiOzetButonlari yer alir', () => {
  const blogDir = path.join(distDir, 'blog');
  const files = listHtmlFiles(blogDir).filter((f) => f !== path.join(blogDir, 'index.html'));

  assert.ok(files.length > 0, 'En az 1 yayinli blog sayfasi olmali');

  for (const file of files) {
    const html = fs.readFileSync(file, 'utf8');
    const rel = path.relative(distDir, file);
    // Kategori/etiket/arsiv alt sayfalari degil, gercek yazi sayfalari (article[class] + prose-irregular)
    if (!html.includes('prose-irregular')) continue;

    assert.ok(
      html.includes('https://seo.gonet.com.tr/?utm_source=gonet-blog&amp;utm_medium=inline-cta&amp;utm_campaign=') ||
        html.includes('https://seo.gonet.com.tr/?utm_source=gonet-blog&utm_medium=inline-cta&utm_campaign='),
      `${rel}: OnDenetimCta UTM baglantisi eksik`,
    );
    assert.ok(html.includes('data-on-denetim-cta='), `${rel}: data-on-denetim-cta eksik`);
    assert.ok(html.includes('data-ai-ozet-butonlari="true"'), `${rel}: data-ai-ozet-butonlari eksik`);
    assert.ok(html.includes('https://chatgpt.com/?q='), `${rel}: ChatGPT ozet linki eksik`);
    assert.ok(html.includes('https://www.perplexity.ai/search?q='), `${rel}: Perplexity ozet linki eksik`);
    assert.ok(html.includes('https://claude.ai/new?q='), `${rel}: Claude ozet linki eksik`);
  }
});
