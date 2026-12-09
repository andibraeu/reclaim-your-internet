/** Pfad relativ zur Basis-URL der Seite, z. B. url('events/') */
export const url = (path = '') => `${import.meta.env.BASE_URL.replace(/\/$/, '')}/${path.replace(/^\//, '')}`;

const fmt = new Intl.DateTimeFormat('de-DE', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const fmtShort = new Intl.DateTimeFormat('de-DE', { day: 'numeric', month: 'long', timeZone: 'UTC' });

export function formatRange(start: Date, end?: Date, note?: string) {
  if (note) return note;
  if (!end || end.getTime() === start.getTime()) return fmt.format(start);
  return `${fmtShort.format(start)} bis ${fmt.format(end)}`;
}

export const TIMELINE_URL = 'https://andibraeu.github.io/ff-timeline/';
export const ARCHIVE_URL = 'https://archive.freifunk.net/';
export const FREIFUNK_URL = 'https://freifunk.net/';

export type ApiService = { name: string; description: string; externalUri: string; internalUri: string };
export type ApiCommunity = { id: string; name: string; url: string; services: ApiService[] };
export type ServiceGroup = { communities: { name: string; url: string }[]; services: ApiService[] };

/** Adresse vereinheitlichen, damit gleiche Dienste als gleich erkannt werden */
const normUri = (u: string) => u.trim().toLowerCase().replace(/^https?:\/\//, '').replace(/\/+$/, '');
const serviceKey = (s: ApiService) => normUri(s.externalUri || s.internalUri) || s.name.toLowerCase();

/**
 * Viele Communities tragen dieselben Dienste mehrfach ein, etwa weil eine
 * Community mehrere API-Dateien hat oder mehrere Communities sich Dienste
 * teilen. Communities mit identischer Dienste-Liste werden zusammengefasst,
 * doppelte Dienste innerhalb einer Community entfernt.
 */
export function groupApiServices(communities: ApiCommunity[]): ServiceGroup[] {
  const groups = new Map<string, ServiceGroup>();
  for (const c of communities) {
    const unique = new Map<string, ApiService>();
    for (const s of c.services) if (!unique.has(serviceKey(s))) unique.set(serviceKey(s), s);
    const key = [...unique.keys()].sort().join('|');
    const group = groups.get(key) ?? { communities: [], services: [...unique.values()] };
    if (!group.communities.some((x) => x.name === c.name)) group.communities.push({ name: c.name, url: c.url });
    groups.set(key, group);
  }
  return [...groups.values()].sort((a, b) => a.communities[0].name.localeCompare(b.communities[0].name, 'de'));
}

/** Adressen, die nur innerhalb von Freifunk funktionieren (private IPs, interne Namen wie knoten.ffhh) */
export function isInternalOnly(uri: string) {
  const host = uri.replace(/^[a-z]+:\/\//i, '').split(/[/:]/)[0].toLowerCase();
  if (/^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|fd[0-9a-f]{2}:)/.test(host)) return true;
  const tld = host.split('.').pop() ?? '';
  return host.includes('.') && /^ff[a-z]+$/.test(tld);
}
