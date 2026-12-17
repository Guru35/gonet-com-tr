import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { oku, sayfa, coz } from './yardimci.mjs';

function regexKacis(metin) {
  return metin.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function tamUrlVarMi(icerik, tamUrl) {
  const desen = new RegExp(`${regexKacis(tamUrl)}(?=[)\\s\`"']|$)`);
  return desen.test(icerik);
}

function aracSayfaRotalariniOku() {
  const araclarDizini = path.resolve(process.cwd(), 'src/pages/araclar');
  const girdiler = fs.readdirSync(araclarDizini, { withFileTypes: true });
  const rotalar = [];

  for (const girdi of girdiler) {
    if (girdi.isFile() && girdi.name.endsWith('.astro') && !girdi.name.startsWith('[')) {
      rotalar.push(girdi.name === 'index.astro' ? '/araclar' : `/araclar/${girdi.name.replace(/\.astro$/, '')}`);
    } else if (girdi.isDirectory() && !girdi.name.startsWith('[')) {
      const altIndex = path.join(araclarDizini, girdi.name, 'index.astro');
      if (fs.existsSync(altIndex)) {
        rotalar.push(`/araclar/${girdi.name}`);
      }
    }
  }

  const benzersiz = [...new Set(rotalar)].sort();
  assert.ok(benzersiz.length >= 14, `En az 14 /araclar/* rotası beklenir (bulunan: ${benzersiz.length})`);
  return benzersiz;
}

function araclarSiciliSluglariniOku() {
  const kaynak = oku('src/data/araclar-sicili.ts')
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\/\/[^\n]*/g, '');
  const sluglar = [...kaynak.matchAll(/\bslug:\s*['"]([^'"]+)['"]/g)].map((m) => m[1]);
  assert.ok(sluglar.length >= 12, `ARACLAR_SICILI içinde en az 12 slug beklenir (bulunan: ${sluglar.length})`);
  return sluglar;
}

