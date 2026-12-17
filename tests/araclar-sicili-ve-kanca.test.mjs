import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { oku, sayfa, jsonLd } from './yardimci.mjs';

test('PLAN-012 & CEOYNG1-053: /araclar/* ve kaynaklarda crmgo.gonet.com.tr ve /dogrula linki 0 adet', () => {
  const kontrolDosyalari = [
    'src/data/araclar-sicili.ts',
    'src/components/araclar/AracDonusumKancasi.astro',
    'src/pages/araclar/index.astro',
    'src/pages/araclar/crmgo.astro',
    'src/pages/araclar/seo-analiz.astro',
    'src/pages/araclar/vektor-logo-donusturucu.astro',
    'src/pages/araclar/urun-arka-plan-silici.astro',
    'src/pages/araclar/fatura-tablo-okuyucu.astro',
    'src/pages/araclar/ses-desifre-srt.astro',
    'src/pages/araclar/urun-gorsel-netlestirici.astro',
    'src/pages/araclar/cok-acili-urun-studyosu.astro',
    'src/pages/araclar/telifsiz-reklam-muzigi-sfx.astro',
    'src/pages/araclar/konusan-urun-sunucusu.astro',
    'src/pages/araclar/reels-altyazi-uretici.astro',
    'src/pages/araclar/ses-temizleyici.astro',
    'src/pages/araclar/kvkk-denetim.astro',
    'public/llms.txt',
  ];

  for (const dosya of kontrolDosyalari) {
    const icerik = oku(dosya);
    assert.ok(!icerik.includes('crmgo.gonet.com.tr'), `${dosya} içinde crmgo.gonet.com.tr kalmamalı`);
    assert.ok(!icerik.includes('/dogrula'), `${dosya} içinde 404 /dogrula bağlantısı bulunmamalı`);
  }

  const crmgoHtml = sayfa('/araclar/crmgo');
  assert.ok(crmgoHtml, 'dist/araclar/crmgo/index.html üretilmiş olmalı');
  assert.ok(!crmgoHtml.includes('crmgo.gonet.com.tr'), 'Derlenmiş crmgo sayfasında crmgo.gonet.com.tr kalmamalı');
  assert.ok(crmgoHtml.includes('gonet.com.tr/araclar/crmgo'), 'Modüler monolit rotası görünür olmalı');
});

test('CEOYNG1-053, CEOYNG1-078 & KVKKSG1-010: Araç sicili 12 aracı, <= 41 kelime ve 0 ünlem mikro-kopya kilidiyle barındırır', () => {
  const sicilKaynak = oku('src/data/araclar-sicili.ts');
  for (const slug of [
    'seo-analiz',
    'vektor-logo-donusturucu',
    'urun-arka-plan-silici',
    'fatura-tablo-okuyucu',
    'ses-desifre-srt',
    'urun-gorsel-netlestirici',
    'cok-acili-urun-studyosu',
    'telifsiz-reklam-muzigi-sfx',
    'konusan-urun-sunucusu',
    'reels-altyazi-uretici',
    'ses-temizleyici',
    'kvkk-denetim',
  ]) {
    assert.ok(sicilKaynak.includes(`slug: '${slug}'`), `Sicilde ${slug} kaydı bulunmalı`);
  }

  const mikroKopyalar = [...sicilKaynak.matchAll(/mikroKopya:\s*\n?\s*'([^']+)'/g)].map((m) => m[1]);
  assert.equal(mikroKopyalar.length, 12, '12 araç için mikro-kopya tanımlı olmalı');
  for (const metin of mikroKopyalar) {
    assert.ok(!metin.includes('!'), `Mikro-kopyada ünlem olmamalı: ${metin}`);
    const kelimeSayisi = metin.trim().split(/\s+/).length;
    assert.ok(kelimeSayisi <= 41, `Mikro-kopya <= 41 kelime olmalı (${kelimeSayisi}): ${metin}`);
  }
});

