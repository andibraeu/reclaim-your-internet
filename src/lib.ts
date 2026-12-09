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
