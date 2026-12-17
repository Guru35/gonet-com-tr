import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { basliklar, jsonLd, metin, oku, sayfa } from './yardimci.mjs';
import { KARSILASTIRMA_SAYFALARI } from '../src/data/karsilastirmalar.ts';

const distDir = path.resolve(process.cwd(), 'dist');

const YASAKLI_IFADELER = [
  'otterly',
  'peec',
  'semrush',
  'ahrefs',
  'brand radar',
  'visby',
  'magnetic teknoloji',
  'profound',
  'scrunch',
  'athenahq',
  'rankscale',
  'adobe',
  '(m4)',
  '(m11)',
  '7 günlük radar',
  'karmaşası',
  'ham panel metrikleri',
  'daha yüksek isabet',
  'daha hızlı sonuç',
  'canlı pilotlarla kanıtlanmış',
  'gnwebg1',
  'aeogeg2',
  'cmopzg2',
  'hkdang1',
  '/users/gonet',
];

function kelimeSayisi(metinDegeri) {
  return metinDegeri.trim().split(/\s+/).filter(Boolean).length;
}

function yasakliKontrol(icerik, kaynakEtiketi) {
  const kucuk = icerik.toLocaleLowerCase('tr-TR');
  for (const yasak of YASAKLI_IFADELER) {
    assert.equal(
      kucuk.includes(yasak),
      false,
      `${kaynakEtiketi}: yasaklı ifade veya rakip marka adı bulundu -> ${yasak}`,
    );
  }
}

test('P1 Karşılaştırma Rehberleri: kök dizin sayfası CollectionPage + ItemList + 4 bağlantı ile derlenmiş olmalı', () => {
  const indexHtml = sayfa('/karsilastirma');
  assert.ok(indexHtml, 'dist/karsilastirma/index.html üretilmiş olmalı');

  const dugumler = jsonLd(indexHtml);
  const collection = dugumler.find((d) => d['@type'] === 'CollectionPage');
  const itemList = dugumler.find((d) => d['@type'] === 'ItemList');
  assert.ok(collection, 'CollectionPage JSON-LD eksik');
  assert.ok(collection.breadcrumb?.['@type'] === 'BreadcrumbList', 'CollectionPage BreadcrumbList eksik');
  assert.ok(itemList, 'ItemList JSON-LD eksik');
  assert.equal(itemList.numberOfItems, 4, 'ItemList tam 4 karşılaştırma rehberi içermeli');

  for (const k of KARSILASTIRMA_SAYFALARI) {
    assert.ok(indexHtml.includes(`/karsilastirma/${k.slug}`), `Dizin sayfasında ${k.slug} bağlantısı olmalı`);
  }

  const indexGorunur = metin(indexHtml);
  yasakliKontrol(indexGorunur, '/karsilastirma (görünür metin)');
  yasakliKontrol(JSON.stringify(dugumler), '/karsilastirma (JSON-LD)');
  assert.equal(basliklar(indexHtml).filter((h) => h === 1).length, 1, 'Dizin sayfası tek h1 taşımalı');
  assert.ok(indexGorunur.includes('Gökhan Kazancı'), 'Dizin sayfasında kurucu Operatör onayı görünür metinde olmalı');
  assert.ok(indexGorunur.includes('Yapay Zekâ Ajanları'), 'Dizin sayfasında şeffaf AI beyanı görünür metinde olmalı');
});

