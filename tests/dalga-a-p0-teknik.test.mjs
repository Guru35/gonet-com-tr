import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const kokDizin = process.cwd();

function dosyaOku(goreliYol) {
  return fs.readFileSync(path.join(kokDizin, goreliYol), 'utf8');
}

test('P0-1: AracDonusumKancasi görünmez Turnstile ve 3lü jeton sözleşmesini uygular', () => {
  const kaynak = dosyaOku('src/components/araclar/AracDonusumKancasi.astro');

  assert.ok(
    kaynak.includes('https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'),
    'Turnstile betiği render=explicit ile tembel yüklenmeli',
  );
  assert.ok(
    kaynak.includes("execution: 'execute'") && kaynak.includes("appearance: 'interaction-only'"),
    'Turnstile görünmez execute / interaction-only ayarlarını taşımalı',
  );
  assert.ok(
    kaynak.includes('PUBLIC_TURNSTILE_SITE_KEY') && kaynak.includes('0x4AAAAAAGSPNi5GvDpHXVf4'),
    'Statik Coolify derlemeleri için BaseLayout kamu site anahtarı yedeği korunmalı',
  );
  assert.ok(kaynak.includes('ts.reset(') && kaynak.includes('ts.execute('), 'Her gönderimde taze jeton için reset + execute çağrılmalı');

  assert.ok(kaynak.includes('turnstileToken:'), 'JSON gövdesinde turnstileToken alanı olmalı');
  assert.ok(kaynak.includes("'cf-turnstile-response':"), "JSON gövdesinde 'cf-turnstile-response' alanı olmalı");
  assert.ok(kaynak.includes("'X-Turnstile-Token':"), 'İstek başlığında X-Turnstile-Token olmalı');
  assert.ok(!kaynak.includes('turnstile_jeton'), 'Eski/yanlış turnstile_jeton alanı kullanılmamalı');
});

test('P0-1: AracDonusumKancasi sahte başarı göstermez ve erişilebilir hata kutusu kullanır', () => {
  const kaynak = dosyaOku('src/components/araclar/AracDonusumKancasi.astro');

  assert.ok(!kaynak.includes('güvenle saklandı'), '403 veya ağ hatasında sahte başarı metni kesinlikle olmamalı');
  assert.ok(kaynak.includes("setAttribute('role', 'alert')"), 'Hata durumunda role="alert" atanmalı');
  assert.ok(kaynak.includes('yanit.status === 403'), 'HTTP 403 açıkça hata olarak ele alınmalı');
  assert.ok(kaynak.includes('yanit.status === 422'), 'HTTP 422 açıkça hata olarak ele alınmalı');
  assert.ok(kaynak.includes('yanit.status === 429'), 'HTTP 429 açıkça hata olarak ele alınmalı');
  assert.ok(kaynak.includes('yanit.ok === true'), 'Başarı yalnız response.ok === true olduğunda gösterilmeli');
  assert.ok(
    kaynak.includes('border-red-600 bg-red-50 text-red-700'),
    'Koyu/açık tema uyumlu hata renk sınıfları kullanılmalı',
  );
  assert.ok(!kaynak.includes('bg-green-50'), 'Ham bg-green-50 sınıfı kullanılmamalı');
  assert.ok(!kaynak.includes('bg-amber-50'), 'Ham bg-amber-50 sınıfı kullanılmamalı');
  assert.ok(kaynak.includes('min-h-[44px]') && kaynak.includes('min-h-[48px]'), 'Dokunma hedefleri >= 44 px olmalı');
});

