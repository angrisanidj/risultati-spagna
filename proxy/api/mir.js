/* Proxy dei risultati provvisori del Ministero dell'Interno spagnolo (Congresso).

   GET /api/mir              la Spagna e le 52 circoscrizioni, in un riassunto compatto
   GET /api/mir?comuni=28    i comuni di una provincia (28 = Madrid), nello schema di dati/comuni2023.json
   GET /api/mir?comuni=tutti i comuni di tutte le province, per la mappa e per la proiezione dello spoglio
   GET /api/mir?senato=1     il Senato: le 47 province, le isole, Ceuta e Melilla, con i senatori per candidatura
   GET /api/mir?affluenza=1  l'affluenza delle 14 e delle 18: la Spagna e le province, con il 2023 alla stessa ora
   GET /api/mir?affluenza=comuni  lo stesso per gli 8.131 comuni (52 richieste, 120 secondi di cache)
   GET /api/mir?grezzo=28    un ambito così come lo pubblica il Ministero (28 = Madrid, 1 = Spagna)
   GET /api/mir?diag=1       diagnostica: raggiungibilità, stato HTTP, latenza, anti-bot, regione

   Il sito dei risultati del 2026 apre sabato 28 novembre alle 13 (comunicato del Ministero
   dell'Interno del 26 novembre). Il proxy segue il
   formato del 2023, «backend-difu», descritto in lib/normalizza.js. Se il Ministero cambia
   indirizzo o percorso basta una variabile d'ambiente su Vercel, senza toccare il codice:
     MIR_BASE   indirizzo del sito dei risultati, con la barra finale
                (predefinito https://resultados.29neleccionesgenerales.com/, l'indirizzo del
                comunicato; il .es dei giorni prima era un ambiente di preparazione)
     MIR_RUTA   percorso di una provincia completa, con {id} al posto dello scopeId
                (predefinito …/getScopeDataTopPartidosGanadores/{id}/1/2/1/1/90)
     MIR_MAPA   percorso della Spagna completa, con le province ridotte dentro
                (predefinito …/getScopeDataTopPartidosGanadores/{id}/1/2/1/1/30)
     MIR_COMUNI percorso di una provincia con i comuni dentro (stesso file di MIR_RUTA)
     MIR_SENATO percorso di una circoscrizione del Senato (provincia o isola), completa
                (predefinito …/getScopeDataTopPartidosGanadores/{id}/2/3/1/1/90)
     MIR_AFF    la Spagna con le province, nel «momento» diurno (0 al posto di 1): l'affluenza
                (predefinito backend-difu/scope/data/getScopeData/{id}/1/2/0/1/30)
     MIR_AFF_COMUNI lo stesso per una provincia con i suoi comuni
                (predefinito backend-difu/scope/data/getScopeData/{id}/1/2/0/1/90)

   Una lettura chiede la Spagna e poi le 52 province, 4 alla volta (53 richieste). La cache del
   CDN di Vercel (s-maxage=120) fa sì che molti lettori aperti generino al massimo un giro ogni
   due minuti; il Senato (60 richieste) al massimo uno ogni cinque. I comuni si chiedono tutti
   insieme (?comuni=tutti), con l'affluenza che dà iscritti e seggi elettorali: al massimo 104
   richieste al Ministero ogni cinque minuti. */

import { scopeId, PROVINCE, riassumi, valido, comuni, senato, affluenza } from '../lib/normalizza.js';
import { readFileSync } from 'fs';

/* I comuni completi, dal dossier dei risultati provvisori che il Ministero ha pubblicato il
   3 dicembre 2026 (PDF, pagina «Descargas» del sito), convertiti con strumenti/dossier-comuni.mjs:
   8.132 comuni con tutte le liste, bianche e nulle; i comuni sommati danno esattamente i voti di
   ogni provincia. Dal 18 dicembre i file del sito danno solo i primi tre partiti di ogni comune:
   finché c'è il dossier, i comuni si leggono da qui, senza richieste al Ministero. */
let DOSSIER = null;
try { DOSSIER = JSON.parse(readFileSync(new URL('../dati/comuni-dossier.json', import.meta.url), 'utf8')); } catch (_) { DOSSIER = null; }

