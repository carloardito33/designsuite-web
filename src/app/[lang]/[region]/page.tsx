import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, MapPin, Users } from "lucide-react";
import { BookingButton } from "@/components/booking-button";
import { localizeProperty, properties } from "@/lib/properties";
import { isLocale, localizedPath, locales, t, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { pageAlternates } from "@/lib/seo";

const REGIONS = ["salento", "milano"] as const;
type Region = (typeof REGIONS)[number];

/** Foto di apertura della pagina e foto del riquadro verso l'altra zona. */
const HERO: Record<Region, string> = {
  salento: "/images/villa-crea/05a-Vista-aerea-mare.jpg",
  milano: "/images/suite-porta-romana/11-Esterno%201.jpg",
};
const OTHER_IMG: Record<Region, string> = {
  salento: "/images/suite-porta-romana-2/06-Soggiorno%201.jpg",
  milano: "/images/villa-crea/12a-Piscina-giardino.jpg",
};

function isRegion(v: string): v is Region {
  return (REGIONS as readonly string[]).includes(v);
}

type Props = { params: Promise<{ lang: string; region: string }> };

export function generateStaticParams() {
  return locales.flatMap((lang) => REGIONS.map((region) => ({ lang, region })));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, region } = await params;
  if (!isLocale(lang) || !isRegion(region)) return {};
  const r = getDictionary(lang).regionPage[region];
  return {
    title: r.metaTitle,
    description: r.metaDescription,
    openGraph: { title: r.metaTitle, description: r.metaDescription, images: [HERO[region]] },
    alternates: pageAlternates(lang, `/${region}`),
  };
}

export default async function RegionPage({ params }: Props) {
  const { lang, region } = await params;
  if (!isLocale(lang) || !isRegion(region)) notFound();
  const locale: Locale = lang;
  const d = getDictionary(locale);
  const rp = d.regionPage;
  const r = rp[region];
  const other: Region = region === "salento" ? "milano" : "salento";
  const homes = properties
    .filter((p) => p.region === region)
    .map((p) => localizeProperty(p, locale));
  const minNights = Math.min(...homes.map((p) => p.minNights));

  return (
    <div className="pt-16">
      {/* Apertura */}
      <section className="relative h-[62vh] min-h-[440px] flex items-end bg-[var(--night)]">
        <Image src={HERO[region]} alt="" fill priority sizes="100vw" className="object-cover" />
        <div className="absolute inset-0 bg-gradient-to-b from-[rgba(22,34,25,0.35)] via-transparent to-[rgba(22,34,25,0.85)]" />
        <div className="relative w-full max-w-6xl mx-auto px-6 pb-12 flex flex-col gap-4 text-white">
          <p className="text-[11px] tracking-[0.28em] uppercase text-[var(--gold)]">{r.eyebrow}</p>
          <h1 className="text-5xl md:text-7xl font-extralight tracking-[0.08em] uppercase leading-none">
            {r.name}
          </h1>
          <p className="max-w-2xl text-white/90 leading-relaxed md:text-lg">{r.intro}</p>
        </div>
      </section>

      {/* Le case della zona */}
      <section className="max-w-6xl mx-auto px-6 py-16 md:py-20">
        <div className="grid md:grid-cols-2 gap-x-8 gap-y-14">
          {homes.map((p) => {
            const href = localizedPath(locale, `/${p.region}/${p.slug}`);
            const highlights = p.highlights.slice(0, 3).map(({ i }) => p.amenities[i]);
            return (
              <article key={p.slug} className="flex flex-col gap-4">
                <Link
                  href={href}
                  className="relative block aspect-[4/3] rounded-2xl overflow-hidden group bg-[var(--ivory)]"
                >
                  <Image
                    src={p.cardImage}
                    alt={p.name}
                    fill
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </Link>
                <p className="text-[11px] tracking-[0.24em] uppercase text-[var(--gold-dk)] flex items-center gap-2 mt-1">
                  <MapPin size={11} />
                  {p.location}
                </p>
                <h2 className="text-3xl font-light tracking-[0.04em] text-[var(--charcoal)]">
                  <Link href={href} className="hover:text-[var(--gold-dk)] transition-colors">
                    {p.name}
                  </Link>
                </h2>
                <p className="text-[var(--charcoal)]/80 leading-relaxed">{p.shortDescription}</p>
                <ul className="flex flex-wrap gap-2">
                  <li className="flex items-center gap-1.5 bg-[var(--beige)] rounded-full px-3.5 py-1.5 text-sm text-[var(--charcoal)]">
                    <Users size={13} />
                    {t(d.home.guests, { n: p.guests })}
                  </li>
                  {highlights.map((h) => (
                    <li
                      key={h}
                      className="bg-[var(--beige)] rounded-full px-3.5 py-1.5 text-sm text-[var(--charcoal)]"
                    >
                      {h}
                    </li>
                  ))}
                </ul>
                <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border)] mt-1 pt-4">
                  <p className="text-sm text-[var(--charcoal)]">
                    <strong className="text-2xl font-normal">
                      {t(d.card.priceFrom, { n: p.priceFrom })}
                    </strong>{" "}
                    {d.card.perNight}
                  </p>
                  <div className="flex flex-wrap gap-3">
                    <Link
                      href={href}
                      className="border border-[var(--night)] text-[var(--night)] px-6 py-3 text-xs tracking-[0.16em] uppercase hover:bg-[var(--night)] hover:text-white transition-colors"
                    >
                      {rp.discover}
                    </Link>
                    <BookingButton
                      apartmentId={p.smoobuApartmentId}
                      lang={locale}
                      labels={{ ...d.booking, title: p.name }}
                      className="bg-[var(--gold)] text-[var(--night)] px-6 py-3 text-xs tracking-[0.16em] uppercase hover:bg-[var(--gold-lt)] transition-colors"
                    >
                      {rp.book}
                    </BookingButton>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
        <p className="mt-10 text-sm text-[var(--charcoal)]/70">{t(rp.minStay, { n: minNights })}</p>
        <p className="mt-2 text-xs text-[var(--charcoal)]/55">
          {homes.map((p) => `${p.name}: CIN ${p.cin}`).join(" · ")}
        </p>
      </section>

      {/* L'altra destinazione */}
      <section className="max-w-6xl mx-auto px-6 pb-20">
        <Link
          href={localizedPath(locale, `/${other}`)}
          className="relative h-[260px] rounded-[20px] overflow-hidden flex items-end group"
        >
          <Image
            src={OTHER_IMG[region]}
            alt=""
            fill
            sizes="(max-width: 1200px) 100vw, 1152px"
            className="object-cover transition-transform duration-700 group-hover:scale-105"
          />
          <span className="absolute inset-0 bg-gradient-to-r from-[rgba(22,34,25,0.85)] to-[rgba(22,34,25,0.2)]" />
          <span className="relative p-8 md:p-10 flex items-center gap-4 text-white">
            <span className="text-2xl md:text-3xl font-extralight tracking-[0.06em] uppercase">
              {region === "salento" ? rp.alsoMilano : rp.alsoSalento}
            </span>
            <ArrowRight size={22} className="text-[var(--gold)] transition-transform group-hover:translate-x-1" />
          </span>
        </Link>
      </section>
    </div>
  );
}
