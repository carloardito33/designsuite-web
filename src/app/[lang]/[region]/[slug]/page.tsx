import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import {
  MapPin,
  MessageCircle,
  ArrowLeft,
  WavesLadder,
  UtensilsCrossed,
  Sun,
  Car,
  Building2,
  TrainFront,
  Snowflake,
  WashingMachine,
  Tv,
  Trees,
} from "lucide-react";
import type { HighlightIcon } from "@/lib/properties";
import {
  ExpandableList,
  OpenGalleryButton,
  ReadMore,
} from "@/components/property-extras";

const HIGHLIGHT_ICONS: Record<HighlightIcon, typeof Sun> = {
  pool: WavesLadder,
  kitchen: UtensilsCrossed,
  sun: Sun,
  car: Car,
  building: Building2,
  metro: TrainFront,
  snow: Snowflake,
  washer: WashingMachine,
  tv: Tv,
  terrace: Trees,
};
import {
  getProperty,
  localizeProperty,
  properties,
  WHATSAPP_URL,
} from "@/lib/properties";
import { getGallery } from "@/lib/galleries";
import { PropertyGallery } from "@/components/property-gallery";
import { BookingButton } from "@/components/booking-button";
import { isLocale, localizedPath, locales, t, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { pageAlternates } from "@/lib/seo";

type Params = { lang: string; region: string; slug: string };
type Props = { params: Promise<Params> };

export function generateStaticParams() {
  return locales.flatMap((lang) =>
    properties.map((p) => ({ lang, region: p.region, slug: p.slug })),
  );
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, region, slug } = await params;
  if (!isLocale(lang)) return {};
  const base = getProperty(slug);
  if (!base || base.region !== region) return {};
  const property = localizeProperty(base, lang);
  return {
    title: property.metaTitle,
    description: property.metaDescription,
    openGraph: {
      title: property.metaTitle,
      description: property.metaDescription,
      images: [property.heroImage],
    },
    alternates: pageAlternates(lang, `/${base.region}/${base.slug}`),
  };
}

