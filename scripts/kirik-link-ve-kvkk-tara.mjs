#!/usr/bin/env node
// GW-Q10: dist/ içinde kırık iç link, KVKK yer tutucu, sitemap<->noindex, og:image,
// meta-refresh ve fiyat tutarlılığı taraması (sıfır bağımlılık)

import fs from "node:fs";
import path from "node:path";

const DIST_DIZIN = path.resolve(process.cwd(), "dist");
const SITE_ORIGIN = "https://gonet.com.tr";

function htmlDosyalariTopla(dizin) {
  const sonuc = [];
  for (const girdi of fs.readdirSync(dizin, { withFileTypes: true })) {
    const tamYol = path.join(dizin, girdi.name);
    if (girdi.isDirectory()) {
      sonuc.push(...htmlDosyalariTopla(tamYol));
    } else if (girdi.isFile() && girdi.name.endsWith(".html")) {
      sonuc.push(tamYol);
    }
  }
  return sonuc;
}

function icHedefVarMi(yolMetni) {
  const temiz = yolMetni.replace(/^\/+/, "");
  if (!temiz) {
    return fs.existsSync(path.join(DIST_DIZIN, "index.html"));
  }
  const adaylar = [
    path.join(DIST_DIZIN, temiz),
    path.join(DIST_DIZIN, temiz, "index.html"),
    path.join(DIST_DIZIN, `${temiz}.html`),
  ];
  return adaylar.some((aday) => fs.existsSync(aday));
}

function yolHtmlDosyasi(pathname) {
  const temiz = pathname.replace(/^\/+/, "").replace(/\/+$/, "");
  if (!temiz) {
    const kok = path.join(DIST_DIZIN, "index.html");
    return fs.existsSync(kok) ? kok : null;
  }
  const adaylar = [
    path.join(DIST_DIZIN, temiz, "index.html"),
    path.join(DIST_DIZIN, `${temiz}.html`),
  ];
  return adaylar.find((a) => fs.existsSync(a)) ?? null;
}

function sitemapYollariTopla() {
  const yollar = new Set();
  for (const ad of fs.readdirSync(DIST_DIZIN)) {
    if (!/^sitemap-\d+\.xml$/.test(ad)) continue;
    const xml = fs.readFileSync(path.join(DIST_DIZIN, ad), "utf8");
    for (const m of xml.matchAll(/<loc>([^<]+)<\/loc>/gi)) {
      try {
        const u = new URL(m[1].trim());
        yollar.add(u.pathname);
      } catch {
        // Geçersiz loc atlanır
      }
    }
  }
  return yollar;
}

if (!fs.existsSync(DIST_DIZIN) || !fs.statSync(DIST_DIZIN).isDirectory()) {
  console.error(`[HATA] dist/ dizini bulunamadı: ${DIST_DIZIN}`);
  process.exit(1);
}

const htmlDosyalari = htmlDosyalariTopla(DIST_DIZIN);
if (htmlDosyalari.length === 0) {
  console.error(`[HATA] dist/ içinde taranacak HTML dosyası bulunamadı: ${DIST_DIZIN}`);
  process.exit(1);
}

const kirikLinkler = [];
const kvkkBulgulari = [];
const sitemapNoindexCakisma = [];
const eksikOgGorseller = [];
const kirikMetaRefresh = [];
const metaRefreshListesi = [];
const fiyatUyarilari = [];

const LINK_DESENI = /\bhref=["'](\/[^"'#?]*)(?:[?#][^"']*)?["']/gi;
const KVKK_DESENLERI = [
  /\[MERSİS[^\]]*\]/gi,
  /\[KEP[^\]]*\]/gi,
  /\[SUNUCU[^\]]*\]/gi,
  /\[SAKLAMA[^\]]*\]/gi,
  /\bTODO_KVKK\b/g,
  /\bYER_TUTUCU\b/g,
  /\[\[[^\]]+\]\]/g,
  /\bkendiniz\s+(?:de\s+)?silebilirsiniz\b/gi,
  /\bistediğiniz\s+zaman\s+silebilirsiniz\b/gi,
  /\b30\s+gün\s+içinde\s+silinir\b/gi,
];

const KANONIK_RIZAGO_FIYATLARI = new Set(["890", "2.490", "2490", "2.990", "2990", "7.590", "7590", "8.490", "8490", "20.490", "20490"]);

