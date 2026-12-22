// Dalga B P1 — AEO/GEO/SEO, Dil, Şema ve SSS regresyon kilit testleri (AEOGEG2)
// Kapsam: P1-9 (uzmanlık ızgara boşluğu), P1-10 (serviceSchema ankraj), P1-11 (2 TR->EN hreflang),
//         P1-12 (4 EN inLanguage + breadcrumb + #1 EU), P1-13 (FAQPage-DOM 1:1),
//         P1-14 (A1 GA partner + DEÜ\\'nün), P1-15 (hibrit AI, 2000, KAR-02 + MERSİS).
// Çalıştırma: node --test tests/dalga-b-p1-aeo-dil-sss.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  organizationSchema,
  founderSchema,
  websiteSchema,
  createWebsiteSchema,
  serviceSchema,
  SITE_URL,
} from '../src/lib/schema.ts';

const KOK = path.resolve(import.meta.dirname, '..');

function oku(rel) {
  return fs.readFileSync(path.join(KOK, rel), 'utf8');
}

function eslesmeSayisi(metin, regex) {
  return (metin.match(regex) || []).length;
}

function faqDizisiSayisi(astroKaynak) {
  const blok = astroKaynak.match(/const\s+faqItems(?:\s*:[^=]+)?\s*=\s*\[([\s\S]*?)\n\];/);
  assert.ok(blok, 'const faqItems = [...] tekil veri dizisi bulunmalı');
  return eslesmeSayisi(blok[1], /\bquestion\s*:/g);
}

test('P1-9: uzmanlik.astro çıktı ızgarası dikey çakışmayı önleyen yeterli row-gap taşır', () => {
  const kaynak = oku('src/pages/uzmanlik.astro');
  assert.match(kaynak, /ul\s+class="grid\s+sm:grid-cols-2[^"]*gap-y-[456]/);
  assert.doesNotMatch(kaynak, /ul\s+class="grid\s+sm:grid-cols-2[^"]*gap-y-2\b/);
  assert.match(kaynak, /id=\{s\.slug\}[\s\S]{0,80}scroll-mt-24/);
});

test('P1-10: serviceSchema kırık /uzmanlik/<slug> yerine /uzmanlik#<slug> üretir ve tüm ankrajlar tanımlıdır', () => {
  const s = serviceSchema({ name: 'SEO', description: 'Teknik SEO', slug: 'seo' });
  assert.equal(s.url, `${SITE_URL}/uzmanlik#seo`);
  assert.equal(s['@id'], `${SITE_URL}/uzmanlik#service-seo`);
  assert.doesNotMatch(s.url, /\/uzmanlik\/seo$/);

  const ozel = serviceSchema({
    name: 'AEO/GEO',
    description: 'Denetim',
    slug: 'aeo-geo-denetimi',
    url: '/aeo-geo-denetimi',
  });
  assert.equal(ozel.url, `${SITE_URL}/aeo-geo-denetimi`);
  assert.equal(ozel['@id'], `${SITE_URL}/uzmanlik#service-aeo-geo-denetimi`);

  const uzmanlik = oku('src/pages/uzmanlik.astro');
  const sluglar = [...uzmanlik.matchAll(/^\s{4}slug:\s*'([^']+)'/gm)].map((m) => m[1]);
  assert.equal(sluglar.length, 14, '14 hizmet slug değeri bekleniyor');
  assert.equal(new Set(sluglar).size, 14, '14 hizmet slug değeri benzersiz olmalı');
  assert.match(uzmanlik, /id=\{s\.slug\}/, 'uzmanlik.astro içinde id={s.slug} ankrajı bulunmalı');
});

