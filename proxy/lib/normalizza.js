/* Dal formato del Ministero dell'Interno al riassunto compatto che legge la pagina.

   Lo usano il proxy (proxy/api/mir.js) e la pagina stessa, quando la redazione importa a mano
   i file scaricati dal sito dei risultati. È un modulo ES senza dipendenze.

   Il formato è quello del sito dei risultati del 2023 (resultados.generales23j.es), costruito
   sul «backend-difu»: un file JSON per ambito, che si chiede con il suo scopeId.
     GET <base>backend-difu/scope/data/getScopeData/<scopeId>/1/2/1/0         un ambito
     GET <base>backend-difu/scope/data/getScopeData/<scopeId>/1/2/1/1/30      con le province in «mapa»
   L'ambito è { codigo, nombre, nivel, numMesas, censoINE, censoNoche, escrutinio, ... } e
   escrutinio = { fecha, mesasEscrutadas, votosValidos, votosBlancos, votosNulos, votosTotales,
   partidos: [{ siglas, codigo, nombre, votos, cargos, agrupaciones: [{ nivel: 1, siglas }] }] }.
   Ogni numero è una coppia { pro, def }: nel 2023, la sera del voto, erano uguali. Si legge pro,
   e def se pro manca; dallo scrutinio generale si legge def (vedi usaDef). Livelli: 1 Spagna, 20 comunità, 30 provincia (= circoscrizione), 90 comune.

   Lo scopeId è il codice seguito dal livello, letto come numero decimale e scritto in
   esadecimale su 24 cifre: la Spagna («1» e 1 → 11) è 00…0b, Madrid («28» e 30 → 2830) è
   00…b0e, l'Andalusia («01» e 20 → 120) è 00…78. Verificato sul nomenclatore del 2023.

   Il riassunto:
   { quando, naz: AMBITO, circ: { '28': AMBITO, ... }, partiti: { codice: [sigla, nome, sigla nazionale] } }
   AMBITO = { n, mesas, esc, censo, votanti, nulle, bianche, validi, pctEsc, v: { codice: [voti, seggi] } }

   Il sito del 2026 (resultados.29neleccionesgenerales.com, aperto il 28/11) ha lo stesso schema,
   con tre differenze verificate quel giorno: le candidature hanno solo il codice, e sigla e nome
   si prendono dal catalogo in candidature.js; anche la data («fecha») è una coppia { pro, def };
   i candidati del Senato stanno in escrutinio.candidaturas, con partido.codigo e cargo. */

import { CANDIDATURE } from './candidature.js';

export const scopeId = (codigo, livello) => Number(String(codigo) + livello).toString(16).padStart(24, '0');
export const PROVINCE = Array.from({ length: 52 }, (_, i) => String(i + 1).padStart(2, '0'));

const n = x => {
  if (x == null) return 0;
  if (typeof x === 'number') return x;
  if (typeof x === 'object') return n(x.pro != null && (x.pro || x.def == null) ? x.pro : x.def);
  const v = Number(String(x).replace(',', '.'));
  return isFinite(v) ? v : 0;
};

/* Lo scrutinio generale (da venerdì 4 dicembre 2026): il Ministero aggiorna «def» con i dati
   definitivi, voto dall'estero (CERA) compreso, mentre «pro» resta quello della notte. Un ambito
   passa al definitivo quando almeno un numero di def è diverso da pro e def ha voti validi: def
   a zero vuol dire «non ancora caricato», non un risultato. I provvisori restano in «p» per il
   confronto (cosa ha cambiato il voto dall'estero). */
const nDef = x => (x && typeof x === 'object' && x.def != null) ? n(x.def) : n(x);
const diverso = x => !!x && typeof x === 'object' && x.def != null && x.pro != null && Number(x.def) !== Number(x.pro);
export function usaDef(e) {
  if (!e || !(nDef(e.votosValidos) > 0)) return false;
  return ['votosValidos', 'votosTotales', 'mesasEscrutadas', 'votosBlancos', 'votosNulos'].some(k => diverso(e[k])) ||
    (e.partidos || []).some(p => diverso(p.votos) || diverso(p.cargos));
}

/* La data di un ambito: una stringa ISO, o la coppia { pro, def } del 2026. */
const data = f => (f && typeof f === 'object' ? f.pro || f.def : f) || null;