for (const dosya of htmlDosyalari) {
  const goreli = path.relative(DIST_DIZIN, dosya);
  const icerik = fs.readFileSync(dosya, "utf8");

  for (const eslesme of icerik.matchAll(LINK_DESENI)) {
    const hedef = eslesme[1];
    if (
      hedef.startsWith("//") ||
      hedef.startsWith("/api/") ||
      hedef.startsWith("/cdn-cgi/")
    ) {
      continue;
    }
    if (!icHedefVarMi(hedef)) {
      kirikLinkler.push(`${goreli} -> ${hedef}`);
    }
  }

  for (const desen of KVKK_DESENLERI) {
    for (const eslesme of icerik.matchAll(desen)) {
      kvkkBulgulari.push(`${goreli} -> ${eslesme[0]}`);
    }
  }

  // og:image yerel varlık doğrulaması
  const ogEslesme = icerik.match(/<meta\s+[^>]*property=["']og:image["'][^>]*content=["']([^"']+)["']/i)
    ?? icerik.match(/<meta\s+[^>]*content=["']([^"']+)["'][^>]*property=["']og:image["']/i);
  if (ogEslesme) {
    const ogUrl = ogEslesme[1].trim();
    let ogYol = "";
    if (ogUrl.startsWith(SITE_ORIGIN)) {
      ogYol = ogUrl.slice(SITE_ORIGIN.length).split(/[?#]/)[0];
    } else if (ogUrl.startsWith("/")) {
      ogYol = ogUrl.split(/[?#]/)[0];
    }
    if (ogYol && !fs.existsSync(path.join(DIST_DIZIN, ogYol.replace(/^\/+/, "")))) {
      eksikOgGorseller.push(`${goreli} -> ${ogYol}`);
    }
  }

  // meta-refresh hedef doğrulaması
  const refreshEslesme = icerik.match(/<meta\s+[^>]*http-equiv=["']refresh["'][^>]*content=["'][^"']*url=([^"'>\s]+)["']/i);
  if (refreshEslesme) {
    const hedefHam = refreshEslesme[1].trim();
    metaRefreshListesi.push(`${goreli} -> ${hedefHam}`);
    if (hedefHam.startsWith("/") && !hedefHam.startsWith("//") && !icHedefVarMi(hedefHam.split(/[?#]/)[0])) {
      kirikMetaRefresh.push(`${goreli} -> ${hedefHam}`);
    }
  }

  // Fiyat tutarlılığı kontrolü (eski/çelişkili RızaGo TL fiyatları)
  if (goreli.includes("kvkk-denetim") || goreli.includes("gonet-kvkk") || goreli.includes("karsilastirma")) {
    const gorunur = icerik.replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<style[\s\S]*?<\/style>/gi, " ");
    for (const m of gorunur.matchAll(/RızaGo[^.]{0,60}?\b(\d{1,2}(?:\.\d{3})?)\s*(?:TL|₺)/gi)) {
      const rakam = m[1];
      if (!KANONIK_RIZAGO_FIYATLARI.has(rakam) && Number(rakam.replace(/\./g, "")) >= 100) {
        fiyatUyarilari.push(`${goreli} -> ${rakam} TL`);
      }
    }
  }
}

// sitemap <-> noindex çelişki kontrolü
const sitemapYollari = sitemapYollariTopla();
for (const yol of sitemapYollari) {
  const htmlDosya = yolHtmlDosyasi(yol);
  if (!htmlDosya) continue;
  const html = fs.readFileSync(htmlDosya, "utf8");
  const robots = html.match(/<meta\s+[^>]*name=["']robots["'][^>]*content=["']([^"']+)["']/i)?.[1] ?? "";
  if (/\bnoindex\b/i.test(robots)) {
    sitemapNoindexCakisma.push(`${yol} (sitemap + noindex)`);
  }
}

if (kirikLinkler.length > 0) {
  console.error(`[HATA] ${kirikLinkler.length} kırık iç link bulundu:`);
  for (const kayit of kirikLinkler.slice(0, 30)) {
    console.error(`  - ${kayit}`);
  }
}

if (kvkkBulgulari.length > 0) {
  console.error(`[HATA] ${kvkkBulgulari.length} KVKK yer tutucusu bulundu:`);
  for (const kayit of kvkkBulgulari.slice(0, 30)) {
    console.error(`  - ${kayit}`);
  }
}

if (sitemapNoindexCakisma.length > 0) {
  console.error(`[HATA] ${sitemapNoindexCakisma.length} sitemap <-> noindex çelişkisi bulundu:`);
  for (const kayit of sitemapNoindexCakisma.slice(0, 30)) {
    console.error(`  - ${kayit}`);
  }
}

if (eksikOgGorseller.length > 0) {
  console.error(`[HATA] ${eksikOgGorseller.length} eksik og:image dosyası bulundu:`);
  for (const kayit of eksikOgGorseller.slice(0, 30)) {
    console.error(`  - ${kayit}`);
  }
}

if (kirikMetaRefresh.length > 0) {
  console.error(`[HATA] ${kirikMetaRefresh.length} kırık meta-refresh hedefi bulundu:`);
  for (const kayit of kirikMetaRefresh.slice(0, 30)) {
    console.error(`  - ${kayit}`);
  }
}

if (fiyatUyarilari.length > 0) {
  console.warn(`[UYARI] ${fiyatUyarilari.length} kontrol edilmesi gereken RızaGo fiyat ifadesi:`);
  for (const kayit of fiyatUyarilari.slice(0, 15)) {
    console.warn(`  - ${kayit}`);
  }
}

if (
  kirikLinkler.length > 0 ||
  kvkkBulgulari.length > 0 ||
  sitemapNoindexCakisma.length > 0 ||
  eksikOgGorseller.length > 0 ||
  kirikMetaRefresh.length > 0
) {
  process.exit(1);
}

console.log(
  `[OK] Kırık iç link: 0, KVKK yer tutucu: 0, sitemap<->noindex: 0, eksik og:image: 0, kırık meta-refresh: 0 (meta-refresh yönlendirme: ${metaRefreshListesi.length}, fiyat uyarısı: ${fiyatUyarilari.length}, ${htmlDosyalari.length} HTML tarandı).`,
);
