"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  CONSENT_EVENT,
  CONSENT_KEY,
  CONSENT_MAX_AGE_DAYS,
  TRACKING,
} from "@/lib/tracking";

/** Scelta dell'utente per categoria. I cookie tecnici sono sempre attivi. */
type Consent = { stats: boolean; marketing: boolean };

type Labels = {
  title: string;
  text: string;
  accept: string;
  reject: string;
  customize: string;
  save: string;
  policy: string;
  close: string;
  closeOnly: string;
  necessaryTitle: string;
  necessaryDesc: string;
  statsTitle: string;
  statsDesc: string;
  marketingTitle: string;
  marketingDesc: string;
};

const HAS_STATS = Boolean(TRACKING.gaId);
const HAS_MARKETING = Boolean(TRACKING.googleAdsId || TRACKING.metaPixelId);
const NONE: Consent = { stats: false, marketing: false };

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    fbq?: ((...args: unknown[]) => void) & { callMethod?: unknown; queue?: unknown[] };
    _fbq?: unknown;
  }
}

function saveConsent(c: Consent) {
  try {
    window.localStorage.setItem(
      CONSENT_KEY,
      JSON.stringify({ s: c.stats, m: c.marketing, t: Date.now() }),
    );
  } catch {
    /* storage non disponibile: il banner ricomparirà alla prossima visita */
  }
}

function readConsent(): Consent | null {
  try {
    const raw = window.localStorage.getItem(CONSENT_KEY);
    if (!raw) return null;
    // Formato precedente ("all" | "necessary", senza data): lo converto.
    if (raw === "all" || raw === "necessary") {
      const c = { stats: raw === "all", marketing: raw === "all" };
      saveConsent(c);
      return c;
    }
    const v = JSON.parse(raw) as { s?: unknown; m?: unknown; t?: unknown };
    if (typeof v.t !== "number") return null;
    if (Date.now() - v.t > CONSENT_MAX_AGE_DAYS * 86_400_000) return null;
    return { stats: v.s === true, marketing: v.m === true };
  } catch {
    return null;
  }
}

let googleLoaded = false;
let metaLoaded = false;

/** Stato del consenso nel formato di Google Consent Mode v2. */
function googleConsent(c: Consent) {
  const ads = c.marketing ? "granted" : "denied";
  return {
    analytics_storage: c.stats ? "granted" : "denied",
    ad_storage: ads,
    ad_user_data: ads,
    ad_personalization: ads,
  };
}

