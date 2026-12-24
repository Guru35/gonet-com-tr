import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const css = fs.readFileSync(path.join(root, 'src/styles/global.css'), 'utf8');
const vurgu = fs.readFileSync(path.join(root, 'src/components/blog/VurguKutusu.astro'), 'utf8');
const distDir = path.join(root, 'dist');

function lum(hex) {
  const h = hex.replace('#', '');
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
  const f = (c) => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}

function kontrast(a, b) {
  const [l1, l2] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
}

test('VurguKutusu (AJANS NOTU / Altın Kural / Kritik Uyarı) açık ve koyu tema kontrastı >= 4.5:1', () => {
  assert.match(vurgu, /class="vurgu-kutusu-etiket\b/, 'Etiket sınıfı vurgu-kutusu-etiket olmalı');
  assert.doesNotMatch(vurgu, /color:\s*var\(--accent-strong\)/, 'Inline --accent-strong açık temada 3.82:1 üretir, kaldırılmalı');

  const acikKural = css.match(/\.vurgu-kutusu-etiket\s*\{\s*color:\s*(#[0-9a-fA-F]{6})\s*;?\s*\}/);
  assert.ok(acikKural, 'global.css içinde .vurgu-kutusu-etiket açık tema rengi tanımlı olmalı');
  const acikCr = kontrast(acikKural[1], '#f8fafc');
  assert.ok(acikCr >= 4.5, `Açık tema #f8fafc üzerinde ${acikKural[1]} kontrastı ${acikCr.toFixed(2)}:1 (< 4.5:1)`);

  assert.match(css, /\[data-theme="dark"\]\s+\.vurgu-kutusu-etiket\s*\{\s*color:\s*var\(--accent-strong\)\s*;?\s*\}/, 'Koyu temada var(--accent-strong) korunmalı');
  const koyuCr = kontrast('#ff2b2b', '#1d1d1d');
  assert.ok(koyuCr >= 4.5, `Koyu tema #1d1d1d üzerinde #ff2b2b kontrastı ${koyuCr.toFixed(2)}:1 (< 4.5:1)`);

  const ornek = fs.readFileSync(
    path.join(distDir, 'blog/google-ads-ve-geo-tek-hunide-maliyet-dusuren-kurgu/index.html'),
    'utf8',
  );
  assert.match(ornek, /class="vurgu-kutusu-etiket\b/, 'Derlenen blog HTML çıktısında vurgu-kutusu-etiket sınıfı yer almalı');
  assert.match(ornek, /Ajans Notu/, 'Ajans Notu etiketi derlenen HTML çıktısında korunmalı');
});

test('Blog Markdown tabloları mobilde yatay taşmayı engeller (display: block + overflow-x: auto)', () => {
  assert.match(
    css,
    /\.prose-irregular\s*\{[\s\S]*?min-width:\s*0;[\s\S]*?max-width:\s*100%;/,
    '.prose-irregular kapsayıcısı min-width: 0 ve max-width: 100% taşımalı',
  );
  assert.match(
    css,
    /\.prose-irregular\s+table\s*\{[\s\S]*?max-width:\s*100%;/,
    '.prose-irregular table max-width: 100% taşımalı',
  );
  assert.match(
    css,
    /@media\s*\(max-width:\s*767px\)\s*\{[\s\S]*?\.prose-irregular\s+table\s*\{[\s\S]*?display:\s*block;[\s\S]*?overflow-x:\s*auto;/,
    'Mobil kırılımda .prose-irregular table display: block ve overflow-x: auto olmalı',
  );

  const aiHtml = fs.readFileSync(
    path.join(distDir, 'blog/web-siteleri-icin-ai-sohbet-asistani/index.html'),
    'utf8',
  );
  assert.match(aiHtml, /class="prose-irregular"[\s\S]*?<table/, 'AI sohbet asistanı yazısında .prose-irregular içinde tablo mevcut olmalı');
  assert.match(
    aiHtml,
    /editorial-section bg-white text-black py-32 overflow-x-clip/,
    'Blog CTA bölümü mobilde taşmayı önleyen overflow-x-clip taşımalı',
  );
  assert.match(
    aiHtml,
    /editorial-display text-\[clamp\(1\.6rem,7\.8vw,2\.75rem\)\]/,
    'Blog CTA h2 uzun Türkçe kelimelerin 390px mobilde bölünmeden sığması için clamp() ölçeği kullanmalı',
  );
});
