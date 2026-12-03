/* L'archivio dei dati definitivi, a scrutinio generale concluso.

   Scarica dal proxy i risultati, il Senato, i comuni e l'affluenza e li scrive in dati/finale/,
   nello stesso formato del proxy. Quando i file sono nel repository, la pagina li legge da lì
   e non interroga più né il proxy né il Ministero (vedi FINALE e ARCHIVIO in index.html).

     node strumenti/salva-definitivi.mjs            solo se tutte le 52 circoscrizioni sono definitive
     node strumenti/salva-definitivi.mjs --forza    anche prima (per esempio per salvare la notte)

   Poi commit e push di dati/finale/. Per tornare al proxy basta togliere la cartella. */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const PROXY = 'https://spagna-2026-feed-proxy.vercel.app/api/mir';
const RADICE = join(dirname(fileURLToPath(import.meta.url)), '..');
const DIR = join(RADICE, 'dati', 'finale');
const FORZA = process.argv.includes('--forza');
const FILE = { '': 'escrutinio', 'senato=1': 'senato', 'comuni=tutti': 'comuni', 'affluenza=1': 'affluenza', 'affluenza=comuni': 'affluenza-comuni' };

async function scarica(q) {
  const r = await fetch(PROXY + (q ? '?' + q : ''), { headers: { 'Cache-Control': 'no-cache' } });
  const j = await r.json();
  if (!r.ok || !j || j.errore) throw new Error((FILE[q]) + ': ' + (j && j.errore || 'HTTP ' + r.status));
  return j;
}

const R = await scarica('');
const def = R.def || 0;
if (def < 52 && !FORZA) {
  console.error('Dati definitivi in ' + def + ' circoscrizioni su 52: non salvo. Con --forza si salva comunque.');
  process.exit(1);
}
const dati = { '': R };
for (const q of Object.keys(FILE).filter(Boolean)) dati[q] = await scarica(q);
if (dati['comuni=tutti'].mancanti) throw new Error('comuni: ' + dati['comuni=tutti'].mancanti + ' province mancanti, riprova');
mkdirSync(DIR, { recursive: true });
for (const [q, j] of Object.entries(dati)) writeFileSync(join(DIR, FILE[q] + '.json'), JSON.stringify(j) + '\n');
console.log('salvati in dati/finale/:', Object.values(FILE).join(', '), '· definitivi in', def, 'circoscrizioni su 52 · dato del Ministero', R.quando);
