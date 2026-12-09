"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Users } from "lucide-react";
import { BookingModal, type BookingLabels } from "@/components/booking-button";
import { t, type Locale } from "@/i18n/config";

export type PrenotaHome = {
  slug: string;
  name: string;
  location: string;
  subtitle: string;
  image: string;
  guests: number;
  priceFrom?: number;
  apartmentId?: string;
  href: string;
  cin: string;
};

type Labels = {
  eyebrow: string;
  title: string;
  body: string;
  choose: string;
  details: string;
  guests: string;
  priceFrom: string;
  perNight: string;
  prev: string;
  next: string;
  listLabel: string;
};

export function PrenotaCarousel({
  lang,
  homes,
  labels,
  bookingLabels,
}: {
  lang: Locale;
  homes: PrenotaHome[];
  labels: Labels;
  bookingLabels: BookingLabels;
}) {
  const track = useRef<HTMLUListElement>(null);
  const [selected, setSelected] = useState<PrenotaHome | null>(null);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);

  // Link diretti tipo /prenota?apt=1894199 aprono subito il modulo di quella casa.
  useEffect(() => {
    const apt = new URLSearchParams(window.location.search).get("apt");
    const home = apt ? homes.find((h) => h.apartmentId === apt) : undefined;
    if (home) setSelected(home);
  }, [homes]);

  const updateEdges = () => {
    const el = track.current;
    if (!el) return;
    setAtStart(el.scrollLeft <= 4);
    setAtEnd(el.scrollLeft + el.clientWidth >= el.scrollWidth - 4);
  };

  useEffect(() => {
    updateEdges();
    window.addEventListener("resize", updateEdges);
    return () => window.removeEventListener("resize", updateEdges);
  }, []);

  const scrollByCard = (dir: 1 | -1) => {
    const el = track.current;
    if (!el) return;
    const card = el.querySelector("li");
    const step = card ? card.getBoundingClientRect().width + 24 : el.clientWidth * 0.8;
    el.scrollBy({ left: dir * step, behavior: "smooth" });
  };

  return (
    <div className="pt-28 pb-20">
      <div className="max-w-6xl mx-auto px-6 flex flex-wrap items-end justify-between gap-6 mb-10">
        <div className="max-w-2xl">
          <p className="text-xs tracking-[0.3em] uppercase text-[var(--gold-dk)] mb-3">
            {labels.eyebrow}
          </p>
          <h1 className="font-serif text-4xl md:text-5xl font-light text-[var(--charcoal)]">
            {labels.title}
          </h1>
          <p className="mt-4 text-[var(--charcoal)]/70 leading-relaxed">{labels.body}</p>
        </div>
        <div className="hidden md:flex gap-3">
          <button
            type="button"
            onClick={() => scrollByCard(-1)}
            disabled={atStart}
            aria-label={labels.prev}
            className="w-12 h-12 flex items-center justify-center rounded-full border border-[var(--night)] text-[var(--night)] hover:bg-[var(--night)] hover:text-white transition-colors disabled:opacity-30 disabled:pointer-events-none"
          >
            <ChevronLeft size={20} />
          </button>
          <button
            type="button"
            onClick={() => scrollByCard(1)}
            disabled={atEnd}
            aria-label={labels.next}
            className="w-12 h-12 flex items-center justify-center rounded-full border border-[var(--night)] text-[var(--night)] hover:bg-[var(--night)] hover:text-white transition-colors disabled:opacity-30 disabled:pointer-events-none"
          >
            <ChevronRight size={20} />
          </button>
        </div>
      </div>

      <ul
        ref={track}
        onScroll={updateEdges}
        aria-label={labels.listLabel}
        className="flex gap-6 overflow-x-auto snap-x snap-mandatory scroll-smooth px-6 md:px-[max(1.5rem,calc((100vw_-_72rem)/2_+_1.5rem))] pb-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {homes.map((home) => (
          <li
            key={home.slug}
            className="snap-start shrink-0 w-[85vw] sm:w-[60vw] md:w-[420px] flex flex-col bg-[var(--beige)]"
          >
            <button
              type="button"
              onClick={() => setSelected(home)}
              className="relative block aspect-[4/5] overflow-hidden group"
              aria-label={`${labels.choose}: ${home.name}`}
            >
              <Image
                src={home.image}
                alt=""
                fill
                sizes="(max-width: 768px) 85vw, 420px"
                className="object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <span className="absolute inset-0 bg-gradient-to-t from-[rgba(22,34,25,0.85)] via-transparent to-transparent" />
              <span className="absolute left-0 right-0 bottom-0 p-6 text-left text-white">
                <span className="block text-[11px] tracking-[0.25em] uppercase text-[var(--gold)] mb-2">
                  {home.location}
                </span>
                <span className="block text-3xl font-light">{home.name}</span>
              </span>
            </button>
            <div className="p-6 flex flex-col gap-4 flex-1">
              <p className="text-sm text-[var(--charcoal)]/75 leading-relaxed">{home.subtitle}</p>
              <p className="text-[11px] text-[var(--charcoal)]/55">CIN {home.cin}</p>
              <div className="flex items-center justify-between gap-4 text-sm text-[var(--charcoal)]/80 mt-auto">
                <span className="flex items-center gap-2">
                  <Users size={14} />
                  {t(labels.guests, { n: home.guests })}
                </span>
                {home.priceFrom !== undefined && (
                  <span>
                    <strong className="text-lg font-medium text-[var(--charcoal)]">
                      {t(labels.priceFrom, { n: home.priceFrom })}
                    </strong>{" "}
                    {labels.perNight}
                  </span>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => setSelected(home)}
                  className="flex-1 py-3.5 px-5 bg-[var(--gold)] text-[var(--night)] text-xs tracking-widest uppercase hover:bg-[var(--gold-lt)] transition-colors"
                >
                  {labels.choose}
                </button>
                <Link
                  href={home.href}
                  className="text-xs tracking-widest uppercase text-[var(--charcoal)]/70 hover:text-[var(--charcoal)] underline-offset-4 hover:underline py-3"
                >
                  {labels.details}
                </Link>
              </div>
            </div>
          </li>
        ))}
      </ul>

      {selected && (
        <BookingModal
          key={selected.slug}
          apartmentId={selected.apartmentId}
          lang={lang}
          labels={{ ...bookingLabels, title: selected.name }}
          onClose={() => setSelected(null)}
        />
      )}
    </div>
  );
}