test('CEOYNG1-053, CEOYNG1-078 & KVKKSG1-010: /araclar/index 12 aracı vitrin + ItemList JSON-LD ile sunar ve /araclar/seo-analiz dönüşüm kancası korunur', () => {
  const indexHtml = sayfa('/araclar');
  assert.ok(indexHtml, 'dist/araclar/index.html üretilmiş olmalı');
  const beklenenSlugs = [
    'seo-analiz',
    'vektor-logo-donusturucu',
    'urun-arka-plan-silici',
    'fatura-tablo-okuyucu',
    'ses-desifre-srt',
    'urun-gorsel-netlestirici',
    'cok-acili-urun-studyosu',
    'telifsiz-reklam-muzigi-sfx',
    'konusan-urun-sunucusu',
    'reels-altyazi-uretici',
    'ses-temizleyici',
    'kvkk-denetim',
  ];
  for (const slug of beklenenSlugs) {
    assert.ok(indexHtml.includes(`href="/araclar/${slug}"`), `Yayındaki ${slug} aracı doğrudan linklenmeli`);
  }

  const indexDugumler = jsonLd(indexHtml);
  const itemList = indexDugumler.find((d) => d['@type'] === 'ItemList' && d['@id']?.includes('/araclar#araclar-listesi'));
  assert.ok(itemList, '/araclar ItemList JSON-LD düğümü bulunmalı');
  assert.equal(itemList.numberOfItems, 15, 'ItemList içinde 12 ücretsiz araç + 3 Gonet One modülü yer almalı');
  for (const slug of beklenenSlugs) {
    const eslesme = itemList.itemListElement?.some((li) => li.item?.url === `https://gonet.com.tr/araclar/${slug}`);
    assert.ok(eslesme, `ItemList JSON-LD içinde ${slug} URL bulunmalı`);
  }

  const indexKaynak = oku('src/pages/araclar/index.astro');
  assert.ok(indexKaynak.includes('Dalga 1 · Yayın Sırasında'), 'Dinamik kırık link kalkanı rozeti kaynak kodda korunmalı');
  assert.ok(
    indexKaynak.includes('`/teklif-al?kaynak=arac_${arac.slug}`'),
    'Dinamik kırık link kalkanı yedek yönlendirmesi kaynak kodda korunmalı',
  );

  const seoHtml = sayfa('/araclar/seo-analiz');
  assert.ok(seoHtml, 'dist/araclar/seo-analiz/index.html üretilmiş olmalı');
  assert.ok(
    seoHtml.includes('aria-label="KVKK ve Şeffaf Yapay Zekâ Güvencesi"'),
    'RızaGo KVKK ters-kancası semantik aside olarak bulunmalı',
  );
  const seoGorunurHtml = seoHtml
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<script\b[\s\S]*?<\/script\s*>/gi, ' ')
    .replace(/<style\b[\s\S]*?<\/style\s*>/gi, ' ');
  assert.ok(
    seoGorunurHtml.includes('Yapay Zekâ Destekli Ücretsiz Araç (Gonet Labs)'),
    'Gonet Labs şeffaf AI şeridi JSON-LD dışı görünür HTML içinde olmalı',
  );
  assert.ok(
    seoHtml.includes('https://panel.gonet.com.tr/api/halka-acik/arac-lead'),
    'Halka açık CRMgo aday kapısı uç noktası bulunmalı',
  );
  for (const alan of ['kaynak', 'aracSlug', 'kvkkAcikRiza', 'eposta']) {
    assert.ok(seoHtml.includes(alan), `AracDonusumKancasi JSON şema alanı bulunmalı: ${alan}`);
  }
  assert.ok(
    seoHtml.includes('https://panel.gonet.com.tr/giris?urun=crmgo&amp;kaynak=araclar/seo-analiz') ||
      seoHtml.includes('https://panel.gonet.com.tr/giris?urun=crmgo&kaynak=araclar/seo-analiz'),
    'Panel yönlendirme bağlantısı bulunmalı',
  );
  assert.ok(seoHtml.includes('gonet_kampanya_etiketi'), 'sessionStorage kaynak hafızası kaydı bulunmalı');

  const dugumler = jsonLd(seoHtml);
  const swApp = dugumler.find((d) => d['@type'] === 'SoftwareApplication' && d['@id']?.includes('/araclar/seo-analiz#app'));
  assert.ok(swApp, 'aracJsonLdUret SoftwareApplication şeması üretmeli');
  assert.equal(swApp.creator?.['@type'], 'Organization', 'Üretici Person değil Organization olmalı');
  assert.equal(swApp.creator?.name, 'Gonet Labs', 'Üretici Gonet Labs olmalı');
  const bc = dugumler.find((d) => d['@type'] === 'BreadcrumbList' && d['@id']?.includes('/araclar/seo-analiz#breadcrumb'));
  assert.ok(bc, 'aracJsonLdUret BreadcrumbList şeması üretmeli');
  assert.equal(bc.itemListElement?.[1]?.position, 2, 'Breadcrumb 2. adım position=2 olmalı');
  assert.equal(bc.itemListElement?.[1]?.item, 'https://gonet.com.tr/araclar', 'Breadcrumb 2. adım URL tam olarak https://gonet.com.tr/araclar olmalı');
});

