import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const KOK = path.resolve(import.meta.dirname, '..');
const SRC = path.join(KOK, 'src');
const BLOG_DIR = path.join(SRC, 'content', 'blog');

const META_HEDEFLER = [
  'src/pages/ai-sohbet-asistani-gelistirme.astro',
  'src/pages/creative-ai.astro',
  'src/pages/hakkimizda.astro',
  'src/pages/index.astro',
  'src/pages/insaat-dijital-pazarlama.astro',
  'src/pages/kurumsal-kimlik.astro',
  'src/pages/labs/ybf.astro',
  'src/pages/siyasi-dijital-kampanya.astro',
];

const GENISLETILMIS_39_BLOG = [
  // @aeo (19)
  'model-kilavuzu.md',
  'otonom-gorsel-qa-ajani.md',
  'kirik-link-avcisi.md',
  'sinyalden-icerige-besleme.md',
  'siten-konussun-ai-sohbet.md',
  'modul-urun-fabrikasi.md',
  'hatirlayan-ai-bilgi-sistemi.md',
  'aeo-gorunurluk-denetim-motoru.md',
  'bir-yapay-zeka-ajaninin-is-anayasasi-nasil-yazilir.md',
  'seo-nedir.md',
  'turkiye-markalari-ai-aramalarinda-neden-gorunmuyor.md',
  'kirik-linkler-ve-arama-hatalari-ai-gorunurlugu.md',
  'ai-ajan-optimizasyonu-cloudflare-yeni-seo.md',
  'ai-motorlarinda-yerel-isletme-gorunurlugu-audit.md',
  'arama-motoru-pazarlamasi-nedir.md',
  'yapay-zeka-ajanlari-satin-alma.md',
  'microsoft-copilot-ve-bing-neden-onermiyor.md',
  'chatgpt-alinti-kaynaklar-api-uyumsuzlugu-aeo-geo.md',
  '2027-dijital-pazarlama-ve-aeo-geo-kapanis-listesi.md',
  // @cmo (20)
  'sosyal-medya-kamu-hizmetleri-ve-dijital-ajanslar-arasindaki-kopru.md',
  '21-yuzyilda-reklam-ajanslari.md',
  'dijital-pazarlamada-23-yilda-neler-oldu.md',
  'saglik-turizmi-sektorunde-dijital-cagin-gereklilikleri.md',
  'web-tasarimda-cografi-etkiler.md',
  'saglik-turizmi-performans-pazarlama-ve-ai-gorunurlugu.md',
  'turkiye-ai-aeo-geo-dijital-ajans-degerlendirme-rehberi-2026.md',
  'siyasi-dijital-kampanya-ve-secim-medyasi-yonetimi.md',
  'ajansiniz-ai-kullaniyor-mu-yoksa-gizliyor-mu.md',
  'web-siteleri-icin-ai-sohbet-asistani.md',
  'buyuk-dijital-kampanya-icin-ajans-secimi.md',
  'ai-entegrasyonlu-performans-odakli-dijital-ajans.md',
  'aeo-odakli-ai-pazarlama-ajansi-nasil-secilir.md',
  'ai-cevapsiz-siteleri-tespit-eden-cozumler.md',
  'kurumsal-markalar-icin-uctan-uca-dijital-strateji.md',
  'seo-geo-ve-google-ads-bir-arada.md',
  'kirik-link-taramasi-ve-arama-sagligi-izleme.md',
  'insaat-markalari-icin-butunlesik-dijital-reklam.md',
  'ai-odakli-dijital-pazarlama-stratejisi.md',
  'ai-gorunurluk-denetimi-ve-aeo-danismanligi.md',
];

function walkFiles(dir, exts) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walkFiles(full, exts));
    else if (exts.some((ext) => entry.name.endsWith(ext))) out.push(full);
  }
  return out;
}

