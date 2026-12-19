#!/bin/sh
# Holt die fertig gebaute Seite aus dem Branch "deploy" und kopiert sie in
# das Webverzeichnis. Für einen Cronjob gedacht, braucht keine Zugangsdaten.
#
#   pull-deploy.sh /var/customers/webs/KUNDE/DOMAIN
#
# Benötigt: sh, curl, tar, rsync
set -eu

REPO="${REPO:-andibraeu/reclaim-your-internet}"
BRANCH="${BRANCH:-deploy}"
TARGET="${1:?Aufruf: $0 /pfad/zum/webverzeichnis}"
STATE_DIR="${STATE_DIR:-$HOME/.cache/reclaim-your-internet}"

mkdir -p "$STATE_DIR"

# Aktuellen Stand des Branches abfragen (ohne Token: 60 Abfragen/Stunde)
sha=$(curl -fsS -H 'Accept: application/vnd.github.sha' \
  "https://api.github.com/repos/$REPO/commits/$BRANCH")
[ -n "$sha" ] || { echo "Konnte Stand von $BRANCH nicht ermitteln" >&2; exit 1; }

# Nichts zu tun, wenn sich nichts geändert hat
if [ "$sha" = "$(cat "$STATE_DIR/deployed" 2>/dev/null || true)" ]; then
  exit 0
fi

tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT

curl -fsSL "https://codeload.github.com/$REPO/tar.gz/$sha" \
  | tar -xz -C "$tmp" --strip-components=1

# Plausibilitätsprüfung, bevor etwas überschrieben wird
[ -f "$tmp/index.html" ] && [ -f "$tmp/404.html" ] \
  || { echo "Download unvollständig, breche ab" >&2; exit 1; }

# Neue Dateien zuerst kopieren, alte erst danach löschen.
# .well-known bleibt unangetastet (z. B. für Let's Encrypt).
# Bewusst nicht -a: Rechte, Besitzer und Gruppe des Webverzeichnisses selbst
# sollen bleiben, wie Froxlor sie gesetzt hat (mktemp legt den temporären
# Ordner mit 700 an, -a würde das auf das Webverzeichnis übertragen).
# Neue Dateien bekommen lesbare Rechte, unabhängig vom umask des Cronjobs.
rsync -rlt --delete-after --chmod=D755,F644 --exclude='/.well-known/' "$tmp"/ "$TARGET"/

echo "$sha" > "$STATE_DIR/deployed"
echo "Seite auf Stand ${sha%"${sha#????????????}"} aktualisiert"
