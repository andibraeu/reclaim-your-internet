// Holt die Dienste aller Communities aus der Freifunk-API und speichert sie
// in src/data/api-services.json. Schlägt der Abruf fehl, bleibt der zuletzt
// gespeicherte Stand erhalten, damit der Build nicht kaputtgeht.
import { writeFile } from 'node:fs/promises';

const SOURCE = process.env.FF_API_URL ?? 'https://api.freifunk.net/data/ffSummarizedDir.json';
const TARGET = new URL('../src/data/api-services.json', import.meta.url);

const str = (v) => (typeof v === 'string' ? v.trim() : '');

try {
  const res = await fetch(SOURCE, { signal: AbortSignal.timeout(30_000) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const dir = await res.json();

  const communities = Object.entries(dir)
    .map(([id, c]) => ({
      id,
      name: str(c?.name) || id,
      url: str(c?.url),
      services: (Array.isArray(c?.services) ? c.services : [])
        .map((s) => ({
          name: str(s?.serviceName),
          description: str(s?.serviceDescription),
          externalUri: str(s?.externalUri),
          internalUri: str(s?.internalUri),
        }))
        .filter((s) => s.name && (s.externalUri || s.internalUri)),
    }))
    .filter((c) => c.services.length > 0)
    .sort((a, b) => a.name.localeCompare(b.name, 'de'));

  if (communities.length === 0) throw new Error('keine Dienste in der Antwort');

  const data = { source: SOURCE, fetchedAt: new Date().toISOString(), communities };
  await writeFile(TARGET, JSON.stringify(data, null, 2) + '\n');
  console.log(`[services] ${communities.length} Communities mit Diensten aus der API geladen`);
} catch (err) {
  console.warn(`[services] API nicht erreichbar (${err.message}), nutze gespeicherten Stand`);
}
