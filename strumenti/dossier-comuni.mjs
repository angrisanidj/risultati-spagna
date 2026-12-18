/* Dal testo del dossier del Ministero (risultati provvisori, comuni del Congresso) allo schema
   della pagina: { quando, fonte, prov: { '04': { m: { ine: [nome, mesas, censo, bianche, nulle,
   validi, [cod, voti, ...], scrutinati] }, partiti: { cod: [sigla, nome] } } } }.
   Il dossier è il PDF «Report Provisional Results» (pagina «Descargas» del sito dei risultati,
   versione inglese del 3/12/2026, 1.898 pagine); i comuni del Congresso sono alle pagine 109-786.
   Il testo si estrae con pypdf (PdfReader(...).pages[i].extract_text(), una pagina dopo l'altra,
   ognuna preceduta da «<<<PAGINA n>>>»). Servono anche, dal proxy, ?comuni=tutti (nomi, codici
   INE e seggi elettorali dei comuni) e la risposta principale (le liste complete di ogni
   provincia, per i codici delle candidature e per il controllo dei totali). Il controllo finale:
   i comuni sommati devono dare, lista per lista, i voti di ogni provincia.
   Uso: node dossier-comuni.mjs <testo> <comuni.json del proxy> <escrutinio.json del proxy> <candidature.js> <uscita> */
import fs from 'fs';
import { pathToFileURL } from 'url';
const [testo, comuniF, escrF, candF, uscita] = process.argv.slice(2);
const { CANDIDATURE } = await import(pathToFileURL(candF).href);
const CAT = CANDIDATURE.c;
const C = JSON.parse(fs.readFileSync(comuniF, 'utf8'));
const E = JSON.parse(fs.readFileSync(escrF, 'utf8'));

const norm = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase().replace(/\s+/g, ' ').trim();
const chiave = s => norm(s).replace(/[^A-Z0-9]/g, '');
/* province: nome del dossier -> codice */
const provNome = {};
for (const [c, x] of Object.entries(E.circ)) provNome[norm(x.n)] = c;
const alias = { 'ALACANT/ALICANTE': 'ALICANTE', 'ARABA/ALAVA': 'ALAVA', 'CASTELLO/CASTELLON': 'CASTELLON', 'VALENCIA/VALENCIA': 'VALENCIA', 'ILLES BALEARS': 'BALEARS', 'A CORUNA': 'CORUNA' };
function codProv(nome) {
  const n = norm(nome);
  if (provNome[n]) return provNome[n];
  const cand = Object.entries(provNome).filter(([k]) => k.includes(alias[n] || n) || (alias[n] || n).includes(k));
  return cand.length === 1 ? cand[0][1] : null;
}

const coppia = '([\\d,]+|—) ([\\d.]+|—)%';
const riga = k => new RegExp('^(.+?)' + (' ' + coppia).repeat(k) + '$');
const numero = s => s === '—' ? null : Number(s.replace(/,/g, ''));
const salta = l => /^[\d.]+%$/.test(l) || /^(2026|Provisional|results|Totalised$|<<<PAGINA|Provisional results España)/.test(l) || /^España > /.test(l);

/* una riga di numeri seguita, sulla stessa riga, dai nomi del blocco dopo: si separa */
const righe = fs.readFileSync(testo, 'utf8').split(/\r?\n/).map(l => l.replace(/\s+$/, '')).flatMap(l => {
  const i = l.lastIndexOf('%'); if (i < 0 || i === l.length - 1) return [l];
  const coda = l.slice(i + 1).trim(); return /[A-Za-zÀ-ÿ]/.test(coda) ? [l.slice(0, i + 1), coda] : [l];
});
const out = {}, problemi = [];
let prov = null, nomi = null, k = 0, nomiProv = null, attesa = [];