/** Carica solo gli strumenti delle categorie accettate. */
function loadTrackers(c: Consent) {
  const { gaId, googleAdsId, metaPixelId } = TRACKING;

  const wantGa = c.stats && Boolean(gaId);
  const wantAds = c.marketing && Boolean(googleAdsId);
  if (googleLoaded) {
    window.gtag?.("consent", "update", googleConsent(c));
  } else if (wantGa || wantAds) {
    googleLoaded = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function gtag() {
      // eslint-disable-next-line prefer-rest-params
      window.dataLayer!.push(arguments);
    };
    window.gtag("consent", "default", googleConsent(c));
    window.gtag("js", new Date());
    if (wantGa) window.gtag("config", gaId);
    if (wantAds) window.gtag("config", googleAdsId);
    const s = document.createElement("script");
    s.async = true;
    s.src = `https://www.googletagmanager.com/gtag/js?id=${wantGa ? gaId : googleAdsId}`;
    document.head.appendChild(s);
  }

  if (!metaLoaded && c.marketing && metaPixelId) {
    metaLoaded = true;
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

function CategoryRow({
  title,
  desc,
  checked,
  disabled,
  onChange,
}: {
  title: string;
  desc: string;
  checked: boolean;
  disabled?: boolean;
  onChange?: (v: boolean) => void;
}) {
  return (
    <label className="flex items-start gap-3 text-sm leading-relaxed">
      <input
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange?.(e.target.checked)}
        className="mt-1 h-4 w-4 shrink-0 accent-[var(--charcoal)]"
      />
      <span>
        <strong className="font-medium">{title}</strong>
        <span className="block text-[var(--charcoal)]/70">{desc}</span>
      </span>
    </label>
  );
}

export function CookieConsent({
  labels,
  policyHref,
}: {
  labels: Labels;
  policyHref: string;
}) {
  const [open, setOpen] = useState(false);
  const [custom, setCustom] = useState(false);
  const [hasChoice, setHasChoice] = useState(false);
  const [stats, setStats] = useState(false);
  const [marketing, setMarketing] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const c = readConsent();
    if (c) {
      setHasChoice(true);
      loadTrackers(c);
    } else {
      setOpen(true);
    }
    // Riapertura dal link "Preferenze cookie": mostra subito le categorie.
    const reopen = () => {
      const cur = readConsent();
      setHasChoice(cur !== null);
      setStats(cur?.stats ?? false);
      setMarketing(cur?.marketing ?? false);
      setCustom(true);
      setOpen(true);
    };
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
    if (metaLoaded && window.fbq) window.fbq("track", "PageView");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  const choose = (next: Consent) => {
    const before = readConsent();
    saveConsent(next);
    setHasChoice(true);
    setOpen(false);
    setCustom(false);
    // Revoca di una categoria già caricata: ricarica per scaricare gli script.
    const revoked =
      (googleLoaded && before?.stats === true && !next.stats) ||
      (metaLoaded && before?.marketing === true && !next.marketing);
    if (revoked) {
      window.location.reload();
      return;
    }
    loadTrackers(next);
  };

  // La X equivale a un rifiuto solo se non c'è ancora una scelta salvata.
  const close = () => {
    if (hasChoice) {
      setOpen(false);
      setCustom(false);
    } else {
      choose(NONE);
    }
  };

  if (!open) return null;

  const btn =
    "flex-1 md:flex-none px-5 py-2.5 text-xs tracking-widest uppercase border border-[var(--charcoal)] transition-colors";
  // "Solo necessari" e "Accetta tutti" hanno lo stesso peso visivo.
  const btnSolid = `${btn} bg-[var(--night)] text-white border-[var(--night)] hover:bg-[var(--olive-lt)] hover:border-[var(--olive-lt)]`;
  const btnOutline = `${btn} hover:bg-[var(--charcoal)] hover:text-white`;

  return (
    <div
      role="dialog"
      aria-label={labels.title}
      className="fixed inset-x-0 bottom-0 z-[60] p-4 md:p-6"
    >
      <div className="relative mx-auto max-w-4xl max-h-[85vh] overflow-auto bg-[var(--beige)] text-[var(--charcoal)] shadow-xl border border-[var(--border)] p-5 md:p-6">
        <button
          type="button"
          onClick={close}
          aria-label={hasChoice ? labels.closeOnly : labels.close}
          className="absolute top-2 right-3 text-lg leading-none text-[var(--charcoal)]/50 hover:text-[var(--charcoal)]"
        >
          ×
        </button>
        <p className="text-sm leading-relaxed text-[var(--charcoal)]/80 pr-6">
          {labels.text}{" "}
          <Link href={policyHref} className="underline underline-offset-4">
            {labels.policy}
          </Link>
        </p>
        {custom && (
          <fieldset className="mt-4 space-y-3 border-t border-[var(--border)] pt-4">
            <legend className="sr-only">{labels.customize}</legend>
            <CategoryRow
              title={labels.necessaryTitle}
              desc={labels.necessaryDesc}
              checked
              disabled
            />
            {HAS_STATS && (
              <CategoryRow
                title={labels.statsTitle}
                desc={labels.statsDesc}
                checked={stats}
                onChange={setStats}
              />
            )}
            {HAS_MARKETING && (
              <CategoryRow
                title={labels.marketingTitle}
                desc={labels.marketingDesc}
                checked={marketing}
                onChange={setMarketing}
              />
            )}
          </fieldset>
        )}
        <div className="mt-4 flex flex-wrap gap-3 md:justify-end">
          {custom ? (
            <button
              type="button"
              onClick={() =>
                choose({
                  stats: HAS_STATS && stats,
                  marketing: HAS_MARKETING && marketing,
                })
              }
              className={btnOutline}
            >
              {labels.save}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setCustom(true)}
              className={btnOutline}
            >
              {labels.customize}
            </button>
          )}
          <button type="button" onClick={() => choose(NONE)} className={btnSolid}>
            {labels.reject}
          </button>
          <button
            type="button"
            onClick={() => choose({ stats: HAS_STATS, marketing: HAS_MARKETING })}
            className={btnSolid}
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
