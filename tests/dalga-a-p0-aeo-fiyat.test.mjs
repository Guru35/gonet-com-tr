// Dalga A P0 — AEO-G2 (AEOGEG2) gerileme kilit testleri:
//   (a) P0-6: src/lib/schema.ts ve dist/blog/**/*.html JSON-LD'lerinde Person yalnız Gökhan Kazancı
//   (b) P0-4: RızaGo çift-kanal fiyat paritesi (crmgo, KvkkDenetimAraci, public/ai/gonet-kvkk-rizago.md)
//   (c) P0-5: AEO/GEO paket tutarlılığı (aeo-geo-denetimi, teklif-al, facts, karsilastirmalar)
//   (d) P0-3: teklif-al.astro kırık panel.gonet.com.tr/dogrula canlı link/mevcutluk vaadi sıfır
//
// Çalıştırma: node --test tests/dalga-a-p0-aeo-fiyat.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  articleSchema,
  FOUNDER_ID,
  ORG_ID,
  organizationSchema,
  founderSchema,
} from '../src/lib/schema.ts';
import { UZMAN_AJANLAR } from '../src/data/kadro.ts';

const KOK = path.resolve(import.meta.dirname, '..');

function oku(rel) {
  return fs.readFileSync(path.join(KOK, rel), 'utf8');
}

function kaynakVeVarsaPaketVerisi(rel) {
  const metin = oku(rel);
  if (metin.includes('paket-fiyatlari') && fs.existsSync(path.join(KOK, 'src/data/paket-fiyatlari.ts'))) {
    return `${metin}\n${oku('src/data/paket-fiyatlari.ts')}`;
  }
  return metin;
}

function distHtmlDosyalari(dizin) {
  if (!fs.existsSync(dizin)) return [];
  const sonuc = [];
  for (const giris of fs.readdirSync(dizin, { withFileTypes: true })) {
    const tam = path.join(dizin, giris.name);
    if (giris.isDirectory()) {
      sonuc.push(...distHtmlDosyalari(tam));
    } else if (giris.isFile() && giris.name.endsWith('.html')) {
      sonuc.push(tam);
    }
  }
  return sonuc;
}

function jsonLdDugumleriniTopla(html) {
  const dugumler = [];
  const re = /<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  let m;
  while ((m = re.exec(html)) !== null) {
    let veri;
    try {
      veri = JSON.parse(m[1].trim());
    } catch {
      continue;
    }
    const gez = (obj) => {
      if (!obj || typeof obj !== 'object') return;
      if (Array.isArray(obj)) {
        for (const oge of obj) gez(oge);
        return;
      }
      dugumler.push(obj);
      for (const deger of Object.values(obj)) {
        if (deger && typeof deger === 'object') gez(deger);
      }
    };
    gez(veri);
  }
  return dugumler;
}

function personMi(dugum) {
  const tip = dugum?.['@type'];
  return tip === 'Person' || (Array.isArray(tip) && tip.includes('Person'));
}

function trKucuk(s) {
  return String(s ?? '').toLocaleLowerCase('tr-TR').trim();
}

