// Dalga C-1 AEO / GEO / SEO, Yapısal Veri, Makine Dosyaları ve EN Doğrulama Testleri
// Çalıştırma: node --test tests/dalga-c-aeo.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  organizationSchema,
  founderSchema,
  articleSchema,
  ORG_ID,
  FOUNDER_ID,
} from '../src/lib/schema.ts';
import {
  AI_REFERRER_SOURCES,
  detectAiReferrer,
  hasAnalyticsConsent,
  trackAiReferrer,
} from '../src/lib/aiReferrer.ts';

const KOK = path.resolve(import.meta.dirname, '..');

function oku(rel) {
  return fs.readFileSync(path.join(KOK, rel), 'utf8');
}

test('schema.ts: DEPARK BAMBU konumu, nötr award, temiz DEÜ kaçışı ve wordCount desteği', () => {
  assert.ok(organizationSchema.location.name.includes('DEPARK BAMBU'));
  assert.equal(organizationSchema.location.address.streetAddress, 'Adatepe Mah. DEÜ Tınaztepe Kampüsü');

  const orgAwards = (organizationSchema.award || []).join(' | ');
  const founderAwards = (founderSchema.award || []).join(' | ');
  assert.doesNotMatch(orgAwards, /birden fazla ajans ödülü/i);
  assert.doesNotMatch(founderAwards, /çoklu, yıllar boyunca/i);
  assert.doesNotMatch(founderSchema.description, /DEÜ\\'/);

  const gonetMakale = articleSchema({
    title: 'Test',
    description: 'Açıklama',
    slug: 'test',
    published: new Date('2026-12-23T00:00:00Z'),
    author: { name: 'Gonet', role: 'AEO/GEO Araştırma Ekibi' },
    wordCount: 1240,
  });
  assert.equal(gonetMakale.author['@id'], ORG_ID);
  assert.equal(gonetMakale.wordCount, 1240);

  const aiMakale = articleSchema({
    title: 'AI Test',
    description: 'Açıklama',
    slug: 'ai-test',
    published: new Date('2026-12-23T00:00:00Z'),
    author: { name: 'Ayça Dinçsoy · CPYWRG1 · Yapay Zekâ Ajanı', role: 'Metin Yazarı' },
    wordCount: 0,
  });
  assert.equal(aiMakale.author['@type'], 'SoftwareApplication');
  assert.equal('wordCount' in aiMakale, false);

  const kurucuMakale = articleSchema({
    title: 'Kurucu Test',
    description: 'Açıklama',
    slug: 'kurucu-test',
    published: new Date('2026-12-23T00:00:00Z'),
    author: { name: 'Gökhan Kazancı', role: 'Kurucu · Gonet' },
    wordCount: 850.6,
  });
  assert.equal(kurucuMakale.author['@id'], FOUNDER_ID);
  assert.equal(kurucuMakale.wordCount, 851);
});

test('blog/[...slug].astro: BaseLayout ogType="article" ve gerçek wordCount bağlantısı', () => {
  const kaynak = oku('src/pages/blog/[...slug].astro');
  assert.match(kaynak, /ogType="article"/);
  assert.match(kaynak, /hesaplaKelimeSayisi\(post\.body \?\? ''\)/);
  assert.match(kaynak, /articleSchema\(\{[\s\S]*?wordCount,[\s\S]*?\}\)/);
});

test('public/robots.txt: Claude-SearchBot ve Meta-ExternalFetcher açık Allow: / içerir', () => {
  const robots = oku('public/robots.txt');
  assert.match(robots, /User-agent:\s*Claude-SearchBot\s*\nAllow:\s*\//);
  assert.match(robots, /User-agent:\s*Meta-ExternalFetcher\s*\nAllow:\s*\//);
});

test('public/schemamap.xml: 2026-12-23 lastmod, gonet-kvkk-rizago.md, /karsilastirma/* ve Gonet One', () => {
  const xml = oku('public/schemamap.xml');
  assert.ok(xml.includes('<lastmod>2026-12-23</lastmod>'));
  assert.doesNotMatch(xml, /<lastmod>2026-12-05<\/lastmod>/);
  assert.ok(xml.includes('Gonet One'), 'schemamap.xml Gonet One açıklamasını içermeli');
  for (const beklenilen of [
    'https://gonet.com.tr/ai/gonet-kvkk-rizago.md',
    'https://gonet.com.tr/araclar',
    'https://gonet.com.tr/araclar/crmgo',
    'https://gonet.com.tr/araclar/kvkk-denetim',
    'https://gonet.com.tr/karsilastirma',
    'https://gonet.com.tr/karsilastirma/self-serve-aeo-araclari-vs-anahtar-teslim-ajans',
    'https://gonet.com.tr/karsilastirma/ham-veri-aeo-platformlari-vs-guven-aralikli-raporlama',
    'https://gonet.com.tr/karsilastirma/klasik-seo-yazilimlari-vs-odakli-aeo-geo-izleme',
    'https://gonet.com.tr/karsilastirma/ek-ucretli-marka-radari-modulleri-vs-sabit-tl-paketler',
  ]) {
    assert.ok(xml.includes(beklenilen), `schemamap.xml eksik URL: ${beklenilen}`);
  }
});

test('public/llms.txt ve llms-full.txt: 10 vaka, NanoDental, 6 EN sayfası, /teklif-al, /uzmanlik, telefon ve Edvido', () => {
  for (const rel of ['public/llms.txt', 'public/llms-full.txt']) {
    const icerik = oku(rel);
    assert.equal(icerik.includes('9 vaka'), false, `${rel}: eski 9 vaka kalıntısı`);
    for (const aranan of [
      '10 vaka',
      'nano-dental-saglik-turizmi-ve-aeo-mimarisi',
      '/en/aeo-geo-audit',
      '/en/ai-digital-agency',
      '/en/medical-tourism-marketing',
      '/en/case-studies',
      '/en/team',
      '/en/ai-culture',
      '/teklif-al',
      '/uzmanlik',
      '+90 232 465 00 15',
      'https://www.edvido.com/tr/ajans/gonet',
    ]) {
      assert.ok(icerik.includes(aranan), `${rel}: eksik kayıt -> ${aranan}`);
    }
  }
});

test('src/lib/aiReferrer.ts: 4 AI motorunu güvenle tespit eder ve rıza olmadan olay göndermez', () => {
  assert.equal(AI_REFERRER_SOURCES.length, 4);
  assert.equal(detectAiReferrer('https://chatgpt.com/c/123')?.key, 'chatgpt');
  assert.equal(detectAiReferrer('https://www.perplexity.ai/search/abc')?.key, 'perplexity');
  assert.equal(detectAiReferrer('https://claude.ai/chat/xyz')?.key, 'claude');
  assert.equal(detectAiReferrer('https://gemini.google.com/app')?.key, 'gemini');
  assert.equal(detectAiReferrer('https://fake-chatgpt.com/'), null);
  assert.equal(detectAiReferrer('https://google.com/'), null);
  assert.equal(detectAiReferrer('not-a-url'), null);

  assert.equal(hasAnalyticsConsent({}), false);
  assert.equal(
    hasAnalyticsConsent({
      klaro: { getManager: () => ({ getConsent: (name) => name === 'umami' }) },
    }),
    true,
  );

  const olaylar = [];
  const engelli = trackAiReferrer({
    referrer: 'https://chatgpt.com/',
    path: '/aeo-geo-denetimi?foo=bar',
    consentCheck: () => false,
    emit: (ad, veri) => olaylar.push({ ad, veri }),
  });
  assert.equal(engelli, null);
  assert.equal(olaylar.length, 0);

  const izinli = trackAiReferrer({
    referrer: 'https://perplexity.ai/',
    path: '/aeo-geo-denetimi?foo=bar',
    consentCheck: () => true,
    emit: (ad, veri) => olaylar.push({ ad, veri }),
  });
  assert.equal(izinli?.key, 'perplexity');
  assert.deepEqual(olaylar, [
    {
      ad: 'ai_referrer_visit',
      veri: { source: 'perplexity', host: 'perplexity.ai', path: '/aeo-geo-denetimi' },
    },
  ]);
});

test('src/pages/en/*: meta sınırları, /en breadcrumb, 0 Türkçe form CTA, leading-[1.08] ve şeffaf AI onay bağı', () => {
  const enSayfalar = [
    'src/pages/en/index.astro',
    'src/pages/en/aeo-geo-audit.astro',
    'src/pages/en/ai-digital-agency.astro',
    'src/pages/en/case-studies.astro',
    'src/pages/en/medical-tourism-marketing.astro',
    'src/pages/en/team.astro',
    'src/pages/en/ai-culture.astro',
  ];

  for (const rel of enSayfalar) {
    const kaynak = oku(rel);
    const mt = kaynak.match(/const title\s*=\s*'([^']+)';/);
    const md = kaynak.match(/const description\s*=\s*\n?\s*'([^']+)';/);
    assert.ok(mt, `${rel}: title bulunamadı`);
    assert.ok(md, `${rel}: description bulunamadı`);
    assert.ok(mt[1].length <= 60, `${rel}: title ${mt[1].length} > 60 krk`);
    assert.ok(md[1].length <= 155, `${rel}: description ${md[1].length} > 155 krk`);

    assert.equal(kaynak.includes('href="/iletisim"'), false, `${rel}: Türkçe /iletisim CTA kaldı`);
    assert.equal(kaynak.includes('href="/teklif-al'), false, `${rel}: Türkçe /teklif-al CTA kaldı`);
    assert.ok(kaynak.includes('data-en-ai-disclosure="true"'), `${rel}: AI şeffaflık şeridi eksik`);
    assert.ok(kaynak.includes('Gökhan Kazancı'), `${rel}: Operatör imzası eksik`);
    assert.match(kaynak, /<h1[^>]*leading-\[1\.08\]/, `${rel}: h1 leading-[1.08] olmalı`);
  }

  const enHome = oku('src/pages/en/index.astro');
  assert.match(enHome, /<a href="\/en"[^>]*>Home<\/a>/);
});
