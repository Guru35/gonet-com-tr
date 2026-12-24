import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

import {
  oturumJetonuOlustur,
  oturumJetonuDogrula,
} from '../src/lib/musteriPortali.ts';
import {
  onizlemeJetonuOlustur,
  onizlemeJetonuDogrula,
} from '../src/lib/onizlemeHmac.ts';
import {
  sessionStorageOzetYaz,
  sessionStorageOzetOku,
  ONTARAMA_OZET_ANAHTARI,
} from '../src/components/araclar/kvkk-denetim/plg-vitrin-motoru.mjs';

function oku(goreli) {
  return fs.readFileSync(path.resolve(process.cwd(), goreli), 'utf8');
}

test('Dalga C-1: astro.config 2.mjs silindi, build:hizli ve public/_redirects tanımlı', () => {
  assert.equal(fs.existsSync(path.resolve(process.cwd(), 'astro.config 2.mjs')), false);
  const pkg = JSON.parse(oku('package.json'));
  assert.match(pkg.scripts['build:hizli'], /guncellemeler-uret\.mjs.*astro build/);

  const redirects = oku('public/_redirects');
  for (const yol of [
    '/seo-nedir',
    '/sem-nedir',
    '/hakkimizda.html',
    '/marka_musteriler.php',
    '/index.php',
    '/case-studies/ege-tup-bebek-google-ads',
  ]) {
    assert.match(redirects, new RegExp(`^${yol.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s+\\S+\\s+301$`, 'm'));
  }
});

