import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';

const esc = (s: string) => s.replace(/\\/g, '\\\\').replace(/;/g, '\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
const day = (d: Date) => d.toISOString().slice(0, 10).replace(/-/g, '');
const nextDay = (d: Date) => new Date(d.getTime() + 86_400_000);
// Zeilen nach RFC 5545 auf 75 Oktette falten (vereinfacht über Zeichen)
const fold = (line: string) => line.match(/.{1,73}/gu)!.join('\r\n ');

export const GET: APIRoute = async ({ site }) => {
  const events = await getCollection('events');
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Freifunk//Reclaim your Internet//DE',
    'CALSCALE:GREGORIAN',
    'X-WR-CALNAME:25 Jahre Freifunk',
    ...events.flatMap((e) => {
      const d = e.data;
      const desc = [d.dateNote && `Termin: ${d.dateNote}`, d.community, e.body?.trim()].filter(Boolean).join('\n');
      return [
        'BEGIN:VEVENT',
        `UID:${e.id}@reclaim-your-internet.freifunk`,
        `DTSTAMP:${stamp}`,
        `DTSTART;VALUE=DATE:${day(d.start)}`,
        `DTEND;VALUE=DATE:${day(nextDay(d.end ?? d.start))}`,
        `SUMMARY:${esc(d.title)}`,
        `LOCATION:${esc(d.location)}`,
        ...(desc ? [`DESCRIPTION:${esc(desc)}`] : []),
        ...(d.url ? [`URL:${d.url}`] : []),
        'END:VEVENT',
      ];
    }),
    'END:VCALENDAR',
  ];
  return new Response(lines.map(fold).join('\r\n') + '\r\n', {
    headers: { 'Content-Type': 'text/calendar; charset=utf-8' },
  });
};