test('P1 Karşılaştırma Rehberleri: 4 detay sayfası hukuk/CMO-G2 kuralları, Product+Offer+FAQPage eşitliği ve bileşenleri sağlar', () => {
  assert.equal(KARSILASTIRMA_SAYFALARI.length, 4, 'Tam 4 karşılaştırma sayfası tanımlı olmalı');

  for (const k of KARSILASTIRMA_SAYFALARI) {
    const ozetKelime = kelimeSayisi(k.yoneticiOzeti);
    assert.ok(ozetKelime <= 41, `${k.slug}: Yönetici özeti <= 41 kelime olmalı (bulunan: ${ozetKelime})`);

    const htmlPath = path.join(distDir, 'karsilastirma', k.slug, 'index.html');
    assert.ok(fs.existsSync(htmlPath), `${k.slug}/index.html derlenmiş olmalı`);
    const html = fs.readFileSync(htmlPath, 'utf8');
    const gorunur = metin(html);

    const dugumler = jsonLd(html);
    const webpage = dugumler.find((d) => d['@type'] === 'WebPage');
    const product = dugumler.find((d) => d['@type'] === 'Product');
    const faqDugumleri = dugumler.filter((d) => d['@type'] === 'FAQPage');

    assert.ok(webpage, `${k.slug}: WebPage JSON-LD eksik`);
    assert.ok(webpage.breadcrumb?.['@type'] === 'BreadcrumbList', `${k.slug}: BreadcrumbList eksik`);
    assert.ok(product, `${k.slug}: Product JSON-LD eksik`);
    assert.equal(product.offers?.length, 3, `${k.slug}: Product tam 3 Offer (Başlangıç/Standart/Kurumsal) içermeli`);

    const beklenenFiyatlar = ['4500', '9500', '18000'];
    for (let i = 0; i < beklenenFiyatlar.length; i += 1) {
      const offer = product.offers[i];
      assert.equal(offer.price, beklenenFiyatlar[i], `${k.slug}: Offer #${i + 1} fiyat eşleşmiyor`);
      assert.equal(offer.priceCurrency, 'TRY', `${k.slug}: Offer #${i + 1} para birimi TRY olmalı`);
      assert.equal(
        offer.priceSpecification?.valueAddedTaxIncluded,
        false,
        `${k.slug}: Offer #${i + 1} valueAddedTaxIncluded=false olmalı`,
      );
    }

    // Tekil FAQPage ve 4 === 4 DOM eşitliği
    assert.equal(faqDugumleri.length, 1, `${k.slug}: Sayfada tam 1 adet FAQPage olmalı (çift FAQPage yasak)`);
    const faq = faqDugumleri[0];
    assert.equal(faq.mainEntity?.length, 4, `${k.slug}: FAQPage tam 4 soru içermeli`);

    for (let i = 0; i < k.sss.length; i += 1) {
      const q = k.sss[i].question;
      const a = k.sss[i].answer;
      assert.equal(faq.mainEntity[i].name, q, `${k.slug}: SSS #${i + 1} soru JSON-LD eşit değil`);
      assert.equal(faq.mainEntity[i].acceptedAnswer.text, a, `${k.slug}: SSS #${i + 1} cevap JSON-LD eşit değil`);
      assert.ok(gorunur.includes(q), `${k.slug}: SSS #${i + 1} sorusu görünür metinde yok`);
      assert.ok(gorunur.includes(a), `${k.slug}: SSS #${i + 1} cevabı görünür metinde yok`);
    }

    // SSS dışında <details> yasağı (<article> içinde tam 4 adet <details>)
    const articleParca = html.match(/<article\b[\s\S]*?<\/article>/i)?.[0] ?? '';
    const detailsSayisi = (articleParca.match(/<details\b/gi) || []).length;
    assert.equal(detailsSayisi, 4, `${k.slug}: <article> içinde yalnız 4 SSS <details> olmalı (bulunan: ${detailsSayisi})`);

    // Zorunlu bileşenler, semantik tablo ve şerhler
    assert.ok(html.includes('<th scope="row"'), `${k.slug}: KarsilastirmaTablosu semantik <th scope="row"> taşımalı`);
    assert.ok(html.includes('data-yasal-uyarilar="true"'), `${k.slug}: Yasal uyarı kutusu eksik`);
    assert.ok(html.includes('data-yonetici-ozeti="true"'), `${k.slug}: Yönetici özeti kutusu eksik`);
    assert.ok(html.includes('data-secim-rehberi="true"'), `${k.slug}: Seçim rehberi kutusu eksik`);
    assert.ok(html.includes(`data-on-denetim-cta="${k.ctaVaryant}"`), `${k.slug}: OnDenetimCta eksik`);
    assert.ok(html.includes('data-ai-ozet-butonlari="true"'), `${k.slug}: AiOzetButonlari eksik`);
    assert.equal(basliklar(html).filter((h) => h === 1).length, 1, `${k.slug}: tek h1 taşımalı`);
    assert.ok(gorunur.includes('Gökhan Kazancı'), `${k.slug}: Operatör onay bağı görünür metinde olmalı`);
    assert.ok(gorunur.includes('Yapay Zekâ Ajanları'), `${k.slug}: Şeffaf AI beyanı görünür metinde olmalı`);
    assert.ok(html.includes('panel.gonet.com.tr'), `${k.slug}: panel.gonet.com.tr referansı eksik`);

    yasakliKontrol(gorunur, `${k.slug} (görünür metin)`);
    yasakliKontrol(JSON.stringify(dugumler), `${k.slug} (JSON-LD)`);
  }
});

test('P1 Karşılaştırma Rehberleri: navigasyon ve public/llms.txt bağlantıları eksiksiz ve rakip markasız olmalı', () => {
  const anaSayfaHtml = sayfa('/');
  assert.ok(anaSayfaHtml, 'dist/index.html üretilmiş olmalı');
  assert.ok(anaSayfaHtml.includes('href="/karsilastirma"'), 'Ana sayfa menüsünde /karsilastirma olmalı');

  const llmsTxt = oku('public/llms.txt');
  assert.ok(llmsTxt.includes('https://gonet.com.tr/karsilastirma'), 'llms.txt dizin linki eksik');
  for (const k of KARSILASTIRMA_SAYFALARI) {
    assert.ok(llmsTxt.includes(`https://gonet.com.tr/karsilastirma/${k.slug}`), `llms.txt ${k.slug} linki eksik`);
  }

  // Yalnızca Karşılaştırma Rehberleri bölümünde rakip marka adı ve HTML entity kontrolü
  const bolumEslesme = llmsTxt.match(/## Karşılaştırma Rehberleri[\s\S]*?(?=\n## |\s*$)/);
  assert.ok(bolumEslesme, 'llms.txt içinde Karşılaştırma Rehberleri bölümü bulunamadı');
  yasakliKontrol(bolumEslesme[0], 'public/llms.txt (Karşılaştırma Rehberleri)');
  assert.equal(bolumEslesme[0].includes('&amp;'), false, 'llms.txt Karşılaştırma bölümünde HTML entity (&amp;) olmamalı');
});