export default async function PropertyPage({ params }: Props) {
  const { lang, region, slug } = await params;
  if (!isLocale(lang)) notFound();
  const locale: Locale = lang;
  const base = getProperty(slug);
  if (!base || base.region !== region) notFound();
  const property = localizeProperty(base, locale);
  const d = getDictionary(locale);

  const fsGallery = getGallery(slug);
  const gallery = fsGallery.length > 0 ? fsGallery : property.gallery;

  const backLabel =
    property.region === "salento" ? d.property.backSalento : d.property.backMilano;
  const backHref =
    localizedPath(locale, "/") +
    (property.region === "salento" ? "#salento" : "#milano");

  const siteUrl = "https://www.designsuite.it";
  const pageUrl = siteUrl + localizedPath(locale, `/${property.region}/${property.slug}`);
  // Dati strutturati schema.org: "House" per le ville, "Apartment" per Milano.
  // (Il tipo "VacationRental" e' riservato da Google ai partner Hotel Center:
  // senza quel programma genera solo errori in Search Console.)
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": property.region === "salento" ? "House" : "Apartment",
    name: property.name,
    description: property.metaDescription,
    url: pageUrl,
    image: [property.heroImage.startsWith("/") ? siteUrl + property.heroImage : property.heroImage],
    address: {
      "@type": "PostalAddress",
      streetAddress: property.address,
      addressRegion: property.region === "salento" ? "Puglia" : "Lombardia",
      addressCountry: "IT",
    },
    occupancy: { "@type": "QuantitativeValue", maxValue: property.guests },
    numberOfBedrooms: property.bedrooms,
    numberOfBathroomsTotal: property.bathrooms,
    amenityFeature: property.amenities.map((a) => ({
      "@type": "LocationFeatureSpecification",
      name: a,
      value: true,
    })),
  };

  return (
    <div className="pt-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />

      {/* Apertura */}
      <section className="relative h-[70vh] min-h-[480px] bg-[var(--night)]">
        <Image
          src={property.heroImage}
          alt={property.name}
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[rgba(22,34,25,0.85)] via-[rgba(22,34,25,0.1)] to-[rgba(22,34,25,0.35)]" />
        <div className="absolute bottom-0 left-0 right-0 max-w-6xl mx-auto px-6 pb-12 flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="text-xs tracking-[0.3em] uppercase text-[var(--gold)] mb-3 flex items-center gap-2">
              <MapPin size={11} />
              {property.location}
            </p>
            <h1 className="font-serif text-5xl md:text-6xl font-light text-white">
              {property.name}
            </h1>
            <p className="mt-3 text-white/85 max-w-xl">{property.subtitle}</p>
          </div>
          <OpenGalleryButton
            label={t(d.property.viewPhotos, { n: gallery.length })}
            className="flex items-center gap-2.5 bg-white/90 text-[var(--night)] rounded-full px-5 py-3 text-xs tracking-[0.16em] uppercase hover:bg-[var(--gold)] transition-colors"
          />
        </div>
      </section>

      {/* Barra con i dati chiave e il prezzo */}
      <div className="bg-[var(--night)] text-white">
        <div className="max-w-6xl mx-auto px-6 py-5 flex flex-wrap items-center justify-between gap-x-10 gap-y-4">
          <div className="flex flex-wrap gap-x-10 gap-y-2 text-sm">
            <span><strong className="text-xl font-normal text-[var(--gold)]">{property.guests}</strong> {d.property.factGuests}</span>
            <span><strong className="text-xl font-normal text-[var(--gold)]">{property.bedrooms}</strong> {d.property.factBedrooms}</span>
            <span><strong className="text-xl font-normal text-[var(--gold)]">{property.bathrooms}</strong> {d.property.factBathrooms}</span>
          </div>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <p className="text-sm">
              <strong className="text-2xl font-normal">{t(d.property.priceFrom, { n: property.priceFrom })}</strong>{" "}
              {d.property.perNight}
            </p>
            <BookingButton
              apartmentId={property.smoobuApartmentId}
              lang={locale}
              labels={d.booking}
              className="px-7 py-3.5 bg-[var(--gold)] text-[var(--night)] text-xs tracking-widest uppercase hover:bg-[var(--gold-lt)] transition-colors"
            >
              {d.property.checkDates}
            </BookingButton>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6">
        {/* Descrizione, dotazioni e riquadro "Da sapere" */}
        <div className="grid lg:grid-cols-3 gap-12 lg:gap-16 py-16">
          <div className="lg:col-span-2">
            <h2 className="font-serif text-3xl font-light text-[var(--charcoal)] mb-6">
              {property.subtitle}
            </h2>
            <ReadMore
              paragraphs={property.description}
              more={d.property.readMore}
              less={d.property.readLess}
            />

            <h3 className="mt-12 mb-5 text-sm tracking-[0.16em] uppercase text-[var(--charcoal)]">
              {d.property.highlights}
            </h3>
            <ul className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {property.highlights.map(({ i, icon }) => {
                const Icon = HIGHLIGHT_ICONS[icon];
                return (
                  <li
                    key={i}
                    className="bg-[var(--beige)] rounded-xl p-5 flex flex-col gap-3 text-sm text-[var(--charcoal)]"
                  >
                    <Icon size={24} strokeWidth={1.5} className="text-[var(--night)]" />
                    {property.amenities[i]}
                  </li>
                );
              })}
            </ul>
            <div className="mt-6">
              <ExpandableList
                items={[...property.amenities, ...property.services]}
                openLabel={t(d.property.allAmenities, {
                  n: property.amenities.length + property.services.length,
                })}
                closeLabel={d.property.lessAmenities}
              />
            </div>
          </div>

          <aside className="lg:col-span-1">
            <div className="sticky top-24 bg-[var(--beige)] rounded-2xl p-8 space-y-5">
              <p className="text-sm tracking-[0.16em] uppercase text-[var(--charcoal)]">
                {d.property.knowTitle}
              </p>
              <dl className="text-sm text-[var(--charcoal)]">
                {[
                  [d.property.checkIn, d.property.checkInValue],
                  [d.property.checkOut, d.property.checkOutValue],
                  [d.property.minStay, t(d.property.nights, { n: property.minNights })],
                  [d.property.pets, d.property.petsValue],
                ].map(([k, v], idx, arr) => (
                  <div
                    key={k}
                    className={`flex justify-between gap-4 py-2.5 ${idx < arr.length - 1 ? "border-b border-[var(--border)]" : ""}`}
                  >
                    <dt className="text-[var(--charcoal)]/70">{k}</dt>
                    <dd className="font-normal">{v}</dd>
                  </div>
                ))}
              </dl>
              <BookingButton
                apartmentId={property.smoobuApartmentId}
                lang={locale}
                labels={d.booking}
                className="flex items-center justify-center gap-2 w-full py-3.5 bg-[var(--gold)] text-[var(--night)] text-xs tracking-widest uppercase hover:bg-[var(--gold-lt)] transition-colors"
              >
                {d.property.bookOnline}
              </BookingButton>
              <a
                href={WHATSAPP_URL}
                className="flex items-center justify-center gap-2 w-full py-3.5 bg-[var(--night)] text-white text-xs tracking-widest uppercase hover:bg-[var(--olive-lt)] transition-colors"
              >
                <MessageCircle size={15} />
                {d.property.whatsapp}
              </a>
              <p className="text-xs text-[var(--charcoal)]/60">{d.property.bookNote}</p>
            </div>
          </aside>
        </div>

        {/* Galleria a mosaico */}
        <div className="pb-16">
          <h3 className="mb-6 text-sm tracking-[0.16em] uppercase text-[var(--charcoal)]">
            {d.property.gallery}
          </h3>
          <PropertyGallery
            images={gallery}
            name={property.name}
            labels={d.galleryUi}
            coverImage={property.heroImage}
          />
        </div>

        {/* Video */}
        {property.video && (
          <div className="pb-16">
            <h3 className="mb-6 text-sm tracking-[0.16em] uppercase text-[var(--charcoal)]">
              {d.property.video}
            </h3>
            <video
              src={property.video.src}
              poster={property.video.poster}
              controls
              playsInline
              preload="none"
              className="w-full aspect-video bg-[var(--night)] rounded-2xl"
            />
          </div>
        )}

        {/* Dove si trova */}
        <div className="mb-16 bg-[var(--beige)] rounded-2xl p-8 md:p-10 flex flex-wrap items-center justify-between gap-6">
          <div className="space-y-2">
            <h3 className="text-sm tracking-[0.16em] uppercase text-[var(--charcoal)]">
              {d.property.where}
            </h3>
            <p className="text-[var(--charcoal)]/80 flex items-center gap-2">
              <MapPin size={15} />
              {property.address}
            </p>
          </div>
          <a
            href={
              property.mapsUrl ??
              `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(property.address)}`
            }
            target="_blank"
            rel="noopener noreferrer"
            className="border border-[var(--night)] text-[var(--night)] rounded-full px-6 py-3 text-xs tracking-[0.16em] uppercase hover:bg-[var(--night)] hover:text-white transition-colors"
          >
            {d.property.openMaps}
          </a>
        </div>

        <p className="text-xs text-[var(--charcoal)]/50 pb-6">
          {t(d.property.cinLine, { cin: property.cin, owner: property.owner })}
        </p>

        {/* Ritorno all'elenco */}
        <div className="pb-16 border-t border-[var(--border)] pt-10">
          <Link
            href={backHref}
            className="flex items-center gap-2 text-sm text-[var(--charcoal)]/60 hover:text-[var(--charcoal)] transition-colors"
          >
            <ArrowLeft size={14} />
            {backLabel}
          </Link>
        </div>
      </div>
    </div>
  );
}
