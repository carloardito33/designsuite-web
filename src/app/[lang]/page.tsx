import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getProperty, localizeProperty, WHATSAPP_URL } from "@/lib/properties";
import { isLocale, localizedPath, t } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { pageAlternates } from "@/lib/seo";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  return { alternates: pageAlternates(lang, "/") };
}

const HERO = "/images/villa-crea/01-IMG_3955.jpg";
const DEST_SALENTO = "/images/villa-crea/12a-Piscina-giardino.jpg";
const DEST_MILANO = "/images/suite-porta-romana/11-Esterno%201.jpg";
const ORDER = ["villa-crea", "bosco-degli-ulivi", "suite-porta-romana", "suite-porta-romana-2"];

export default async function Home({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const d = getDictionary(lang);
  const h = d.home;

  const homes = ORDER.map((slug) => localizeProperty(getProperty(slug)!, lang));
  const minPrice = (region: "salento" | "milano") =>
    Math.min(...homes.filter((p) => p.region === region).map((p) => p.priceFrom));
  const prenota = localizedPath(lang, "/prenota");

  const heading = "text-3xl md:text-[34px] font-extralight tracking-[0.08em] uppercase text-[var(--charcoal)]";

  return (
    <>
      {/* Apertura con foto */}
      <section className="relative h-[100svh] min-h-[640px] flex items-end overflow-hidden bg-[var(--night)]">
        <Image src={HERO} alt="" fill priority sizes="100vw" className="object-cover" />
        <div className="absolute inset-0 bg-gradient-to-b from-[rgba(22,34,25,0.6)] via-[rgba(22,34,25,0.1)] to-[rgba(22,34,25,0.88)]" />
        <div className="relative w-full px-6 md:px-20 pb-14 md:pb-20 flex flex-wrap items-end justify-between gap-10">
          <div className="max-w-3xl flex flex-col gap-6">
            <p className="text-[11px] tracking-[0.28em] uppercase text-[var(--gold)]">{h.eyebrow}</p>
            <h1 className="text-[40px] md:text-7xl font-extralight tracking-[0.08em] uppercase leading-[1.05] text-white">
              {h.titleLine1}
              <br />
              {h.titleLine2}
            </h1>
            <p className="text-base md:text-lg text-white/90 max-w-xl leading-relaxed">{h.subtitle}</p>
            <div className="flex flex-wrap gap-3.5">
              <Link
                href={prenota}
                className="bg-[var(--gold)] text-[var(--night)] px-8 py-4 text-xs tracking-[0.16em] uppercase hover:bg-[var(--gold-lt)] transition-colors"
              >
                {h.ctaBook}
              </Link>
              <a
                href="#residenze"
                className="border border-white/80 text-white px-8 py-4 text-xs tracking-[0.16em] uppercase hover:bg-white hover:text-[var(--night)] transition-colors"
              >
                {h.ctaDiscover}
              </a>
            </div>
          </div>
          <div className="border-l border-[var(--gold)] pl-5 text-white">
            <p className="text-4xl font-extralight">{h.rating}</p>
            <p className="text-sm text-white/85 leading-relaxed">
              {h.ratingNote}
              <br />
              {h.ratingBadges}
            </p>
          </div>
        </div>
      </section>

      {/* Destinazioni */}
      <section className="px-6 md:px-20 pt-20 md:pt-24 max-w-[1440px] mx-auto">
        <div className="flex flex-wrap items-end justify-between gap-6 mb-9">
          <h2 className={heading}>{h.destTitle}</h2>
          <p className="max-w-md text-[var(--charcoal)]/75">{h.destBody}</p>
        </div>
        <div className="grid md:grid-cols-2 gap-6">
          {[
            { id: "salento", name: "Salento", img: DEST_SALENTO, label: t(h.destSalento, { p: minPrice("salento") }) },
            { id: "milano", name: lang === "it" ? "Milano" : "Milan", img: DEST_MILANO, label: t(h.destMilano, { p: minPrice("milano") }) },
          ].map((dest) => (
            <a
              key={dest.id}
              id={dest.id}
              href={localizedPath(lang, `/${dest.id}`)}
              className="relative h-[340px] md:h-[460px] rounded-[20px] overflow-hidden flex items-end group scroll-mt-24"
            >
              <Image
                src={dest.img}
                alt=""
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <span className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-[rgba(22,34,25,0.85)]" />
              <span className="relative p-8 flex flex-col gap-1.5 text-white">
                <span className="text-[11px] tracking-[0.28em] uppercase text-[var(--gold)]">{dest.label}</span>
                <span className="text-4xl md:text-[44px] font-extralight tracking-[0.08em] uppercase leading-tight">
                  {dest.name}
                </span>
              </span>
            </a>
          ))}
        </div>
      </section>

      {/* Le residenze */}
      <section id="residenze" className="px-6 md:px-20 pt-20 md:pt-24 max-w-[1440px] mx-auto scroll-mt-20">
        <h2 className={`${heading} mb-9`}>{h.resTitle}</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-5 gap-y-12">
          {homes.map((p, idx) => {
            const firstOfRegion = homes.findIndex((x) => x.region === p.region) === idx;
            const highlight = p.highlights[0] ? p.amenities[p.highlights[0].i] : undefined;
            return (
              <Link
                key={p.slug}
                id={firstOfRegion ? `case-${p.region}` : undefined}
                href={localizedPath(lang, `/${p.region}/${p.slug}`)}
                className="flex flex-col gap-3 group scroll-mt-24"
              >
                <span className="relative block aspect-[4/5] rounded-2xl overflow-hidden bg-[var(--ivory)]">
                  <Image
                    src={p.cardImage}
                    alt={p.name}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </span>
                <span className="text-[11px] tracking-[0.24em] uppercase text-[var(--gold-dk)] mt-1">
                  {p.location}
                </span>
                <span className="text-2xl font-light tracking-[0.04em] text-[var(--charcoal)]">{p.name}</span>
                <span className="text-sm text-[var(--charcoal)]/75">
                  {t(h.guests, { n: p.guests })} ·{" "}
                  {p.bedrooms === 1 ? h.bedroomOne : t(h.bedroomMany, { n: p.bedrooms })}
                  {highlight ? ` · ${highlight}` : ""}
                </span>
                <span className="text-sm text-[var(--charcoal)]">
                  <strong className="text-lg font-normal">{t(d.card.priceFrom, { n: p.priceFrom })}</strong>{" "}
                  {d.card.perNight}
                </span>
                <span className="text-[11px] text-[var(--charcoal)]/55">CIN {p.cin}</span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Perché prenotare con noi */}
      <section className="mt-20 md:mt-24 bg-[var(--beige)]">
        <div className="px-6 md:px-20 py-16 md:py-20 max-w-[1440px] mx-auto">
          <h2 className={`${heading} mb-10`}>{h.whyTitle}</h2>
          <div className="grid md:grid-cols-3 gap-10">
            {h.why.map((item) => (
              <div key={item.title} className="border-t border-[var(--night)] pt-5 flex flex-col gap-2.5">
                <p className="text-xl font-normal text-[var(--charcoal)]">{item.title}</p>
                <p className="text-[var(--charcoal)]/80 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Chiusura */}
      <section className="bg-[var(--night)] text-white">
        <div className="px-6 md:px-20 py-16 md:py-[72px] max-w-[1440px] mx-auto flex flex-wrap items-center justify-between gap-8">
          <div className="flex flex-col gap-2.5">
            <h2 className="text-3xl md:text-[34px] font-extralight tracking-[0.08em] uppercase">{h.ctaTitle}</h2>
            <p className="text-white/85">{h.ctaBody}</p>
          </div>
          <div className="flex flex-wrap gap-3.5">
            <Link
              href={prenota}
              className="bg-[var(--gold)] text-[var(--night)] px-8 py-4 text-xs tracking-[0.16em] uppercase hover:bg-[var(--gold-lt)] transition-colors"
            >
              {h.ctaBook}
            </Link>
            <a
              href={WHATSAPP_URL}
              className="border border-white/80 text-white px-8 py-4 text-xs tracking-[0.16em] uppercase hover:bg-white hover:text-[var(--night)] transition-colors"
            >
              {h.whatsapp}
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