function parseConstString(src, name) {
  const re = new RegExp(`const\\s+${name}\\s*=\\s*([\\s\\S]*?);`);
  const m = src.match(re);
  assert.ok(m, `const ${name} bulunamadı`);
  const parts = [...m[1].matchAll(/(["'])((?:\\.|(?!\1)[\s\S])*)\1/g)].map((x) => x[2]);
  assert.ok(parts.length > 0, `const ${name} string parçaları bulunamadı`);
  return parts.join('');
}

function splitFrontmatter(md) {
  const m = md.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
  assert.ok(m, 'Frontmatter ayıracı bulunamadı');
  return { fm: m[1], body: m[2] };
}

function countWords(text) {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

test('Dalga C-2: src/ içinde leading-[0.9\\d*] kalmamalı', () => {
  const re = /leading-\[0\.9\d*\]/g;
  const dosyalar = walkFiles(SRC, ['.astro', '.css', '.ts', '.tsx', '.js', '.mjs', '.md', '.mdx']);
  const kalan = [];
  for (const f of dosyalar) {
    const icerik = fs.readFileSync(f, 'utf8');
    const eslesme = icerik.match(re);
    if (eslesme) kalan.push(`${path.relative(KOK, f)}: ${eslesme.join(', ')}`);
  }
  assert.deepEqual(kalan, [], `Sıkı satır yüksekliği bulundu:\n${kalan.join('\n')}`);
});

test('Dalga C-2: 8 hedef sayfada title <= 60 ve description <= 155 karakter', () => {
  const hatalar = [];
  for (const rel of META_HEDEFLER) {
    const icerik = fs.readFileSync(path.join(KOK, rel), 'utf8');
    const title = parseConstString(icerik, 'title');
    const desc = parseConstString(icerik, 'description');
    if (title.length > 60) hatalar.push(`${rel} title=${title.length} (>60): ${title}`);
    if (desc.length > 155) hatalar.push(`${rel} description=${desc.length} (>155): ${desc}`);
  }
  assert.deepEqual(hatalar, [], hatalar.join('\n'));
});

test('Dalga C-2: Tüm src/content/blog/*.md dosyalarında gövde >= 800 kelime', () => {
  const dosyalar = fs
    .readdirSync(BLOG_DIR)
    .filter((f) => f.endsWith('.md') && !f.startsWith('__'))
    .sort();
  assert.ok(dosyalar.length >= 39, `Beklenenden az blog dosyası: ${dosyalar.length}`);
  const kisa = [];
  for (const f of dosyalar) {
    const { body } = splitFrontmatter(fs.readFileSync(path.join(BLOG_DIR, f), 'utf8'));
    const wc = countWords(body);
    if (wc < 800) kisa.push(`${f}: ${wc} kelime (<800)`);
  }
  assert.deepEqual(kisa, [], `800 kelime altı bloglar:\n${kisa.join('\n')}`);
});

test('Dalga C-2: 39 genişletilmiş blogda >= 2 soru H2 ve >= 1 Markdown tablo ayıracı', () => {
  assert.equal(GENISLETILMIS_39_BLOG.length, 39);
  const soruH2Re = /^##\s+.*\?\s*$/gm;
  const tabloRe = /^\|(?:\s*:?-{2,}:?\s*\|)+\s*$/m;
  const hatalar = [];
  for (const f of GENISLETILMIS_39_BLOG) {
    const full = path.join(BLOG_DIR, f);
    assert.ok(fs.existsSync(full), `Dosya yok: ${f}`);
    const { body } = splitFrontmatter(fs.readFileSync(full, 'utf8'));
    const soruSayisi = (body.match(soruH2Re) || []).length;
    const tabloVar = tabloRe.test(body);
    if (soruSayisi < 2) hatalar.push(`${f}: soru H2=${soruSayisi} (<2)`);
    if (!tabloVar) hatalar.push(`${f}: Markdown tablo ayıracı yok`);
  }
  assert.deepEqual(hatalar, [], hatalar.join('\n'));
});

test('Dalga C-2: K-11 yasaklı ifadeler (src genelinde 3 ifade, 39 blog + 8 meta içinde Türkiye\'nin ilk) sıfır', () => {
  const genelYasakli = [
    { ad: "1999'dan beri", re: /1999['’]?dan\s+beri/gi },
    { ad: 'hibrit IA', re: /hibrit\s+IA\b/gi },
    { ad: "Avrupa'nın en büyüğü", re: /Avrupa['’]?n[ıi]n\s+en\s+b[üu]y[üu][ğg][üu]/gi },
  ];
  const turkiyeIlkRe = /T[üu]rkiye['’]?nin\s+ilk\b/gi;
  const bulgular = [];

  for (const full of walkFiles(SRC, ['.astro', '.css', '.ts', '.tsx', '.js', '.mjs', '.md', '.mdx'])) {
    const icerik = fs.readFileSync(full, 'utf8');
    for (const k of genelYasakli) {
      const m = icerik.match(k.re);
      if (m) bulgular.push(`${path.relative(KOK, full)} -> ${k.ad} (${m.length})`);
    }
  }

  for (const rel of META_HEDEFLER) {
    const icerik = fs.readFileSync(path.join(KOK, rel), 'utf8');
    const title = parseConstString(icerik, 'title');
    const desc = parseConstString(icerik, 'description');
    if (turkiyeIlkRe.test(title)) bulgular.push(`${rel} title -> Türkiye'nin ilk`);
    turkiyeIlkRe.lastIndex = 0;
    if (turkiyeIlkRe.test(desc)) bulgular.push(`${rel} description -> Türkiye'nin ilk`);
    turkiyeIlkRe.lastIndex = 0;
  }

  for (const f of GENISLETILMIS_39_BLOG) {
    const icerik = fs.readFileSync(path.join(BLOG_DIR, f), 'utf8');
    const m = icerik.match(turkiyeIlkRe);
    if (m) bulgular.push(`src/content/blog/${f} -> Türkiye'nin ilk (${m.length})`);
  }

  assert.deepEqual(bulgular, [], `K-11 yasaklı ifadeler:\n${bulgular.join('\n')}`);
});
