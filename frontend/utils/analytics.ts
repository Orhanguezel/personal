'use client';

// Etiket Yöneticisi yoksa Google Analytics'i site yükler; olaylar o zaman doğrudan bu kimliğe gider.
let directAnalyticsId = '';

/** Google komutu yalnız `arguments` nesnesi olarak tanır; düz dizi sessizce yok sayılır. */
export function googleCommand(..._command: unknown[]) {
  window.dataLayer = window.dataLayer || [];
  // eslint-disable-next-line prefer-rest-params
  window.dataLayer.push(arguments);
}

/** İzin verilmeden çağrılmaz: Google kodu ziyaretçi kabul edene kadar hiç yüklenmez. */
export function enableGoogleAnalytics(measurementId: string) {
  if (!measurementId || directAnalyticsId) return;
  directAnalyticsId = measurementId;
  googleCommand('js', new Date());
  googleCommand('config', measurementId);
  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`;
  document.head.appendChild(script);
}

function trackEvent(name: string, params: Record<string, unknown>) {
  window.dataLayer = window.dataLayer || [];
  if (directAnalyticsId) googleCommand('event', name, params);
  else window.dataLayer.push({ event: name, ...params });
}

interface MetaPixelFunction {
  (...args: unknown[]): void;
  queue: unknown[][];
  loaded?: boolean;
  version?: string;
}

declare global {
  interface Window {
    dataLayer?: Object[];
    fbq?: MetaPixelFunction;
  }
}

export function trackGenerateLead(leadSource: string) {
  if (typeof window === 'undefined') return;
  trackEvent('generate_lead', {
    lead_source: leadSource,
    page_location: window.location.href,
    page_path: window.location.pathname,
  });
  window.fbq?.('track', 'Lead', { content_name: leadSource });
}

export function trackContactIntent(intent: 'phone_click' | 'email_click' | 'whatsapp_click') {
  if (typeof window === 'undefined') return;
  trackEvent(intent, {
    page_location: window.location.href,
    page_path: window.location.pathname,
  });
}
