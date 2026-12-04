/**
 * Consent Mode v2 und nachgeladenes GA4 (R8.1, R8.2, R8.3).
 * Wird nur eingebunden, wenn PUBLIC_GA_ID gesetzt ist (siehe ConsentBanner.astro).
 */
import { applyRevoke, clearDisable, type RevokeEnv } from './consent-revoke';

const STORAGE_KEY = 'consent-analytics';

type Decision = 'granted' | 'denied' | null;

declare global {
  interface Window {
    dataLayer: unknown[];
    gtag: (...args: unknown[]) => void;
    __openConsentBanner?: () => void;
  }
}

function readDecision(): Decision {
  try {
    const v = localStorage.getItem(STORAGE_KEY);
    return v === 'granted' || v === 'denied' ? v : null;
  } catch {
    return null; // Storage nicht verfügbar: wie "nicht entschieden"
  }
}

function writeDecision(value: 'granted' | 'denied'): void {
  try {
    localStorage.setItem(STORAGE_KEY, value);
  } catch {
    /* ignorieren: Entscheidung gilt nur für diese Seitenansicht */
  }
}

function setupGtag(): void {
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() {
    // gtag.js erwartet das arguments-Objekt, kein Array
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer.push(arguments);
  };
  window.gtag('consent', 'default', {
    analytics_storage: 'denied',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
  });
}

let loaded = false;
function loadGa(id: string): void {
  if (loaded) return;
  loaded = true;
  const s = document.createElement('script');
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
  document.head.appendChild(s);
  window.gtag('js', new Date());
  window.gtag('config', id);
}

function grant(id: string): void {
  clearDisable(id, window as unknown as Record<string, unknown>);
  window.gtag('consent', 'update', { analytics_storage: 'granted' });
  loadGa(id);
}

function init(): void {
  const banner = document.getElementById('consent-banner') as HTMLElement | null;
  if (!banner) return;
  const id = banner.dataset.gaId ?? '';
  if (!id) return;

  setupGtag();

  const accept = banner.querySelector<HTMLButtonElement>('[data-consent="accept"]');
  const decline = banner.querySelector<HTMLButtonElement>('[data-consent="decline"]');
  let opener: HTMLElement | null = null;

  const show = () => {
    opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    banner.hidden = false;
    accept?.focus();
  };
  const hide = () => {
    banner.hidden = true;
    if (opener && document.contains(opener)) opener.focus();
    opener = null;
  };

  accept?.addEventListener('click', () => {
    writeDecision('granted');
    grant(id);
    hide();
  });
  decline?.addEventListener('click', () => {
    writeDecision('denied');
    applyRevoke(id, {
      win: window as unknown as RevokeEnv['win'],
      doc: document,
      hostname: location.hostname,
    });
    hide();
  });
  banner.addEventListener('keydown', (e) => {
    // Escape schließt ohne Entscheidung (Default bleibt "denied")
    if (e.key === 'Escape' && !banner.hidden) hide();
  });

  window.__openConsentBanner = show;
  document.getElementById('cookie-settings')?.addEventListener('click', show);

  const decision = readDecision();
  if (decision === 'granted') {
    grant(id);
  } else if (decision === null) {
    // Nicht blockierend: kein Fokusraub beim Seitenaufbau
    banner.hidden = false;
  }
}

/** Öffnet den Banner erneut (Footer-Link „Cookie-Einstellungen“, R8.3). */
export function openConsentBanner(): void {
  window.__openConsentBanner?.();
}

init();