test('Dalga C-1: Satır aralığı >= 1.05, inline code AA ve #feedback-lightbox z-[1100]', () => {
  const kontrolDosyalari = [
    'src/components/HeroClassic.astro',
    'src/pages/iletisim.astro',
    'src/styles/global.css',
    'src/pages/sss.astro',
    'src/pages/guncellemeler.astro',
  ];
  for (const d of kontrolDosyalari) {
    const icerik = oku(d);
    assert.doesNotMatch(icerik, /leading-\[0\.9[2-5]\]|line-height:\s*0\.9[2-5]/, `${d} içinde 0.92-0.95 kalıntısı var`);
  }

  const css = oku('src/styles/global.css');
  assert.match(css, /\.prose-irregular\s+:not\(pre\)\s*>\s*code\s*\{[\s\S]*?color:\s*var\(--accent-text\)/);

  const layout = oku('src/layouts/BaseLayout.astro');
  assert.ok(layout.includes('id="feedback-lightbox" class="fixed inset-0 z-[1100]'));
  assert.ok(layout.includes("ogType?: 'website' | 'article'"));
  assert.ok(layout.includes('href="/fonts/inter-latin-ext.woff2"'));
  assert.ok(layout.includes("import { trackAiReferrer } from '../lib/aiReferrer'"));
  assert.ok(layout.includes('media="print" onload="this.media=\'all\'"'));
  assert.ok(layout.includes('id="feedback-copy" disabled'));
});

test('Dalga C-1: 5 araç bileşeninde SSS dışı <details> yok ve h1->h3 atlaması kapalı', () => {
  const araclar = [
    'src/components/araclar/fatura-tablo-okuyucu/FaturaOkuyucuApp.astro',
    'src/components/araclar/reels-altyazi-uretici/ReelsAltyaziAraci.astro',
    'src/components/araclar/vektor-logo-donusturucu/VektorLogoDonusturucuAraci.astro',
    'src/components/araclar/konusan-urun-sunucusu/KonusanSunucuAraci.astro',
    'src/components/araclar/ses-desifre-srt/SesDesifreAraci.astro',
  ];
  for (const yol of araclar) {
    const icerik = oku(yol);
    assert.doesNotMatch(icerik, /<details\b/, `${yol} içinde SSS dışı <details> kaldı`);
    assert.match(icerik, /aria-expanded="false"/, `${yol} içinde aria-expanded düğmesi olmalı`);
  }

  const fatura = oku('src/components/araclar/fatura-tablo-okuyucu/FaturaOkuyucuApp.astro');
  assert.doesNotMatch(fatura, /<h3\b/);
  assert.match(fatura, /<h2\b/);

  const ekibimiz = oku('src/pages/ekibimiz.astro');
  assert.match(ekibimiz, /href="\/en\/team"\s+lang="en"/);
  assert.doesNotMatch(ekibimiz, /id="dept-tablist"[^>]*\btabindex="0"/);
});

test('Dalga C-1: HMAC ayırıcı çakışmasına dayanıklı ve adSoyad imzaya dahil', () => {
  const gizli = 'dalga-c-test-gizli-anahtar-2026-uzun';
  const simdi = new Date('2026-12-23T12:00:00Z');
  const exp = Math.floor(simdi.getTime() / 1000) + 300;

  // ':' ayırıcı enjeksiyonu denemesi
  const jetonA = oturumJetonuOlustur({ kiraciId: 'a:b', musteriId: 'c', adSoyad: 'Ali Veli', exp }, gizli);
  const jetonB = oturumJetonuOlustur({ kiraciId: 'a', musteriId: 'b:c', adSoyad: 'Ali Veli', exp }, gizli);
  assert.notEqual(jetonA.split('.')[1], jetonB.split('.')[1]);

  // adSoyad kurcalanırsa imza reddedilmeli
  const [payloadB64, sig] = jetonA.split('.');
  const kurcalanmis = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8'));
  kurcalanmis.adSoyad = 'Yetkisiz Kişi';
  const sahteJeton = `${Buffer.from(JSON.stringify(kurcalanmis), 'utf8').toString('base64url')}.${sig}`;
  const sonuc = oturumJetonuDogrula(sahteJeton, gizli, simdi);
  assert.equal(sonuc.gecerli, false);
  if (!sonuc.gecerli) assert.equal(sonuc.neden, 'gecersiz_imza');

  // Önizleme HMAC ':' enjeksiyonuna dayanıklı
  const pA = onizlemeJetonuOlustur({ slug: 'x:y', tenantId: 'z', exp }, gizli);
  const pB = onizlemeJetonuOlustur({ slug: 'x', tenantId: 'y:z', exp }, gizli);
  assert.notEqual(pA.split('.')[1], pB.split('.')[1]);
  assert.equal(onizlemeJetonuDogrula(pA, gizli, simdi).gecerli, true);
});

test('Dalga C-1: sessionStorageOzetOku şema doğrulama ve worker sertleştirme', () => {
  const depo = new Map();
  const storage = {
    getItem: (k) => depo.get(k) ?? null,
    setItem: (k, v) => depo.set(k, v),
    removeItem: (k) => depo.delete(k),
  };
  const sha = 'a'.repeat(64);
  sessionStorageOzetYaz(storage, {
    alan_adi_sha256: sha,
    skor: 75,
    risk_sinifi: 'ORTA_RISK',
    olusma_epoch_sn: 1000,
    bitis_epoch_sn: 2000,
  });
  assert.ok(sessionStorageOzetOku(storage, 1500));

  // Bozuk şema (geçersiz risk_sinifi veya skor > 100) temizlenip null dönmeli
  storage.setItem(ONTARAMA_OZET_ANAHTARI, JSON.stringify({
    alan_adi_sha256: sha,
    skor: 150,
    risk_sinifi: 'ORTA_RISK',
  }));
  assert.equal(sessionStorageOzetOku(storage, 1500), null);
  assert.equal(storage.getItem(ONTARAMA_OZET_ANAHTARI), null);

  storage.setItem(ONTARAMA_OZET_ANAHTARI, JSON.stringify({
    alan_adi_sha256: sha,
    skor: 50,
    risk_sinifi: 'BILINMEYEN',
  }));
  assert.equal(sessionStorageOzetOku(storage, 1500), null);

  // Worker / Docling sertleştirme imzaları
  const dekupe = oku('src/components/araclar/urun-arka-plan-silici/dekupeWorker.ts');
  assert.ok(dekupe.includes('MAKS_DOSYA_BAYT'));
  assert.ok(dekupe.includes('dispose'));
  assert.ok(dekupe.includes('channels === 1'));

  const docling = oku('src/components/araclar/fatura-tablo-okuyucu/doclingIstemci.ts');
  assert.ok(docling.includes('doclingModelDispose'));
  assert.ok(docling.includes("device: 'wasm'") || docling.includes("backend: 'wasm'"));
  assert.ok(docling.includes('channels === 1'));

  const vektor = oku('src/components/araclar/vektor-logo-donusturucu/vektorWorker.ts');
  assert.ok(vektor.includes('CDN_ZAMAN_ASIMI_MS'));
  assert.ok(vektor.includes('AbortController'));
});
