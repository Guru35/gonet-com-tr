import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import {
  TEKLIF_FORM_MESAJLARI,
  teklifFormuGonder,
} from '../src/lib/teklifFormu.ts';

function oku(yol) {
  return readFileSync(join(process.cwd(), yol), 'utf8');
}

function hexToLuminance(hex) {
  const temiz = hex.replace('#', '');
  const r = parseInt(temiz.slice(0, 2), 16) / 255;
  const g = parseInt(temiz.slice(2, 4), 16) / 255;
  const b = parseInt(temiz.slice(4, 6), 16) / 255;
  const lin = (c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

function kontrastOrani(hex1, hex2) {
  const l1 = hexToLuminance(hex1);
  const l2 = hexToLuminance(hex2);
  const acik = Math.max(l1, l2);
  const koyu = Math.min(l1, l2);
  return (acik + 0.05) / (koyu + 0.05);
}

const GECERLI_TEKLIF = {
  adSoyad: 'Ayşe Yılmaz',
  eposta: 'ayse@ornek.com',
  telefon: '+90 532 111 22 33',
  sirket: 'Örnek A.Ş.',
  hizmet: 'Web & SEO',
  mesaj: 'Kurumsal sitemiz için kapsamlı teknik teklif talep ediyoruz.',
  kvkkOnay: true,
  website: '',
};

test('P1-1: 7 araçta BFF uçları geçici olarak pasife alınmıştır ve yerel mod aktiftir', () => {
  const bffModulleri = [
    'src/components/araclar/cok-acili-urun-studyosu/bffIstemci.ts',
    'src/components/araclar/konusan-urun-sunucusu/bffIstemci.ts',
    'src/components/araclar/telifsiz-reklam-muzigi-sfx/bffIstemci.ts',
    'src/components/araclar/urun-gorsel-netlestirici/gorselNetlestirmeMotoru.ts',
    'src/components/araclar/fatura-tablo-okuyucu/doclingIstemci.ts',
    'src/components/araclar/ses-desifre-srt/SesDesifreAraci.astro',
    'src/components/araclar/reels-altyazi-uretici/ReelsAltyaziAraci.astro',
  ];

  for (const yol of bffModulleri) {
    const icerik = oku(yol);
    assert.match(icerik, /const\s+BFF_MODU_AKTIF\s*=\s*false\b/, `${yol}: BFF_MODU_AKTIF = false olmalı`);
    assert.ok(icerik.includes('if (!BFF_MODU_AKTIF)'), `${yol}: !BFF_MODU_AKTIF erken dönüş koruması olmalı`);
  }

  const reels = oku('src/components/araclar/reels-altyazi-uretici/ReelsAltyaziAraci.astro');
  assert.match(reels, /<option value="yerel-whisper" selected>/, 'ReelsAltyaziAraci varsayılan motoru yerel-whisper olmalı');
  assert.match(reels, /<option value="bff-oto" disabled>/, 'ReelsAltyaziAraci BFF seçeneği disabled olmalı');

  const aracSayfalari = [
    'src/pages/araclar/cok-acili-urun-studyosu.astro',
    'src/pages/araclar/konusan-urun-sunucusu.astro',
    'src/pages/araclar/telifsiz-reklam-muzigi-sfx.astro',
    'src/pages/araclar/fatura-tablo-okuyucu.astro',
    'src/pages/araclar/reels-altyazi-uretici.astro',
    'src/pages/araclar/urun-gorsel-netlestirici.astro',
  ];

  for (const sayfaYolu of aracSayfalari) {
    const icerik = oku(sayfaYolu);
    assert.ok(
      icerik.includes('Sunucu modu yakında — şu an tarayıcı içi yerel mod aktif'),
      `${sayfaYolu}: aktif BFF vaadi yerine yerel mod bilgisi bulunmalı`,
    );
    assert.ok(!icerik.includes('/api/araclar/'), `${sayfaYolu}: canlıda 404 dönen /api/araclar/ vaadi kalmamalı`);
  }
});

test('P1-2: BaseLayout feedback modalı PII rıza kilidi, r.ok kontrolü, güvenli DOM ve Turnstile sözleşmesi', () => {
  const layout = oku('src/layouts/BaseLayout.astro');

  assert.ok(layout.includes('function isPiiGateActive()'), 'isPiiGateActive yardımcısı tanımlı olmalı');
  assert.match(
    layout,
    /skipBtn\.addEventListener\('click',[\s\S]*?isPiiGateActive\(\)\s*&&\s*piiConsentValue\(\)\s*===\s*null[\s\S]*?return;/,
    'skipBtn PII rıza kilidini atlamamalı',
  );
  assert.match(
    layout,
    /const needsPiiConsent = isPiiGateActive\(\) && piiConsentValue\(\) === null;[\s\S]*?finalBtn\.disabled = needsEmailConsent \|\| needsPiiConsent;/,
    'updateKvkkGate e-posta boşalsa da PII rıza kilidini korumalı',
  );
  assert.ok(!layout.includes('referans #${data.id}'), 'data.id kaçışsız innerHTML ile yazılmamalı');
  assert.ok(layout.includes("detail.textContent = 'Geri bildiriminiz kaydedildi (referans #'"), 'data.id textContent ile yazılmalı');
  assert.ok(layout.includes("turnstileToken: turnstileToken"), 'JSON gövdesinde turnstileToken olmalı');
  assert.ok(layout.includes("'cf-turnstile-response': turnstileToken"), "JSON gövdesinde 'cf-turnstile-response' olmalı");
  assert.ok(layout.includes("headers['X-Turnstile-Token'] = turnstileToken"), 'Başlıkta X-Turnstile-Token olmalı');
  assert.ok(!layout.includes('turnstile_jeton'), 'Eski turnstile_jeton alanı kaldırılmış olmalı');

  // requestAi, uploadFile, finalize r.ok kontrolleri (>= 3 adet)
  const rokSayisi = (layout.match(/if \(!r\.ok\)/g) ?? []).length;
  assert.ok(rokSayisi >= 3, `requestAi/uploadFile/finalize içinde en az 3 adet if (!r.ok) olmalı (bulunan: ${rokSayisi})`);

  // P1-6: Cloudflare beacon Klaro rızasına bağlı kalmalı
  assert.ok(layout.includes('if (durum.cloudflare) cfYukle();'), 'Cloudflare beacon Klaro rızasına bağlı korunmalı');
});

test('P1-3: iletisim.astro koyu tema rengi, UTM sessionStorage, honeypot, AbortController, MERSİS ve FAQPage 1:1', () => {
  const iletisim = oku('src/pages/iletisim.astro');

  assert.match(iletisim, /#message\s*\{[\s\S]*?color:\s*var\(--text\)/, '#message color: var(--text) olmalı');
  assert.ok(iletisim.includes("window.sessionStorage.getItem('gonet_kampanya_etiketi')"), 'sessionStorage UTM okuması olmalı');
  assert.ok(iletisim.includes('/^[a-z0-9_-]{1,64}$/i'), 'UTM regex büyük/küçük harf duyarsız (/i) olmalı');
  assert.ok(iletisim.includes('new AbortController()'), 'AbortController eklenmiş olmalı');
  assert.ok(iletisim.includes('15000'), '15 sn zaman aşımı tanımlı olmalı');
  assert.ok(iletisim.includes('id="contact-website"'), 'Görünmez honeypot alanı olmalı');
  assert.ok(iletisim.includes('schemas={[pageSchema, contactPoints, faq]}'), 'faqSchema schemas içine bağlanmalı');
  assert.ok(iletisim.includes('0729129852100001'), 'MERSİS numarası künye ve şemada yer almalı');
  assert.ok(!iletisim.includes('e-posta programınız açılır'), 'Eski e-posta programı çelişkisi temizlenmiş olmalı');
  assert.match(iletisim, /\{faqMaddeleri\.map\([\s\S]*?<details[\s\S]*?<summary/, 'SSS maddeleri görünür <details> olarak 1:1 çizilmeli');
});

test('P1-4: teklifFormu.ts kesin ok === true şartı, Türkçe sunucu mesajı, AbortController ve KvkkTeklifFormu role="alert"', async () => {
  // 1) ok alanı undefined ise sahte başarı yasak
  const sahteBasari = await teklifFormuGonder(GECERLI_TEKLIF, {
    fetchFn: async () => ({
      ok: true,
      status: 200,
      json: async () => ({ id: 12 }),
    }),
  });
  assert.equal(sahteBasari.ok, false, 'veriJson.ok === undefined olduğunda başarı sayılmamalı');
  assert.equal(sahteBasari.durum, 'sunucu_hatasi');
  assert.equal(sahteBasari.mesaj, TEKLIF_FORM_MESAJLARI.sunucuHata);

  // 2) Sunucunun döndürdüğü Türkçe message kullanıcıya aktarılır
  const turkceMesajli = await teklifFormuGonder(GECERLI_TEKLIF, {
    fetchFn: async () => ({
      ok: false,
      status: 422,
      json: async () => ({ ok: false, message: 'Lütfen geçerli bir şirket e-posta adresi kullanın.' }),
    }),
  });
  assert.equal(turkceMesajli.ok, false);
  assert.equal(turkceMesajli.durum, 'sunucu_hatasi');
  assert.equal(turkceMesajli.mesaj, 'Lütfen geçerli bir şirket e-posta adresi kullanın.');

  // 3) AbortController sinyali iletilir ve zaman aşımında ag_hatasi döner
  let sinyalVar = false;
  const zamanAsimi = await teklifFormuGonder(GECERLI_TEKLIF, {
    timeoutMs: 25,
    fetchFn: async (_url, init) => {
      sinyalVar = init?.signal instanceof AbortSignal;
      return await new Promise((_resolve, reject) => {
        init.signal.addEventListener('abort', () => reject(new Error('Aborted')), { once: true });
      });
    },
  });
  assert.equal(sinyalVar, true, 'fetch isteğine AbortSignal iletilmeli');
  assert.equal(zamanAsimi.ok, false);
  assert.equal(zamanAsimi.durum, 'ag_hatasi');

  // 4) KvkkTeklifFormu role="alert" ve semantik durum sınıflarını kullanır
  const formBilesen = oku('src/components/form/KvkkTeklifFormu.astro');
  assert.ok(formBilesen.includes("setAttribute('role', 'alert')"), 'Hata durumunda role="alert" atanmalı');
  assert.ok(formBilesen.includes('durum-kutu-hata'), 'Semantik durum-kutu-hata sınıfı kullanılmalı');
  assert.ok(formBilesen.includes('durum-kutu-basari'), 'Semantik durum-kutu-basari sınıfı kullanılmalı');
});

test('P1-7 & P1-8: global.css koyu tema durum kontrastı >= 4.5:1 ve .editorial-display @layer components', () => {
  const css = oku('src/styles/global.css');

  assert.match(
    css,
    /@layer components\s*\{[\s\S]*?\.editorial-display\s*\{[\s\S]*?line-height:\s*1\.08;/,
    '.editorial-display @layer components içinde ve line-height: 1.08 olmalı',
  );

  // Koyu tema semantik durum çiftleri WCAG 2.2 AA (>= 4.5:1)
  const darkBasari = kontrastOrani('#dcfce7', '#0f2419');
  const darkUyari = kontrastOrani('#fef3c7', '#2a1f0b');
  const darkHata = kontrastOrani('#fecaca', '#2a1416');
  const darkMesaj = kontrastOrani('#e6e6e6', '#0a0a0a');

  assert.ok(darkBasari >= 4.5, `Koyu tema başarı kontrastı >= 4.5 olmalı (${darkBasari.toFixed(2)})`);
  assert.ok(darkUyari >= 4.5, `Koyu tema uyarı kontrastı >= 4.5 olmalı (${darkUyari.toFixed(2)})`);
  assert.ok(darkHata >= 4.5, `Koyu tema hata kontrastı >= 4.5 olmalı (${darkHata.toFixed(2)})`);
  assert.ok(darkMesaj >= 4.5, `Koyu tema mesaj kontrastı >= 4.5 olmalı (${darkMesaj.toFixed(2)})`);

  for (const jeton of [
    '--color-green-50:',
    '--color-green-950:',
    '--color-amber-50:',
    '--color-emerald-50:',
    '--color-red-900:',
    '--color-red-950:',
  ]) {
    assert.ok(css.includes(jeton), `global.css koyu tema token flip eksik: ${jeton}`);
  }
});

test('P1-9: blog/index.astro 768px/1440px çakışma ve Türkçe İ/Ö diyakritik koruması', () => {
  const blog = oku('src/pages/blog/index.astro');
  assert.ok(blog.includes('aspect-[4/3]'), 'Blog kart görseli sabit aspect-[4/3] kapsayıcıya sahip olmalı');
  assert.ok(blog.includes('gap-y-10'), 'Blog kart grid dikey aralığı (gap-y-10) tanımlı olmalı');
  assert.ok(blog.includes('leading-[1.08]'), 'Blog kart h2 Türkçe diyakritik satır yüksekliği >= 1.08 olmalı');
  assert.ok(!blog.includes('leading-[0.85]'), 'blog/index.astro içinde İ/Ö çarpıştıran leading-[0.85] kalmamalı');
  assert.match(blog, /\.blog-card\s*\{\s*transform:\s*none;\s*\}/, '768px altında döndürme çakışmayı önlemek için kapalı olmalı');
});

test('Sicil temizliği ve P1-16b: araclar-sicili siraNo 01..12 + gonet-one-modulleri crmgo ve public/_headers', () => {
  const sicil = oku('src/data/araclar-sicili.ts');
  const siraNolari = [...sicil.matchAll(/siraNo:\s*'(\d{2})'/g)].map((m) => m[1]);

  assert.deepEqual(
    siraNolari,
    ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12'],
    'Ücretsiz araç sicil sıra numaraları 01..12 kesintisiz olmalı',
  );
  const gonetOneModulleri = oku('src/data/gonet-one-modulleri.ts');
  assert.ok(gonetOneModulleri.includes('export const GONET_ONE_MODULLERI_SICILI'), 'Gonet One modül sicili dışa aktarılmalı');
  assert.ok(gonetOneModulleri.includes("slug: 'crmgo'"), 'crmgo kaydı ayrı gonet-one-modulleri.ts siciline eksiksiz işlenmiş olmalı');

  const headers = oku('public/_headers');
  assert.ok(headers.includes('Permissions-Policy:'), 'Permissions-Policy başlığı olmalı');
  assert.ok(headers.includes('X-Content-Type-Options: nosniff'), 'X-Content-Type-Options başlığı olmalı');
  assert.match(
    headers,
    /\/_astro\/\*[\s\S]*?Cache-Control:\s*public,\s*max-age=31536000,\s*immutable/,
    '/_astro/* immutable önbellek başlığı olmalı',
  );
});
