/**
 * RızaGo PLG Vitrin ve Ön-Tarama Motoru (GNWEBG1)
 * Sıfır harici bağımlılık, saf ES modülü, 0-Float BigInt kuruş aritmetiği.
 */

export const TARAMA_SURE_BUTCESI_MS = 30000;
export const DEVIR_JETON_TTL_SN = 900;
export const KAMPANYA_ANAHTARI = "gonet_kampanya_etiketi";
export const ONTARAMA_OZET_ANAHTARI = "gonet_kvkk_ontarama_ozeti";
export const TEVKIFAT_ESIK_KURUS = 1200000n;

const KAMPANYA_BEYAZ_LISTE = /^[a-zA-Z0-9_-]{1,64}$/;
const SHA256_HEX_DESEN = /^[0-9a-fA-F]{64}$/;
const EPOSTA_DESEN = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/;
const TR_TELEFON_DESEN =
  /(?:^|[^\d])(?:\+?90[\s.-]?|0)5\d{2}[\s.-]?\d{3}[\s.-]?\d{2}[\s.-]?\d{2}(?!\d)/;
const TCKN_DESEN = /(?:^|[^\dA-Fa-f])[1-9]\d{10}(?![\dA-Fa-f])/;

const YASAKLI_PII_ANAHTARLAR = new Set([
  "eposta",
  "email",
  "telefon",
  "phone",
  "tc_kimlik",
  "tckn",
  "ad_soyad",
  "ip_adresi",
  "musteri_eposta",
]);

const IZINLI_OZET_ALANLARI = [
  "alan_adi_sha256",
  "skor",
  "risk_sinifi",
  "bulgu_kodlari",
  "tarama_suresi_ms",
  "olusma_epoch_sn",
  "bitis_epoch_sn",
  "devir_jetonu",
];

const FIYAT_TABLOSU_KURUS = Object.freeze({
  free: Object.freeze({ tekil: 0n, panel: 0n }),
  pro: Object.freeze({ tekil: 89000n, panel: 249000n }),
  business: Object.freeze({ tekil: 299000n, panel: 759000n }),
  business_plus: Object.freeze({ tekil: 849000n, panel: 2049000n }),
});

const SHA256_K = new Uint32Array([
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1,
  0x923f82a4, 0xab1c5ed5, 0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3,
  0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174, 0xe49b69c1, 0xefbe4786,
  0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147,
  0x06ca6351, 0x14292967, 0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13,
  0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, 0xa2bfe8a1, 0xa81a664b,
  0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a,
  0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208,
  0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
]);

function kodluHata(mesaj, status, code) {
  const err = new Error(mesaj);
  err.status = status;
  err.code = code;
  return err;
}

/**
 * Türkçe duyarlı küçük harf dönüşümü (İ -> i, I -> ı).
 */
export function trKucuk(metin) {
  return String(metin ?? "")
    .replace(/İ/g, "i")
    .replace(/I/g, "ı")
    .toLowerCase();
}

/**
 * Sıfır bağımlılıklı saf JS FIPS 180-4 SHA-256 (UTF-8, 64-hex küçük harf).
 */
