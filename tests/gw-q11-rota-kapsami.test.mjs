import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { oku, sayfa } from './yardimci.mjs';
import { OTOMASYON_SENARYOLARI } from '../src/data/otomasyon-senaryolari.ts';
import { KARSILASTIRMA_SAYFALARI } from '../src/data/karsilastirmalar.ts';

function araclarSiciliSluglariniOku() {
  const kaynak = oku('src/data/araclar-sicili.ts');
  const sluglar = [...kaynak.matchAll(/\bslug:\s*['"]([^'"]+)['"]/g)].map((m) => m[1]);
  assert.ok(sluglar.length >= 12, `ARACLAR_SICILI içinde en az 12 slug beklenir (bulunan: ${sluglar.length})`);
  return sluglar;
}

function gwQ11SayfalariniOku() {
  const kaynak = oku('scripts/mobil-ve-wcag-test.mjs');
  const eslesme = kaynak.match(/const\s+SAYFALAR\s*=\s*\[([\s\S]*?)\];/);
  assert.ok(eslesme, 'scripts/mobil-ve-wcag-test.mjs içinde SAYFALAR dizisi bulunamadı');
  const yorumsuz = eslesme[1]
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\/\/[^\n]*/g, '');
  return [...yorumsuz.matchAll(/["']([^"']+)["']/g)].map((m) => m[1]);
}

test('GW-Q11 rota kapsamı: tüm src/pages/araclar/*.astro sayfaları SAYFALAR listesinde ve dist/ altında bulunur', () => {
  const gwQ11Rotalari = gwQ11SayfalariniOku();
  const benzersiz = new Set(gwQ11Rotalari);
  assert.equal(benzersiz.size, gwQ11Rotalari.length, 'GW-Q11 SAYFALAR dizisinde yinelenen rota olmamalı');

  const araclarDizini = path.resolve(process.cwd(), 'src/pages/araclar');
  const astroDosyalari = fs
    .readdirSync(araclarDizini)
    .filter((ad) => ad.endsWith('.astro') && !ad.startsWith('['))
    .sort();

  assert.ok(astroDosyalari.length >= 14, `En az 14 /araclar/*.astro dosyası beklenir (bulunan: ${astroDosyalari.length})`);

  for (const dosya of astroDosyalari) {
    const rota = dosya === 'index.astro' ? '/araclar' : `/araclar/${dosya.replace(/\.astro$/, '')}`;
    assert.ok(benzersiz.has(rota), `GW-Q11 SAYFALAR listesinde eksik araç rotası: ${rota}`);
    const html = sayfa(rota);
    assert.ok(html && html.length > 0, `Derlenmiş dist çıktısı eksik: ${rota}`);
  }

  assert.ok(gwQ11Rotalari.has('/karsilastirma'), 'GW-Q11 listesinde /karsilastirma kök rotası yok');
  for (const karsilastirma of KARSILASTIRMA_SAYFALARI) {
    const rota = `/karsilastirma/${karsilastirma.slug}`;
    assert.ok(gwQ11Rotalari.has(rota), `KARSILASTIRMA_SAYFALARI kaydı GW-Q11 listesinde yok: ${rota}`);
    const html = sayfa(rota);
    assert.ok(html && html.length > 0, `Derlenmiş dist çıktısı eksik: ${rota}`);
  }
});

test('GW-Q11 rota kapsamı: ARACLAR_SICILI ve OTOMASYON_SENARYOLARI tüm slug kayıtları kapsanır', () => {
  const gwQ11Rotalari = new Set(gwQ11SayfalariniOku());

  for (const slug of araclarSiciliSluglariniOku()) {
    const rota = `/araclar/${slug}`;
    assert.ok(gwQ11Rotalari.has(rota), `ARACLAR_SICILI kaydı GW-Q11 listesinde yok: ${rota}`);
    const html = sayfa(rota);
    assert.ok(html && html.length > 0, `ARACLAR_SICILI kaydının derlenmiş dist çıktısı eksik: ${rota}`);
  }

  assert.ok(gwQ11Rotalari.has('/otomasyon-senaryolari'), 'GW-Q11 listesinde /otomasyon-senaryolari kök rotası yok');
  for (const senaryo of OTOMASYON_SENARYOLARI) {
    const rota = `/otomasyon-senaryolari/${senaryo.slug}`;
    assert.ok(gwQ11Rotalari.has(rota), `OTOMASYON_SENARYOLARI kaydı GW-Q11 listesinde yok: ${rota}`);
    const html = sayfa(rota);
    assert.ok(html && html.length > 0, `Derlenmiş dist çıktısı eksik: ${rota}`);
  }

  assert.ok(gwQ11Rotalari.has('/karsilastirma'), 'GW-Q11 listesinde /karsilastirma kök rotası yok');
  for (const karsilastirma of KARSILASTIRMA_SAYFALARI) {
    const rota = `/karsilastirma/${karsilastirma.slug}`;
    assert.ok(gwQ11Rotalari.has(rota), `KARSILASTIRMA_SAYFALARI kaydı GW-Q11 listesinde yok: ${rota}`);
    const html = sayfa(rota);
    assert.ok(html && html.length > 0, `Derlenmiş dist çıktısı eksik: ${rota}`);
  }
});
