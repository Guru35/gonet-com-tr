import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const distDir = path.resolve(process.cwd(), 'dist');

const raporlar = [
  { slug: 'turkiye-dis-klinikleri-ai-gorunurluk-endeksi-2026', varyant: 'saglik' },
  { slug: 'turkiye-pet-eticaret-ai-gorunurluk-endeksi-2026', varyant: 'eticaret' },
  { slug: 'turkiye-b2b-yazilim-kurumsal-ai-gorunurluk-endeksi-2026', varyant: 'b2b' },
];

test('AEOGEG2 Dalga 2: /arastirma dizin sayfasi derlenmis olmalidir', () => {
  const indexHtml = fs.readFileSync(path.join(distDir, 'arastirma/index.html'), 'utf8');
  assert.ok(indexHtml.includes('Türkiye Yapay Zekâ Görünürlük Endeksi 2026'));
  for (const r of raporlar) {
    assert.ok(indexHtml.includes(`/arastirma/${r.slug}`), `Dizin sayfasinda ${r.slug} linki olmali`);
  }
});

test('AEOGEG2 Dalga 2: 3 canli AI Endeksi sayfasi zorunlu semalar, yasal uyarilar ve CTA bilesenlerini icerir', () => {
  for (const r of raporlar) {
    const file = path.join(distDir, 'arastirma', r.slug, 'index.html');
    assert.ok(fs.existsSync(file), `${r.slug}/index.html derlenmis olmali`);
    const html = fs.readFileSync(file, 'utf8');

    assert.ok(html.includes('"@type":"Dataset"'), `${r.slug}: Dataset JSON-LD eksik`);
    assert.ok(html.includes('"@type":"Article"'), `${r.slug}: Article JSON-LD eksik`);
    assert.ok(html.includes('"@type":"FAQPage"'), `${r.slug}: FAQPage JSON-LD eksik`);
    assert.ok(html.includes('"@type":"BreadcrumbList"'), `${r.slug}: BreadcrumbList JSON-LD eksik`);

    assert.ok(html.includes('data-yasal-uyarilar="true"'), `${r.slug}: Yasal uyari kutusu eksik`);
    assert.ok(html.includes('API Ölçümü:'), `${r.slug}: 1. yasal uyari eksik`);
    assert.ok(
      html.includes("Yapay zekâ cevabı — Gonet'in görüşü değildir:") ||
        html.includes('Yapay zekâ cevabı — Gonet&#39;in görüşü değildir:'),
      `${r.slug}: 2. yasal uyari eksik`,
    );
    assert.ok(
      html.includes('Yapay zekâ cevabı, doğruluğu kontrol edilmeden güvenilmemeli:'),
      `${r.slug}: 3. yasal uyari eksik`,
    );

    assert.ok(
      html.includes(`data-on-denetim-cta="${r.varyant}"`),
      `${r.slug}: OnDenetimCta varyant=${r.varyant} eksik`,
    );
    assert.ok(html.includes('data-ai-ozet-butonlari="true"'), `${r.slug}: AiOzetButonlari eksik`);
  }
});
