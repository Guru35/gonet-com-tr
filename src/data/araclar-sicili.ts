import { ORG_ID, SITE_URL } from '../lib/schema';

export type AracDalgaKodu = 'mevcut' | 'dalga-1' | 'dalga-2' | 'dalga-3';

export type AracIslemeModu =
  | 'tarayici-ici-sifir-aktarim'
  | 'tarayici-ici-ve-sifir-saklama-bff'
  | 'dis-on-tarama-sifir-saklama';

export interface AracDonusumKopruBilgisi {
  /** Eşleşen Gonet One veya kurumsal hizmet üst etiketi */
  birincilUrunEtiketi: string;
  /** Sonuç kartı alt başlığı (0 ünlem, sakin güven tonu) */
  baslik: string;
  /** CMO-G2 onaylı bağlamsal mikro-kopya (<= 41 kelime, 0 ünlem, FK-01..05 fiyat kilidi uyumlu) */
  mikroKopya: string;
  /** Panel yönlendirmesinde kullanılacak modül kodu */
  panelUrunKodu: 'crmgo' | 'gorunurluk' | 'gonet-one';
  /** Birincil eylem çağrısı (sabit TL fiyatı içermez) */
  birincilCtaMetni: string;
  /** İkincil kurumsal teklif eylem çağrısı */
  teklifCtaMetni: string;
}

export interface AracSicilKaydi {
  /** URL yolu son eki: /araclar/<slug> */
  slug: string;
  /** Vitrin sıra numarası */
  siraNo: string;
  /** Dalga bilgisi */
  dalga: AracDalgaKodu;
  /** Üst kategori etiketi */
  kategoriEtiketi: string;
  /** Araç tam başlığı */
  baslik: string;
  /** Kısa vitrin özeti */
  kisaOzet: string;
  /** Madde işaretli teknik ve kullanıcı faydası özellikleri */
  ozellikler: readonly [string, string, string];
  /** Açık kaynak / çalışma mimarisi ve KVKK veri işleme modu */
  islemeModu: AracIslemeModu;
  /** Görünür KVKK sıfır-saklama teknik rozeti */
  kvkkRozeti: string;
  /** Görünür şeffaf yapay zekâ kimlik beyanı */
  seffafAiBeyani: string;
  /** Vitrin kartı eylem metni (araç yayındayken) */
  vitrinCtaMetni: string;
  /** Schema.org uygulama kategorisi */
  applicationCategory: 'BusinessApplication' | 'UtilitiesApplication' | 'MultimediaApplication';
  /** Bağlamsal Gonet One / CRMgo müşteri kazanım köprüsü */
  kopru: AracDonusumKopruBilgisi;
}

export const GONET_LABS_ORG_ID = `${SITE_URL}/labs#organization`;

export const SEFFAF_AI_ARAC_SERIDI = 'Yapay Zekâ Destekli Ücretsiz Araç (Gonet Labs)';

export const RIZAGO_GUVEN_TERS_KANCASI = {
  gizlilikBeyani:
    'Bu araçta işlediğiniz dosyalar eğitim amacıyla saklanmaz; tarayıcı içi araçlarda veriniz cihazınızdan dışarı çıkmaz.',
  soruVeCagri:
    'Kendi web sitenizin çerez reddi sonrasında üçüncü taraf takipçilere veri sızdırıp sızdırmadığını biliyor musunuz? Alan adınızı RızaGo ile 15 saniyede ücretsiz kontrol edin.',
  hedefHref: '/araclar/crmgo?kaynak=arac_kvkk_kancasi#rizago',
  ctaMetni: 'RızaGo İle Ücretsiz Kontrol Edin →',
} as const;

