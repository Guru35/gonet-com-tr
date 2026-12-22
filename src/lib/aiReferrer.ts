// Yapay zekâ yönlendirme (AI referrer) tespiti — rıza-duyarlı, sıfır-PII hafif yardımcı modül
// Desteklenen kaynaklar: chatgpt.com, perplexity.ai, claude.ai, gemini.google.com

export const AI_REFERRER_SOURCES = [
  { key: 'chatgpt', host: 'chatgpt.com', label: 'ChatGPT' },
  { key: 'perplexity', host: 'perplexity.ai', label: 'Perplexity' },
  { key: 'claude', host: 'claude.ai', label: 'Claude' },
  { key: 'gemini', host: 'gemini.google.com', label: 'Gemini' },
] as const;

export type AiReferrerKey = (typeof AI_REFERRER_SOURCES)[number]['key'];

export interface AiReferrerMatch {
  key: AiReferrerKey;
  host: string;
  label: string;
}

export interface TrackAiReferrerOptions {
  referrer?: string;
  path?: string;
  consentCheck?: () => boolean;
  emit?: (eventName: string, payload: Record<string, string>) => void;
}

interface KlaroManagerLike {
  getConsent?: (serviceName: string) => boolean;
  consents?: Record<string, boolean>;
}

interface GonetWindowLike extends Window {
  klaro?: { getManager?: () => KlaroManagerLike | undefined };
  umami?: { track?: (eventName: string, data?: Record<string, string>) => void };
}

/**
 * Verilen referrer URL'sinin bilinen bir yapay zekâ motoruna ait olup olmadığını döndürür.
 * Tam alan adı veya alt alan adı eşleşmesini kabul eder; sahte alt-dizeleri reddeder.
 */
export function detectAiReferrer(referrer?: string): AiReferrerMatch | null {
  if (!referrer || typeof referrer !== 'string') return null;
  let hostname = '';
  try {
    hostname = new URL(referrer).hostname.toLowerCase();
  } catch {
    return null;
  }
  if (!hostname) return null;

  for (const source of AI_REFERRER_SOURCES) {
    if (hostname === source.host || hostname.endsWith(`.${source.host}`)) {
      return { key: source.key, host: source.host, label: source.label };
    }
  }
  return null;
}

/**
 * Klaro üzerinden analitik rızası verilip verilmediğini kontrol eder.
 * Varsayılan davranış güvenli taraftır: rıza doğrulanamazsa false döner.
 */
export function hasAnalyticsConsent(win?: Partial<GonetWindowLike>): boolean {
  const target = win ?? (typeof window !== 'undefined' ? (window as GonetWindowLike) : undefined);
  if (!target) return false;

  try {
    const manager = target.klaro?.getManager?.();
    if (manager) {
      if (typeof manager.getConsent === 'function') {
        if (manager.getConsent('umami') || manager.getConsent('analytics') || manager.getConsent('ga4')) {
          return true;
        }
      }
      if (manager.consents) {
        return Boolean(manager.consents.umami || manager.consents.analytics || manager.consents.ga4);
      }
    }
  } catch {
    return false;
  }

  return false;
}

/**
 * AI referrer tespit edilirse ve rıza uygunsa PII içermeyen hafif olay üretir.
 * Çerez veya localStorage yazmaz; yalnız mevcut sayfa yolu ve motor anahtarını gönderir.
 */
export function trackAiReferrer(options: TrackAiReferrerOptions = {}): AiReferrerMatch | null {
  const hasWindow = typeof window !== 'undefined';
  const referrer = options.referrer ?? (typeof document !== 'undefined' ? document.referrer : '');
  const match = detectAiReferrer(referrer);
  if (!match) return null;

  const allowed = options.consentCheck ? options.consentCheck() : hasAnalyticsConsent();
  if (!allowed) return null;

  const cleanPath = (options.path ?? (hasWindow ? window.location.pathname : '/')).split('?')[0] || '/';
  const payload: Record<string, string> = {
    source: match.key,
    host: match.host,
    path: cleanPath,
  };

  if (options.emit) {
    options.emit('ai_referrer_visit', payload);
    return match;
  }

  if (hasWindow) {
    const w = window as GonetWindowLike;
    try {
      if (typeof w.umami?.track === 'function') {
        w.umami.track('ai_referrer_visit', payload);
      }
    } catch {
      // Analitik hatası sayfa akışını bozmaz.
    }
    try {
      window.dispatchEvent(new CustomEvent('gonet:ai-referrer', { detail: payload }));
    } catch {
      // CustomEvent desteklenmeyen ortamlarda sessiz geçilir.
    }
  }

  return match;
}