test('CEOYNG1-078 & KVKKSG1-010: Tüm 12 ücretsiz araçta BreadcrumbList Araçlar URL ve isAccessibleForFree: true tutarlıdır', () => {
  const ucretsizAraclar = [
    'seo-analiz',
    'vektor-logo-donusturucu',
    'urun-arka-plan-silici',
    'fatura-tablo-okuyucu',
    'ses-desifre-srt',
    'urun-gorsel-netlestirici',
    'cok-acili-urun-studyosu',
    'telifsiz-reklam-muzigi-sfx',
    'konusan-urun-sunucusu',
    'reels-altyazi-uretici',
    'ses-temizleyici',
    'kvkk-denetim',
  ];

  for (const slug of ucretsizAraclar) {
    const html = sayfa(`/araclar/${slug}`);
    assert.ok(html, `dist/araclar/${slug}/index.html üretilmiş olmalı`);
    const dugumler = jsonLd(html);

    const webPage = dugumler.find((d) => d['@type'] === 'WebPage' && d.breadcrumb);
    const bagimsizBc = dugumler.find((d) => d['@type'] === 'BreadcrumbList');
    const gomuluBc = webPage?.breadcrumb?.itemListElement ? webPage.breadcrumb : null;
    const bc = gomuluBc ?? bagimsizBc;
    assert.ok(bc, `${slug}: BreadcrumbList bulunmalı`);
    assert.equal(bc.itemListElement?.length, 3, `${slug}: BreadcrumbList 3 adımlı olmalı`);
    assert.equal(bc.itemListElement?.[1]?.name, 'Araçlar', `${slug}: 2. adım Araçlar olmalı`);
    assert.equal(
      bc.itemListElement?.[1]?.item,
      'https://gonet.com.tr/araclar',
      `${slug}: 2. adım URL https://gonet.com.tr/araclar olmalı`,
    );

    const swApp = dugumler.find((d) => d['@type'] === 'SoftwareApplication');
    assert.ok(swApp, `${slug}: SoftwareApplication düğümü bulunmalı`);
    assert.equal(swApp.isAccessibleForFree, true, `${slug}: isAccessibleForFree: true olmalı`);
  }
});

test('CEOYNG1-078: SesDesifreAraci BFF 502/503/504 yerel fallback + 429 mesajı ve ReelsAltyaziAraci güvenli DOM/sessionStorage', () => {
  const sesKaynak = oku('src/components/araclar/ses-desifre-srt/SesDesifreAraci.astro');
  assert.ok(sesKaynak.includes('yanit.status === 429'), 'SesDesifreAraci 429 kontrolü içermeli');
  assert.ok(
    sesKaynak.includes('yanit.status === 502') &&
      sesKaynak.includes('yanit.status === 503') &&
      sesKaynak.includes('yanit.status === 504'),
    'SesDesifreAraci 502/503/504 durumlarını ele almalı',
  );
  assert.ok(
    sesKaynak.includes('await dosyayiBaslat('),
    'SesDesifreAraci BFF 502/503/504 sonrası yerel dosyayiBaslat fallback akışına düşmeli',
  );

  const reelsKaynak = oku('src/components/araclar/reels-altyazi-uretici/ReelsAltyaziAraci.astro');
  assert.ok(!reelsKaynak.includes('localStorage'), 'ReelsAltyaziAraci içinde localStorage kalmamalı');
  assert.ok(!reelsKaynak.includes('innerHTML'), 'ReelsAltyaziAraci içinde innerHTML kalmamalı');
  assert.ok(reelsKaynak.includes('sessionStorage'), 'ReelsAltyaziAraci sessionStorage kullanmalı');
  assert.ok(reelsKaynak.includes('replaceChildren('), 'ReelsAltyaziAraci güvenli DOM API kullanmalı');
});

test('CEOYNG1-078: kirik-link-ve-kvkk-tara.mjs dist/ yokken veya 0 HTML varken exit(1) döner', () => {
  const betikYolu = path.resolve(process.cwd(), 'scripts/kirik-link-ve-kvkk-tara.mjs');
  const geciciKok = fs.mkdtempSync(path.join(os.tmpdir(), 'gonet-link-test-'));
  try {
    const distYok = spawnSync(process.execPath, [betikYolu], { cwd: geciciKok, encoding: 'utf8' });
    assert.equal(distYok.status, 1, 'dist/ yokken exit code 1 dönmeli');

    fs.mkdirSync(path.join(geciciKok, 'dist'));
    const bosDist = spawnSync(process.execPath, [betikYolu], { cwd: geciciKok, encoding: 'utf8' });
    assert.equal(bosDist.status, 1, '0 HTML dosyası varken exit code 1 dönmeli');
    assert.ok(
      bosDist.stderr.includes('taranacak HTML dosyası bulunamadı'),
      '0 HTML durumunda açıklayıcı hata mesajı yazılmalı',
    );
  } finally {
    fs.rmSync(geciciKok, { recursive: true, force: true });
  }
});