export const ARACLAR_SICILI: readonly AracSicilKaydi[] = [
  {
    slug: 'seo-analiz',
    siraNo: '01',
    dalga: 'mevcut',
    kategoriEtiketi: 'Ücretsiz Teknik Denetim · AEO & SEO',
    baslik: 'Ücretsiz SEO & AEO Analizi',
    kisaOzet:
      'Web sitenizin ChatGPT, Perplexity, Claude ve Google AI motorlarına ne kadar hazır olduğunu 25 kontrol noktasında kayıt gerektirmeden ölçün.',
    ozellikler: [
      '21+ yapay zekâ botu ve robots.txt erişim kontrolü',
      'Schema.org JSON-LD, canonical ve llms.txt doğrulaması',
      'Kayıt gerektirmeyen anlık dış görünürlük ön taraması',
    ],
    islemeModu: 'dis-on-tarama-sifir-saklama',
    kvkkRozeti: 'Kayıtsız Anlık Ön Tarama · Eğitim İçin Saklanmaz',
    seffafAiBeyani: SEFFAF_AI_ARAC_SERIDI,
    vitrinCtaMetni: 'SEO & AEO Analizini Aç →',
    applicationCategory: 'BusinessApplication',
    kopru: {
      birincilUrunEtiketi: 'Gonet One · Görünürlük & CRMgo',
      baslik: 'Yapay zekâ yanıtlarındaki marka görünürlüğünüzü düzenli izleyin',
      mikroKopya:
        'Teknik taramanız tamamlandı. Markanızın ChatGPT, Gemini, Perplexity ve Claude yanıtlarında rakiplerinize kıyasla nasıl anıldığını düzenli izlemek için ücretsiz çalışma alanı özetinizi açabilirsiniz.',
      panelUrunKodu: 'gorunurluk',
      birincilCtaMetni: 'Ücretsiz Alan Adı Taramasını Başlatın →',
      teklifCtaMetni: 'Paket Kapsamlarını İnceleyin',
    },
  },
  {
    slug: 'vektor-logo-donusturucu',
    siraNo: '02',
    dalga: 'dalga-1',
    kategoriEtiketi: 'Yeşil AI · Dalga 1 · Tasarım & Marka',
    baslik: 'Vektör Logo Dönüştürücü',
    kisaOzet:
      'PNG veya JPG formatındaki kurumsal logonuzu tarayıcı içinde ölçeklenebilir SVG vektör dosyasına dönüştürün; dosyanız sunucuya aktarılmaz.',
    ozellikler: [
      'Tarayıcı içi yerel SVG vektörleştirme ve renk katmanı ayrıştırma',
      '0 bayt sunucu aktarımı ile kurumsal logo gizliliği',
      'Baskı ve yeni web vitrini için anında formsuz indirme',
    ],
    islemeModu: 'tarayici-ici-sifir-aktarim',
    kvkkRozeti: '0 Bayt Sunucu Aktarımı · Tarayıcı İçi İşleme',
    seffafAiBeyani: SEFFAF_AI_ARAC_SERIDI,
    vitrinCtaMetni: 'Vektör Dönüştürücüyü Aç →',
    applicationCategory: 'UtilitiesApplication',
    kopru: {
      birincilUrunEtiketi: 'Kurumsal Web Yenileme & Gonet One',
      baslik: 'Yeni web vitrininizde dönüşüm kaybı yaşamadığınızı doğrulayın',
      mikroKopya:
        'Vektörel logonuz hazır. Kurumsal web vitrininizi yenilerken reklam dönüşümlerinizin ve iletişim formlarınızın kayıpsız ölçüldüğünü doğrulamak için alan adınızı 15 saniyede ücretsiz tarayabilirsiniz.',
      panelUrunKodu: 'crmgo',
      birincilCtaMetni: 'Ücretsiz Alan Adı Taramasını Başlatın →',
      teklifCtaMetni: 'Kurumsal Web Yenileme Teklifi Alın',
    },
  },
  {
    slug: 'urun-arka-plan-silici',
    siraNo: '03',
    dalga: 'dalga-1',
    kategoriEtiketi: 'Yeşil AI · Dalga 1 · E-Ticaret & Görsel',
    baslik: 'Ürün Arka Plan Silici',
    kisaOzet:
      'E-ticaret ve kampanya görsellerinizin arka planını WebGPU ve WASM hızlandırmasıyla doğrudan cihazınızda temizleyin; şeffaf PNG olarak indirin.',
    ozellikler: [
      'WebGPU / WASM ile tarayıcı içi kenar korumalı dekupe',
      '0 bayt sunucu aktarımı; ürün fotoğraflarınız cihazınızdan çıkmaz',
      'Pazaryeri ve reklam görselleri için filigransız çıktı',
    ],
    islemeModu: 'tarayici-ici-sifir-aktarim',
    kvkkRozeti: '0 Bayt Sunucu Aktarımı · WebGPU / WASM Yerel',
    seffafAiBeyani: SEFFAF_AI_ARAC_SERIDI,
    vitrinCtaMetni: 'Arka Plan Siliciyi Aç →',
    applicationCategory: 'MultimediaApplication',
    kopru: {
      birincilUrunEtiketi: 'Gonet One · CRMgo & MetriGO',
      baslik: 'Reklam tıklamalarının kaçı gerçek müşteri talebine dönüşüyor?',
      mikroKopya:
        'Ürün görseliniz indirildi. Kampanyaya çıktığınızda reklam panelinde görünen tıklamaların kaçının sunucu doğrulamalı gerçek müşteri talebine dönüştüğünü CRMgo ve MetriGO ile kanıtlayabilirsiniz.',
      panelUrunKodu: 'crmgo',
      birincilCtaMetni: 'Ücretsiz Alan Adı Taramasını Başlatın →',
      teklifCtaMetni: 'Paket Kapsamlarını İnceleyin',
    },
  },
  {
    slug: 'fatura-tablo-okuyucu',
    siraNo: '04',
    dalga: 'dalga-1',
    kategoriEtiketi: 'Yeşil AI · Dalga 1 · Finans & Raporlama',
    baslik: 'Fatura ve Tablo Okuyucu',
    kisaOzet:
      'PDF veya görsel halindeki fatura ve rapor tablolarını Türkçe karakter uyumuyla düzenli CSV ve Excel verisine ayrıştırın.',
    ozellikler: [
      'Tarayıcı içi WebGPU tablo okuma ve sıfır-saklama BFF yedeği',
      'Türkçe karakter ve para birimi sütunlarını bozmadan dışa aktarım',
      'Model eğitimi veya kalıcı disk kaydı olmadan anlık ayrıştırma',
    ],
    islemeModu: 'tarayici-ici-ve-sifir-saklama-bff',
    kvkkRozeti: 'Tarayıcı İçi Öncelikli · Sıfır-Saklama Güvencesi',
    seffafAiBeyani: SEFFAF_AI_ARAC_SERIDI,
    vitrinCtaMetni: 'Fatura ve Tablo Okuyucuyu Aç →',
    applicationCategory: 'BusinessApplication',
    kopru: {
      birincilUrunEtiketi: 'Gonet One · MetriGO Rapor Denetçisi',
      baslik: 'Ajans PDF raporlarınızı sunucu kayıtlarınızla karşılaştırın',
      mikroKopya:
        'Tablo veriniz ayrıştırıldı. Dijital reklam ajansı PDF raporlarınızı gerçek sunucu ve GA4 kayıtlarınızla karşılaştırıp bütçe sapmalarını görmek için MetriGO örnek inceleme raporunu açabilirsiniz.',
      panelUrunKodu: 'crmgo',
      birincilCtaMetni: 'Ücretsiz Alan Adı Taramasını Başlatın →',
      teklifCtaMetni: 'Paket Kapsamlarını İnceleyin',
    },
  },
  {
    slug: 'ses-desifre-srt',
    siraNo: '05',
    dalga: 'dalga-1',
    kategoriEtiketi: 'Yeşil AI · Dalga 1 · Video & Altyazı',
    baslik: 'Ses Deşifre ve SRT Altyazı Üretici',
    kisaOzet:
      'Toplantı ve video kayıtlarınızı tarayıcı içi WebGPU / WASM motoruyla Türkçe metne dönüştürün; zaman kodlu .SRT ve .VTT altyazı olarak indirin.',
    ozellikler: [
      'Tarayıcı içi WebGPU / WASM ile zaman damgalı Türkçe deşifre',
      'Standart .SRT ve .VTT altyazı formatlarında anında çıktı',
      'Ses kayıtlarınız eğitim havuzuna aktarılmaz ve sunucuda tutulmaz',
    ],
    islemeModu: 'tarayici-ici-sifir-aktarim',
    kvkkRozeti: '0 Bayt Sunucu Aktarımı · Yerel .SRT / .VTT Üretimi',
    seffafAiBeyani: SEFFAF_AI_ARAC_SERIDI,
    vitrinCtaMetni: 'Ses Deşifre Aracını Aç →',
    applicationCategory: 'MultimediaApplication',
    kopru: {
      birincilUrunEtiketi: 'Gonet Kurumsal İçerik & AI İş Akışları',
      baslik: 'Sektörünüze özel yapay zekâ içerik ve görünürlük akışlarını inceleyin',
      mikroKopya:
        'Ses ve altyazı dosyanız tarayıcınızda yerel olarak işlendi. Sektörünüze özel yapay zekâ iş akışlarını ve örnek görünürlük raporlarını incelemek için Gonet Winner Club kütüphanesine ücretsiz katılabilirsiniz.',
      panelUrunKodu: 'crmgo',
      birincilCtaMetni: 'Ücretsiz Alan Adı Taramasını Başlatın →',
      teklifCtaMetni: 'Kurumsal İş Akışı Teklifi Alın',
    },
  },
  {
    slug: 'ses-temizleyici',
    siraNo: '06',
    dalga: 'dalga-1',
    kategoriEtiketi: 'Yeşil AI · Dalga 1 · Ses & Stüdyo',
    baslik: 'Ses Temizleyici (Gürültü & Yankı Silici)',
    kisaOzet:
      'Podcast, Reels ve toplantı ses kayıtlarınızdaki arka plan gürültüsü ile klima uğultusunu sunucuya 0 bayt veri göndermeden doğrudan tarayıcınızda temizleyin.',
    ozellikler: [
      'Hızlı Mobil (16 kHz WASM) ve Masaüstü Stüdyo Pro (48 kHz WebGPU) kademeleri',
      '3.5–8 kHz Türkçe sürtünmeli ünsüz (Ş, ş, ç, s, z) koruma ve -16 dBFS dengeleme',
      '0 bayt sunucu aktarımı ile Önce/Sonra karşılaştırma ve anında WAV indirme',
    ],
    islemeModu: 'tarayici-ici-sifir-aktarim',
    kvkkRozeti: '0 Bayt Sunucu Aktarımı · Yerel WASM / WebGPU Temizleme',
    seffafAiBeyani: SEFFAF_AI_ARAC_SERIDI,
    vitrinCtaMetni: 'Ses Temizleyiciyi Aç →',
    applicationCategory: 'MultimediaApplication',
    kopru: {
      birincilUrunEtiketi: 'Gonet One · CRMgo & İçerik İş Akışları',
      baslik: 'İçerik ve video üretiminizin gerçek müşteri dönüşümünü ölçün',
      mikroKopya:
        'Ses kaydınız tarayıcınızda yerel olarak temizlendi. Video, podcast ve kurumsal içerik üretim akışlarınızda reklam dönüşümlerinizi sunucu kanıtıyla ölçmek için alan adınızı 15 saniyede ücretsiz tarayabilirsiniz.',
      panelUrunKodu: 'crmgo',
      birincilCtaMetni: 'Ücretsiz Alan Adı Taramasını Başlatın →',
      teklifCtaMetni: 'Kurumsal İş Akışı Teklifi Alın',
    },
  },
] as const;

