/**
 * Codici di tracciamento (statistiche e pubblicità).
 * Finché sono vuoti non viene caricato nessuno script di terze parti
 * e il banner dei cookie non compare.
 *
 * - gaId: Google Analytics 4, formato "G-XXXXXXXXXX"
 * - googleAdsId: Google Ads, formato "AW-XXXXXXXXXX"
 * - metaPixelId: pixel/dataset di Meta, solo cifre
 *
 * Quando si attivano, aggiornare anche la sezione 9 (Cookie) della Privacy Policy.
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
export const CONSENT_EVENT = "ds-cookie-preferences";
