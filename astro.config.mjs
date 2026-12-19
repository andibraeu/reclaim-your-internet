// @ts-check
import { defineConfig } from 'astro/config';

// SITE und BASE kommen aus der Umgebung, damit derselbe Code auf GitHub Pages
// (Unterpfad /reclaim-your-internet) und auf eigener Infrastruktur
// (eigene Domain, Pfad /) läuft. Siehe README.
// Ohne Schema (z. B. "reclaim.freifunk.net") wird https:// ergänzt.
const rawSite = (process.env.SITE ?? '').trim() || 'https://andibraeu.github.io';
const site = /^https?:\/\//.test(rawSite) ? rawSite : `https://${rawSite}`;

export default defineConfig({
  site,
  base: process.env.BASE ?? '/',
  trailingSlash: 'always',
});
