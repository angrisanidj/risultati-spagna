/* La copia di riserva per i lettori, da un file del Ministero scaricato a mano nel browser.

   Quando il proxy non riceve i dati (la sera del 29N il Ministero ha acceso a tratti una protezione
   anti-bot verso Vercel), la pagina legge dati/live/escrutinio.json. Questo script prende uno o più
   file JSON scaricati dal sito dei risultati (la Spagna con le province: getScopeData/…0b/1/2/1/1/30)
   e scrive il riassunto nello stesso formato del proxy.

     node strumenti/copia-manuale.mjs "C:\Users\…\Downloads\30.json" [altri file…]

   Poi commit e push: GitHub Pages pubblica in un paio di minuti. */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { riassumi, valido } from '../proxy/lib/normalizza.js';

const RADICE = join(dirname(fileURLToPath(import.meta.url)), '..');
const file = process.argv.slice(2);
if (!file.length) { console.error('Indica almeno un file JSON del Ministero.'); process.exit(1); }
const risposte = file.map(f => JSON.parse(readFileSync(f, 'utf-8').replace(/^\uFEFF/, '')));
const R = riassumi(risposte);
if (!valido(R)) { console.error('Nei file non c’è né la Spagna né una circoscrizione leggibile.'); process.exit(1); }
const out = join(RADICE, 'dati', 'live', 'escrutinio.json');
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, JSON.stringify(R) + '\n');
const n = R.naz || {};
console.log('scritto', out, '·', Object.keys(R.circ).length, 'circoscrizioni · scrutinio', n.pctEsc ?? '?', '% · voti validi', n.validi ?? '?', '· dato del Ministero', R.quando || '?');