test('P0-6a: src/lib/schema.ts içinde @type Person yalnız kurucu founderSchema düğümünde vardır', () => {
  const kaynak = oku('src/lib/schema.ts');
  const personEslestirmeleri = kaynak.match(/['"]@type['"]\s*:\s*['"]Person['"]/g) || [];
  assert.equal(personEslestirmeleri.length, 1, `Beklenen 1 Person tanımı, bulunan: ${personEslestirmeleri.length}`);
  assert.equal(founderSchema['@type'], 'Person');
  assert.equal(founderSchema['@id'], FOUNDER_ID);
  assert.equal(founderSchema.name, 'Gökhan Kazancı');
  assert.equal(organizationSchema['@id'], ORG_ID);
});

test('P0-6b: articleSchema yalnız Gökhan Kazancı için FOUNDER_ID kullanır; AI ajanları SoftwareApplication, ekipler Organization olur', () => {
  const temel = {
    title: 'Test Başlığı',
    description: 'Test açıklaması',
    slug: 'test-yazisi',
    published: new Date('2026-12-01T09:00:00+03:00'),
  };

  // Boş yazar ve Gökhan Kazancı → FOUNDER_ID
  assert.deepEqual(articleSchema(temel).author, { '@id': FOUNDER_ID });
  assert.deepEqual(
    articleSchema({ ...temel, author: { name: 'Gökhan Kazancı', role: 'Kurucu · Gonet' } }).author,
    { '@id': FOUNDER_ID },
  );

  // Bilinen AI ajan yazarı
  const ayca = articleSchema({
    ...temel,
    author: { name: 'Ayça Dinçsoy · CPYWRG1 · Yapay Zekâ Ajanı', role: 'Metin Yazarı (Kurucu Onaylı)' },
  }).author;
  assert.equal(ayca['@type'], 'SoftwareApplication');
  assert.equal(ayca.applicationCategory, 'BusinessApplication');
  assert.equal(ayca.operatingSystem, 'Web');
  assert.deepEqual(ayca.creator, { '@id': ORG_ID });
  assert.match(ayca.description, /yapay zekâ ajanı/i);

  // kadro.ts içindeki tüm uzman AI ajanları (persona adı ve ajan kodu ile)
  for (const ajan of UZMAN_AJANLAR) {
    const adIle = articleSchema({ ...temel, author: { name: ajan.personaAdi } }).author;
    assert.equal(adIle['@type'], 'SoftwareApplication', `${ajan.personaAdi} Person/Organization olmamalı`);
    const kodIle = articleSchema({ ...temel, author: { name: `${ajan.kod} — Yazar` } }).author;
    assert.equal(kodIle['@type'], 'SoftwareApplication', `${ajan.kod} Person/Organization olmamalı`);
  }

  // Kurumsal ekip/marka adları
  assert.deepEqual(
    articleSchema({ ...temel, author: { name: 'Gonet', role: 'AEO/GEO Araştırma Ekibi' } }).author,
    { '@id': ORG_ID },
  );
  const pigme = articleSchema({
    ...temel,
    author: { name: 'Pigme Proje ve İş Geliştirme Merkezi Yazılım A.Ş.' },
  }).author;
  assert.equal(pigme['@type'], 'Organization');
  const ekip = articleSchema({ ...temel, author: { name: 'Gonet Araştırma Ekibi' } }).author;
  assert.equal(ekip['@type'], 'Organization');
});

test('P0-6c: derlenmiş dist/blog/**/*.html JSON-LD düğümlerinde Person yalnız Gökhan Kazancı olabilir', (t) => {
  const blogDist = path.join(KOK, 'dist/blog');
  const dosyalar = distHtmlDosyalari(blogDist);
  if (dosyalar.length === 0) {
    t.skip('dist/blog henüz derlenmemiş; build sonrası qa tarafından doğrulanacak.');
    return;
  }

  const ihlaller = [];
  for (const dosya of dosyalar) {
    const html = fs.readFileSync(dosya, 'utf8');
    const dugumler = jsonLdDugumleriniTopla(html);
    for (const d of dugumler) {
      if (!personMi(d)) continue;
      const gecerliKurucu =
        d['@id'] === FOUNDER_ID || trKucuk(d.name) === 'gökhan kazancı' || trKucuk(d.name) === 'gokhan kazanci';
      if (!gecerliKurucu) {
        ihlaller.push(`${path.relative(KOK, dosya)} -> ${JSON.stringify(d)}`);
      }
    }
  }
  assert.equal(ihlaller.length, 0, `Yasaklı Person JSON-LD bulundu:\n${ihlaller.join('\n')}`);
});

test('P0-4: RızaGo dosyalarında eski fiyatlar (1.950 / 4.900 / 11.500) sıfır, yeni çift-kanal fiyatlar mevcut', () => {
  const hedefler = [
    'src/pages/araclar/crmgo.astro',
    'src/components/araclar/kvkk-denetim/KvkkDenetimAraci.astro',
    'public/ai/gonet-kvkk-rizago.md',
  ];
  const eskiFiyatRegex = /(?<![\d.])(?:1\.?950|4\.?900|11\.?500)(?![\d])/;
  const gerekliFiyatlar = [
    /890\b/,
    /2\.?990\b/,
    /8\.?490\b/,
    /2\.?490\b/,
    /7\.?590\b/,
    /20\.?490\b/,
  ];

  for (const rel of hedefler) {
    const ham = oku(rel);
    assert.doesNotMatch(ham, eskiFiyatRegex, `${rel}: eski RızaGo fiyatı (1.950/4.900/11.500) bulundu`);

    const kontrolMetni = kaynakVeVarsaPaketVerisi(rel);
    for (const fiyatRe of gerekliFiyatlar) {
      assert.match(kontrolMetni, fiyatRe, `${rel}: yeni çift-kanal RızaGo fiyatı eksik (${fiyatRe})`);
    }
  }

  // gonet-kvkk-rizago.md çift-kanal başlık ve KDV şeffaflığı
  const aiKart = oku('public/ai/gonet-kvkk-rizago.md');
  assert.match(aiKart, /Tekil Site Admin/i);
  assert.match(aiKart, /panel\.gonet\.com\.tr/i);
  assert.match(aiKart, /%\s*20\s*KDV/i);
});

test('P0-5: AEO/GEO paketleri tutarlı (Başlangıç 4.500 / Standart 9.500 / Kurumsal 18.000); eski Express/Enterprise/Keşif-Kurulum-Aylık Değer yok', () => {
  const hedefler = [
    'src/pages/aeo-geo-denetimi.astro',
    'src/pages/teklif-al.astro',
    'src/pages/facts.astro',
    'src/data/karsilastirmalar.ts',
  ];
  const eskiPaketKalıpları = [
    /\bExpress\b/,
    /\bEnterprise\b/,
    /Keşif ve Görünürlük Denetimi/i,
    /Aylık Değer/i,
    />\s*\d*\.?\s*Kurulum\s*</i,
    /['"`]Kurulum['"`]/,
  ];
  const gerekliDesenler = [
    /Başlangıç/,
    /Standart/,
    /Kurumsal/,
    /4\.?500\b/,
    /9\.?500\b/,
    /18\.?000\b/,
  ];

  for (const rel of hedefler) {
    const ham = oku(rel);
    for (const re of eskiPaketKalıpları) {
      assert.doesNotMatch(ham, re, `${rel}: eski AEO/GEO paket kalıbı bulundu (${re})`);
    }

    const kontrolMetni = kaynakVeVarsaPaketVerisi(rel);
    for (const desen of gerekliDesenler) {
      assert.match(kontrolMetni, desen, `${rel}: beklenen AEO/GEO paket bilgisi eksik (${desen})`);
    }
  }
});

test('P0-3: src/pages/teklif-al.astro içinde kırık panel.gonet.com.tr/dogrula canlı linki veya aktiflik vaadi yok', () => {
  const icerik = oku('src/pages/teklif-al.astro');
  assert.doesNotMatch(
    icerik,
    /panel\.gonet\.com\.tr\/dogrula/i,
    'teklif-al.astro içinde kırık panel.gonet.com.tr/dogrula bağlantısı veya adresi kalmamalı',
  );
  assert.doesNotMatch(
    icerik,
    /(aktif|canlı)\s+doğrulama\s+kasası/i,
    'teklif-al.astro içinde henüz canlı olmayan doğrulama kasası için aktiflik vaadi bulunmamalı',
  );
});