const BASE = process.env.MIR_BASE || 'https://resultados.29neleccionesgenerales.com/';
/* Dal 18 dicembre 2026 il Ministero non pubblica più i file «getScopeData» dei risultati (404):
   restano solo i «getScopeDataTopPartidosGanadores». In questi l'ambito chiesto ha tutte le
   candidature, ma quelli dentro «mapa» solo le prime (al Congresso quelle con seggi, nei comuni
   le prime tre, al Senato i seggi senza voti né candidati). Per questo ogni provincia e ogni
   circoscrizione del Senato si chiede a sé, con il suo file. Non esiste più il file di un ambito
   senza «mapa»: una provincia si chiede con i suoi comuni (livello 90). L'affluenza resta su
   getScopeData, che per il «momento» diurno risponde ancora. */
const TOP = 'backend-difu/scope/data/getScopeDataTopPartidosGanadores/';
const RUTA = process.env.MIR_RUTA || TOP + '{id}/1/2/1/1/90';
const MAPA = process.env.MIR_MAPA || TOP + '{id}/1/2/1/1/30';
const COMUNI = process.env.MIR_COMUNI || TOP + '{id}/1/2/1/1/90';
const SENATO = process.env.MIR_SENATO || TOP + '{id}/2/3/1/1/90';
const AFF = process.env.MIR_AFF || 'backend-difu/scope/data/getScopeData/{id}/1/2/0/1/30';
const AFF_COMUNI = process.env.MIR_AFF_COMUNI || 'backend-difu/scope/data/getScopeData/{id}/1/2/0/1/90';
const PROV_ISOLE = ['07', '35', '38'];
/* Le 11 isole del Senato (codice e livello 70), verificate il 18/12/2026 sul sito del Ministero */
const ISOLE = ['071', '072', '073', '074', '351', '352', '353', '384', '385', '386', '387'];
const ESPANA = scopeId(1, 1);

/* Origini ammesse. Aggiungi qui il dominio se la pagina va anche altrove. */
const ORIGINI = [
  'https://angrisanidj.github.io',
  'http://localhost', 'http://127.0.0.1', 'null'
];
const originOk = o => ORIGINI.some(a => o === a || o.startsWith(a + ':'));

/* Solo parametri conosciuti: ogni variante dell'indirizzo è una voce di cache a sé. */
const PARAMETRI = { diag: v => v === '1', grezzo: v => v === '1' || PROVINCE.includes(v), comuni: v => v === 'tutti' || PROVINCE.includes(v), senato: v => v === '1', affluenza: v => v === '1' || v === 'comuni' };
/* 202 è la «challenge» anti-bot di AWS WAF (29N, dalle 20:39): conta come un limite, non si insiste */
const limitato = s => s === 429 || s === 403 || s === 202;
/* Dopo un 429 o un 403, per un minuto questa istanza non chiede niente al Ministero. */
const FRENO_MS = 60000;
let frenoFino = 0;

function cors(req, res) {
  const o = req.headers.origin || '';
  res.setHeader('Access-Control-Allow-Origin', originOk(o) ? o : ORIGINI[0]);
  res.setHeader('Vary', 'Origin');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Expose-Headers', 'X-Mir-Fetched, X-Mir-Modo');
}

const url = (percorso, id) => BASE + percorso.replace('{id}', id);

async function scarica(u, ms = 12000) {
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), ms);
  try {
    return await fetch(u, {
      signal: ctl.signal,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36',
        'Accept': 'application/json, text/plain, */*',
        'Accept-Language': 'es-ES,es;q=0.9,it;q=0.8',
        'Referer': BASE,
        'Cache-Control': 'no-cache'
      }
    });
  } finally { clearTimeout(t); }
}

/* Un file JSON del Ministero, o un errore con lo stato HTTP. */
async function json(u) {
  const r = await scarica(u);
  if (limitato(r.status)) frenoFino = Date.now() + FRENO_MS;
  if (!r.ok) { const e = new Error('HTTP ' + r.status); e.stato = r.status; throw e; }
  const t = await r.text();
  try { return JSON.parse(t); } catch (_) {
    const e = new Error('risposta non JSON (' + t.slice(0, 60).replace(/\s+/g, ' ') + ')'); e.stato = r.status; throw e;
  }
}

