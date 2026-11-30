"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { CONSENT_EVENT, CONSENT_KEY, TRACKING } from "@/lib/tracking";

type Consent = "all" | "necessary";

type Labels = {
  text: string;
  accept: string;
  reject: string;
  policy: string;
  close: string;
};

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    fbq?: ((...args: unknown[]) => void) & { callMethod?: unknown; queue?: unknown[] };
    _fbq?: unknown;
  }
}

function readConsent(): Consent | null {
  try {
    const v = window.localStorage.getItem(CONSENT_KEY);
    return v === "all" || v === "necessary" ? v : null;
  } catch {
    return null;
  }
}

function saveConsent(v: Consent) {
  try {
    window.localStorage.setItem(CONSENT_KEY, v);
  } catch {
    /* storage non disponibile: il banner ricomparirà alla prossima visita */
  }
}

let loaded = false;

/** Carica Google (Analytics / Ads) e il pixel di Meta. Solo dopo il consenso. */
function loadTrackers() {
  if (loaded) return;
  loaded = true;
  const { gaId, googleAdsId, metaPixelId } = TRACKING;

  const googleId = gaId || googleAdsId;
  if (googleId) {
    const s = document.createElement("script");
    s.async = true;
    s.src = `https://www.googletagmanager.com/gtag/js?id=${googleId}`;
    document.head.appendChild(s);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function gtag() {
      // eslint-disable-next-line prefer-rest-params
      window.dataLayer!.push(arguments);
    };
    window.gtag("js", new Date());
    if (gaId) window.gtag("config", gaId, { anonymize_ip: true });
    if (googleAdsId) window.gtag("config", googleAdsId);
  }

  if (metaPixelId) {
    const fbq = function (...args: unknown[]) {
      if (fbq.callMethod) {
        (fbq.callMethod as (...a: unknown[]) => void)(...args);
      } else {
        fbq.queue!.push(args);
      }
    } as NonNullable<Window["fbq"]> & { push?: unknown; loaded?: boolean; version?: string };
    fbq.push = fbq;
    fbq.loaded = true;
    fbq.version = "2.0";
    fbq.queue = [];
    window.fbq = fbq;
    window._fbq = fbq;
    const s = document.createElement("script");
    s.async = true;
    s.src = "https://connect.facebook.net/en_US/fbevents.js";
    document.head.appendChild(s);
    window.fbq("init", metaPixelId);
    window.fbq("track", "PageView");
  }
}

export function CookieConsent({
  labels,
  policyHref,
}: {
  labels: Labels;
  policyHref: string;
}) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const c = readConsent();
    if (c === "all") loadTrackers();
    if (c === null) setOpen(true);
    const reopen = () => setOpen(true);
    window.addEventListener(CONSENT_EVENT, reopen);
    return () => window.removeEventListener(CONSENT_EVENT, reopen);
  }, []);

  // Pagine viste durante la navigazione interna (Meta; Google le rileva da solo).
  const [first, setFirst] = useState(true);
  useEffect(() => {
    if (first) {
      setFirst(false);
      return;
    }
    if (loaded && window.fbq) window.fbq("track", "PageView");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  const choose = (v: Consent) => {
    const before = readConsent();
    saveConsent(v);
    setOpen(false);
    if (v === "all") loadTrackers();
    // Revoca dopo un consenso già dato: ricarica per scaricare gli script.
    if (v === "necessary" && before === "all") window.location.reload();
  };

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-live="polite"
      aria-label="Cookie"
      className="fixed inset-x-0 bottom-0 z-[60] p-4 md:p-6"
    >
      <div className="relative mx-auto max-w-4xl bg-[var(--beige)] text-[var(--charcoal)] shadow-xl border border-[var(--border)] p-5 md:p-6 md:flex md:items-center md:gap-6">
        <button
          type="button"
          onClick={() => choose("necessary")}
          aria-label={labels.close}
          className="absolute top-2 right-3 text-lg leading-none text-[var(--charcoal)]/50 hover:text-[var(--charcoal)]"
        >
          ×
        </button>
        <p className="text-sm leading-relaxed text-[var(--charcoal)]/80 pr-4 md:flex-1">
          {labels.text}{" "}
          <Link href={policyHref} className="underline underline-offset-4">
            {labels.policy}
          </Link>
        </p>
        <div className="mt-4 flex gap-3 md:mt-0 md:shrink-0">
          <button
            type="button"
            onClick={() => choose("necessary")}
            className="flex-1 md:flex-none px-5 py-2.5 text-xs tracking-widest uppercase border border-[var(--charcoal)] hover:bg-[var(--charcoal)] hover:text-white transition-colors"
          >
            {labels.reject}
          </button>
          <button
            type="button"
            onClick={() => choose("all")}
            className="flex-1 md:flex-none px-5 py-2.5 text-xs tracking-widest uppercase bg-[var(--charcoal)] text-white border border-[var(--charcoal)] hover:bg-[var(--warm-brown)] transition-colors"
          >
            {labels.accept}
          </button>
        </div>
      </div>
    </div>
  );
}

/** Link nel footer per riaprire le preferenze. */
export function CookiePreferencesLink({ label }: { label: string }) {
  return (
    <a
      href="#"
      onClick={(e) => {
        e.preventDefault();
        window.dispatchEvent(new Event(CONSENT_EVENT));
      }}
    >
      {label}
    </a>
  );
}
