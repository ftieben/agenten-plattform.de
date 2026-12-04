/**
 * Reine Logik des Einwilligungs-Widerrufs (R8.3). Ohne DOM-Abhängigkeit testbar.
 */

export interface CookieJar {
  cookie: string;
}

export interface RevokeEnv {
  win: Record<string, unknown> & { gtag?: (...args: unknown[]) => void };
  doc: CookieJar;
  hostname: string;
}

/** Namen der GA4-Cookies: `_ga` und `_ga_<ID ohne "G-">`. */
export function gaCookieNames(id: string): string[] {
  const suffix = id.replace(/^G-/i, '');
  return ['_ga', `_ga_${suffix}`];
}

/** Host-Variante plus alle Eltern-Domains (mit führendem Punkt), z. B. a.b.de -> .a.b.de, .b.de. */
export function cookieDomains(hostname: string): Array<string | null> {
  const result: Array<string | null> = [null]; // null = Host-only-Cookie
  const isIp = /^[\d.]+$/.test(hostname) || hostname.includes(':');
  if (!hostname || isIp || !hostname.includes('.')) return result;
  const parts = hostname.split('.');
  for (let i = 0; i < parts.length - 1; i++) {
    result.push(`.${parts.slice(i).join('.')}`);
  }
  return result;
}

/** Löscht die GA-Cookies best-effort (Host- und Domain-Variante, Pfad "/"). */
export function expireGaCookies(id: string, doc: CookieJar, hostname: string): void {
  for (const name of gaCookieNames(id)) {
    for (const domain of cookieDomains(hostname)) {
      const d = domain ? `; domain=${domain}` : '';
      doc.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; max-age=0; path=/${d}`;
    }
  }
}

/** Widerruf: Consent auf "denied", ga-disable setzen, Cookies löschen. */
export function applyRevoke(id: string, env: RevokeEnv): void {
  env.win[`ga-disable-${id}`] = true;
  env.win.gtag?.('consent', 'update', {
    analytics_storage: 'denied',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
  });
  expireGaCookies(id, env.doc, env.hostname);
}

/** Zustimmung nach vorherigem Widerruf (gleiche Seitenansicht) hebt die Sperre wieder auf. */
export function clearDisable(id: string, win: Record<string, unknown>): void {
  win[`ga-disable-${id}`] = false;
}