/* I comuni di una provincia: il file dei risultati, ridotto ai primi tre partiti, più quello
   dell'affluenza per iscritti e seggi elettorali (se non risponde, i comuni restano senza) */
async function conAffluenza(c) {
  const [r, a] = await Promise.all([json(url(COMUNI, scopeId(c, 30))), json(url(AFF_COMUNI, scopeId(c, 30))).catch(() => null)]);
  return comuni(r, a);
}

async function aGruppi(lista, k, fn) {
  const out = new Array(lista.length);
  let i = 0;
  await Promise.all(Array.from({ length: k }, async () => {
    while (i < lista.length) { const j = i++; out[j] = await fn(lista[j]).catch(e => ({ errore: e })); }
  }));
  return out;
}

async function leggiTutto() {
  /* la Spagna, con tutte le candidature; le province dentro «mapa» hanno solo quelle con seggi */
  const naz = await json(url(MAPA, ESPANA));
  /* poi le 52 province, ognuna con il suo file completo, 4 alla volta. Vengono dopo la Spagna:
     nel riassunto prendono il posto delle province ridotte di «mapa». */
  const ris = await aGruppi(PROVINCE, 4, c => json(url(RUTA, scopeId(c, 30))));
  const errori = ris.filter(r => r && r.errore);
  const lim = errori.find(r => limitato(r.errore.stato));
  if (lim) throw lim.errore;
  const R = riassumi([naz, ...ris.filter(r => r && !r.errore)]);
  if (!valido(R)) { const e = errori[0] ? errori[0].errore : new Error('nessun ambito leggibile'); throw e; }
  return { R, modo: 'province ' + (52 - errori.length) + '/52', errori: errori.length };
}

export default async function handler(req, res) {
  cors(req, res);
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (!originOk(req.headers.origin || 'null')) return res.status(403).json({ errore: 'origine non ammessa' });
  const q = req.query || {};
  for (const [k, v] of Object.entries(q)) {
    if (!PARAMETRI[k] || !PARAMETRI[k](String(v))) {
      res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=3600');
      return res.status(400).json({ errore: 'parametro sconosciuto: ' + k });
    }
  }

  if (q.diag) {
    const out = { regione: process.env.VERCEL_REGION || 'sconosciuta', quando: new Date().toISOString(), base: BASE, prove: [] };
    for (const [nome, u] of [['spagna+province', url(MAPA, ESPANA)], ['madrid+comuni', url(RUTA, scopeId(28, 30))], ['senato madrid', url(SENATO, scopeId(28, 30))], ['senato la palma', url(SENATO, scopeId('385', 70))], ['affluenza', url(AFF, ESPANA)]]) {
      const t0 = Date.now();
      try {
        const r = await scarica(u, 10000);
        const t = await r.text();
        let riassunto = null;
        try { const j = JSON.parse(t), R = riassumi([j]); riassunto = { province: Object.keys(R.circ).length, comuni: Object.keys(comuni(j).m).length, naz: R.naz && { esc: R.naz.esc, mesas: R.naz.mesas, validi: R.naz.validi }, quando: R.quando }; } catch (_) { }
        out.prove.push({ nome, url: u, stato: r.status, ms: Date.now() - t0, tipo: r.headers.get('content-type'),
          server: r.headers.get('server'), via: r.headers.get('via'), waf: r.headers.get('x-amzn-waf-action'),
          cache: r.headers.get('x-cache'), byte: t.length, riassunto, inizio: riassunto ? undefined : t.slice(0, 200) });
      } catch (e) { out.prove.push({ nome, url: u, errore: String(e && e.message || e), ms: Date.now() - t0 }); }
    }
    res.setHeader('Cache-Control', 'no-store');
    return res.status(200).json(out);
  }

  /* Ogni risposta, anche di errore, vale per i secondi del suo s-maxage. Il CDN di Vercel tiene in
     cache solo le risposte 200: un errore con il suo stato vero (502, 503) passerebbe ogni volta
     dalla funzione, e con il Ministero in difficoltà ogni lettore, ogni 30 secondi, farebbe
     ripartire fino a 53 richieste verso di lui. Per questo gli errori escono con 200, il messaggio
     in «errore» e lo stato vero in X-Mir-Errore (la pagina guarda la forma della risposta, non lo
     stato). In più ogni istanza ricorda l'ultima risposta e, se arrivano più richieste insieme
     mentre una lettura è in corso, aspettano quella invece di farne altre. */
  const chiave = JSON.stringify(Object.entries(q).sort());
  let e = MEMO.get(chiave);
  if (!e || e.fino < Date.now()) {
    let p = IN_CORSO.get(chiave);
    if (!p) {
      p = calcola(q).finally(() => IN_CORSO.delete(chiave));
      IN_CORSO.set(chiave, p);
    }
    e = await p;
  }
  for (const [k, v] of Object.entries(e.h)) res.setHeader(k, v);
  if (e.s >= 500) { res.setHeader('X-Mir-Errore', String(e.s)); return res.status(200).json(e.b); }
  return res.status(e.s).json(e.b);
}