/* La riga dei nomi divisa in k colonne. Si confronta lettera per lettera, senza spazi né
   punteggiatura (il PDF a volte attacca due nomi), e solo su tratti scritti in maiuscolo come i
   nomi dei comuni: i distretti delle città («Districts of VALÈNCIA Pla del Real») hanno le
   minuscole e sono colonne da saltare. */
function dividi(linea, k) {
  const K = linea.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z0-9]/g, ''), n = K.length, memo = new Map();
  const lunghezze = [...new Set([...nomiProv.keys()].map(x => x.length))].sort((x, y) => x - y);
  const vai = (i, r) => {
    if (i === n) return r === 0 ? [] : null;
    if (r === 0) return null;
    const key = i + ':' + r; if (memo.has(key)) return memo.get(key);
    let ris = null;
    if (K.startsWith('Districtsof', i)) {
      for (let j = i + 13; j <= n && !ris; j++) { const resto = vai(j, r - 1); if (resto) ris = [null, ...resto]; }
    } else for (const L of lunghezze) {
      if (ris || i + L > n) break;
      const pezzo = K.slice(i, i + L);
      if (pezzo !== pezzo.toUpperCase() || !nomiProv.has(pezzo)) continue;
      const resto = vai(i + L, r - 1); if (resto) ris = [pezzo, ...resto];
    }
    memo.set(key, ris); return ris;
  };
  return vai(0, k);
}

for (let i = 0; i < righe.length; i++) {
  const l = righe[i];
  const mp = /> Municipalities of (.+)$/.exec(l);
  if (mp) {
    const c = codProv(mp[1]);
    if (!c) { problemi.push('provincia sconosciuta: ' + mp[1]); prov = null; continue; }
    if (c !== prov) {
      prov = c;
      out[c] = out[c] || { m: {}, partiti: {} };
      nomiProv = new Map(Object.entries(C.prov[c].m).map(([ine, r]) => [chiave(r[0]), ine]));
    }
    continue;
  }
  if (!prov || salta(l) || !l) continue;
  /* una riga di dati del blocco in corso? */
  if (nomi) {
    const tot = /^Totalised((?: [\d.—]+%)+)$/.exec(l);
    if (tot) continue;
    const m = riga(k).exec(l);
    if (m) {
      const et = m[1];
      const v = []; for (let j = 0; j < k; j++) v.push(numero(m[2 + 2 * j]));
      nomi.forEach((ine, j) => {
        if (!ine || v[j] == null) return;
        const r = out[prov].m[ine];
        if (et === 'Turnout') r.votanti = v[j];
        else if (et === 'Abstention') r.astensione = v[j];
        else if (et === 'Spoiled votes') r.nulle = v[j];
        else if (et === 'Blank votes') r.bianche = v[j];
        else { r.p[et] = (r.p[et] || 0) + v[j]; }
      });
      continue;
    }
  }
  /* altrimenti è la riga dei nomi di un nuovo blocco (anche su due righe) */
  attesa.push(l);
  const prossima = righe[i + 1] || '';
  const mt = /^Totalised((?: [\d.—]+%)+)$/.exec(prossima);
  let kk = mt ? mt[1].trim().split(' ').length : 0;
  if (!kk) { for (let q = 1; q <= 5 && !kk; q++) if (riga(q).test(prossima) && !riga(q + 1).test(prossima)) kk = q; }
  if (!kk) continue;   /* la riga dei nomi continua sotto */
  const pezzi = attesa, linea = attesa.join(' '); attesa = [];
  let parti = dividi(linea, kk);
  /* i nomi su una riga e, sotto, il nome di una lista andato a capo («NC-BC, PODEMOS, IU, » / «SUMAR 928 …») */
  if (!parti && pezzi.length > 1 && !mt) {
    const solo = dividi(pezzi[0], kk);
    if (solo) { parti = solo; righe[i + 1] = pezzi.slice(1).join(' ') + ' ' + prossima; }
  }
  /* il nome di una lista andato a capo («CHA-IU-MS-FRENTE» / «AMPLIO 14 8.58% …»): si riunisce */
  if (!parti && nomi && kk === k && !mt) { righe[i + 1] = linea + ' ' + prossima; continue; }
  if (!parti) { problemi.push(`${prov}: nomi non riconosciuti (${kk}): ${linea}`); nomi = null; continue; }
  nomi = parti.map(n => n && nomiProv.get(n)); k = kk;
  for (const ine of nomi) if (ine) out[prov].m[ine] = out[prov].m[ine] || { p: {} };
}