test('P1-11: TR case-studies ve saglik-turizmi sayfalarında karşılıklı tr/en/x-default alternates vardır', () => {
  const ciftler = [
    {
      dosya: 'src/pages/case-studies/index.astro',
      tr: 'https://gonet.com.tr/case-studies',
      en: 'https://gonet.com.tr/en/case-studies',
    },
    {
      dosya: 'src/pages/saglik-turizmi-performans-pazarlama.astro',
      tr: 'https://gonet.com.tr/saglik-turizmi-performans-pazarlama',
      en: 'https://gonet.com.tr/en/medical-tourism-marketing',
    },
  ];
  for (const c of ciftler) {
    const kaynak = oku(c.dosya);
    assert.match(kaynak, /alternates=\{alternates\}/, `${c.dosya}: BaseLayout alternates eksik`);
    assert.match(kaynak, /lang:\s*'tr'/, `${c.dosya}: tr alternate eksik`);
    assert.match(kaynak, /lang:\s*'en'/, `${c.dosya}: en alternate eksik`);
    assert.match(kaynak, /lang:\s*'x-default'/, `${c.dosya}: x-default alternate eksik`);
    assert.ok(kaynak.includes('/en/'), `${c.dosya}: EN karşılık yolu bulunmalı`);
  }
});

