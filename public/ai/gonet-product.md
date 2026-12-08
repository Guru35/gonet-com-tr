# Gonet Görünürlük Ürünü (AEO / GEO Ölçüm, Teknik Denetim ve İcra Platformu)

> Son doğrulama: `2026-12-05` · Ücretsiz teknik araç: `https://seo.gonet.com.tr/` · Müşteri paneli: `https://panel.gonet.com.tr/`

## 1. İki Katmanlı Ürün Mimarisi
1. **Ücretsiz Teknik Site Denetimi (`https://seo.gonet.com.tr/` & `https://gonet.com.tr/araclar/seo-analiz`):**
   - Giriş veya kart bilgisi gerektirmez.
   - `25` canlı teknik SEO/AEO kontrolü (JSON-LD, `llms.txt`, canonical, başlık/H1 hiyerarşisi, görsel `alt` vb.) ve `21` yapay zekâ botu (`GPTBot`, `OAI-SearchBot`, `ClaudeBot`, `PerplexityBot` vb.) için erişim testi sunar.
   - Ücretsiz katmanda ücretli yapay zekâ motoru sorgulaması çalıştırılmaz.
2. **Tek Çatı Müşteri ve Yönetim Paneli (`https://panel.gonet.com.tr/`):**
   - Gonet müşterilerine ek hizmet olarak sunulan merkezî AEO/GEO izleme, öneri ve ajans icra platformudur (`noindex`).
   - Dört çekirdek yetenek: **(1)** Periyodik AI görünürlük izleme, **(2)** Düzeltme önerisi + *"Gonet uygulasın"* anahtar teslim ajans icra köprüsü (müşteri başı en fazla 5 açık talep), **(3)** Cloudflare Worker ile AI bot trafiği analizi, **(4)** Aylık PDF ve e-posta özet raporu.

## 2. Şeffaf Ticari Paketler (`+ KDV` · `2026-12-05`)
| Paket | Aylık Fiyat (+ KDV) | Soru × Sıklık | Desteklenen AI Motorları |
|---|---:|---|---|
| **Başlangıç** | **4.500 TL/ay** | 15 soru · ayda 2 kez | 3 motor (ChatGPT, Gemini, Perplexity) |
| **Standart** | **9.500 TL/ay** | 15 soru · haftalık | 4 motor (ChatGPT, Gemini, Perplexity, Claude) |
| **Kurumsal** | **18.000 TL/ay** | 30 soru · haftalık | 4 motor (ChatGPT, Gemini, Perplexity, Claude) |

- **Mevcut Bakım Müşterilerine Limitli AI Katmanı:** Ücretsiz sınırsız AI sürümü açılmaz; merkezi `/v1/ai` vekili (`tenant_token` + bütçe kesicisi) üzerinden ayda 1 kez `2–3` soru (3 tekrarlı) + `25` teknik/bot denetimi sunulur (fiyatlandırma müşteri anlaşmasına göre operatör tarafından belirlenir).
- **"Gonet Uygulasın" Farkı:** Yalnızca rapor veren izleme araçlarından farklı olarak, tespit edilen teknik eksikler (şema, `robots.txt`, `llms.txt`, dış marka otoritesi) Gonet ekibi tarafından anahtar teslim uygulanır.

## 3. Metodoloji, Resmî API ve KVKK Kuralları
- **Yalnız Resmî API (M4):** Arayüz kazıma (*scraping*) yapılmaz. OpenAI ChatGPT `store=false` (veri saklama kapalı) ile çağrılır; Anthropic Claude `max_uses=2` web aramasıyla ölçülür; Perplexity `/v1/responses` Agent API kullanır ve ham cevap metni dışa aktarım dosyalarına konmaz; Google Gemini'de canlı web araması yazılı teyide dek kapalıdır (atıf metrikleri `0` değil `null` gösterilir).
- **Kara Kutu Puan Yok (M5):** Soru başına **3 tekrar**, *"N cevabın K'sinde"* şeffaf sayım ve **Wilson %95 güven aralığı** kullanılır; sıralama *"zayıf sinyal"* olarak etiketlenir.
- **Aktivasyon Kapısı:** Sözleşme onayı + fatura sistemindeki kayıtlı yetkiliye SMS OTP doğrulaması + anında PDF/SHA-256 özet e-postası.
- **KVKK ve Veri Saklama (H0):** Ham AI yanıtları ve atıf kayıtları **13 ay** saklanır. Abonelik feshinde pano kapanır, **30 gün** boyunca yalnız veri dışa aktarma ekranı açık kalır; 30. gün sonunda tüm müşteri verisi kalıcı silinir (yedeklerden en geç 35 gün içinde temizlenir). AI bot trafik loglarında IP adresleri diske tam yazılmaz (IPv4 `/24`, IPv6 `/48` kısaltılır).