/* Sigla, nome e sigla nazionale di una candidatura: dal dato, se li porta (2023), o dal catalogo. */
function voce(p, cat) {
  const cod = String(p.codigo), ag = (p.agrupaciones || []).find(a => a && a.nivel === 1), c = cat[cod];
  if (p.siglas || !c) return [p.siglas || cod, p.nombre || '', ag && ag.siglas ? ag.siglas : ''];
  return [c[0], c[1], c[2]];
}

/* Un ambito del Ministero, nel formato compatto. partiti raccoglie i nomi una volta sola. */
export function ambito(s, partiti, cat = CANDIDATURE.c) {
  const e = s && s.escrutinio;
  const out = {
    n: s.nombre || '', mesas: n(s.numMesas), censo: n(s.censoNoche) || n(s.censoINE),
    esc: 0, votanti: 0, nulle: 0, bianche: 0, validi: 0, pctEsc: 0, v: {}, quando: null
  };
  if (!e) return out;
  const def = usaDef(e), m = def ? nDef : n;
  out.esc = m(e.mesasEscrutadas);
  out.pctEsc = m(e.porcMesasEscrutadas);
  out.votanti = m(e.votosTotales);
  out.nulle = m(e.votosNulos);
  out.bianche = m(e.votosBlancos);
  out.validi = m(e.votosValidos);
  out.censoEsc = m(e.censoNocheEscrutado) || m(e.censoEscrutado);
  out.quando = data(e.fecha);
  if (def) { out.def = true; out.validiPro = n(e.votosValidos); out.p = {}; }
  for (const p of e.partidos || []) {
    const cod = String(p.codigo);
    if (!partiti[cod]) partiti[cod] = voce(p, cat);
    const v = m(p.votos), seggi = m(p.cargos);
    if (v || seggi) out.v[cod] = [v, seggi];
    if (def && (n(p.votos) || n(p.cargos))) out.p[cod] = [n(p.votos), n(p.cargos)];
  }
  return out;
}

/* Da una o più risposte del Ministero (l'ambito nazionale, con o senza le province in «mapa»,
   e gli ambiti provinciali) al riassunto. Gli ambiti si riconoscono dal livello. */
export function riassumi(risposte) {
  const partiti = {}, circ = {};
  let naz = null;
  const visita = s => {
    if (!s || typeof s !== 'object') return;
    const liv = Number(s.nivel);
    if (liv === 1) naz = ambito(s, partiti);
    else if (liv === 30) circ[String(s.codigo).padStart(2, '0')] = ambito(s, partiti);
  };
  for (const r of risposte) {
    if (!r) continue;
    if (r.scope) visita(r.scope); else visita(r);
    for (const m of Array.isArray(r.mapa) ? r.mapa : []) visita(m);
  }
  const quando = [naz, ...Object.values(circ)].map(a => a && a.quando).filter(Boolean).sort().pop() || null;
  /* def: quante circoscrizioni hanno già i dati definitivi dello scrutinio generale */
  const def = Object.values(circ).filter(a => a.def).length;
  return def ? { quando, naz, circ, partiti, def } : { quando, naz, circ, partiti };
}

/* I comuni di una provincia, dalla risposta con «mapa» al livello 90. Per ogni comune (codice
   INE di cinque cifre) lo stesso schema di dati/comuni2023.json, più i seggi elettorali contati:
   [nome, seggi elettorali, censo, bianche, nulle, validi, [codice, voti, …], scrutinati].
   Le candidature hanno il codice del Ministero per questa elezione, con sigla e nome in «partiti». */
export function comuni(risposta, aff) {
  const partiti = {}, m = {};
  let quando = null;
  /* iscritti e seggi elettorali dei comuni dal file dell'affluenza, se c'è (serve ai file ridotti) */
  const A = {};
  for (const r of [].concat(aff || [])) for (const x of r && Array.isArray(r.mapa) ? r.mapa : []) if (x && Number(x.nivel) === 90) A[String(x.codigo).padStart(5, '0')] = x;
  const visita = s => {
    if (!s || Number(s.nivel) !== 90) return;
    const e = s.escrutinio;
    if (e && e.votosValidos == null && Array.isArray(e.partidos)) { m[String(s.codigo).padStart(5, '0')] = ridotto(s, A[String(s.codigo).padStart(5, '0')], partiti); return; }
    const a = ambito(s, partiti);
    const flat = Object.entries(a.v).sort((x, y) => y[1][0] - x[1][0]).flatMap(([k, [v]]) => [Number(k), v]);
    m[String(s.codigo).padStart(5, '0')] = [a.n, a.mesas, a.censo, a.bianche, a.nulle, a.validi, flat, a.esc];
    if (a.quando && (!quando || a.quando > quando)) quando = a.quando;
  };
  for (const r of [].concat(risposta || [])) {
    if (!r) continue;
    visita(r.scope || r);
    for (const x of Array.isArray(r.mapa) ? r.mapa : []) visita(x);
    /* nei file ridotti i comuni non hanno data: vale quella della provincia */
    const f = r.scope && r.scope.escrutinio && data(r.scope.escrutinio.fecha);
    if (!quando && f && Object.keys(m).length) quando = f;
  }
  return { quando, m, partiti: Object.fromEntries(Object.entries(partiti).map(([k, p]) => [k, [p[0], p[1]]])) };
}