function gizliBloklariSoy(html) {
  let temiz = html
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<script\b[\s\S]*?<\/script\s*>/gi, ' ')
    .replace(/<style\b[\s\S]*?<\/style\s*>/gi, ' ')
    .replace(/<template\b[\s\S]*?<\/template\s*>/gi, ' ');

  // İç içe veya düz <details> bloklarını tamamen soy
  let onceki;
  do {
    onceki = temiz;
    temiz = temiz.replace(/<details\b[^>]*>(?:(?!<details\b)[\s\S])*?<\/details\s*>/gi, ' ');
    temiz = temiz.replace(
      /<([a-z0-9]+)\b[^>]*(?:(?<![a-z0-9-])hidden(?=\s*=|\s|>|\/)|class\s*=\s*["'][^"']*\bhidden\b[^"']*["']|style\s*=\s*["'][^"']*display\s*:\s*none[^"']*["']|aria-hidden\s*=\s*["']true["'])[^>]*>(?:(?!<\1\b)[\s\S])*?<\/\1\s*>/gi,
      ' ',
    );
  } while (temiz !== onceki);

  return temiz;
}

function acikGorunurMetin(html) {
  return coz(gizliBloklariSoy(html).replace(/<[^>]+>/g, ' '))
    .replace(/\s+/g, ' ')
    .trim();
}

function seffafBeyanAsideMetni(html) {
  const soyulmus = gizliBloklariSoy(html);
  const eslesme = /<aside\b[^>]*\bdata-seffaf-ai-operator-beyani=["']true["'][^>]*>([\s\S]*?)<\/aside\s*>/i.exec(soyulmus);
  if (!eslesme) return '';
  return coz(eslesme[1].replace(/<[^>]+>/g, ' '))
    .replace(/\s+/g, ' ')
    .trim();
}

test('AEO & llms.txt kapsam kilidi: tüm /araclar/* rotaları ve ARACLAR_SICILI kayıtları public/llms.txt ile dist/llms.txt içinde sınır-eşleşmeli bulunur', () => {
  const publicLlms = oku('public/llms.txt');
  const distLlmsYolu = path.resolve(process.cwd(), 'dist/llms.txt');
  assert.ok(fs.existsSync(distLlmsYolu), 'dist/llms.txt üretilmiş olmalı');
  const distLlms = fs.readFileSync(distLlmsYolu, 'utf8');

  assert.equal(distLlms, publicLlms, 'dist/llms.txt ile public/llms.txt birebir aynı olmalı');

  const rotalar = aracSayfaRotalariniOku();
  for (const rota of rotalar) {
    const tamUrl = `https://gonet.com.tr${rota}`;
    assert.ok(tamUrlVarMi(publicLlms, tamUrl), `public/llms.txt içinde tam sınır eşleşmeli URL eksik: ${tamUrl}`);
    assert.ok(tamUrlVarMi(distLlms, tamUrl), `dist/llms.txt içinde tam sınır eşleşmeli URL eksik: ${tamUrl}`);
  }

  for (const slug of araclarSiciliSluglariniOku()) {
    const tamUrl = `https://gonet.com.tr/araclar/${slug}`;
    assert.ok(tamUrlVarMi(publicLlms, tamUrl), `ARACLAR_SICILI kaydı public/llms.txt içinde eksik: ${tamUrl}`);
    assert.ok(tamUrlVarMi(distLlms, tamUrl), `ARACLAR_SICILI kaydı dist/llms.txt içinde eksik: ${tamUrl}`);
  }

  for (const [ad, icerik] of [
    ['public/llms.txt', publicLlms],
    ['dist/llms.txt', distLlms],
  ]) {
    assert.ok(!/&#0?39;|&quot;|&amp;|\{\{|\}\}/.test(icerik), `${ad} içinde HTML entity bulunmamalı`);
    for (const yasak of ["Türkiye'nin ilk", "Avrupa'nın en büyük", "İzmir'in ilk AI ajansı", 'Sıfır-Saklama Garantisi']) {
      assert.equal(icerik.includes(yasak), false, `${ad} içinde yasaklı ifade bulundu: ${yasak}`);
    }
  }
});

test('Şeffaf AI & Operatör imza kilidi: tüm /araclar/* sayfalarında açık görünür metinde Gökhan Kazancı ve Yapay Zekâ beyanı bulunur', () => {
  const rotalar = aracSayfaRotalariniOku();
  for (const rota of rotalar) {
    const html = sayfa(rota);
    assert.ok(html && html.length > 0, `Derlenmiş dist çıktısı eksik: ${rota}`);

    const gorunur = acikGorunurMetin(html);
    assert.ok(gorunur.includes('Gökhan Kazancı'), `${rota}: açık görünür metinde Kurucu Operatör Gökhan Kazancı imzası eksik`);
    assert.ok(gorunur.includes('Operatör'), `${rota}: açık görünür metinde Operatör unvanı eksik`);
    assert.match(gorunur, /Yapay Zek[aâ]/, `${rota}: açık görünür metinde Yapay Zekâ şeffaflık beyanı eksik`);
  }

  for (const zorunluRota of rotalar) {
    const html = sayfa(zorunluRota);
    const asideMetni = seffafBeyanAsideMetni(html);
    assert.ok(
      asideMetni.length > 0,
      `${zorunluRota}: görünür semantik şeffaf AI ve Operatör beyan <aside> kutusu eksik veya gizli`,
    );
    assert.ok(
      asideMetni.includes('Gökhan Kazancı'),
      `${zorunluRota}: <aside> beyanı içinde "Gökhan Kazancı" imzası bulunmalı`,
    );
    assert.ok(
      asideMetni.includes('Operatör'),
      `${zorunluRota}: <aside> beyanı içinde "Operatör" unvanı bulunmalı`,
    );
    assert.ok(
      asideMetni.includes('Yapay Zekâ Ajanı'),
      `${zorunluRota}: <aside> beyanı içinde "Yapay Zekâ Ajanı" ifadesi bulunmalı`,
    );
  }
});