test('AracDonusumKancasi 11/11 ücretsiz araç entegrasyonu ve 14/14 /araclar/* >= 44px dokunma hedefi kilidi', () => {
  const kancaAraclari = [
    'seo-analiz',
    'vektor-logo-donusturucu',
    'urun-arka-plan-silici',
    'fatura-tablo-okuyucu',
    'ses-desifre-srt',
    'urun-gorsel-netlestirici',
    'cok-acili-urun-studyosu',
    'telifsiz-reklam-muzigi-sfx',
    'konusan-urun-sunucusu',
    'reels-altyazi-uretici',
    'ses-temizleyici',
  ];

  for (const slug of kancaAraclari) {
    const html = sayfa(`/araclar/${slug}`);
    assert.ok(html, `dist/araclar/${slug}/index.html üretilmiş olmalı`);
    assert.ok(html.includes('data-arac-kanca-kok'), `${slug}: data-arac-kanca-kok bulunmalı`);
    assert.ok(html.includes(`data-tool-slug="${slug}"`), `${slug}: data-tool-slug="${slug}" bulunmalı`);
    assert.ok(
      html.includes('https://panel.gonet.com.tr/api/halka-acik/arac-lead'),
      `${slug}: CRMgo halka açık aday kapısı uç noktası bulunmalı`,
    );
    assert.ok(html.includes(`value="arac_${slug}"`), `${slug}: gizli kaynak="arac_${slug}" alanı bulunmalı`);
    assert.ok(
      html.includes('aria-label="KVKK ve Şeffaf Yapay Zekâ Güvencesi"'),
      `${slug}: RızaGo KVKK ters-kancası bulunmalı`,
    );
    const soyulmusHtml = html
      .replace(/<!--[\s\S]*?-->/g, ' ')
      .replace(/<script\b[\s\S]*?<\/script\s*>/gi, ' ')
      .replace(/<style\b[\s\S]*?<\/style\s*>/gi, ' ');
    assert.match(
      soyulmusHtml,
      /<aside\b[^>]*\bdata-seffaf-ai-operator-beyani=["']true["'][^>]*>/i,
      `${slug}: semantik şeffaf AI ve Operatör beyanı yorum/script dışı <aside> olarak bulunmalı`,
    );
    const kopruAcikMi = /<div\b[^>]*data-arac-kopru-karti[^>]*>/i.exec(html);
    assert.ok(kopruAcikMi, `${slug}: data-arac-kopru-karti bulunmalı`);
    assert.equal(
      /\bhidden\b/i.test(kopruAcikMi[0]),
      false,
      `${slug}: arsivAcik=true nedeniyle data-arac-kopru-karti hidden olmamalı`,
    );
  }

  const tumRotalar = ['/araclar', '/araclar/crmgo', '/araclar/kvkk-denetim', ...kancaAraclari.map((s) => `/araclar/${s}`)];
  for (const rota of tumRotalar) {
    const html = sayfa(rota);
    assert.ok(html, `dist çıktısı bulunmalı: ${rota}`);

    const navEslesme = /<nav\b[^>]*aria-label="(?:Breadcrumb|Sayfa yolu)"[^>]*>[\s\S]*?<\/nav>/i.exec(html);
    assert.ok(navEslesme, `${rota}: Breadcrumb <nav> bulunmalı`);
    const breadcrumbLinkleri = [...navEslesme[0].matchAll(/<a\b[^>]*>/gi)].map((m) => m[0]);
    assert.ok(breadcrumbLinkleri.length >= 1, `${rota}: Breadcrumb içinde en az 1 bağlantı bulunmalı`);
    for (const linkEtiketi of breadcrumbLinkleri) {
      assert.ok(
        linkEtiketi.includes('min-h-[44px]') || linkEtiketi.includes('min-h-[48px]'),
        `${rota}: Breadcrumb bağlantısı >= 44px dokunma hedefine sahip olmalı: ${linkEtiketi}`,
      );
    }

    const summaryEtiketleri = [...html.matchAll(/<summary\b[^>]*>/gi)].map((m) => m[0]);
    for (const summaryEtiketi of summaryEtiketleri) {
      assert.ok(
        summaryEtiketi.includes('min-h-[44px]') || summaryEtiketi.includes('min-h-[48px]'),
        `${rota}: <summary> etiketi >= 44px dokunma hedefine sahip olmalı: ${summaryEtiketi}`,
      );
    }
  }
});
