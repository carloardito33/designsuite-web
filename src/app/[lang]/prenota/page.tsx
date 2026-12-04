import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { isLocale, localizedPath } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { localizeProperty, properties } from "@/lib/properties";
import { pageAlternates } from "@/lib/seo";
import type { PrenotaHome } from "./PrenotaCarousel";
// Versione precedente, con le case affiancate: sostituire PrenotaStack con PrenotaCarousel.
import { PrenotaStack } from "./PrenotaStack";

/** Prezzo minimo a notte mostrato sulle card (stesso valore della home). */
const PRICE_FROM: Record<string, number> = {
  "villa-crea": 400,
  "bosco-degli-ulivi": 300,
  "suite-porta-romana": 90,
  "suite-porta-romana-2": 90,
};

/** Ordine delle case nel carosello: prima il Salento, poi Milano. */
const ORDER = ["villa-crea", "bosco-degli-ulivi", "suite-porta-romana", "suite-porta-romana-2"];

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  return {
    title: getDictionary(lang).meta.prenotaTitle,
    alternates: pageAlternates(lang, "/prenota"),
  };
}

export default async function PrenotaPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const d = getDictionary(lang);

  const homes: PrenotaHome[] = ORDER.map((slug) => properties.find((p) => p.slug === slug))
    .filter((p): p is NonNullable<typeof p> => Boolean(p))
    .map((base) => {
      const p = localizeProperty(base, lang);
      return {
        slug: p.slug,
        name: p.name,
        location: p.location,
        subtitle: p.subtitle,
        image: p.cardImage,
        guests: p.guests,
        priceFrom: PRICE_FROM[p.slug],
        apartmentId: p.smoobuApartmentId,
        href: localizedPath(lang, `/${p.region}/${p.slug}`),
      };
    });

  return (
    <PrenotaStack
      lang={lang}
      homes={homes}
      labels={d.prenota}
      bookingLabels={d.booking}
    />
  );
}
