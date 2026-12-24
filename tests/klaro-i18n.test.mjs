import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const distDir = path.resolve(process.cwd(), 'dist');

function oku(relPath) {
  return fs.readFileSync(path.join(distDir, relPath), 'utf8');
}

function cekKlaroConfig(html) {
  const m = html.match(/window\.klaroConfig\s*=\s*(\{[\s\S]*?\n\s*\});/);
  assert.ok(m, 'window.klaroConfig bloğu HTML çıktısında bulunamadı');
  return m[1];
}

test('TR /ekibimiz: Klaro dili tr, Consent Mode v2 default denied ve Türkçe erişilebilirlik metinleri', () => {
  const html = oku('ekibimiz/index.html');
  assert.match(html, /<html[^>]+lang="tr"/, 'TR sayfasında <html lang="tr"> olmalı');
  assert.match(html, /klaroLang\s*=\s*"tr"/, 'TR define:vars klaroLang "tr" olmalı');
  assert.match(html, /gtag\('consent',\s*'default',\s*\{\s*ad_storage:\s*'denied',\s*ad_user_data:\s*'denied',\s*ad_personalization:\s*'denied',\s*analytics_storage:\s*'denied'\s*\}\)/, 'Consent Mode v2 varsayılan denied korunmalı');

  const cfg = cekKlaroConfig(html);
  assert.match(cfg, /lang:\s*window\.gonetLang\s*===\s*'en'\s*\|\|\s*document\.documentElement\.lang\s*===\s*'en'\s*\?\s*'en'\s*:\s*'tr'/, 'Dinamik Klaro lang ataması olmalı');
  assert.match(cfg, /title:\s*'Çerez ve Gizlilik Tercihleri'/, 'TR consentModal.title korunmalı');
  assert.match(cfg, /decline:\s*'Hepsini reddet'/, 'TR decline metni korunmalı');

  // Servis nesnelerinde düz description olmamalı (Klaro 0.7.22 translations önüne geçer)
  const servicesBlok = cfg.match(/services:\s*\[([\s\S]*?)\],\s*\}/);
  assert.ok(servicesBlok, 'services dizisi bulunamadı');
  assert.doesNotMatch(servicesBlok[1], /\bdescription\s*:/, 'services[] içinde düz description bulunmamalı; çeviriler translations[lang][name].description altında olmalı');

  // TR bagla() metinleri
  assert.match(html, /isEn\s*\?\s*'Cookie preferences'\s*:\s*'Çerez tercihleri'/);
  assert.match(html, /isEn\s*\?\s*'Cookie and privacy preferences'\s*:\s*'Çerez ve gizlilik tercihleri'/);
  assert.match(html, /isEn\s*\?\s*'Decline all'\s*:\s*'Hepsini reddet'/);
});

test('EN /en/team: Klaro dili en, translations.en servis açıklamaları ve EN erişilebilirlik metinleri', () => {
  const html = oku('en/team/index.html');
  assert.match(html, /<html[^>]+lang="en"/, 'EN sayfasında <html lang="en"> olmalı');
  assert.match(html, /klaroLang\s*=\s*"en"/, 'EN define:vars klaroLang "en" olmalı');
  assert.match(html, /gtag\('consent',\s*'default',\s*\{\s*ad_storage:\s*'denied',\s*ad_user_data:\s*'denied',\s*ad_personalization:\s*'denied',\s*analytics_storage:\s*'denied'\s*\}\)/, 'Consent Mode v2 varsayılan denied EN sayfasında da korunmalı');

  const cfg = cekKlaroConfig(html);
  assert.match(cfg, /title:\s*'Cookie and Privacy Preferences'/, 'EN consentModal.title eksik');
  assert.match(cfg, /href="\/kvkk"\s+hreflang="tr">Privacy notice \(in Turkish\)<\/a>/, 'EN aydınlatma bağlantısı hreflang="tr" ve açık etiketli olmalı');
  assert.match(cfg, /learnMore:\s*'Preferences'/, 'EN consentNotice.learnMore eksik');
  assert.match(cfg, /acceptAll:\s*'Accept all'/, 'EN acceptAll eksik');
  assert.match(cfg, /acceptSelected:\s*'Save selection'/, 'EN acceptSelected eksik');
  assert.match(cfg, /decline:\s*'Decline all'/, 'EN decline eksik');

  // Servis bazlı EN açıklamaları (ABD/Rusya + rıza sonrası yükleme)
  assert.match(cfg, /Google \(third party, USA\)\. Website usage statistics\. Loaded via Google Tag Manager only after consent\./, 'EN ga4 açıklaması eksik');
  assert.match(cfg, /Yandex \(third party, Russia\)\. Session recording, click heatmaps, and Yandex advertising measurement\. Loaded via Google Tag Manager only after consent\./, 'EN yandex açıklaması eksik');
  assert.match(cfg, /Cloudflare \(third party, USA\)\. Website usage statistics\. Loaded directly without Google Tag Manager only after consent\./, 'EN cloudflare açıklaması eksik');
  assert.doesNotMatch(cfg, /\bguaranteed\b|\bsafe country\b/i, 'K13/K-11 yasaklı garanti veya mülga ülke ifadesi bulunmamalı');

  // Çalışma zamanı simülasyonu: EN ortamında klaroConfig.lang === 'en'
  assert.match(html, /window\.gonetLang\s*=\s*klaroLang\s*===\s*'en'\s*\?\s*'en'\s*:\s*'tr'/);
  assert.match(html, /window\.gonetRiza\s*=\s*function/);
});

test('Klaro modal erişilebilirlik seçicisi ve koyu tema kontrast kuralları', () => {
  const layout = fs.readFileSync(path.resolve(process.cwd(), 'src/layouts/BaseLayout.astro'), 'utf8');
  const css = fs.readFileSync(path.resolve(process.cwd(), 'src/styles/global.css'), 'utf8');

  assert.match(layout, /document\.querySelector\('#cookieScreen \.cm-modal, \.klaro \.cm-modal'\)/, 'bagla() .klaro .cm-modal seçicisini kapsamalı');
  assert.match(layout, /m\.setAttribute\('aria-modal',\s*'true'\)/, 'Modal aria-modal="true" almalı');
  assert.match(css, /\[data-theme="dark"\]\s+\.klaro\s+\.cm-modal\s+h1/, 'Koyu tema modal h1 kontrast kuralı olmalı');
  assert.match(css, /\[data-theme="dark"\]\s+\.klaro\s+\.cm-modal\s+\.cm-list-title/, 'Koyu tema modal servis başlığı kontrast kuralı olmalı');
  assert.match(css, /\[data-theme="dark"\]\s+\.klaro\s+\.cm-modal\s+\.hide\s+svg/, 'Koyu tema modal kapatma ikonu kontrast kuralı olmalı');
});