const MEMO = new Map(), IN_CORSO = new Map();
/* La lettura vera: scrive in un raccoglitore che ha la stessa forma di res. */
async function calcola(q) {
  const o = { h: {}, s: 200, b: null };
  const res = { setHeader: (k, v) => { o.h[k] = v; }, status(s) { o.s = s; return this; }, json(b) { o.b = b; return o; } };
  await leggiAmbito(q, res);
  const m = /s-maxage=(\d+)/.exec(o.h['Cache-Control'] || '');
  o.fino = Date.now() + (m ? +m[1] : 10) * 1000;
  MEMO.set(JSON.stringify(Object.entries(q).sort()), o);
  return o;
}
async function leggiAmbito(q, res) {
  if (Date.now() < frenoFino) {
    res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=30');
    return res.status(503).json({ errore: 'Il Ministero ha limitato le richieste: pausa di un minuto' });
  }

  if (q.senato) {
    /* le 49 province che eleggono senatori in proprio (non Baleari, Las Palmas e Santa Cruz de
       Tenerife) e le 11 isole: 60 richieste, 4 alla volta, ognuna con candidati e voti */
    const ids = PROVINCE.filter(c => !PROV_ISOLE.includes(c)).map(c => scopeId(c, 30)).concat(ISOLE.map(c => scopeId(c, 70)));
    const ris = await aGruppi(ids, 4, id => json(url(SENATO, id)));
    const ok = ris.filter(r => r && !r.errore);
    const lim = ris.find(r => r && r.errore && limitato(r.errore.stato));
    if (!ok.length) {
      res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=' + (lim ? 90 : 30));
      const e = ris.find(r => r && r.errore);
      return res.status(502).json({ errore: 'Senato non disponibile: ' + (e ? e.errore.message : 'nessuna risposta'), stato: e && e.errore.stato || 0 });
    }
    const S = senato(ok);
    res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=300, stale-while-revalidate=600');
    return res.status(200).json({ ...S, mancanti: ris.length - ok.length });
  }

  if (q.affluenza === '1') {
    /* la Spagna con le 52 province dentro: una richiesta */
    try {
      const A = affluenza(await json(url(AFF, ESPANA)));
      if (!A.naz && !Object.keys(A.prov).length) throw Object.assign(new Error('nessun dato di affluenza nella risposta'), { stato: 200 });
      res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=30, stale-while-revalidate=60');
      return res.status(200).json(A);
    } catch (e) {
      res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=' + (limitato(e.stato) ? 90 : 30));
      return res.status(502).json({ errore: 'Affluenza non disponibile: ' + e.message, stato: e.stato || 0 });
    }
  }

  if (q.affluenza === 'comuni') {
    /* le 52 province con i comuni dentro, 6 alla volta; una provincia che non risponde resta fuori */
    const ris = await aGruppi(PROVINCE, 3, c => json(url(AFF_COMUNI, scopeId(c, 30))).then(affluenza));
    const out = { quando: null, ore: [], m: {}, mancanti: 0 }; let lim = false;
    for (const A of ris) {
      if (!A || A.errore || !Object.keys(A.m).length) { out.mancanti++; if (A && A.errore && limitato(A.errore.stato)) lim = true; continue; }
      Object.assign(out.m, A.m);
      if (A.ore.length > out.ore.length) out.ore = A.ore;
      if (A.quando && (!out.quando || A.quando > out.quando)) out.quando = A.quando;
    }
    if (!Object.keys(out.m).length) {
      res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=' + (lim ? 90 : 30));
      const e = ris.find(x => x && x.errore);
      return res.status(502).json({ errore: 'Affluenza dei comuni non disponibile: ' + (e ? e.errore.message : 'nessun comune nelle risposte'), stato: e && e.errore.stato || 0 });
    }
    res.setHeader('X-Mir-Modo', 'affluenza comuni ' + (52 - out.mancanti) + '/52');
    res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=120, stale-while-revalidate=180');
    return res.status(200).json(out);
  }

  if (q.comuni && DOSSIER) {
    res.setHeader('X-Mir-Modo', 'comuni dal dossier del Ministero del 3 dicembre');
    res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=3600, stale-while-revalidate=7200');
    if (q.comuni === 'tutti') return res.status(200).json({ quando: DOSSIER.quando, fonte: DOSSIER.fonte, prov: DOSSIER.prov, mancanti: 0 });
    const P = DOSSIER.prov[String(q.comuni)];
    if (P) return res.status(200).json({ quando: DOSSIER.quando, fonte: DOSSIER.fonte, m: P.m, partiti: P.partiti });
  }

  if (q.comuni === 'tutti') {
    /* le 52 province, 6 alla volta; una provincia che non risponde resta fuori da questo giro */
    const ris = await aGruppi(PROVINCE, 3, c => conAffluenza(c));
    const prov = {}; let quando = null, errori = 0, lim = false;
    ris.forEach((C, i) => {
      if (!C || C.errore) { errori++; if (C && C.errore && limitato(C.errore.stato)) lim = true; return; }
      if (!Object.keys(C.m).length) { errori++; return; }
      prov[PROVINCE[i]] = { m: C.m, partiti: C.partiti };
      if (C.quando && (!quando || C.quando > quando)) quando = C.quando;
    });
    if (!Object.keys(prov).length) {
      res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=' + (lim ? 90 : 30));
      const e = ris.find(x => x && x.errore);
      return res.status(502).json({ errore: 'Comuni non disponibili: ' + (e ? e.errore.message : 'nessun comune nelle risposte'), stato: e && e.errore.stato || 0 });
    }
    res.setHeader('X-Mir-Modo', 'comuni ' + Object.keys(prov).length + '/52');
    /* 104 richieste a giro (risultati e affluenza): al massimo uno ogni cinque minuti */
    res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=300, stale-while-revalidate=600');
    return res.status(200).json({ quando, prov, mancanti: errori });
  }

  if (q.comuni) {
    try {
      const C = await conAffluenza(String(q.comuni));
      if (!Object.keys(C.m).length) throw Object.assign(new Error('nessun comune nella risposta'), { stato: 200 });
      res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=90, stale-while-revalidate=120');
      return res.status(200).json(C);
    } catch (e) {
      res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=' + (limitato(e.stato) ? 90 : 30));
      return res.status(502).json({ errore: 'Comuni non disponibili: ' + e.message, stato: e.stato || 0 });
    }
  }

  if (q.grezzo) {
    const c = String(q.grezzo);
    try {
      const j = await json(c === '1' ? url(MAPA, ESPANA) : url(RUTA, scopeId(c, 30)));
      res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=20, stale-while-revalidate=40');
      return res.status(200).json(j);
    } catch (e) {
      res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=' + (limitato(e.stato) ? 90 : 10));
      return res.status(502).json({ errore: 'Il Ministero ha risposto: ' + e.message, stato: e.stato || 0 });
    }
  }

  try {
    const { R, modo, errori } = await leggiTutto();
    res.setHeader('X-Mir-Fetched', new Date().toISOString());
    res.setHeader('X-Mir-Modo', modo);
    /* 53 richieste a giro: al massimo un giro ogni due minuti (la pagina ora legge ogni 10) */
    res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=120, stale-while-revalidate=240');
    return res.status(200).json(R);
  } catch (e) {
    const s = e && e.stato || 0;
    res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=' + (limitato(s) ? 90 : 10));
    return res.status(502).json({ errore: s === 404 ? 'Il sito dei risultati non pubblica ancora i dati (404)' : 'Il Ministero non risponde: ' + (e && e.message || e), stato: s });
  }
}
