import { localizedPath, type Locale } from "@/i18n/config";

export const SITE_URL = "https://www.designsuite.it";

/**
 * Canonical e hreflang di una pagina pubblica.
 * `path` è il percorso italiano della pagina (es. "/prenota", "/" per la home).
 */
export function pageAlternates(lang: Locale, path: string) {
  return {
    canonical: localizedPath(lang, path),
    languages: {
      it: localizedPath("it", path),
      en: localizedPath("en", path),
      "x-default": localizedPath("it", path),
    },
  };
}
