import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const KOK = path.resolve(import.meta.dirname, '..');
const BLOG_DIR = path.join(KOK, 'src', 'content', 'blog');

function splitFrontmatter(md) {
  const m = md.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/);
  assert.ok(m, 'Frontmatter ayıracı bulunamadı');
  return m[1];
}

function unquoteYamlDouble(raw) {
  return raw
    .replace(/\\n/g, '\n')
    .replace(/\\r/g, '\r')
    .replace(/\\t/g, '\t')
    .replace(/\\"/g, '"')
    .replace(/\\\\/g, '\\');
}

function readYamlDescription(fm) {
  const lines = fm.split(/\r?\n/);
  const idx = lines.findIndex((line) => /^description:\s*/.test(line));
  if (idx === -1) return null;

  const first = lines[idx].replace(/^description:\s*/, '');
  const trimmed = first.trim();

  // Çok satırlı blok skaler (>, >-, |, |-)
  if (/^[>|][+-]?$/.test(trimmed)) {
    const fold = trimmed.startsWith('>');
    const blockLines = [];
    for (let i = idx + 1; i < lines.length; i += 1) {
      const l = lines[i];
      if (/^\s+/.test(l)) {
        blockLines.push(l.trim());
      } else if (l.trim() === '') {
        blockLines.push('');
      } else {
        break;
      }
    }
    return (fold ? blockLines.join(' ') : blockLines.join('\n')).replace(/\s+/g, ' ').trim();
  }

  // Çift tırnaklı YAML string (tek veya çok satırlı)
  if (trimmed.startsWith('"')) {
    let acc = trimmed.slice(1);
    let closed = false;
    let cursor = idx;
    while (!closed) {
      // Kaçışsız kapanış tırnağını bul
      let esc = false;
      for (let j = 0; j < acc.length; j += 1) {
        const ch = acc[j];
        if (esc) {
          esc = false;
        } else if (ch === '\\') {
          esc = true;
        } else if (ch === '"') {
          return unquoteYamlDouble(acc.slice(0, j)).replace(/\s+/g, ' ').trim();
        }
      }
      cursor += 1;
      if (cursor >= lines.length) return null;
      acc += ' ' + lines[cursor].trim();
    }
  }

  // Tek tırnaklı YAML string (tek veya çok satırlı)
  if (trimmed.startsWith("'")) {
    let acc = trimmed.slice(1);
    let cursor = idx;
    while (true) {
      let out = '';
      for (let j = 0; j < acc.length; j += 1) {
        if (acc[j] === "'") {
          if (acc[j + 1] === "'") {
            out += "'";
            j += 1;
          } else {
            return out.replace(/\s+/g, ' ').trim();
          }
        } else {
          out += acc[j];
        }
      }
      cursor += 1;
      if (cursor >= lines.length) return null;
      acc += ' ' + lines[cursor].trim();
    }
  }

  // Tırnaksız skaler (devam satırları dahil)
  const parts = [trimmed];
  for (let i = idx + 1; i < lines.length; i += 1) {
    const l = lines[i];
    if (/^\s+/.test(l) && l.trim() !== '') {
      parts.push(l.trim());
    } else {
      break;
    }
  }
  return parts.join(' ').trim();
}

test('Dalga C-5: Tüm src/content/blog/*.md dosyalarında description boş değil ve <= 155 karakter', () => {
  const dosyalar = fs
    .readdirSync(BLOG_DIR)
    .filter((f) => f.endsWith('.md') && !f.startsWith('__'))
    .sort();
  assert.ok(dosyalar.length >= 68, `Beklenenden az blog dosyası: ${dosyalar.length}`);

  const hatalar = [];
  for (const f of dosyalar) {
    const icerik = fs.readFileSync(path.join(BLOG_DIR, f), 'utf8');
    const fm = splitFrontmatter(icerik);
    const desc = readYamlDescription(fm);
    if (desc === null || desc.length === 0) {
      hatalar.push(`${f}: description eksik veya boş`);
    } else if (desc.length > 155) {
      hatalar.push(`${f}: description=${desc.length} (>155): ${desc}`);
    }
  }
  assert.deepEqual(hatalar, [], `Blog meta description ihlalleri:\n${hatalar.join('\n')}`);
});

test('Dalga C-5: /istatistik Stacked Bar · 06 mobil yatay taşma korumasına sahip (kaynak + dist)', () => {
  const kaynak = fs.readFileSync(path.join(KOK, 'src/pages/istatistik.astro'), 'utf8');
  const bolum = kaynak.split('Stacked Bar · 06')[1]?.split('Sparkline · 07')[0] || '';
  assert.ok(bolum.length > 0, 'Stacked Bar · 06 bölümü bulunamadı');
  assert.doesNotMatch(
    bolum,
    /class="grid grid-cols-12 items-center gap-3"/,
    'Mobilde 12 sütun sıkıştıran eski grid sınıfı kaldırılmalı',
  );
  assert.match(
    bolum,
    /grid-cols-\[minmax\(0,1fr\)_3\.5rem_auto\]\s+sm:grid-cols-12/,
    'Mobil için esnek 3 sütunlu ızgara tanımı bulunmalı',
  );
  assert.match(
    bolum,
    /sm:col-span-2\s+lg:col-span-1\s+editorial-display\s+text-lg\s+text-right\s+whitespace-nowrap\s+tabular-nums/,
    'Yüzde hücresi mobilde/tablette sarılmadan ve taşmadan sığmalı',
  );

  const distYol = path.join(KOK, 'dist/istatistik/index.html');
  assert.ok(fs.existsSync(distYol), 'dist/istatistik/index.html bulunamadı');
  const distHtml = fs.readFileSync(distYol, 'utf8');
  assert.match(distHtml, /grid-cols-\[minmax\(0,1fr\)_3\.5rem_auto\]/);
  assert.match(distHtml, /sm:col-span-2[^>]*whitespace-nowrap/);
});

test('Dalga C-5: /markalar #brand-arena animasyon kapsayıcısı overflow-hidden ve contain ile yalıtılmış', () => {
  const markalar = fs.readFileSync(path.join(KOK, 'src/pages/markalar.astro'), 'utf8');
  assert.match(markalar, /id="brand-arena"[^>]*class="[^"]*overflow-hidden[^"]*"/);
  assert.match(markalar, /id="brand-arena"[\s\S]{0,220}contain:\s*layout\s+style/);
});

test('Dalga C-5: MYvia vaka ve blog yılı 2010 başlangıç ve 2010–2012 aralığıyla hizalı', () => {
  const vaka = fs.readFileSync(
    path.join(KOK, 'src/content/case-studies/myvia-insaat-2-yilda-ikinci.md'),
    'utf8',
  );
  assert.match(vaka, /^year:\s*2010$/m, 'myvia case-study year: 2010 olmalı');
  assert.doesNotMatch(vaka, /^year:\s*2012$/m, 'myvia case-study year: 2012 kalmamalı');

  const blog = fs.readFileSync(
    path.join(KOK, 'src/content/blog/insaat-konut-projelerinde-lansmandan-satisa-dijital-reklam.md'),
    'utf8',
  );
  assert.doesNotMatch(blog, /MYvia 2012/, 'MYvia 2012 etiketi kalmamalı');
  assert.doesNotMatch(blog, /2012'de[^\n]*MYvia/, 'MYvia 2012 başlangıç ifadesi kalmamalı');
  assert.doesNotMatch(blog, /2012 yılında \[MYvia/, '2012 yılında [MYvia kalmamalı');
  assert.match(blog, /MYvia \(2010–2012\)/, 'MYvia (2010–2012) aralığı yer almalı');
});