test('P0-2: astro.config.mjs sitemap filtresi /portal ve /blog/onizleme yollarını dışlar', () => {
  const kaynak = dosyaOku('astro.config.mjs');

  assert.match(kaynak, /portal\(\?:\\\/\|\$\)/, 'Sitemap filtresi /portal ve /portal/ yollarını dışlamalı');
  assert.match(kaynak, /blog\\\/onizleme\(\?:\\\/\|\$\)/, 'Sitemap filtresi /blog/onizleme yollarını dışlamalı');

  const filtrePortal = /(?:^|\/)portal(?:\/|$)/;
  const filtreOnizleme = /(?:^|\/)blog\/onizleme(?:\/|$)/;

  for (const yasakli of ['/portal', '/portal/', '/portal/oturum', '/blog/onizleme', '/blog/onizleme/']) {
    assert.equal(filtrePortal.test(yasakli) || filtreOnizleme.test(yasakli), true, `${yasakli} dışlanmalı`);
  }
  for (const izinli of ['/hakkimizda', '/blog/seo-nedir', '/araclar/crmgo', '/portallar']) {
    assert.equal(filtrePortal.test(izinli) || filtreOnizleme.test(izinli), false, `${izinli} korunmalı`);
  }
});

test('P0-2: portal ve blog/onizleme SSR çağrısı ve set:html içermez, noindex/nofollow/noarchive taşır', () => {
  const portal = dosyaOku('src/pages/portal/index.astro');
  const onizleme = dosyaOku('src/pages/blog/onizleme.astro');

  for (const [ad, icerik] of [
    ['src/pages/portal/index.astro', portal],
    ['src/pages/blog/onizleme.astro', onizleme],
  ]) {
    assert.ok(!icerik.includes('Astro.response.headers'), `${ad}: Astro.response.headers olmamalı`);
    assert.ok(!icerik.includes('Astro.request.url'), `${ad}: Astro.request.url olmamalı`);
    assert.ok(!icerik.includes('searchParams'), `${ad}: searchParams SSR okuması olmamalı`);
    assert.ok(!icerik.includes('set:html'), `${ad}: set:html XSS riski olmamalı`);
    assert.ok(!icerik.includes('innerHTML'), `${ad}: innerHTML olmamalı`);
    assert.ok(icerik.includes('noindex={true}'), `${ad}: noindex={true} olmalı`);
    assert.ok(icerik.includes('noarchive={true}'), `${ad}: noarchive={true} olmalı`);
    assert.ok(icerik.includes('https://panel.gonet.com.tr/giris'), `${ad}: tek giriş kapısı bağlantısı olmalı`);
    assert.ok(!icerik.includes('<h3'), `${ad}: h1 -> h3 başlık atlaması olmamalı`);
    assert.ok(icerik.includes('<h1') && icerik.includes('<h2'), `${ad}: h1 -> h2 hiyerarşisi olmalı`);
  }

  assert.ok(portal.includes('Müşteri Durum Portalı'), 'Mevcut portal testi uyumluluğu korunmalı');
  assert.ok(onizleme.includes('Önizleme Bağlantısı Geçersiz'), 'Mevcut önizleme testi uyumluluğu korunmalı');
});

test('P0-2 (dist varsa): derlenen /portal ve /blog/onizleme meta robots ve sitemap temizliği', (t) => {
  const distDir = path.join(kokDizin, 'dist');
  if (!fs.existsSync(distDir)) {
    t.skip('dist/ henüz derlenmedi; tam derleme sonrası QA koşumunda doğrulanır');
    return;
  }

  for (const yol of ['dist/portal/index.html', 'dist/blog/onizleme/index.html']) {
    const tam = path.join(kokDizin, yol);
    if (!fs.existsSync(tam)) continue;
    const html = fs.readFileSync(tam, 'utf8');
    assert.match(html, /<meta\s+name="robots"\s+content="noindex,\s*nofollow,\s*noarchive"\s*\/?>/i, `${yol} noindex/nofollow/noarchive taşımalı`);
  }

  for (const dosya of fs.readdirSync(distDir)) {
    if (!/^sitemap-.*\.xml$/i.test(dosya)) continue;
    const xml = fs.readFileSync(path.join(distDir, dosya), 'utf8');
    assert.doesNotMatch(xml, /gonet\.com\.tr\/portal(?:\/|<|$)/i, `${dosya} içinde /portal olmamalı`);
    assert.doesNotMatch(xml, /gonet\.com\.tr\/blog\/onizleme(?:\/|<|$)/i, `${dosya} içinde /blog/onizleme olmamalı`);
  }
});
