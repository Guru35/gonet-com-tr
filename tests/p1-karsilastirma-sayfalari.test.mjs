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

function gizliBloklariSoy(html) {
  let temiz = html
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ')
    .replace(/<template\b[^>]*>[\s\S]*?<\/template>/gi, ' ');
  let onceki;
  do {
    onceki = temiz;
    temiz = temiz.replace(
      /<([a-z0-9-]+)\b[^>]*(?:\bhidden(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+))?|\baria-hidden\s*=\s*["']true["']|\bclass\s*=\s*["'][^"']*\bhidden\b[^"']*["']|\bstyle\s*=\s*["'][^"']*display\s*:\s*none[^"']*["'])[^>]*>(?:(?!<\1\b)[\s\S])*?<\/\1>/gi,
      ' ',
    );
  } while (temiz !== onceki);
  return temiz;
}

function gorunurYasalAsideMetni(html) {
  const eslesme = html.match(/<aside\b[^>]*data-yasal-uyarilar="true"[^>]*>[\s\S]*?<\/aside>/i);
  assert.ok(eslesme, '<aside data-yasal-uyarilar="true"> bulunamadı');
  return metin(gizliBloklariSoy(eslesme[0]));
}

function gorunurSssMaddeleri(articleHtml) {
  const maddeler = [];
  const eslesmeler = articleHtml.matchAll(/<details\b[^>]*>([\s\S]*?)<\/details>/gi);
  for (const m of eslesmeler) {
    const ic = m[1];
    const summary = ic.match(/<summary\b[^>]*>([\s\S]*?)<\/summary>/i)?.[1] ?? '';
    const cevap = ic.match(/<p\b[^>]*>([\s\S]*?)<\/p>/i)?.[1] ?? '';
    maddeler.push({
      soru: metin(summary).replace(/\s*\+\s*$/, '').trim(),
      cevap: metin(cevap).trim(),
    });
  }
  return maddeler;
}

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

  const indexGorunur = metin(gizliBloklariSoy(indexHtml));
  const indexYasalAside = gorunurYasalAsideMetni(indexHtml);
  yasakliKontrol(indexGorunur, '/karsilastirma (görünür metin)');
  yasakliKontrol(JSON.stringify(dugumler), '/karsilastirma (JSON-LD)');
  assert.equal(basliklar(indexHtml).filter((h) => h === 1).length, 1, 'Dizin sayfası tek h1 taşımalı');
  assert.ok(indexYasalAside.includes('Gökhan Kazancı'), 'Dizin yasal aside içinde kurucu Operatör onayı olmalı');
  assert.ok(indexYasalAside.includes('Yapay Zekâ Ajanları'), 'Dizin yasal aside içinde şeffaf AI beyanı olmalı');
  assert.ok(
    indexYasalAside.includes('garantisi verilmez') && indexYasalAside.includes('anlık API'),
    'Dizin yasal aside içinde K-11 anlık API ölçüm sınırı şerhi olmalı',
  );
  assert.ok(indexHtml.includes('href="/teklif-al"'), 'Dizin sayfasında görünür /teklif-al bağlantısı olmalı');
  assert.ok(indexHtml.includes('href="/araclar/seo-analiz"'), 'Dizin sayfasında /araclar/seo-analiz bağlantısı olmalı');
});

