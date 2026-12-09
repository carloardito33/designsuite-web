"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Users } from "lucide-react";
import { BookingModal, type BookingLabels } from "@/components/booking-button";
import { t, type Locale } from "@/i18n/config";
import type { PrenotaHome } from "./PrenotaCarousel";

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

/**
 * Le case sono impilate: una in primo piano, le vicine dietro, più piccole e
 * sfumate. Si cambia casa con le frecce, scorrendo col dito, con i tasti
 * freccia o cliccando una casa sullo sfondo.
 */
export function PrenotaStack({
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
  const [active, setActive] = useState(0);
  const [selected, setSelected] = useState<PrenotaHome | null>(null);
  const touchX = useRef<number | null>(null);
  const n = homes.length;

  // Link diretti tipo /prenota?apt=1894199 aprono subito il modulo di quella casa.
  useEffect(() => {
    const apt = new URLSearchParams(window.location.search).get("apt");
    const i = apt ? homes.findIndex((h) => h.apartmentId === apt) : -1;
    if (i >= 0) {
      setActive(i);
      setSelected(homes[i]);
    }
  }, [homes]);

  const go = (dir: 1 | -1) => setActive((a) => (a + dir + n) % n);

  /** Distanza circolare dalla casa in primo piano: 0, ±1, ±2... */
  const offset = (i: number) => {
    let d = i - active;
    if (d > n / 2) d -= n;
    if (d < -n / 2) d += n;
    return d;
  };

  const current = homes[active];

  return (
    <div className="pt-28 pb-20 overflow-hidden">
      <div className="max-w-6xl mx-auto px-6 text-center mb-10">
        <p className="text-xs tracking-[0.3em] uppercase text-[var(--gold-dk)] mb-3">
          {labels.eyebrow}
        </p>
        <h1 className="font-serif text-4xl md:text-5xl font-light text-[var(--charcoal)]">
          {labels.title}
        </h1>
        <p className="mt-4 text-[var(--charcoal)]/70 leading-relaxed max-w-2xl mx-auto">
          {labels.body}
        </p>
      </div>

      <div
        role="region"
        aria-roledescription="carousel"
        aria-label={labels.listLabel}
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") go(-1);
          if (e.key === "ArrowRight") go(1);
        }}
        onTouchStart={(e) => {
          touchX.current = e.touches[0].clientX;
        }}
        onTouchEnd={(e) => {
          if (touchX.current === null) return;
          const dx = e.changedTouches[0].clientX - touchX.current;
          if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
          touchX.current = null;
        }}
        className="relative mx-auto h-[min(340px,68vw)] max-w-6xl outline-none"
      >
        {homes.map((home, i) => {
          const d = offset(i);
          const abs = Math.abs(d);
          const hidden = abs > 1;
          return (
            <button
              key={home.slug}
              type="button"
              tabIndex={d === 0 ? 0 : -1}
              aria-hidden={hidden}
              aria-label={d === 0 ? `${labels.choose}: ${home.name}` : home.name}
              onClick={() => (d === 0 ? setSelected(home) : setActive(i))}
              style={{
                transform: `translateX(calc(-50% + ${d * 58}%)) scale(${1 - abs * 0.16})`,
                zIndex: 10 - abs,
                opacity: hidden ? 0 : 1,
                pointerEvents: hidden ? "none" : "auto",
              }}
              className="absolute top-0 left-1/2 w-[min(340px,68vw)] aspect-square overflow-hidden rounded-2xl shadow-2xl transition-all duration-500 ease-out origin-center"
            >
              <Image
                src={home.image}
                alt=""
                fill
                sizes="(max-width: 768px) 68vw, 340px"
                className={`object-cover transition-[filter] duration-500 ${d === 0 ? "" : "blur-[3px]"}`}
                priority={d === 0}
              />
              <span className="absolute inset-0 bg-gradient-to-t from-[rgba(22,34,25,0.88)] via-[rgba(22,34,25,0.1)] to-transparent" />
              <span
                className="absolute inset-0 bg-[rgba(22,34,25,0.35)] transition-opacity duration-500"
                style={{ opacity: d === 0 ? 0 : 1 }}
              />
              <span className="absolute left-0 right-0 bottom-0 p-6 text-left text-white">
                <span className="block text-[11px] tracking-[0.25em] uppercase text-[var(--gold)] mb-2">
                  {home.location}
                </span>
                <span className="block text-3xl font-light [text-shadow:0_1px_8px_rgba(22,34,25,0.6)]">{home.name}</span>
              </span>
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => go(-1)}
          aria-label={labels.prev}
          className="absolute left-2 md:left-6 top-1/2 -translate-y-1/2 z-20 w-12 h-12 flex items-center justify-center rounded-full bg-white/90 text-[var(--night)] shadow-md hover:bg-[var(--gold)] transition-colors"
        >
          <ChevronLeft size={22} />
        </button>
        <button
          type="button"
          onClick={() => go(1)}
          aria-label={labels.next}
          className="absolute right-2 md:right-6 top-1/2 -translate-y-1/2 z-20 w-12 h-12 flex items-center justify-center rounded-full bg-white/90 text-[var(--night)] shadow-md hover:bg-[var(--gold)] transition-colors"
        >
          <ChevronRight size={22} />
        </button>
      </div>

      <div className="flex justify-center gap-1 mt-6" aria-hidden="true">
        {homes.map((h, i) => (
          <button
            key={h.slug}
            type="button"
            tabIndex={-1}
            onClick={() => setActive(i)}
            className="p-2"
          >
            <span
              className={`block h-1.5 rounded-full transition-all duration-300 ${
                i === active ? "w-8 bg-[var(--night)]" : "w-3 bg-[var(--night)]/30"
              }`}
            />
          </button>
        ))}
      </div>

      <div
        aria-live="polite"
        className="max-w-xl mx-auto px-6 mt-6 text-center flex flex-col items-center gap-4"
      >
        <p className="text-[var(--charcoal)]/75 leading-relaxed">{current.subtitle}</p>
        <p className="text-[11px] text-[var(--charcoal)]/55 -mt-2">CIN {current.cin}</p>
        <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-2 text-sm text-[var(--charcoal)]/80">
          <span className="flex items-center gap-2">
            <Users size={14} />
            {t(labels.guests, { n: current.guests })}
          </span>
          {current.priceFrom !== undefined && (
            <span>
              <strong className="text-xl font-medium text-[var(--charcoal)]">
                {t(labels.priceFrom, { n: current.priceFrom })}
              </strong>{" "}
              {labels.perNight}
            </span>
          )}
        </div>
        <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
          <button
            type="button"
            onClick={() => setSelected(current)}
            className="py-3.5 px-8 bg-[var(--gold)] text-[var(--night)] text-xs tracking-widest uppercase hover:bg-[var(--gold-lt)] transition-colors"
          >
            {labels.choose}
          </button>
          <Link
            href={current.href}
            className="text-xs tracking-widest uppercase text-[var(--charcoal)]/70 hover:text-[var(--charcoal)] underline-offset-4 hover:underline py-3"
          >
            {labels.details}
          </Link>
        </div>
      </div>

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
