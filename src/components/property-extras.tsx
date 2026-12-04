"use client";

import { useState } from "react";
import { Check, Images } from "lucide-react";

/** Evento che apre la galleria a tutto schermo dalla prima foto. */
export const OPEN_GALLERY_EVENT = "ds-open-gallery";

export function OpenGalleryButton({
  label,
  className,
}: {
  label: string;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new Event(OPEN_GALLERY_EVENT))}
      className={className}
    >
      <Images size={15} />
      {label}
    </button>
  );
}

/** Primo paragrafo sempre visibile, gli altri dietro "Leggi tutto". */
export function ReadMore({
  paragraphs,
  more,
  less,
}: {
  paragraphs: string[];
  more: string;
  less: string;
}) {
  const [open, setOpen] = useState(false);
  const shown = open ? paragraphs : paragraphs.slice(0, 1);
  return (
    <div className="space-y-4 text-[var(--charcoal)]/80 leading-relaxed">
      {shown.map((p, i) => (
        <p key={i}>{p}</p>
      ))}
      {paragraphs.length > 1 && (
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          className="text-xs tracking-[0.16em] uppercase text-[var(--charcoal)] underline underline-offset-4 hover:text-[var(--gold-dk)]"
        >
          {open ? less : more}
        </button>
      )}
    </div>
  );
}

/** Elenco completo di dotazioni e servizi, aperto a richiesta. */
export function ExpandableList({
  items,
  openLabel,
  closeLabel,
}: {
  items: string[];
  openLabel: string;
  closeLabel: string;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div className="space-y-4">
      {open && (
        <ul className="grid sm:grid-cols-2 gap-x-6 gap-y-2">
          {items.map((a) => (
            <li key={a} className="flex items-center gap-2.5 text-sm text-[var(--charcoal)]/80">
              <Check size={13} className="text-[var(--gold-dk)] shrink-0" />
              {a}
            </li>
          ))}
        </ul>
      )}
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="text-xs tracking-[0.16em] uppercase text-[var(--charcoal)] underline underline-offset-4 hover:text-[var(--gold-dk)]"
      >
        {open ? closeLabel : openLabel}
      </button>
    </div>
  );
}
