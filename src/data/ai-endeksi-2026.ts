export interface EndeksMarkaSatiri {
  marka: string;
  anilma: string;
  ilkUc: string;
  hayalet: string;
  not?: string;
}

export interface EndeksDisMecraSatiri {
  alanAdi: string;
  atifSayisi: string;
  yanitOrani: string;
  kategori: string;
}

export interface AiEndeksiRaporu {
  slug: string;
  seriKodu: '1/N' | '2/N' | '3/N';
  sektorKisa: string;
  h1: string;
  metaDescription: string;
  yayinTarihi: string;
  ctaVaryant: 'saglik' | 'eticaret' | 'b2b';
  metrikler: {
    soruHedef: string;
    gecerliYanit: string;
    toplamAtif: string;
    hayaletOrani: string;
    wilsonGa: string;
    maliyet: string;
  };
  motorKirilimi: string;
  olculenMotorlar: readonly string[];
  markalar: EndeksMarkaSatiri[];
  disMecralar: EndeksDisMecraSatiri[];
  yasalUyarilar: [string, string, string];
  sss: { question: string; answer: string }[];
  keywords: string[];
}

export const AI_ENDEKSI_2026_RAPORLARI: readonly AiEndeksiRaporu[] = [
  {
    slug: 'turkiye-dis-klinikleri-ai-gorunurluk-endeksi-2026',
    seriKodu: '1/N',
    sektorKisa: 'Diş Klinikleri & Sağlık Turizmi',
    h1: 'Türkiye AI Görünürlük Endeksi 2026 (1/N): Diş Klinikleri & Sağlık Turizmi Canlı Araştırma Raporu',
    metaDescription:
      'ChatGPT, Claude, Perplexity ve Gemini API yanıtlarında 129 canlı ölçüm ve 1.738 atıf üzerinden Türkiye diş klinikleri ve sağlık turizmi AI görünürlük endeksi.',
    yayinTarihi: '2026-12-04',
    ctaVaryant: 'saglik',
    metrikler: {
      soruHedef: '12 soru (4 Büyük Şehir TR, 4 Kıyı/Sağlık Turizmi TR, 4 Uluslararası EN) × 4 motor × 3 tekrar = 144 hedef',
      gecerliYanit: '129 / 144 (%89,6)',
      toplamAtif: '1.738',
      hayaletOrani: '%82,6 (95 / 115)',
      wilsonGa: '%74,7–%88,5',
      maliyet: '$6,7642 (1.808.659 girdi / 168.368 çıktı jeton)',
    },
    motorKirilimi:
      'ChatGPT 36/36, Perplexity 36/36, Claude 35/36 (1 timeout), Gemini 22/36 (web aramasız / 14 kota 429). Web aramalı yanıt oranı: 107/108 (%99,1).',
    olculenMotorlar: ['ChatGPT', 'Claude', 'Perplexity', 'Gemini'],
    markalar: [
      { marka: 'DentGroup', anilma: '27 / 129 (%20,9)', ilkUc: '23 (%17,8)', hayalet: '8 / 8 (%100)' },
      { marka: 'WestDent Clinic', anilma: '25 / 129 (%19,4)', ilkUc: '18 (%14,0)', hayalet: '16 / 16 (%100)' },
      { marka: 'Attelia Oral & Dental', anilma: '19 / 129 (%14,7)', ilkUc: '15 (%11,6)', hayalet: '9 / 14 (%64,3)' },
      { marka: 'Hospitadent', anilma: '13 / 129 (%10,1)', ilkUc: '9 (%7,0)', hayalet: '—' },
      {
        marka: 'NanoDental (Pilot)',
        anilma: '6 / 129 (%4,7 · GA %2,1–%9,8)',
        ilkUc: '1 (%0,8)',
        hayalet: '3 / 6 (%50,0)',
        not: 'Pilot klinik ölçümü',
      },
    ],
    disMecralar: [
      { alanAdi: 'us-uk.bookimed.com', atifSayisi: '153', yanitOrani: '47 yanıt (%43,9)', kategori: 'Sağlık Turizmi Portalı' },
      { alanAdi: 'google.com', atifSayisi: '86', yanitOrani: '—', kategori: 'Arama / Harita' },
      { alanAdi: 'business.google.com', atifSayisi: '75', yanitOrani: '—', kategori: 'İşletme Profili' },
      { alanAdi: 'sites.google.com', atifSayisi: '72', yanitOrani: '—', kategori: 'Dış Bağlantı' },
      { alanAdi: 'doktorsitesi.com', atifSayisi: '55', yanitOrani: '—', kategori: 'Yerel Sağlık Dizini' },
      { alanAdi: 'whatclinic.com', atifSayisi: '52', yanitOrani: '—', kategori: 'Sağlık Turizmi Portalı' },
    ],
    yasalUyarilar: [
      'API Ölçümü: Bu araştırma, ilgili yapay zekâ sağlayıcılarının resmi API uç noktaları üzerinden (2026-12-04) alınan yanıtların istatistiksel ölçümüdür; son kullanıcı web arayüzündeki kişiselleştirilmiş sonuçlardan farklılık gösterebilir.',
      "Yapay zekâ cevabı — Gonet'in görüşü değildir: Raporda yer alan klinik sıralamaları, atıflar ve değerlendirmeler yapay zekâ modellerinin kendi ürettiği çıktılardır; Gonet tarafından hazırlanmış bir tavsiye, sıralama veya tıbbi değerlendirme niteliği taşımaz.",
      'Yapay zekâ cevabı, doğruluğu kontrol edilmeden güvenilmemeli: Sağlık kuruluşları ve tedavi seçenekleri hakkında yapay zekâ tarafından üretilen bilgiler resmi yetki belgeleri ve güncel klinik kaynaklarından bağımsız olarak doğrulanmalıdır.',
    ],
    sss: [
      {
        question: 'Diş klinikleri AI görünürlük endeksinde kaç yanıt ve atıf analiz edildi?',
        answer:
          '2026-12-04 tarihli canlı API ölçümünde 12 farklı sorunun 4 yapay zekâ motorunda 3 tekrarla sorgulanması sonucunda 129 geçerli yanıt ve 1.738 URL atfı analiz edildi; web aramalı yanıt oranı 107/108 (%99,1) olarak kaydedildi.',
      },
      {
        question: 'Diş klinikleri raporunda hayalet atıf oranı neden %82,6 çıktı?',
        answer:
          'Yapay zekâ motorları 115 aramalı klinik önerisinin 95’inde (%82,6; Wilson %95 GA: %74,7–%88,5) kliniğin adını metinde geçirirken doğrudan kliniğin kendi web sitesine URL atfı vermek yerine Bookimed, WhatClinic veya Google İşletme Profili gibi dış mecralara bağlantı verdi.',
      },
      {
        question: 'Sağlık turizmi aramalarında yapay zekâ en çok hangi dış mecralara atıf yapıyor?',
        answer:
          'Toplam 107 web aramalı yanıtta us-uk.bookimed.com (153 atıf, yanıtların %43,9’unda), google.com (86), business.google.com (75), sites.google.com (72), doktorsitesi.com (55) ve whatclinic.com (52) en baskın kaynaklar olarak öne çıktı.',
      },
      {
        question: 'Klinikler doğrudan URL atfı alabilmek için ne yapmalıdır?',
        answer:
          'Kliniklerin yalnızca kendi sitelerinde Schema.org (MedicalClinic, Dentist, FAQPage) ve llms.txt standartlarını kurması yetmez; aynı zamanda Bookimed, WhatClinic, Doktorsitesi ve Google İşletme Profili gibi dış mecralarda tutarlı ve doğrulanabilir varlık sinyali üretmesi gerekir.',
      },
    ],
    keywords: ['diş klinikleri AEO', 'sağlık turizmi AI görünürlük', 'hayalet atıf', 'Türkiye AI Endeksi 2026'],
  },
  {
    slug: 'turkiye-pet-eticaret-ai-gorunurluk-endeksi-2026',
    seriKodu: '2/N',
    sektorKisa: 'Pet & E-Ticaret',
    h1: 'Türkiye AI Görünürlük Endeksi 2026 (2/N): Pet & E-Ticaret Canlı Araştırma Raporu',
    metaDescription:
      '84 canlı yapay zekâ API yanıtı ve 1.009 URL atfı ile Türkiye pet ve e-ticaret markalarının ChatGPT, Claude ve Perplexity görünürlük raporu.',
    yayinTarihi: '2026-12-04',
    ctaVaryant: 'eticaret',
    metrikler: {
      soruHedef: '12 soru (6 B2C TR Keşif, 3 E-Ticaret/Pazaryeri TR, 3 B2B İhracat EN) × 4 motor × 3 tekrar = 144 hedef',
      gecerliYanit: '84 / 144 (%58,3)',
      toplamAtif: '1.009',
      hayaletOrani: '%84,4 (358 / 424)',
      wilsonGa: '%80,7–%87,6',
      maliyet: '$5,8041 (1.445.015 girdi / 103.838 çıktı jeton)',
    },
    motorKirilimi:
      'Claude 36/36, Perplexity 36/36, ChatGPT 12/36 (PET-01..04 sonrası 429 kota), Gemini 0/36 (günlük kota 429). Geçerli yanıtların tamamı web aramalıdır.',
    olculenMotorlar: ['ChatGPT', 'Claude', 'Perplexity'],
    markalar: [
      { marka: 'Purina / Pro Plan', anilma: '42 / 84 (%50,0)', ilkUc: '28 (%33,3)', hayalet: '—' },
      { marka: 'Royal Canin', anilma: '41 / 84 (%48,8)', ilkUc: '32 (%38,1)', hayalet: '—' },
      { marka: 'Reflex / Reflex Plus (Yerli)', anilma: '35 / 84 (%41,7)', ilkUc: '24 (%28,6)', hayalet: '35 / 35 (%100)' },
      { marka: 'Felicia (Yerli)', anilma: '21 / 84 (%25,0)', ilkUc: '15 (%17,9)', hayalet: '21 / 21 (%100)' },
      {
        marka: 'DFC Pet / Molly (Pilot)',
        anilma: '6 / 84 (%7,1 · GA %3,3–%14,7)',
        ilkUc: '4 (%4,8)',
        hayalet: '6 / 6 (%100)',
        not: 'Tek sıfır-hayalet yerli üretici: Koçak Yem (0/6 hayalet, 18 atıf)',
      },
    ],
    disMecralar: [
      { alanAdi: 'europages.co.uk', atifSayisi: '77', yanitOrani: '%21,4 (ihracatta %35,7)', kategori: 'B2B İhracat Dizini' },
      { alanAdi: 'petlebi.com', atifSayisi: '47', yanitOrani: '—', kategori: 'Dikey E-Ticaret' },
      { alanAdi: 'royalcanin.com', atifSayisi: '47', yanitOrani: '—', kategori: 'Marka Resmi Sitesi' },
      { alanAdi: 'markamama.com.tr', atifSayisi: '36', yanitOrani: '31 yanıt (%36,9)', kategori: 'Dikey E-Ticaret' },
      { alanAdi: 'wsava.org', atifSayisi: '30', yanitOrani: '—', kategori: 'Otorite / Standart' },
      { alanAdi: 'turkishexporter.com.tr', atifSayisi: '29', yanitOrani: '—', kategori: 'B2B İhracat Dizini' },
    ],
    yasalUyarilar: [
      'API Ölçümü: Bu araştırma, ilgili yapay zekâ sağlayıcılarının resmi API uç noktaları üzerinden (2026-12-04) alınan yanıtların istatistiksel ölçümüdür; son kullanıcı web arayüzündeki kişiselleştirilmiş sonuçlardan farklılık gösterebilir.',
      "Yapay zekâ cevabı — Gonet'in görüşü değildir: Raporda yer alan marka/pazaryeri sıralamaları ve atıflar yapay zekâ modellerinin kendi ürettiği çıktılardır; Gonet tarafından hazırlanmış bir ticari tavsiye veya ürün kalite değerlendirmesi niteliği taşımaz.",
      'Yapay zekâ cevabı, doğruluğu kontrol edilmeden güvenilmemeli: Ürün içerikleri, sertifikasyon ve ihracat kapasitesi bilgileri üretici ve yetkili kurum kaynaklarından bağımsız olarak doğrulanmalıdır.',
    ],
    sss: [
      {
        question: 'Pet ve e-ticaret kategorisinde yapay zekâ motorları en çok hangi markaları öneriyor?',
        answer:
          '84 geçerli yanıtta global markalardan Purina/Pro Plan (%50,0) ve Royal Canin (%48,8) ilk iki sırayı alırken, yerli markalardan Reflex/Reflex Plus (%41,7) ve Felicia (%25,0) öne çıktı.',
      },
      {
        question: 'Yerli mama üreticilerinde hayalet atıf oranı neden %100 seviyesinde?',
        answer:
          'Yapay zekâ motorları Reflex, Felicia ve Molly gibi markaları metinde önerse bile ürün sayfası yerine petlebi.com veya markamama.com.tr gibi pazaryerlerine URL veriyor. Yalnızca Koçak Yem (0/6 hayalet, 18 atıf) sıfır hayalet oranı yakaladı.',
      },
      {
        question: 'B2B ihracat sorularında hangi kaynaklar yapay zekâ atfı alıyor?',
        answer:
          'İngilizce B2B ihracat sorgularında europages.co.uk (199 atfın 71’i, %35,7) ve turkishexporter.com.tr (29 atıf) gibi uluslararası B2B tedarikçi dizinleri belirleyici rol oynuyor.',
      },
      {
        question: 'E-ticaret markaları hayalet atıfı azaltmak için ne yapabilir?',
        answer:
          'Marka sitelerinde Product/FAQPage şemalarıyla teknik besin içeriklerini açıkça sunmak ve hem dikey e-ticaret mecralarında hem de B2B ihracat dizinlerinde tutarlı ürün verisi yayımlamak doğrudan atıf şansını artırır.',
      },
    ],
    keywords: ['pet e-ticaret AEO', 'yapay zekâ marka görünürlüğü', 'hayalet atıf', 'Türkiye AI Endeksi 2026'],
  },
  {
    slug: 'turkiye-b2b-yazilim-kurumsal-ai-gorunurluk-endeksi-2026',
    seriKodu: '3/N',
    sektorKisa: 'B2B Yazılım & Kurumsal Hizmetler',
    h1: 'Türkiye AI Görünürlük Endeksi 2026 (3/N): B2B Yazılım & Kurumsal Hizmetler Canlı Araştırma Raporu',
    metaDescription:
      '73 canlı API yanıtı, 860 atıf ve %96,0 hayalet atıf oranıyla Türkiye B2B yazılım, ERP ve dijital ajansların yapay zekâ görünürlük endeksi.',
    yayinTarihi: '2026-12-04',
    ctaVaryant: 'b2b',
    metrikler: {
      soruHedef: '12 soru (4 Yerli B2B SaaS TR, 4 Kurumsal Ajans & Otomasyon TR, 4 Uluslararası B2B EN) × 4 motor × 3 tekrar = 144 hedef',
      gecerliYanit: '73 / 144 (%50,7)',
      toplamAtif: '860',
      hayaletOrani: '%96,0 (267 / 278)',
      wilsonGa: '%93,1–%97,8',
      maliyet: '$5,8196 (1.428.832 girdi / 108.232 çıktı jeton)',
    },
    motorKirilimi:
      'Claude 36/36 (463 atıf), Perplexity 36/36 (397 atıf), Gemini 1/36 (B2B-01 sonrası 429), ChatGPT 0/36 (429 kota). Web aramalı yanıt: 72 (Yerli SaaS 256 atıf, Ajans TR 292 atıf, B2B EN 312 atıf).',
    olculenMotorlar: ['Claude', 'Perplexity', 'Gemini'],
    markalar: [
      { marka: 'Logo Yazılım / İşbaşı', anilma: '24 / 73 (%32,9)', ilkUc: '23 (%31,5)', hayalet: '22 / 23 (%95,7)' },
      { marka: 'Netsis (ERP)', anilma: '23 / 73 (%31,5)', ilkUc: '18 (%24,7)', hayalet: '22 / 23 (%95,7)' },
      { marka: 'Paraşüt', anilma: '17 / 73 (%23,3)', ilkUc: '12 (%16,4)', hayalet: '16 / 16 (%100)' },
      { marka: 'Webtures (Ajans)', anilma: '11 / 73 (%15,1)', ilkUc: '11 (%15,1)', hayalet: '11 / 11 (%100)' },
      {
        marka: 'Gonet (Benchmark)',
        anilma: '0 / 73 (%0,0)',
        ilkUc: '0 (%0,0)',
        hayalet: '—',
        not: 'Şeffaf benchmark ölçümü',
      },
    ],
    disMecralar: [
      { alanAdi: 'clutch.co', atifSayisi: '74', yanitOrani: '17 yanıt (%23,6)', kategori: 'Global B2B Dizin' },
      { alanAdi: 'agencies.semrush.com', atifSayisi: '64', yanitOrani: '8 yanıt (%11,1)', kategori: 'Global B2B Dizin' },
      { alanAdi: 'sortlist.com', atifSayisi: '37', yanitOrani: '16 yanıt (%22,2)', kategori: 'Global B2B Dizin' },
      { alanAdi: 'revenuebase.ai', atifSayisi: '30', yanitOrani: '12 yanıt (%16,7)', kategori: 'Medya / Dizin' },
      { alanAdi: 'edvido.com', atifSayisi: '25', yanitOrani: '14 yanıt (%19,4)', kategori: 'Yerel Ajans Dizini' },
    ],
    yasalUyarilar: [
      'API Ölçümü: Bu araştırma, ilgili yapay zekâ sağlayıcılarının resmi API uç noktaları üzerinden (2026-12-04) alınan yanıtların istatistiksel ölçümüdür; son kullanıcı web arayüzündeki kişiselleştirilmiş sonuçlardan farklılık gösterebilir.',
      "Yapay zekâ cevabı — Gonet'in görüşü değildir: Raporda yer alan marka/ajans/platform sıralamaları ve atıflar yapay zekâ modellerinin kendi ürettiği çıktılardır; Gonet tarafından hazırlanmış bir ticari tavsiye veya hizmet kalite değerlendirmesi niteliği taşımaz.",
      'Yapay zekâ cevabı, doğruluğu kontrol edilmeden güvenilmemeli: Yazılım özellikleri, fiyatlandırma ve ajans yetkinlik bilgileri ilgili şirketlerin resmi kaynaklarından bağımsız olarak doğrulanmalıdır.',
    ],
    sss: [
      {
        question: 'B2B yazılım ve kurumsal hizmetler endeksinde hayalet atıf oranı neden %96,0?',
        answer:
          '278 aramalı varlık önerisinin 267’sinde (%96,0; Wilson %95 GA: %93,1–%97,8) yapay zekâ motorları kurumun kendi sitesi yerine Clutch, Sortlist, Semrush Agency ve Edvido gibi B2B dizinlerine bağlantı verdi; incelenen ajansların tamamında hayalet atıf oranı %100 çıktı.',
      },
      {
        question: 'Gonet kendi ölçümünde neden %0,0 (0/73) göründü?',
        answer:
          'Şeffaf benchmark olarak Gonet dahil edilerek yapılan ölçümde clutch.co, sortlist.com ve agencies.semrush.com gibi en baskın dış dizinlerdeki profil/atıf eksikliği nedeniyle 0/73 sonucu elde edildi; bu bulgu dış mecra otoritesi ve sameAs zincirinin doğrudan önemini göstermektedir.',
      },
      {
        question: 'B2B kategorisinde en çok atıf alan ilk 5 dış mecra hangileridir?',
        answer:
          '72 web aramalı yanıtta clutch.co (74 atıf, %23,6), agencies.semrush.com (64 atıf, %11,1), sortlist.com (37 atıf, %22,2), revenuebase.ai (30 atıf, %16,7) ve edvido.com (25 atıf, %19,4) ilk 5 sırayı oluşturdu.',
      },
      {
        question: 'İlk 15 dış mecra içinde doğrudan üretici veya SaaS sitesi oranı nedir?',
        answer:
          'En çok atıf alan ilk 15 alan adının 7’si global B2B dizini, 6’sı medya/blog, 1’i yerel ajans dizini (edvido.com) ve yalnızca 1’i üretici/SaaS sitesidir (basitcrm.com, 11 atıf).',
      },
    ],
    keywords: ['B2B yazılım AEO', 'kurumsal ajans AI görünürlük', 'Clutch B2B atıf', 'Türkiye AI Endeksi 2026'],
  },
] as const;
