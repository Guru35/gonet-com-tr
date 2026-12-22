import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

function oku(goreli) {
  return fs.readFileSync(path.resolve(process.cwd(), goreli), 'utf8');
}

test('Dalga C-4: guncellemeler-uret.mjs sığ klonda (fetch-depth: 1) mevcut JSON dosyasını ezmez', () => {
  const kok = fs.mkdtempSync(path.join(os.tmpdir(), 'gonet-sig-klon-'));
  const kaynak = path.join(kok, 'kaynak');
  const sig = path.join(kok, 'sig');
  try {
    fs.mkdirSync(path.join(kaynak, 'scripts'), { recursive: true });
    fs.mkdirSync(path.join(kaynak, 'src/data'), { recursive: true });
    fs.copyFileSync(
      path.resolve(process.cwd(), 'scripts/guncellemeler-uret.mjs'),
      path.join(kaynak, 'scripts/guncellemeler-uret.mjs'),
    );
    const ornekIcerik = JSON.stringify([
      { hash: 'aaa1111', tarih: '2026-01-01', tip: 'yeni', kapsam: 'ilk', baslik: 'Birinci', link: null },
      { hash: 'bbb2222', tarih: '2026-01-02', tip: 'duzeltme', kapsam: 'iki', baslik: 'Ikinci', link: null },
    ], null, 2) + '\n';
    fs.writeFileSync(path.join(kaynak, 'src/data/guncellemeler.json'), ornekIcerik);

    const gitEnv = {
      ...process.env,
      GIT_AUTHOR_NAME: 'Test',
      GIT_AUTHOR_EMAIL: 'test@gonet.com.tr',
      GIT_COMMITTER_NAME: 'Test',
      GIT_COMMITTER_EMAIL: 'test@gonet.com.tr',
    };
    execFileSync('git', ['init', '-b', 'main'], { cwd: kaynak, env: gitEnv });
    execFileSync('git', ['add', 'scripts/guncellemeler-uret.mjs', 'src/data/guncellemeler.json'], { cwd: kaynak, env: gitEnv });
    execFileSync('git', ['commit', '-m', 'feat(test): ilk kayıt'], { cwd: kaynak, env: gitEnv });
    fs.writeFileSync(path.join(kaynak, 'not.txt'), 'ikinci\n');
    execFileSync('git', ['add', 'not.txt'], { cwd: kaynak, env: gitEnv });
    execFileSync('git', ['commit', '-m', 'fix(test): ikinci kayıt'], { cwd: kaynak, env: gitEnv });

    // file:// zorlaması Git'in yerel kopyada --depth parametresini yok saymasını engeller.
    execFileSync('git', ['clone', '--depth', '1', `file://${kaynak}`, sig], { env: gitEnv });
    const sigMi = execFileSync('git', ['rev-parse', '--is-shallow-repository'], { cwd: sig, encoding: 'utf8' }).trim();
    assert.equal(sigMi, 'true');

    execFileSync(process.execPath, ['scripts/guncellemeler-uret.mjs'], { cwd: sig, encoding: 'utf8' });
    const sonra = fs.readFileSync(path.join(sig, 'src/data/guncellemeler.json'), 'utf8');
    assert.equal(sonra, ornekIcerik, 'Sığ klonda mevcut guncellemeler.json korunmalı');
  } finally {
    fs.rmSync(kok, { recursive: true, force: true });
  }
});

test('Dalga C-4: /guncellemeler .kayit-link mobil 44x44 px dokunma hedefi tanımına sahip', () => {
  const sayfa = oku('src/pages/guncellemeler.astro');
  assert.match(sayfa, /\.kayit-link\s*\{[\s\S]*?display:\s*inline-block;[\s\S]*?min-width:\s*44px;[\s\S]*?min-height:\s*44px;/);
});

test('Dalga C-4: /case-studies giriş metni aktif (!draft) vaka sayısını dinamik gösterir', () => {
  const sayfa = oku('src/pages/case-studies/index.astro');
  assert.doesNotMatch(sayfa, /seçilmiş\s+dokuz/i);
  assert.match(sayfa, /seçilmiş\s+\{cases\.length\}/);

  const vakaDizini = path.resolve(process.cwd(), 'src/content/case-studies');
  const aktifSayi = fs.readdirSync(vakaDizini)
    .filter((ad) => ad.endsWith('.md'))
    .filter((ad) => {
      const icerik = fs.readFileSync(path.join(vakaDizini, ad), 'utf8');
      return !/^draft:\s*true\s*$/m.test(icerik);
    }).length;
  assert.equal(aktifSayi, 10);

  const distHtml = oku('dist/case-studies/index.html');
  assert.match(distHtml, new RegExp(`seçilmiş\\s+${aktifSayi}\\s+hikaye`));
});

test('Dalga C-4: /sosyal-medya-galeri koyu temada beyaz panel üstünde koyu metin (#111111) korur', () => {
  const smg = oku('src/pages/sosyal-medya-galeri.astro');
  assert.match(smg, /:global\(\[data-theme="dark"\]\)\s*\.hpan,\s*:global\(\[data-theme="dark"\]\)\s*\.lightbox\s*\{\s*color:\s*#111111;\s*\}/);
});