/* le etichette dei partiti -> codici della provincia */
const res = { quando: E.quando, fonte: 'dossier del Ministero, risultati provvisori, 3 dicembre 2026', prov: {}, mancanti: 0 };
for (const [c, P] of Object.entries(out)) {
  const codici = Object.keys(E.circ[c].v);
  const mappa = {};
  const etichette = new Set(Object.values(P.m).flatMap(r => Object.keys(r.p)));
  for (const et of etichette) {
    const trovati = codici.filter(k => CAT[k] && (chiave(CAT[k][0]) === chiave(et) || chiave(CAT[k][1]) === chiave(et)));
    if (trovati.length === 1) mappa[et] = trovati[0];
    else problemi.push(`${c}: etichetta ${et} -> ${trovati.length ? trovati.join('/') : 'nessun codice'}`);
  }
  const m = {}, partiti = {};
  const somma = {}; let votanti = 0;
  for (const [ine, r] of Object.entries(P.m)) {
    const base = C.prov[c].m[ine];
    /* un comune senza dati nel dossier («— —%»): resta quello del Ministero */
    if (r.votanti == null) { m[ine] = base; votanti += (base[5] + base[4]) || 0; problemi.push(`${ine} ${base[0]}: senza dati nel dossier, tenuto il dato del Ministero`); continue; }
    const flat = [];
    for (const [et, v] of Object.entries(r.p).sort((a, b) => b[1] - a[1])) {
      const cod = mappa[et]; if (!cod) continue;
      if (v > 0) flat.push(Number(cod), v);
      somma[cod] = (somma[cod] || 0) + v;
      partiti[cod] = [CAT[cod][0], CAT[cod][1]];
    }
    const validi = r.votanti - r.nulle;
    const listaVoti = flat.filter((_, j) => j % 2).reduce((a, b) => a + b, 0);
    if (validi !== listaVoti + r.bianche) problemi.push(`${ine} ${base[0]}: validi ${validi} ≠ liste ${listaVoti} + bianche ${r.bianche}`);
    m[ine] = [base[0], base[1], r.votanti + r.astensione, r.bianche, r.nulle, validi, flat, base[7]];
    votanti += r.votanti;
  }
  /* controllo: i comuni sommati danno la provincia */
  const x = E.circ[c];
  for (const [cod, [v]] of Object.entries(x.v)) if ((somma[cod] || 0) !== v) problemi.push(`${c} ${x.n}: ${CAT[cod] ? CAT[cod][0] : cod} comuni ${somma[cod] || 0} ≠ provincia ${v}`);
  if (votanti !== x.votanti) problemi.push(`${c} ${x.n}: votanti comuni ${votanti} ≠ provincia ${x.votanti}`);
  const attesi = Object.keys(C.prov[c].m).length, letti = Object.keys(m).length;
  if (attesi !== letti) problemi.push(`${c} ${x.n}: comuni letti ${letti} su ${attesi}`);
  res.prov[c] = { m, partiti };
}
const nComuni = Object.values(res.prov).reduce((a, p) => a + Object.keys(p.m).length, 0);
console.log('province', Object.keys(res.prov).length, 'comuni', nComuni, 'problemi', problemi.length);
for (const p of problemi.slice(0, 60)) console.log(' -', p);
fs.writeFileSync(uscita, JSON.stringify(res));
