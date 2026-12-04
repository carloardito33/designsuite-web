/**
 * Codici di tracciamento (statistiche e pubblicità).
 * Finché sono vuoti non viene caricato nessuno script di terze parti
 * e il banner dei cookie non compare.
 *
 * - gaId: Google Analytics 4, formato "G-XXXXXXXXXX"
 * - googleAdsId: Google Ads, formato "AW-XXXXXXXXXX"
 * - metaPixelId: pixel/dataset di Meta, solo cifre
 *
 * Quando si attivano o si tolgono strumenti, aggiornare anche la sezione 9
 * (Cookie) e l'elenco dei destinatari della Privacy Policy, e i testi del
 * banner in src/i18n/dictionaries (voci "cookies").
 */
export const TRACKING = {
  gaId: "G-YQG9D8JX3Z",
  googleAdsId: "",
  metaPixelId: "1770155434083217",
};

export const hasTracking = Boolean(
  TRACKING.gaId || TRACKING.googleAdsId || TRACKING.metaPixelId,
);

export const CONSENT_KEY = "ds-cookie-consent";
/** Dopo questo periodo la scelta scade e il banner viene riproposto. */
export const CONSENT_MAX_AGE_DAYS = 183;
export const CONSENT_EVENT = "ds-cookie-preferences";