/* Un comune dal file ridotto del Ministero (dal 18/12/2026): solo i primi tre partiti, con voti e
   percentuale sui voti validi, i votanti e la percentuale di iscritti scrutinati. Si ricostruisce:
   - i voti validi, dall'intero che dà le stesse percentuali (troncate a due decimali, come
     avverte il sito) a tutti e tre i partiti; si sceglie il più vicino al calcolo diretto;
   - le schede nulle, come votanti meno validi (in Spagna le bianche sono voti validi, e restano
     a zero perché il file non le dà);
   - iscritti e seggi elettorali, dal file dell'affluenza (aff); gli scrutinati dalla percentuale.
   Gli altri partiti del comune mancano. */
function ridotto(s, a, partiti) {
  const e = s.escrutinio;
  const def = (e.partidos || []).some(p => diverso(p.votos)) || diverso(e.votosTotales), m = def ? nDef : n;
  const ps = [];
  for (const p of e.partidos) {
    const cod = String(p.codigo);
    if (!partiti[cod]) partiti[cod] = voce(p, CANDIDATURE.c);
    const v = m(p.votos); if (v > 0) ps.push({ cod, v, q: m(p.porcentaje) });
  }
  ps.sort((x, y) => y.v - x.v);
  const votanti = m(e.votosTotales), somma = ps.reduce((t, p) => t + p.v, 0);
  const validi = stimaValidi(ps, somma, votanti);
  const mesas = a ? n(a.numMesas) : 0, censo = a ? n(a.censoNoche) || n(a.censoINE) : 0;
  const pc = m(e.porcCensoNocheEscrutado), esc = pc >= 100 ? mesas : Math.round(mesas * pc / 100);
  return [s.nombre || (a && a.nombre) || '', mesas, censo, 0, Math.max(0, votanti - validi), validi, ps.flatMap(p => [Number(p.cod), p.v]), esc];
}
function stimaValidi(ps, somma, votanti) {
  const top = ps.find(p => p.q > 0);
  if (!top) return somma;
  const c = top.v * 100 / top.q;
  const tronca = (v, V) => Math.floor(v * 10000 / V + 1e-7) / 100, arrot = (v, V) => Math.round(v * 10000 / V) / 100;
  const tutti = (f, V) => ps.every(p => !(p.q > 0) || Math.abs(f(p.v, V) - p.q) < 1e-6);
  const lo = Math.max(somma, Math.floor(top.v * 100 / (top.q + 0.01)) - 1);
  const hi = Math.min(votanti > 0 ? votanti : Infinity, Math.ceil(top.v * 100 / Math.max(top.q - 0.01, 0.005)) + 1);
  for (const f of [tronca, arrot]) {
    let meglio = null;
    for (let V = lo; V <= hi; V++) if (tutti(f, V) && (meglio == null || Math.abs(V - c) < Math.abs(meglio - c))) meglio = V;
    if (meglio != null) return meglio;
  }
  return Math.max(somma, Math.min(votanti > 0 ? votanti : Infinity, Math.round(c)));
}

/* Il Senato: ogni circoscrizione (una provincia, livello 30, o un'isola, livello 70) con i
   senatori per candidatura («cargos») e, se il Ministero li pubblica, i candidati con i loro voti.
   Nel 2026 i candidati stanno in escrutinio.candidaturas: { nombre, apellido1, apellido2, votos,
   partido: { codigo }, cargo }, con cargo vero per gli eletti. Restano letti anche i campi che
   si erano ipotizzati per il 2023 (partidos[].candidatos, electo/elegido).
   { quando, d: [ { codigo, nivel, n, mesas, esc, validi, partiti: { cod: [sigla, nome, seggi] },
                    cand: [[nome, cod, voti, eletto]] } ] } */
