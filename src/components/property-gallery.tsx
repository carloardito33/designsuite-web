"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, LayoutGrid, X } from "lucide-react";
import { t } from "@/i18n/config";
import { OPEN_GALLERY_EVENT } from "./property-extras";

const AUTOPLAY_MS = 3500;
const FADE_MS = 700;

export type GalleryLabels = {
  photoAlt: string;
  prevPhotoAlt: string;
  dialogLabel: string;
  closeGallery: string;
  prevPhoto: string;
  nextPhoto: string;
  showAll: string;
  more: string;
};

export function PropertyGallery({
  images,
  name,
  labels,
  coverImage,
}: {
  images: string[];
  name: string;
  labels: GalleryLabels;
  /** Foto di apertura della pagina: non la ripeto come foto grande del mosaico. */
  coverImage?: string;
}) {
  const norm = (u: string) => decodeURIComponent(u);
  const mosaic = images
    .map((src, i) => ({ src, i }))
    .filter(({ src }) => !coverImage || norm(src) !== norm(coverImage))
    .slice(0, 5);
  const remaining = images.length - mosaic.length;

  const [index, setIndex] = useState<number | null>(null);
  // previous frame held during crossfade so the outgoing image stays visible
  const [outgoing, setOutgoing] = useState<{ src: string; key: number } | null>(
    null,
  );
  const fadeTimer = useRef<number | null>(null);

  const transitionTo = useCallback(
    (next: number) => {
      setIndex((curr) => {
        if (curr === null) return next;
        setOutgoing({ src: images[curr], key: Date.now() });
        return next;
      });
    },
    [images],
  );

  const close = useCallback(() => {
    setIndex(null);
    setOutgoing(null);
  }, []);
  const next = useCallback(() => {
    setIndex((i) => {
      if (i === null) return null;
      setOutgoing({ src: images[i], key: Date.now() });
      return (i + 1) % images.length;
    });
  }, [images]);
  const prev = useCallback(() => {
    setIndex((i) => {
      if (i === null) return null;
      setOutgoing({ src: images[i], key: Date.now() });
      return (i - 1 + images.length) % images.length;
    });
  }, [images]);

  // remove outgoing once fade completes
  useEffect(() => {
    if (!outgoing) return;
    if (fadeTimer.current) window.clearTimeout(fadeTimer.current);
    fadeTimer.current = window.setTimeout(() => setOutgoing(null), FADE_MS);
    return () => {
      if (fadeTimer.current) window.clearTimeout(fadeTimer.current);
    };
  }, [outgoing]);

  // apertura dalla scheda (pulsante "Vedi le foto" nell'immagine di apertura)
  useEffect(() => {
    const open = () => transitionTo(0);
    window.addEventListener(OPEN_GALLERY_EVENT, open);
    return () => window.removeEventListener(OPEN_GALLERY_EVENT, open);
  }, [transitionTo]);

  // keyboard + body scroll lock
  useEffect(() => {
    if (index === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      else if (e.key === "ArrowRight") next();
      else if (e.key === "ArrowLeft") prev();
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [index, close, next, prev]);

  // autoplay, restarted on each index change
  useEffect(() => {
    if (index === null) return;
    const id = window.setInterval(next, AUTOPLAY_MS);
    return () => window.clearInterval(id);
  }, [index, next]);

  return (
    <>
      {/* Mosaico: una foto grande e quattro piccole; l'ultima apre tutte le foto. */}
      <div className="grid grid-cols-2 md:grid-cols-4 md:grid-rows-2 gap-2 md:gap-2.5 rounded-2xl overflow-hidden md:h-[520px]">
        {mosaic.map(({ src, i }, pos) => {
          const isLast = pos === mosaic.length - 1 && remaining > 0;
          return (
            <button
              type="button"
              key={src}
              onClick={() => transitionTo(i)}
              className={`relative overflow-hidden bg-[var(--ivory)] cursor-pointer group block ${
                pos === 0
                  ? "col-span-2 aspect-[4/3] md:aspect-auto md:row-span-2"
                  : "aspect-square md:aspect-auto"
              }`}
            >
              <Image
                src={src}
                alt={t(labels.photoAlt, { name, n: i + 1 })}
                fill
                priority={pos === 0}
                sizes={pos === 0 ? "(max-width: 768px) 100vw, 50vw" : "(max-width: 768px) 50vw, 25vw"}
                className="object-cover transition-transform duration-500 group-hover:scale-105"
              />
              {isLast && (
                <span className="absolute inset-0 flex items-center justify-center bg-[rgba(22,34,25,0.55)] text-white text-lg md:text-xl font-light tracking-wider">
                  {t(labels.more, { n: remaining })}
                </span>
              )}
            </button>
          );
        })}
      </div>
      {images.length > mosaic.length && (
        <div className="flex justify-end mt-5">
          <button
            type="button"
            onClick={() => transitionTo(0)}
            className="flex items-center gap-2.5 border border-[var(--night)] text-[var(--night)] rounded-full px-6 py-3 text-xs tracking-[0.16em] uppercase hover:bg-[var(--night)] hover:text-white transition-colors"
          >
            <LayoutGrid size={15} />
            {t(labels.showAll, { n: images.length })}
          </button>
        </div>
      )}

      {index !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t(labels.dialogLabel, { name })}
          className="fixed inset-0 z-[200] bg-black/96"
          onClick={close}
        >
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div
              className="relative w-[86vw] h-[78vh] pointer-events-auto"
              onClick={(e) => e.stopPropagation()}
            >
              {outgoing && (
                <FadeOutImage
                  key={outgoing.key}
                  src={outgoing.src}
                  alt={t(labels.prevPhotoAlt, { name })}
                />
              )}
              <FadeInImage
                key={`in-${index}`}
                src={images[index]}
                alt={t(labels.photoAlt, { name, n: index + 1 })}
              />
            </div>
          </div>

          <button
            type="button"
            aria-label={labels.closeGallery}
            onClick={(e) => {
              e.stopPropagation();
              close();
            }}
            className="absolute top-5 right-5 md:top-7 md:right-7 z-10 text-white/85 hover:text-white p-2"
          >
            <X size={28} strokeWidth={1.5} />
          </button>

          <button
            type="button"
            aria-label={labels.prevPhoto}
            onClick={(e) => {
              e.stopPropagation();
              prev();
            }}
            className="absolute left-3 md:left-6 top-1/2 -translate-y-1/2 z-10 text-white/75 hover:text-white p-3"
          >
            <ChevronLeft size={36} strokeWidth={1.4} />
          </button>

          <button
            type="button"
            aria-label={labels.nextPhoto}
            onClick={(e) => {
              e.stopPropagation();
              next();
            }}
            className="absolute right-3 md:right-6 top-1/2 -translate-y-1/2 z-10 text-white/75 hover:text-white p-3"
          >
            <ChevronRight size={36} strokeWidth={1.4} />
          </button>

          <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-10 text-white/65 text-[11px] tracking-[0.24em] uppercase font-light pointer-events-none">
            {index + 1} / {images.length}
          </div>
        </div>
      )}
    </>
  );
}

function FadeInImage({ src, alt }: { src: string; alt: string }) {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const raf = requestAnimationFrame(() => setVisible(true));
    return () => cancelAnimationFrame(raf);
  }, []);
  return (
    <div
      className="absolute inset-0 transition-opacity ease-out"
      style={{
        opacity: visible ? 1 : 0,
        transitionDuration: `${FADE_MS}ms`,
      }}
    >
      <Image
        src={src}
        alt={alt}
        fill
        sizes="100vw"
        priority
        className="object-contain"
      />
    </div>
  );
}

function FadeOutImage({ src, alt }: { src: string; alt: string }) {
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    const raf = requestAnimationFrame(() => setVisible(false));
    return () => cancelAnimationFrame(raf);
  }, []);
  return (
    <div
      className="absolute inset-0 transition-opacity ease-out"
      style={{
        opacity: visible ? 1 : 0,
        transitionDuration: `${FADE_MS}ms`,
      }}
    >
      <Image src={src} alt={alt} fill sizes="100vw" className="object-contain" />
    </div>
  );
}