test('P1 Karşılaştırma Rehberleri: 4 detay sayfası hukuk/CMO-G2 kuralları, Product+Offer+FAQPage eşitliği ve bileşenleri sağlar', () => {
  assert.equal(KARSILASTIRMA_SAYFALARI.length, 4, 'Tam 4 karşılaştırma sayfası tanımlı olmalı');

  for (const k of KARSILASTIRMA_SAYFALARI) {
    const ozetKelime = kelimeSayisi(k.yoneticiOzeti);
    assert.ok(ozetKelime <= 41, `${k.slug}: Yönetici özeti <= 41 kelime olmalı (bulunan: ${ozetKelime})`);

    const htmlPath = path.join(distDir, 'karsilastirma', k.slug, 'index.html');
    assert.ok(fs.existsSync(htmlPath), `${k.slug}/index.html derlenmiş olmalı`);
    const html = fs.readFileSync(htmlPath, 'utf8');
    const gorunur = metin(gizliBloklariSoy(html));
    const yasalAside = gorunurYasalAsideMetni(html);

    assert.ok(
      k.ctaVaryant === 'varsayilan' || k.ctaVaryant === 'b2b',
      `${k.slug}: Genel kategori karşılaştırmasında nötr/B2B CTA varyantı kullanılmalı (bulunan: ${k.ctaVaryant})`,
    );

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

    const articleParca = html.match(/<article\b[\s\S]*?<\/article>/i)?.[0] ?? '';
    const domSss = gorunurSssMaddeleri(articleParca);
    assert.equal(domSss.length, 4, `${k.slug}: <article> içinde yalnız 4 SSS <details> olmalı (bulunan: ${domSss.length})`);

    for (let i = 0; i < k.sss.length; i += 1) {
      const q = k.sss[i].question;
      const a = k.sss[i].answer;
      assert.equal(faq.mainEntity[i].name, q, `${k.slug}: SSS #${i + 1} soru JSON-LD eşit değil`);
      assert.equal(faq.mainEntity[i].acceptedAnswer.text, a, `${k.slug}: SSS #${i + 1} cevap JSON-LD eşit değil`);
      assert.equal(domSss[i].soru, q, `${k.slug}: SSS #${i + 1} sorusu DOM <summary> ile birebir eşit olmalı`);
      assert.equal(domSss[i].cevap, a, `${k.slug}: SSS #${i + 1} cevabı DOM <p> ile birebir eşit olmalı`);
    }

    // Zorunlu bileşenler, semantik tablo (<th scope="row"> === satır sayısı) ve şerhler
    const rowHeaderSayisi = (articleParca.match(/<th\b[^>]*scope="row"/gi) || []).length;
    assert.equal(
      rowHeaderSayisi,
      k.tabloSatirlar.length,
      `${k.slug}: <th scope="row"> sayısı tablo satır sayısına (${k.tabloSatirlar.length}) eşit olmalı (bulunan: ${rowHeaderSayisi})`,
    );
    assert.ok(html.includes('data-yonetici-ozeti="true"'), `${k.slug}: Yönetici özeti kutusu eksik`);
    assert.ok(html.includes('data-secim-rehberi="true"'), `${k.slug}: Seçim rehberi kutusu eksik`);
    assert.ok(html.includes(`data-on-denetim-cta="${k.ctaVaryant}"`), `${k.slug}: OnDenetimCta eksik`);
    assert.ok(html.includes('utm_source=gonet-karsilastirma'), `${k.slug}: OnDenetimCta utm_source=gonet-karsilastirma taşımalı`);
    assert.ok(articleParca.includes('href="/teklif-al"'), `${k.slug}: Görünür /teklif-al bağlantısı eksik`);
    assert.ok(html.includes('data-ai-ozet-butonlari="true"'), `${k.slug}: AiOzetButonlari eksik`);
    assert.equal(basliklar(html).filter((h) => h === 1).length, 1, `${k.slug}: tek h1 taşımalı`);
    assert.ok(yasalAside.includes('Gökhan Kazancı'), `${k.slug}: Operatör onay bağı yasal aside içinde olmalı`);
    assert.ok(yasalAside.includes('Yapay Zekâ Ajanları'), `${k.slug}: Şeffaf AI beyanı yasal aside içinde olmalı`);
    assert.ok(
      yasalAside.includes('garantisi verilmez') && yasalAside.includes('anlık API'),
      `${k.slug}: K-11 anlık API ölçüm sınırı şerhi yasal aside içinde olmalı`,
    );
    assert.ok(gorunur.includes('panel.gonet.com.tr'), `${k.slug}: panel.gonet.com.tr görünür metinde yer almalı`);

    yasakliKontrol(gorunur, `${k.slug} (görünür metin)`);
    yasakliKontrol(JSON.stringify(dugumler), `${k.slug} (JSON-LD)`);
  }
});

test('P1 Karşılaştırma Rehberleri: navigasyon ve public/llms.txt bağlantıları eksiksiz ve rakip markasız olmalı', () => {
  const anaSayfaHtml = sayfa('/');
  assert.ok(anaSayfaHtml, 'dist/index.html üretilmiş olmalı');
  assert.ok(anaSayfaHtml.includes('href="/karsilastirma"'), 'Ana sayfa menüsünde /karsilastirma olmalı');

  const llmsTxt = oku('public/llms.txt');
  assert.match(
    llmsTxt,
    /https:\/\/gonet\.com\.tr\/karsilastirma(?=[)\s`"']|$)/,
    'llms.txt kök /karsilastirma dizin linki sınır-eşleşmeli olmalı',
  );
  for (const k of KARSILASTIRMA_SAYFALARI) {
    assert.ok(llmsTxt.includes(`https://gonet.com.tr/karsilastirma/${k.slug}`), `llms.txt ${k.slug} linki eksik`);
  }

  // Yalnızca Karşılaştırma Rehberleri bölümünde rakip marka adı ve HTML entity kontrolü
  const bolumEslesme = llmsTxt.match(/## Karşılaştırma Rehberleri[\s\S]*?(?=\n## |\s*$)/);
  assert.ok(bolumEslesme, 'llms.txt içinde Karşılaştırma Rehberleri bölümü bulunamadı');
  yasakliKontrol(bolumEslesme[0], 'public/llms.txt (Karşılaştırma Rehberleri)');
  assert.equal(bolumEslesme[0].includes('&amp;'), false, 'llms.txt Karşılaştırma bölümünde HTML entity (&amp;) olmamalı');
});
