/**
 * Zentrale Site-Konfiguration (R7.1, R8.2).
 *
 * TODO(Platzhalter): Die mit PLATZHALTER markierten URLs sind offene Punkte
 * aus requirements.md und müssen vor Veröffentlichung ersetzt werden (Task 10.1).
 */

export interface SocialLink {
  label: string;
  url: string;
}

export const site = {
  name: 'agenten-plattform.de',
  url: 'https://agenten-plattform.de',
  lang: 'de',
  social: {
    // PLATZHALTER: tatsächliche Profil-URL eintragen
    github: { label: 'GitHub', url: 'https://github.com/ftieben' },
    // PLATZHALTER: tatsächliche Profil-URL eintragen
    linkedin: { label: 'LinkedIn', url: 'https://www.linkedin.com/in/florian-tieben-396988115/' },
    // PLATZHALTER: tatsächliche Profil-URL eintragen
    medium: { label: 'Medium', url: 'https://medium.com/@ftieben' },
    tieben: { label: 'tieben.biz', url: 'https://tieben.biz' },
  },
  /** Externe Verweise. `stackitGuru` ist inoffiziell und ein eigenes Angebot des Autors. */
  externe: {
    stackitGuru: {
      url: 'https://stackit.guru/',
      label: 'stackit.guru',
      beschreibung: 'Inoffizielle STACKIT-Tutorials und Anleitungen',
    },
  },
  /** GA4-Mess-ID, zur Build-Zeit aus PUBLIC_GA_ID. Leer = Banner und Skript entfallen. */
  gaId: (import.meta.env.PUBLIC_GA_ID ?? '').trim(),
} as const;

/** Social-Links in Anzeigereihenfolge (Header, Footer, Portfolio-Zeile). */
export const socialLinks: SocialLink[] = [
  site.social.github,
  site.social.linkedin,
  site.social.medium,
  site.social.tieben,
];

export type Site = typeof site;