const candidato = (c, cod, m = n) => [
  [c.nombre, c.apellido1 || c.primerApellido, c.apellido2 || c.segundoApellido].filter(Boolean).join(' ') || c.nombreCompleto || '',
  cod, m(c.votos), c.cargo === true || c.electo || c.elegido || c.electoProvisional ? 1 : 0];

export function senato(risposte) {
  const d = []; let quando = null;
  const visita = s => {
    const liv = Number(s && s.nivel); if (liv !== 30 && liv !== 70) return;
    const e = s.escrutinio || {}, partiti = {}, cand = [], def = usaDef(e), m = def ? nDef : n;
    /* dal 18/12/2026 gli stessi candidati stanno sia in candidaturas sia in partidos[].candidatos:
       si leggono da candidaturas, e dalle candidature solo se candidaturas manca */
    const tutti = (e.candidaturas || []).filter(c => c && c.partido && c.partido.codigo != null);
    for (const p of e.partidos || []) {
      const cod = String(p.codigo), [sigla, nome, naz] = voce(p, CANDIDATURE.s);
      partiti[cod] = [sigla, nome, m(p.cargos), naz];
      if (!tutti.length) for (const c of p.candidatos || []) cand.push(candidato(c, cod, m));
    }
    for (const c of tutti) cand.push(candidato(c, String(c.partido.codigo), m));
    d.push({ codigo: String(s.codigo), nivel: liv, n: s.nombre || '', mesas: m(s.numMesas), esc: m(e.mesasEscrutadas), validi: m(e.votosValidos), partiti, cand: cand.sort((a, b) => b[2] - a[2]), ...(def ? { def: true } : {}) });
    const f = data(e.fecha);
    if (f && (!quando || f > quando)) quando = f;
  };
  for (const r of [].concat(risposte || [])) {
    if (!r) continue;
    visita(r.scope || r);
    for (const x of Array.isArray(r.mapa) ? r.mapa : []) visita(x);
  }
  return { quando, d };
}

/* L'affluenza della giornata, dal «momento» diurno del sito (getScopeData/<id>/1/2/0/…):
   ogni ambito ha avances.avances = [{ hora: '14:00', participacion, votos, porcentajeMesas,
   avancesAnt: [{ convocatoria: '07-23', participacion }] }, …], con il dato del 2023 alla stessa
   ora. Verificato il 28/11/2026 sulla Spagna, sulle province e sui comuni (livello 90).
   { quando, ore: ['14:00', '18:00'],
     naz: AFF, prov: { '28': AFF }, m: { '28079': [censo, pct1, pct1 2023, pct2, pct2 2023, …] } }
   AFF = { n, censo, a: [[ora, pct, votanti, pct 2023, % seggi che hanno comunicato]] }.
   Una percentuale a 0 vuol dire che quell'ambito non ha ancora comunicato quella rilevazione. */
function avanzi(s) {
  const a = s && s.avances && Array.isArray(s.avances.avances) ? s.avances.avances : [];
  return a.slice().sort((x, y) => n(x.orden) - n(y.orden)).map(x => {
    const ant = (x.avancesAnt || []).find(y => y && y.participacion != null);
    return [String(x.hora || ''), n(x.participacion), n(x.votos), ant ? n(ant.participacion) : null, n(x.porcentajeMesas)];
  });
}
export function affluenza(risposte) {
  const out = { quando: null, ore: [], naz: null, prov: {}, m: {} };
  const visita = s => {
    if (!s || typeof s !== 'object') return;
    const liv = Number(s.nivel), a = avanzi(s);
    if (!a.length) return;
    if (a.length > out.ore.length) out.ore = a.map(x => x[0]);
    const censo = n(s.censoINE) || n(s.censoNoche);
    if (liv === 1) out.naz = { n: s.nombre || '', censo, a };
    else if (liv === 30) out.prov[String(s.codigo).padStart(2, '0')] = { n: s.nombre || '', censo, a };
    else if (liv === 90) out.m[String(s.codigo).padStart(5, '0')] = [censo, ...a.flatMap(x => [x[1], x[3] == null ? 0 : x[3]])];
    const f = data(s.avances.fecha);
    if (f && (!out.quando || f > out.quando)) out.quando = f;
  };
  for (const r of [].concat(risposte || [])) {
    if (!r) continue;
    visita(r.scope || r);
    for (const x of Array.isArray(r.mapa) ? r.mapa : []) visita(x);
  }
  return out;
}

/* Il riassunto ha senso? Almeno la Spagna o una circoscrizione, e i nomi dei partiti. */
export const valido = R => !!R && (!!R.naz || Object.keys(R.circ).length > 0);
