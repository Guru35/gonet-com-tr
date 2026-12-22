import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

function oku(goreli) {
  return fs.readFileSync(path.resolve(process.cwd(), goreli), 'utf8');
}

test('Dalga C-3: package.json test betiği sıralı (--test-concurrency=1) ve guncellemeler-uret bağlı', () => {
  const pkg = JSON.parse(oku('package.json'));
  assert.match(pkg.scripts.build, /guncellemeler-uret\.mjs.*astro build/);
  assert.match(pkg.scripts['build:hizli'], /guncellemeler-uret\.mjs.*astro build/);
  assert.match(pkg.scripts.test, /node --test --test-concurrency=1/);
});

test('Dalga C-3: galeri.astro sıkı satır aralığı kalıntısı yok ve 44px dokunma hedefi tanımlı', () => {
  const galeri = oku('src/pages/galeri.astro');
  assert.doesNotMatch(galeri, /line-height:\s*0\.95|line-height:\s*0\.9([^0-9]|$)/);
  assert.doesNotMatch(galeri, /leading-\[0\.(8|9)/);
  assert.match(galeri, /\.hpan-acc-name\s*\{[\s\S]*?line-height:\s*1\.08;/);
  const accLinkEslesme = galeri.match(/\.hpan-acc-link\s*\{[\s\S]*?min-height:\s*44px;/g) || [];
  assert.equal(accLinkEslesme.length, 2, 'galeri.astro içinde iki .hpan-acc-link bloğunda da min-height: 44px olmalı');
});

test('Dalga C-3: mobil dokunma hedefi korumaları (footer, breadcrumb, guncellemeler, sss, deneyimler)', () => {
  const footer = oku('src/components/nav/SiteFooterNav.astro');
  assert.match(footer, /min-h-\[44px\] min-w-\[44px\]/);

  const css = oku('src/styles/global.css');
  assert.match(css, /nav\[aria-label="Breadcrumb"\] a/);
  assert.match(css, /#site-footer ul a\s*\{[\s\S]*?min-width:\s*44px;/);

  const guncellemeler = oku('src/pages/guncellemeler.astro');
  assert.match(guncellemeler, /tip-chip inline-flex items-center justify-center min-h-\[44px\]/);

  const sss = oku('src/pages/sss.astro');
  assert.match(sss, /<summary[^>]*min-h-\[44px\]/);

  const deneyimler = oku('src/pages/deneyimler.astro');
  assert.match(deneyimler, /href="#timeline"[^>]*w-11/);

  const smg = oku('src/pages/sosyal-medya-galeri.astro');
  assert.match(smg, /\.hpan-meta-tab\s*\{[\s\S]*?min-height:\s*44px;[\s\S]*?min-width:\s*44px;/);
  assert.match(smg, /min-h-\[44px\][\s\S]{0,240}Görüşelim →/);

  const istatistik = oku('src/pages/istatistik.astro');
  assert.match(istatistik, /aria-label="Breadcrumb"/);
  assert.match(istatistik, /href="\/"[^>]*min-h-\[44px\]/);

  // src/pages/ genelinde 0.8x / 0.9x sıkı satır aralığı kalıntısı SIFIR
  const taranan = [
    'src/pages/galeri.astro',
    'src/pages/markalar.astro',
    'src/pages/uzmanlik.astro',
    'src/pages/case-studies/index.astro',
    'src/pages/case-studies/[...slug].astro',
    'src/pages/istatistik.astro',
    'src/pages/istatistik1.astro',
    'src/pages/deneyimler.astro',
    'src/pages/sosyal-medya-galeri.astro',
  ];
  for (const yol of taranan) {
    assert.doesNotMatch(oku(yol), /leading-\[0\.(8|9)|line-height:\s*0\.(8|9)/, `${yol} içinde 0.8/0.9 satır aralığı kaldı`);
  }
  assert.match(oku('src/pages/uzmanlik.astro'), /text-\[10\.5vw\][\s\S]*?break-words/);
});

test('Dalga C-3: Hukuk (HKDANG1) K-11 / Yön. m. 9 KALDIR ve YUMUŞAT temizliği doğrulandı', () => {
  const kontroller = [
    ['src/content/yetkinlikler/aeo-geo-yeni-nesil-arama/citation-surface-engineering.md', /Türkiye'nin ilk GEO hizmet hattını/],
    ['src/content/yetkinlikler/web-gelistirme-altyapi/mobile-api-gelistirme-rest-graphql.md', /Türkiye'nin en büyük markalarına/],
    ['src/content/yetkinlikler/sosyal-medya-topluluk/linkedin-ads-sales-navigator.md', /Türkiye'deki ilk 5 ajans arasında/],
    ['src/content/yetkinlikler/strateji-danismanlik/sektor-girisi-competitive-positioning.md', /Rakipsiz<br>pazar/],
    ['src/content/blog/claude-code-komut-rehberi.md', /İzmir'in ilk yapay zekâ ajansı olarak/],
    ['src/content/blog/kamu-ve-belediye-iletisiminde-olculebilir-dijital-guven.md', /politik dengeyle dijital iş yapan ilk ajans/],
    ['src/content/blog/siyasi-dijital-kampanyalarda-secmen-arama-ve-itibar.md', /4 büyük partisiyle çalışan ilk dijital ajans|4 büyük partisine profesyonel dijital altyapı sağlayan ilk ajans|çalışan ilk dijital altyapı sağlayıcısıdır|iş yapan ilk dijital ajans olduk/],
    ['src/content/case-studies/chp-2007-google-siyasal-kampanya.md', /4 büyük partisinin tamamıyla çalışan ilk dijital reklam ajansı/],
    ['src/components/interactive/ModelKilavuzu.astro', /tekrarlı basit işlerde rakipsizdir/],
    ['src/pages/creative-ai.astro', /İzmir'in ilk Creative AI tabanlı ajans sitesidir/],
    ['src/pages/galeri.astro', /12\+ Türkiye ilki/],
    ['src/pages/hakkimizda.astro', /Avrupa'nın anlık 25K[\s\S]*en büyük|İzmir ve Ege'nin ilk dijital ajansı|İzmir'in ilk SEO ajansı|tek IAB Türkiye üyesi|4 büyük partisiyle çalışan ilk dijital reklam/],
    ['src/pages/markalar.astro', /4 büyük partiyle çalışan ilk dijital ajans|Ege\\?'nin en büyük hırdavat toptancısı/],
    ['src/pages/siyasi-dijital-kampanya.astro', /profesyonel düzeyde dijital iş yapan ilk ajans|profesyonel düzeyde dijital kampanya yürüten ilk ajans|profesyonel dijital kampanya yürüten ilk ajans olduk/],
    ['src/pages/case-studies/index.astro', /İmza Attığı Türkiye İlkleri|İmza attığımız Türkiye ilkleri/],
  ];

  for (const [dosya, re] of kontroller) {
    assert.doesNotMatch(oku(dosya), re, `${dosya} içinde K-11 riskli ifade kaldı`);
  }

  // URL slug ve ana vaka title korunumu
  assert.ok(fs.existsSync(path.resolve(process.cwd(), 'src/content/case-studies/adepo-turkiye-ilk-online-market.md')));
  assert.match(oku('src/content/case-studies/adepo-turkiye-ilk-online-market.md'), /^title:.*İlk Online Market/m);
  assert.match(oku('src/content/case-studies/chp-2007-google-siyasal-kampanya.md'), /^title:.*Türkiye'nin İlk Google Siyasal Kampanyası/m);
});