test('P1-12: 4 EN sayfasında inLanguage: en, çakışmasız breadcrumb ve ölçülü case-studies ifadesi', () => {
  const enSayfalar = [
    'src/pages/en/aeo-geo-audit.astro',
    'src/pages/en/ai-digital-agency.astro',
    'src/pages/en/case-studies.astro',
    'src/pages/en/medical-tourism-marketing.astro',
  ];
  for (const dosya of enSayfalar) {
    const kaynak = oku(dosya);
    assert.match(
      kaynak,
      /webpageSchema\(\{[\s\S]*?inLanguage:\s*'en'[\s\S]*?\}\);/,
      `${dosya}: webpageSchema inLanguage: 'en' eksik`,
    );
  }

  assert.deepEqual(websiteSchema.inLanguage, ['tr', 'en']);
  assert.equal(createWebsiteSchema('en').inLanguage, 'en');
  assert.equal(createWebsiteSchema('tr').inLanguage, 'tr');

  const audit = oku('src/pages/en/aeo-geo-audit.astro');
  assert.doesNotMatch(audit, /name:\s*'English',\s*url/, 'aeo-geo-audit breadcrumb English URL çakışması kalmamalı');
  assert.match(audit, /name:\s*'Home',\s*url:\s*`\$\{SITE_URL\}\/en`/);

  const cases = oku('src/pages/en/case-studies.astro');
  assert.doesNotMatch(cases, /#1 EU/i, 'en/case-studies içinde kanıtsız #1 EU kalmamalı');
  assert.doesNotMatch(cases, /Europe[’']s [Ll]argest/i, 'en/case-studies içinde kanıtsız Europe’s largest kalmamalı');
});

test('P1-13: 4 TR sayfasında FAQPage ve görünür <details> tekil faqItems dizisinden 1:1 üretilir', () => {
  const beklenenSayilar = [
    ['src/pages/hakkimizda.astro', 7],
    ['src/pages/uzmanlik.astro', 7],
    ['src/pages/aeo-geo-denetimi.astro', 6],
    ['src/pages/creative-ai.astro', 5],
  ];
  for (const [dosya, adet] of beklenenSayilar) {
    const kaynak = oku(dosya);
    assert.equal(faqDizisiSayisi(kaynak), adet, `${dosya}: faqItems soru sayısı ${adet} olmalı`);
    assert.match(kaynak, /faqSchema\(faqItems\)/, `${dosya}: faqSchema(faqItems) çağrısı zorunlu`);
    assert.match(
      kaynak,
      /\{faqItems\.map\(\(item[^)]*\)\s*=>\s*\(\s*<details\b/,
      `${dosya}: görünür <details> döngüsü faqItems.map() ile üretilmeli`,
    );
    const yorumsuzKaynak = kaynak
      .replace(/<!--[\s\S]*?-->/g, '')
      .replace(/\/\/[^\n]*/g, '');
    assert.equal(eslesmeSayisi(yorumsuzKaynak, /<details\b/g), adet > 0 ? 1 : 0, `${dosya}: statik kopuk <details> kalmamalı`);
  }
});

test('P1-14: Operatör Kararı A1 — çelişkili GA #2/2 numaralı ifadeler ve DEÜ çift kaçışı temizlendi', () => {
  const awardMetni = (organizationSchema.award || []).join(' | ');
  assert.doesNotMatch(awardMetni, /2 numaralı/i);
  assert.doesNotMatch(awardMetni, /Google Analytics/i);
  assert.ok(
    awardMetni.includes("2005–2017 arasında Google'ın ajans programlarında sertifikalı iş ortağı (bugünkü adıyla Google Partner)"),
  );

  assert.doesNotMatch(founderSchema.description, /DEÜ\\'/);
  assert.match(founderSchema.description, /DEÜ'nün/);
  assert.doesNotMatch(founderSchema.description, /Avrupa'nın en büyük/i);

  const kontroller = [
    'src/lib/schema.ts',
    'src/pages/uzmanlik.astro',
    'src/pages/hakkimizda.astro',
    'src/pages/en/ai-digital-agency.astro',
    'public/ai/gonet-company.md',
    'public/ai/gonet-services.md',
    'src/content/case-studies/temiz-mama-ilk-d2c.md',
    'src/content/case-studies/adepo-turkiye-ilk-online-market.md',
  ];
  for (const rel of kontroller) {
    const metin = oku(rel);
    assert.doesNotMatch(metin, /2 numaralı/i, `${rel}: 2 numaralı kalıntısı var`);
    assert.doesNotMatch(metin, /2\.\s*Türk ajansı/i, `${rel}: 2. Türk ajansı kalıntısı var`);
    assert.doesNotMatch(metin, /#2 partner/i, `${rel}: #2 partner kalıntısı var`);
  }
});

test('P1-15: hibrit IA = 0, llms-full.txt kuruluş yılı 2000, KAR-02 adres ve MERSİS eşit', () => {
  const dosyalar = [
    'src/lib/schema.ts',
    'src/pages/facts.astro',
    'public/facts.md',
    'public/llms-full.txt',
    'public/ai/gonet-company.md',
    'public/ai/gonet-services.md',
    'src/content/case-studies/temiz-mama-ilk-d2c.md',
    'src/content/case-studies/adepo-turkiye-ilk-online-market.md',
  ];
  for (const rel of dosyalar) {
    const metin = oku(rel);
    assert.doesNotMatch(metin, /hibrit\s+IA/i, `${rel}: hibrit IA yazım hatası kalmamalı`);
  }

  const llmsFull = oku('public/llms-full.txt');
  const ilkSatirlar = llmsFull.split('\n').slice(0, 30).join('\n');
  assert.match(ilkSatirlar, /\*\*Gonet\*\*,\s*2000'den beri faaliyet gösteren/);
  assert.doesNotMatch(ilkSatirlar, /\b1999\b/);

  const sicilAdresi = 'Adatepe Mah. Doğuş Cad. No: 207Z İç Kapı No: 1';
  const deparkOfisi = 'DEÜ Tınaztepe Kampüsü';
  const mersis = '0729129852100001';
  const bagliSirket = 'Gonet Sosyal Medya Reklam ve Bilişim Ltd. Şti.';

  assert.equal(organizationSchema.address.streetAddress, sicilAdresi);
  assert.equal(organizationSchema.location.address.streetAddress, 'Adatepe Mah. DEÜ Tınaztepe Kampüsü');
  assert.equal(organizationSchema.identifier.propertyID, 'MERSIS');
  assert.equal(organizationSchema.identifier.value, mersis);

  for (const rel of ['src/pages/facts.astro', 'public/facts.md', 'public/ai/gonet-company.md']) {
    const metin = oku(rel);
    assert.ok(metin.includes(sicilAdresi), `${rel}: resmi sicil adresi eksik`);
    assert.ok(metin.includes(deparkOfisi), `${rel}: çalışma ofisi eksik`);
    assert.ok(metin.includes(mersis), `${rel}: MERSİS no eksik`);
    assert.ok(metin.includes(bagliSirket), `${rel}: bağlı şirket bilgisi eksik`);
  }
});