export function sha256Hex(metin) {
  const bytes = new TextEncoder().encode(String(metin ?? ""));
  const bitLenHi = Math.floor((bytes.length * 8) / 0x100000000);
  const bitLenLo = (bytes.length * 8) >>> 0;

  const paddedLen = Math.ceil((bytes.length + 9) / 64) * 64;
  const padded = new Uint8Array(paddedLen);
  padded.set(bytes);
  padded[bytes.length] = 0x80;

  const view = new DataView(padded.buffer);
  view.setUint32(paddedLen - 8, bitLenHi, false);
  view.setUint32(paddedLen - 4, bitLenLo, false);

  let h0 = 0x6a09e667;
  let h1 = 0xbb67ae85;
  let h2 = 0x3c6ef372;
  let h3 = 0xa54ff53a;
  let h4 = 0x510e527f;
  let h5 = 0x9b05688c;
  let h6 = 0x1f83d9ab;
  let h7 = 0x5be0cd19;

  const w = new Uint32Array(64);

  for (let offset = 0; offset < paddedLen; offset += 64) {
    for (let i = 0; i < 16; i += 1) {
      w[i] = view.getUint32(offset + i * 4, false);
    }
    for (let i = 16; i < 64; i += 1) {
      const s0 =
        ((w[i - 15] >>> 7) | (w[i - 15] << 25)) ^
        ((w[i - 15] >>> 18) | (w[i - 15] << 14)) ^
        (w[i - 15] >>> 3);
      const s1 =
        ((w[i - 2] >>> 17) | (w[i - 2] << 15)) ^
        ((w[i - 2] >>> 19) | (w[i - 2] << 13)) ^
        (w[i - 2] >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
    }

    let a = h0;
    let b = h1;
    let c = h2;
    let d = h3;
    let e = h4;
    let f = h5;
    let g = h6;
    let h = h7;

    for (let i = 0; i < 64; i += 1) {
      const S1 =
        ((e >>> 6) | (e << 26)) ^
        ((e >>> 11) | (e << 21)) ^
        ((e >>> 25) | (e << 7));
      const ch = (e & f) ^ (~e & g);
      const temp1 = (h + S1 + ch + SHA256_K[i] + w[i]) >>> 0;
      const S0 =
        ((a >>> 2) | (a << 30)) ^
        ((a >>> 13) | (a << 19)) ^
        ((a >>> 22) | (a << 10));
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (S0 + maj) >>> 0;

      h = g;
      g = f;
      f = e;
      e = (d + temp1) >>> 0;
      d = c;
      c = b;
      b = a;
      a = (temp1 + temp2) >>> 0;
    }

    h0 = (h0 + a) >>> 0;
    h1 = (h1 + b) >>> 0;
    h2 = (h2 + c) >>> 0;
    h3 = (h3 + d) >>> 0;
    h4 = (h4 + e) >>> 0;
    h5 = (h5 + f) >>> 0;
    h6 = (h6 + g) >>> 0;
    h7 = (h7 + h) >>> 0;
  }

  return [h0, h1, h2, h3, h4, h5, h6, h7]
    .map((val) => val.toString(16).padStart(8, "0"))
    .join("");
}

function ozelIpv4Mu(host) {
  const m = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(host);
  if (!m) return { ipv4: false, gecerli: false, ozel: false };
  const oktetler = m.slice(1).map((n) => Number(n));
  if (oktetler.some((o) => !Number.isInteger(o) || o < 0 || o > 255)) {
    return { ipv4: true, gecerli: false, ozel: true };
  }
  const [a, b] = oktetler;
  const ozel =
    a === 0 ||
    a === 10 ||
    a === 127 ||
    (a === 169 && b === 254) ||
    (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && b === 168);
  return { ipv4: true, gecerli: true, ozel };
}

/**
 * Alan adını normalize eder; geçersiz karakter, noktasız host, localhost,
 * .local/.internal veya özel IPv4/IPv6 adreslerinde 422 hatası fırlatır.
 */
export function alanAdiNormalizeEt(girdi) {
  if (typeof girdi !== "string") {
    throw kodluHata(
      "Alan adı metin biçiminde olmalıdır.",
      422,
      "GECERSIZ_VEYA_IC_ALAN_ADI"
    );
  }

  let temiz = girdi.trim();
  if (!temiz) {
    throw kodluHata(
      "Alan adı boş bırakılamaz.",
      422,
      "GECERSIZ_VEYA_IC_ALAN_ADI"
    );
  }

  // Şema varsa soy
  temiz = temiz.replace(/^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//, "");
  // Yol, sorgu ve parça soy
  temiz = temiz.split(/[/?#]/)[0];
  // Kullanıcı bilgisi (user:pass@) varsa soy
  if (temiz.includes("@")) {
    temiz = temiz.slice(temiz.lastIndexOf("@") + 1);
  }

  // Köşeli parantezli IPv6 (ör. [::1]:8080) veya doğrudan IPv6 (ör. ::1, fe80::1, fc00::1, fd00::1)
  const kucukHam = temiz.toLowerCase();
  if (
    kucukHam.startsWith("[") ||
    kucukHam.includes("]") ||
    kucukHam.includes("::") ||
    (kucukHam.match(/:/g) || []).length > 1 ||
    /^(?:fc|fd|fe80)[0-9a-f:]*$/.test(kucukHam)
  ) {
    throw kodluHata(
      "IPv6 veya iç ağ adresleri ön-taramada kullanılamaz.",
      422,
      "GECERSIZ_VEYA_IC_ALAN_ADI"
    );
  }

  // Port soy (:443 vb.)
  const portIndex = temiz.indexOf(":");
  if (portIndex !== -1) {
    const portKismi = temiz.slice(portIndex + 1);
    if (!/^\d{1,5}$/.test(portKismi)) {
      throw kodluHata(
        "Geçersiz port veya alan adı biçimi.",
        422,
        "GECERSIZ_VEYA_IC_ALAN_ADI"
      );
    }
    temiz = temiz.slice(0, portIndex);
  }

  const host = temiz.toLowerCase();

  if (
    !host ||
    host.length > 253 ||
    !host.includes(".") ||
    host.startsWith(".") ||
    host.endsWith(".") ||
    host.includes("..")
  ) {
    throw kodluHata(
      "Geçerli ve halka açık bir alan adı giriniz.",
      422,
      "GECERSIZ_VEYA_IC_ALAN_ADI"
    );
  }

  if (
    host === "localhost" ||
    host.endsWith(".localhost") ||
    host.endsWith(".local") ||
    host.endsWith(".internal")
  ) {
    throw kodluHata(
      "Yerel veya iç ağ alan adları taranamaz.",
      422,
      "GECERSIZ_VEYA_IC_ALAN_ADI"
    );
  }

  const ipKontrol = ozelIpv4Mu(host);
  if (ipKontrol.ipv4) {
    if (!ipKontrol.gecerli || ipKontrol.ozel) {
      throw kodluHata(
        "Özel veya geçersiz IPv4 adresleri taranamaz.",
        422,
        "GECERSIZ_VEYA_IC_ALAN_ADI"
      );
    }
    return host;
  }

  const etiketler = host.split(".");
  for (const etiket of etiketler) {
    if (!/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(etiket)) {
      throw kodluHata(
        "Alan adı geçersiz karakter içeriyor.",
        422,
        "GECERSIZ_VEYA_IC_ALAN_ADI"
      );
    }
  }

  const tld = etiketler[etiketler.length - 1];
  if (!/^(?:[a-z]{2,63}|xn--[a-z0-9-]{2,59})$/.test(tld)) {
    throw kodluHata(
      "Alan adı uzantısı geçerli değil.",
      422,
      "GECERSIZ_VEYA_IC_ALAN_ADI"
    );
  }

  return host;
}

/**
 * Alan adını normalize edip `rizago-plg-v1:` tuzlu SHA-256 özetini üretir.
 */
export function alanAdiSha256(alanAdi) {
  return sha256Hex("rizago-plg-v1:" + alanAdiNormalizeEt(alanAdi));
}

/**
 * Ön-tarama yükünde kişisel veri (PII) sızıntısını rekürsif olarak engeller.
 * 64-hex SHA-256 değerleri muaf tutulur.
 */
export function piiOnTaramaDogrula(veri) {
  const gorulen = new Set();

  function tara(deger) {
    if (deger === null || deger === undefined) return;

    if (typeof deger === "string") {
      const kirpilmis = deger.trim();
      if (SHA256_HEX_DESEN.test(kirpilmis)) {
        return;
      }
      if (
        EPOSTA_DESEN.test(deger) ||
        TR_TELEFON_DESEN.test(deger) ||
        TCKN_DESEN.test(deger)
      ) {
        throw kodluHata(
          "Ön-tarama verisinde kişisel veri (PII) deseni tespit edildi.",
          422,
          "PII_SIZINTISI_ENGELLENDI"
        );
      }
      return;
    }

    if (typeof deger !== "object") return;
    if (gorulen.has(deger)) return;
    gorulen.add(deger);

    if (Array.isArray(deger)) {
      for (const oge of deger) {
        tara(oge);
      }
      return;
    }

    for (const [anahtar, altDeger] of Object.entries(deger)) {
      const normAnahtar = trKucuk(anahtar);
      if (YASAKLI_PII_ANAHTARLAR.has(normAnahtar)) {
        throw kodluHata(
          `Ön-tarama verisinde yasaklı PII alanı tespit edildi: ${anahtar}`,
          422,
          "PII_SIZINTISI_ENGELLENDI"
        );
      }
      tara(altDeger);
    }
  }

  tara(veri);
  return true;
}

const MESRU_FERAGATNAME_KALIPLARI = [
  "hukuki danışmanlık yerine geçmez",
  "avukat yerine geçmez",
  "avukat mütalaası değildir",
  "ceza muafiyeti sağlamaz",
  "ceza garantisi vermez",
  "ceza garantisi sağlamaz",
  "%100 kvkk uyum garantisi vermez",
  "%100 uyum garantisi vermez",
];

const HALKA1_GENEL_YASAKLAR = [
  "%100 kvkk uyum",
  "%100 uyum garantisi",
  "ceza muafiyeti",
  "ceza garantisi",
  "avukat yerine geçer",
  "avukat onaylı garanti",
  "sigorta poliçesi",
];

const HALKA2_YASAKLAR = [
  "kvkksg1",
  "yzlmgg2",
  "panelg2",
  "gnwebg1",
  "aeogeg2",
  "/users/gonet",
  "force rls",
  "cogs",
  "sonsuza dek ücretsiz",
];

const REKLAM_K11_YASAKLAR = [
  "türkiye'nin en iyi",
  "rakipsiz",
  "kusursuz uyum",
];

/**
 * PS-Q10 Dual-Ring ve Reklam Kurulu K-11 metin denetimi.
 */
export function psQ10DualRingDenetle(metin) {
  const norm = trKucuk(metin).replace(/\s+/g, " ");
  const ihlaller = [];

  // Halka 1 mutlak yasaklar (feragatname bağlamında bile engellenir)
  if (/(?:^|[^a-zçğıöşü0-9])nft(?:$|[^a-zçğıöşü0-9])/.test(norm)) {
    ihlaller.push("HALKA_1:nft");
  }
  if (norm.includes("token satışı")) {
    ihlaller.push("HALKA_1:token satışı");
  }

  // Meşru negatif feragatnameleri yalnız diğer Halka 1 kontrollerinden arındır
  let feragatArinmis = norm;
  for (const kalip of MESRU_FERAGATNAME_KALIPLARI) {
    feragatArinmis = feragatArinmis.split(kalip).join(" ");
  }

  for (const terim of HALKA1_GENEL_YASAKLAR) {
    if (feragatArinmis.includes(terim)) {
      ihlaller.push(`HALKA_1:${terim}`);
    }
  }

  for (const terim of HALKA2_YASAKLAR) {
    if (norm.includes(terim)) {
      ihlaller.push(`HALKA_2:${terim}`);
    }
  }

  for (const terim of REKLAM_K11_YASAKLAR) {
    if (norm.includes(terim)) {
      ihlaller.push(`REKLAM_K11:${terim}`);
    }
  }

  return {
    gecti: ihlaller.length === 0,
    ihlaller,
  };
}

/**
 * 5 kontrol katmanlı PLG risk puanlaması (0-100).
 * Ham 3. taraf etiket kimlikleri (GTM-*, G-*, FB-*) halka açık çıktıda maskelenir.
 */
export function plgRiskSkoruHesapla({
  alanAdi,
  onayOncesiIzleyiciSayisi = 0,
  reddetEsitGorunurluk = true,
  aydinlatmaMetniDurumu = "tam",
  acikFormSifirOnIsaret = true,
  httpsVeCerezGuvenligi = true,
  taramaSuresiMs = 12000,
  hamEtiketler = [],
} = {}) {
  const alan_adi_sha256 = alanAdiSha256(alanAdi);

  if (
    typeof taramaSuresiMs !== "number" ||
    !Number.isFinite(taramaSuresiMs) ||
    taramaSuresiMs < 0 ||
    taramaSuresiMs > TARAMA_SURE_BUTCESI_MS
  ) {
    throw kodluHata(
      "Ön-tarama 30 saniyelik süre bütçesini aştı.",
      408,
      "TARAMA_SURESI_ASILDI"
    );
  }

  let skor = 100;
  const bulgular = [];
  const bulgu_kodlari = [];

  if (onayOncesiIzleyiciSayisi > 0) {
    skor -= 35;
    bulgu_kodlari.push("KVKK_01_ONAY_ONCESI_SIZINTI");
    bulgular.push({
      kod: "KVKK_01_ONAY_ONCESI_SIZINTI",
      katman: "Onay Öncesi İzleyici Kontrolü",
      kesinti: 35,
      ozet: `Açık rıza alınmadan önce ${onayOncesiIzleyiciSayisi} adet 3. taraf izleyici isteği tespit edildi.`,
    });
  }

  if (reddetEsitGorunurluk === false) {
    skor -= 20;
    bulgu_kodlari.push("KVKK_02_KARANLIK_TASARIM_REDDET_YOK");
    bulgular.push({
      kod: "KVKK_02_KARANLIK_TASARIM_REDDET_YOK",
      katman: "Çerez Bildirimi Eşit Görünürlük",
      kesinti: 20,
      ozet: "Çerez bildiriminde Reddet seçeneği Kabul Et ile eşit görsel belirginlikte değil.",
    });
  }

  if (aydinlatmaMetniDurumu === "eksik_muhur") {
    skor -= 15;
    bulgu_kodlari.push("KVKK_03_AYDINLATMA_MUHUR_EKSIK");
    bulgular.push({
      kod: "KVKK_03_AYDINLATMA_MUHUR_EKSIK",
      katman: "Aydınlatma Metni ve Sürüm İzlenebilirliği",
      kesinti: 15,
      ozet: "Aydınlatma metni yayımlanmış ancak sürüm tarihi veya değiştirilmez kayıt izi eksik.",
    });
  } else if (aydinlatmaMetniDurumu === "yok") {
    skor -= 25;
    bulgu_kodlari.push("KVKK_03_AYDINLATMA_METNI_YOK");
    bulgular.push({
      kod: "KVKK_03_AYDINLATMA_METNI_YOK",
      katman: "Aydınlatma Metni ve Sürüm İzlenebilirliği",
      kesinti: 25,
      ozet: "Doğrudan erişilebilir bir KVKK Aydınlatma Metni bağlantısı bulunamadı.",
    });
  }

  if (acikFormSifirOnIsaret === false) {
    skor -= 10;
    bulgu_kodlari.push("KVKK_04_ON_ISARETLI_ACIK_RIZA");
    bulgular.push({
      kod: "KVKK_04_ON_ISARETLI_ACIK_RIZA",
      katman: "Formlarda Sıfır Ön-İşaret Kontrolü",
      kesinti: 10,
      ozet: "Form alanlarında varsayılan olarak ön-işaretli açık rıza kutusu tespit edildi.",
    });
  }

  if (httpsVeCerezGuvenligi === false) {
    skor -= 10;
    bulgu_kodlari.push("KVKK_05_AKTARIM_GUVENLIGI_ZAYIF");
    bulgular.push({
      kod: "KVKK_05_AKTARIM_GUVENLIGI_ZAYIF",
      katman: "HTTPS ve Çerez Güvenlik Bayrakları",
      kesinti: 10,
      ozet: "Aktarım güvenliği veya çerez Secure/SameSite bayraklarında zayıflık saptandı.",
    });
  }

  skor = Math.max(0, Math.min(100, skor));
  const risk_sinifi =
    skor >= 85 ? "DUSUK_RISK" : skor >= 60 ? "ORTA_RISK" : "YUKSEK_RISK";

  const maskelenen_etiket_sayisi = Array.isArray(hamEtiketler)
    ? hamEtiketler.filter((e) => typeof e === "string" && e.trim().length > 0)
        .length
    : 0;

  return {
    alan_adi_sha256,
    skor,
    risk_sinifi,
    bulgular,
    bulgu_kodlari,
    tarama_suresi_ms: taramaSuresiMs,
    maskelenen_etiket_sayisi,
  };
}

/**
 * Yalnız izinli ön-tarama özet alanlarını PII denetiminden geçirerek sessionStorage'a yazar.
 */
export function sessionStorageOzetYaz(
  storage,
  ozet,
  kampanyaEtiketi = "arac_kvkk-denetim"
) {
  piiOnTaramaDogrula(ozet);

  const simdiEpochSn = Math.floor(Date.now() / 1000);
  const temizOzet = {};
  for (const alan of IZINLI_OZET_ALANLARI) {
    if (ozet && Object.prototype.hasOwnProperty.call(ozet, alan)) {
      temizOzet[alan] = ozet[alan];
    }
  }

  if (typeof temizOzet.olusma_epoch_sn !== "number") {
    temizOzet.olusma_epoch_sn = simdiEpochSn;
  }
  if (typeof temizOzet.bitis_epoch_sn !== "number") {
    temizOzet.bitis_epoch_sn = temizOzet.olusma_epoch_sn + DEVIR_JETON_TTL_SN;
  }

  storage.setItem(ONTARAMA_OZET_ANAHTARI, JSON.stringify(temizOzet));

  if (
    typeof kampanyaEtiketi === "string" &&
    KAMPANYA_BEYAZ_LISTE.test(kampanyaEtiketi)
  ) {
    storage.setItem(KAMPANYA_ANAHTARI, kampanyaEtiketi);
  }

  return temizOzet;
}

/**
 * sessionStorage'daki ön-tarama özetini şema ve PII doğrulamasından geçirerek okur;
 * süresi dolmuşsa veya şema bozuksa kaydı temizleyip null döner.
 */
export function sessionStorageOzetOku(
  storage,
  simdiEpochSn = Math.floor(Date.now() / 1000)
) {
  const ham = storage.getItem(ONTARAMA_OZET_ANAHTARI);
  if (!ham) return null;

  const temizle = () => {
    if (typeof storage.removeItem === "function") {
      storage.removeItem(ONTARAMA_OZET_ANAHTARI);
    }
    return null;
  };

  try {
    const veri = JSON.parse(ham);
    if (!veri || typeof veri !== "object" || Array.isArray(veri)) {
      return temizle();
    }

    // Zorunlu alan ve tip doğrulaması (P3-8)
    if (
      typeof veri.alan_adi_sha256 !== "string" ||
      !SHA256_HEX_DESEN.test(veri.alan_adi_sha256)
    ) {
      return temizle();
    }
    if (
      typeof veri.skor !== "number" ||
      !Number.isFinite(veri.skor) ||
      veri.skor < 0 ||
      veri.skor > 100
    ) {
      return temizle();
    }
    if (
      veri.risk_sinifi !== "DUSUK_RISK" &&
      veri.risk_sinifi !== "ORTA_RISK" &&
      veri.risk_sinifi !== "YUKSEK_RISK"
    ) {
      return temizle();
    }

    // İzinli olmayan alanları reddet
    const izinliSet = new Set(IZINLI_OZET_ALANLARI);
    for (const anahtar of Object.keys(veri)) {
      if (!izinliSet.has(anahtar)) {
        return temizle();
      }
    }

    if (
      veri.bulgu_kodlari !== undefined &&
      (!Array.isArray(veri.bulgu_kodlari) ||
        veri.bulgu_kodlari.some((k) => typeof k !== "string"))
    ) {
      return temizle();
    }
    if (
      veri.tarama_suresi_ms !== undefined &&
      (typeof veri.tarama_suresi_ms !== "number" ||
        !Number.isFinite(veri.tarama_suresi_ms) ||
        veri.tarama_suresi_ms < 0)
    ) {
      return temizle();
    }
    if (
      veri.olusma_epoch_sn !== undefined &&
      (typeof veri.olusma_epoch_sn !== "number" ||
        !Number.isFinite(veri.olusma_epoch_sn))
    ) {
      return temizle();
    }
    if (
      veri.bitis_epoch_sn !== undefined &&
      (typeof veri.bitis_epoch_sn !== "number" ||
        !Number.isFinite(veri.bitis_epoch_sn))
    ) {
      return temizle();
    }
    if (
      veri.devir_jetonu !== undefined &&
      typeof veri.devir_jetonu !== "string"
    ) {
      return temizle();
    }

    if (
      typeof veri.bitis_epoch_sn === "number" &&
      simdiEpochSn > veri.bitis_epoch_sn
    ) {
      return temizle();
    }

    piiOnTaramaDogrula(veri);
    return veri;
  } catch {
    return temizle();
  }
}

/**
 * 0-Float BigInt tam sayı kuruş fatura ve KDV tevkifatı (9/10) hesabı.
 * Not: BigInt (ES2020+) gerektirir; kayan nokta yuvarlama hatasını sıfırlar.
 * Destek: Chrome 67+, Safari 14+, Firefox 68+, Node 12+.
 */
export function faturaTutarHesaplaKurus({
  kademe = "pro",
  kanal = "tekil",
  adet = 1,
  belirlenmisAlici = false,
} = {}) {
  const kademeFiyat = FIYAT_TABLOSU_KURUS[kademe];
  if (!kademeFiyat) {
    throw kodluHata(
      `Geçersiz kademe: ${kademe}`,
      422,
      "GECERSIZ_FATURA_PARAMETRESI"
    );
  }
  if (kanal !== "tekil" && kanal !== "panel") {
    throw kodluHata(
      `Geçersiz kanal: ${kanal}`,
      422,
      "GECERSIZ_FATURA_PARAMETRESI"
    );
  }
  if (!Number.isInteger(adet) || adet < 1) {
    throw kodluHata(
      "Adet en az 1 tam sayı olmalıdır.",
      422,
      "GECERSIZ_FATURA_PARAMETRESI"
    );
  }

  const birimKurus = kademeFiyat[kanal];
  const matrahKurus = birimKurus * BigInt(adet);
  const kdvKurus = (matrahKurus * 20n) / 100n;
  const kdvDahilKurus = matrahKurus + kdvKurus;
  const tevkifatUygulanir =
    Boolean(belirlenmisAlici) && kdvDahilKurus >= TEVKIFAT_ESIK_KURUS;
  const tevkifatKurus = tevkifatUygulanir ? (kdvKurus * 9n) / 10n : 0n;
  const tahsilEdilecekKurus = matrahKurus + (kdvKurus - tevkifatKurus);

  return {
    kademe,
    kanal,
    adet,
    birimKurus,
    matrahKurus,
    kdvKurus,
    kdvDahilKurus,
    tevkifatUygulanir,
    tevkifatKurus,
    tahsilEdilecekKurus,
  };
}
