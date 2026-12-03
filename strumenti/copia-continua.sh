#!/usr/bin/env bash
# La copia di riserva sempre aggiornata, dai file che la redazione scarica a mano nel browser.
#
# Ogni 15 secondi guarda la cartella Download: se c'è un file «30*.json» (anche «30 (1).json») più
# recente dell'ultimo usato, lo copia in dati/ministero/, rifà dati/live/escrutinio.json e, se il
# dato è cambiato, fa commit e push. Ogni riga stampata è un evento: «pubblicato», «saltato», «errore».
#
#   bash strumenti/copia-continua.sh
set -u
RADICE="$(cd "$(dirname "$0")/.." && pwd)"
DOWN="${DOWN:-/c/Users/angri/Downloads}"
cd "$RADICE" || exit 1
mkdir -p dati/ministero
ultimo=0
[ -f dati/ministero/.ultimo ] && ultimo=$(cat dati/ministero/.ultimo)
while true; do
  f=$(ls -t "$DOWN"/30*.json 2>/dev/null | head -1)
  if [ -n "$f" ]; then
    t=$(stat -c %Y "$f")
    if [ "$t" -gt "$ultimo" ]; then
      sleep 2   # il browser potrebbe stare ancora scrivendo
      ultimo=$(stat -c %Y "$f"); echo "$ultimo" > dati/ministero/.ultimo
      copia="dati/ministero/30-$(date +%H%M%S).json"
      cp "$f" "$copia"
      if out=$(node strumenti/copia-manuale.mjs "$copia" 2>&1); then
        if git diff --quiet -- dati/live/escrutinio.json; then
          echo "saltato $(date +%H:%M:%S): stesso dato di prima ($(basename "$f"))"
        else
          q=$(node -e "const j=require('./dati/live/escrutinio.json');const d=new Date(j.quando);console.log(d.toLocaleTimeString('it-IT',{timeZone:'Europe/Rome',hour:'2-digit',minute:'2-digit'})+' · scrutinio '+j.naz.pctEsc+'%')")
          git add dati/live/escrutinio.json
          git commit -q -m "Copia del Ministero per i lettori: $q" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
          if git pull --rebase -q && git push -q; then echo "pubblicato $(date +%H:%M:%S): $q"; else echo "errore $(date +%H:%M:%S): push non riuscito, riprovo al prossimo file"; fi
        fi
      else
        echo "errore $(date +%H:%M:%S): file non valido ($(basename "$f")): $(echo "$out" | tail -1)"
      fi
    fi
  fi
  sleep 15
done
