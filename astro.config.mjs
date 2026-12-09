// @ts-check
import { defineConfig } from 'astro/config';

// SITE und BASE kommen aus der Umgebung, damit derselbe Code auf GitHub Pages
// (Unterpfad /reclaim-your-internet) und später auf eigener Infrastruktur
// (eigene Domain, Pfad /) läuft. Siehe README.
export default defineConfig({
  site: process.env.SITE ?? 'https://andibraeu.github.io',
  base: process.env.BASE ?? '/reclaim-your-internet',
  trailingSlash: 'always',
});
