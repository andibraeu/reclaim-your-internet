# Reclaim your Internet – 25 Jahre Freifunk

Kampagnenwebsite für das Freifunk-Jubiläumsjahr 2027. Gebaut mit [Astro](https://astro.build/) als rein statische Seite.

Vorschau: https://andibraeu.github.io/reclaim-your-internet/

## Lokal starten

```sh
nvm use        # Node-Version aus .nvmrc
npm ci
npm run dev    # http://localhost:4321/reclaim-your-internet/
npm run build  # Ergebnis in dist/
```

## Event eintragen

Jedes Event ist eine Markdown-Datei in `src/content/events/`, z. B. `2027-05-wcw.md`:

```md
---
title: Wireless Community Weekend
start: 2027-05-01
end: 2027-05-03          # optional
dateNote: Anfang Mai     # optional, wenn der Termin noch nicht feststeht
location: Berlin
community: Freifunk Berlin   # optional
url: https://…               # optional
kind: community          # community | stand | vortrag | konferenz | sonstiges
highlight: true          # optional, siehe unten
---
Kurze Beschreibung.
```

**Highlights:** Mit `highlight: true` wird ein Event als Highlight markiert. Das nächste anstehende oder gerade laufende Highlight erscheint groß auf der Startseite. Ist es vorbei, rückt beim täglichen Rebuild automatisch das nächste nach. Gibt es keins, fällt der Block weg.

Das Schema steht in `src/content.config.ts`. Ein fehlerhafter Eintrag lässt den Build fehlschlagen, statt eine kaputte Seite zu erzeugen. Aus allen Events entsteht automatisch der Kalender-Feed `/events.ics`.

## Dienste („Was geht im Netz?“)

Die Seite `/dienste/` hat zwei Quellen:

- **Eigene Einträge** in `src/content/services/`, eine Markdown-Datei pro Beispiel. `scale` ist `gemeinsam` (Community-Server) oder `zuhause` (eigener Router/Rechner), dazu optional `community`, `url` und `order` für die Reihenfolge:

  ```md
  ---
  title: "Eigene Wetterstation"
  scale: zuhause
  community: "Freifunk Musterstadt"
  url: https://wetter.example.org/
  order: 20
  ---
  Kurze Beschreibung.
  ```

- **Die Freifunk-API**: Vor jedem Build holt `scripts/fetch-services.mjs` den `services`-Abschnitt aller Communities aus `https://api.freifunk.net/data/ffSummarizedDir.json` und schreibt ihn nach `src/data/api-services.json`. Ist die API nicht erreichbar oder leer, bleibt der gespeicherte Stand erhalten. Von Hand aktualisieren: `npm run fetch-services`.
- **Im Browser** lädt `/dienste/` die API-Daten zusätzlich live nach (wie die Timeline) und ersetzt damit den Stand vom Build. Klappt der Abruf nicht, etwa ohne CORS-Header auf api.freifunk.net, bleibt der Build-Stand stehen. Aufbereitung und HTML stecken in `src/lib.ts` und werden für Build und Browser gleich verwendet.

## Gestaltung

Farben, Schriften und Abstände stehen als CSS-Variablen in `src/styles/global.css`, angelehnt an freifunk.net. Das Artwork zum Logo kommt nach `public/` und ersetzt `favicon.svg` bzw. das Bild in `src/layouts/Base.astro`.

## Wartung

- **Renovate** (`renovate.json`) hält Abhängigkeiten aktuell: Astro-Pakete als Gruppe, Patch/Minor werden automatisch gemergt, wenn der Build grün ist, Major-Updates kommen als PR. Dafür muss die [Renovate-App](https://github.com/apps/renovate) für das Repo aktiviert sein.
- Versionen sind exakt gepinnt (`.npmrc`: `save-exact`), die Node-Version steht in `.nvmrc`.
- Jeder PR wird gebaut. Die Seite wird täglich neu gebaut, damit vergangene Events von der Startseite verschwinden.

## Hosting

Aktuell GitHub Pages (`.github/workflows/build.yml`). Für eigene Infrastruktur reicht es, mit anderen Umgebungsvariablen zu bauen und `dist/` auszuliefern:

```sh
SITE=https://reclaim.example.org BASE=/ npm run build
```
