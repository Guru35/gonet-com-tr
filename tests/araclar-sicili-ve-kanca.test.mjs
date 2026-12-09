import test from 'node:test';
import assert from 'node:assert/strict';
import { oku, sayfa, jsonLd } from './yardimci.mjs';

test('PLAN-012 & CEOYNG1-053: /araclar/crmgo ve kaynaklarda crmgo.gonet.com.tr ve /dogrula linki 0 adet', () => {
  const kontrolDosyalari = [
    'src/data/araclar-sicili.ts',
    'src/components/araclar/AracDonusumKancasi.astro',
    'src/pages/araclar/index.astro',
    'src/pages/araclar/crmgo.astro',
    'src/pages/araclar/seo-analiz.astro',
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

test('CEOYNG1-053: Araç sicili 6 aracı, <= 41 kelime ve 0 ünlem mikro-kopya kilidiyle barındırır', () => {
  const sicilKaynak = oku('src/data/araclar-sicili.ts');
  for (const slug of [
    'seo-analiz',
    'vektor-logo-donusturucu',
    'urun-arka-plan-silici',
    'fatura-tablo-okuyucu',
    'ses-desifre-srt',
    'ses-temizleyici',
  ]) {
    assert.ok(sicilKaynak.includes(`slug: '${slug}'`), `Sicilde ${slug} kaydı bulunmalı`);
  }

  const mikroKopyalar = [...sicilKaynak.matchAll(/mikroKopya:\s*\n?\s*'([^']+)'/g)].map((m) => m[1]);
  assert.equal(mikroKopyalar.length, 6, '6 araç için mikro-kopya tanımlı olmalı');
  for (const metin of mikroKopyalar) {
    assert.ok(!metin.includes('!'), `Mikro-kopyada ünlem olmamalı: ${metin}`);
    const kelimeSayisi = metin.trim().split(/\s+/).length;
    assert.ok(kelimeSayisi <= 41, `Mikro-kopya <= 41 kelime olmalı (${kelimeSayisi}): ${metin}`);
  }
});

test('CEOYNG1-053: /araclar/index dinamik kırık link kalkanı ve /araclar/seo-analiz dönüşüm kancası', () => {
  const indexHtml = sayfa('/araclar');
  assert.ok(indexHtml, 'dist/araclar/index.html üretilmiş olmalı');
  for (const slug of [
    'seo-analiz',
    'vektor-logo-donusturucu',
    'urun-arka-plan-silici',
    'fatura-tablo-okuyucu',
    'ses-desifre-srt',
    'ses-temizleyici',
  ]) {
    assert.ok(indexHtml.includes(`href="/araclar/${slug}"`), `Yayındaki ${slug} aracı doğrudan linklenmeli`);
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
  assert.ok(
    seoHtml.includes('Yapay Zekâ Destekli Ücretsiz Araç (Gonet Labs)'),
    'Gonet Labs şeffaf AI şeridi görünür olmalı',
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
