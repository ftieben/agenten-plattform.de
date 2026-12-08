/**
 * Analytics-Ereignisse des Konfigurators (R7.2).
 *
 * Senden nur, wenn die Einwilligung `granted` gespeichert ist und gtag existiert
 * (also PUBLIC_GA_ID gesetzt und consent.ts initialisiert). Sonst No-op ohne Fehler und ohne Netzwerk.
 * Es werden nur Format, Zielplattform, IaC-Werkzeug, Aktion und Anzahl gesendet.
 * Niemals Produktnamen, Freitext oder den URL-Hash.
 */
import type { Iac, Ziel } from './state';

const CONSENT_KEY = 'consent-analytics';

type GtagWindow = Window & { gtag?: (...args: unknown[]) => void };

function send(name: string, params: Record<string, string | number>): void {
  try {
    if (localStorage.getItem(CONSENT_KEY) !== 'granted') return;
    const gtag = (window as GtagWindow).gtag;
    if (typeof gtag !== 'function') return;
    gtag('event', name, params);
  } catch {
    /* Analytics darf den Konfigurator nie beeinträchtigen */
  }
}

let selectionSent = false;

/** Anzahl gewählter Produkte, höchstens einmal je Seitenaufruf. */
export function trackAuswahl(count: number): void {
  if (selectionSent || !Number.isFinite(count)) return;
  selectionSent = true;
  send('konfigurator_auswahl', { count: Math.max(0, Math.floor(count)) });
}

export function trackExport(format: 'svg' | 'png', count: number): void {
  send('konfigurator_export', { format });
  trackAuswahl(count);
}

export function trackPrompt(ziel: Ziel, iac: Iac, aktion: 'copy' | 'download', count: number): void {
  send('konfigurator_prompt', { ziel, iac, aktion });
  trackAuswahl(count);
}
