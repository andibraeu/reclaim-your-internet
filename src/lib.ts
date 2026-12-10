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

export const API_URL = 'https://api.freifunk.net/data/ffSummarizedDir.json';

const str = (v: unknown) => (typeof v === 'string' ? v.trim() : '');

/** Rohdaten der Freifunk-API (ffSummarizedDir.json) in Communities mit Diensten umwandeln */
export function parseApiDirectory(dir: Record<string, any>): ApiCommunity[] {
  return Object.entries(dir ?? {})
    .map(([id, c]) => ({
      id,
      name: str(c?.name) || id,
      url: str(c?.url),
      services: (Array.isArray(c?.services) ? c.services : [])
        .map((s: any) => ({
          name: str(s?.serviceName),
          description: str(s?.serviceDescription),
          externalUri: str(s?.externalUri),
          internalUri: str(s?.internalUri),
        }))
        .filter((s: ApiService) => s.name && (s.externalUri || s.internalUri)),
    }))
    .filter((c) => c.services.length > 0)
    .sort((a, b) => a.name.localeCompare(b.name, 'de'));
}

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]!);
const isWebLink = (u: string) => /^https?:\/\//i.test(u);

/** HTML für die API-Dienste; wird beim Build und im Browser gleich verwendet */
export function renderServiceGroups(groups: ServiceGroup[]): string {
  return groups
    .map((g) => {
      const heading = g.communities
        .map((c) => (isWebLink(c.url) ? `<a href="${esc(c.url)}">${esc(c.name)}</a>` : esc(c.name)))
        .join(', ');
      const items = g.services
        .map((s) => {
          const uri = s.externalUri || s.internalUri;
          const internal = !s.externalUri || isInternalOnly(uri);
          const name = isWebLink(uri) && !internal ? `<a href="${esc(uri)}">${esc(s.name)}</a>` : esc(s.name);
          return (
            `<li><strong>${name}</strong>` +
            (s.description ? ` – ${esc(s.description)}` : '') +
            (!isWebLink(uri) || internal ? `<span class="meta"> · <code>${esc(uri)}</code></span>` : '') +
            (internal ? '<span class="meta"> · nur im Freifunk-Netz erreichbar</span>' : '') +
            '</li>'
          );
        })
        .join('');
      return `<div class="service-group"><h3>${heading}</h3><ul class="service-list">${items}</ul></div>`;
    })
    .join('');
}