export function aracSicilGetir(slug: string): AracSicilKaydi | undefined {
  const temiz = slug.trim().replace(/^\/+|\/+$/g, '');
  return ARACLAR_SICILI.find((kayit) => kayit.slug === temiz);
}

/**
 * Araç sayfası için Person içermeyen, Organization / Gonet Labs üreticili
 * ve şeffaf AI + KVKK sıfır-saklama üstverili SoftwareApplication + BreadcrumbList JSON-LD üretir.
 */
export function aracJsonLdUret(arac: AracSicilKaydi): Record<string, unknown>[] {
  const aracUrl = `${SITE_URL}/araclar/${arac.slug}`;

  const gonetLabsNode = {
    '@type': 'Organization',
    '@id': GONET_LABS_ORG_ID,
    name: 'Gonet Labs',
    url: `${SITE_URL}/labs`,
    parentOrganization: { '@id': ORG_ID },
  };

  const softwareApplicationNode = {
    '@type': 'SoftwareApplication',
    '@id': `${aracUrl}#app`,
    name: arac.baslik,
    url: aracUrl,
    description: arac.kisaOzet,
    disambiguatingDescription: `${arac.seffafAiBeyani}. ${arac.kvkkRozeti}. ${RIZAGO_GUVEN_TERS_KANCASI.gizlilikBeyani}`,
    applicationCategory: arac.applicationCategory,
    operatingSystem: 'Web',
    inLanguage: 'tr',
    isAccessibleForFree: true,
    featureList: [
      ...arac.ozellikler,
      arac.seffafAiBeyani,
      arac.kvkkRozeti,
    ],
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'TRY',
    },
    creator: gonetLabsNode,
    provider: { '@id': ORG_ID },
    maintainer: { '@id': ORG_ID },
  };

  const breadcrumbNode = {
    '@type': 'BreadcrumbList',
    '@id': `${aracUrl}#breadcrumb`,
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Ana sayfa',
        item: `${SITE_URL}/`,
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Araçlar',
        item: `${SITE_URL}/araclar`,
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: arac.baslik,
        item: aracUrl,
      },
    ],
  };

  return [softwareApplicationNode, breadcrumbNode];
}
