# risultati-spagna

Dashboard per seguire in diretta lo spoglio delle elezioni generali spagnole di domenica 29 novembre 2026 (Congresso dei deputati e Senato). È costruita sulla falsariga di `risultati-israele` e `risultati-brasile`: una sola pagina statica su GitHub Pages che legge i dati del Ministero dell'Interno attraverso un proxy Vercel.

## Cosa c'è

| File | A cosa serve |
|---|---|
| `index.html` | La dashboard, file unico. Base 2023 e confini delle province sono incorporati. |
| `stime.json` | La media dei sondaggi (la scrive il workflow) e gli exit poll in seggi, che si scrivono a mano la sera del voto. |
| `stime-prova.json` | Exit poll inventati per le prove, letti solo con `?stime=prova`. |
| `strumenti/sondaggi.py` | Legge i sondaggi da Wikipedia e calcola la media. |
| `strumenti/exit-wikipedia.py` | La riserva degli exit poll: la sera del voto li legge dalla stessa tabella di Wikipedia. |
| `condivisione.jpg` | L'anteprima del link sui social (1200×630). |
| `bandiera.svg` | La bandiera ufficiale, con lo stemma: icona in alto, icona della scheda del browser e sfondo dell'intestazione. |
| `proxy/` | Il progetto Vercel: `api/mir.js` più `lib/normalizza.js`, che traduce il formato del Ministero. |
| `strumenti/base2023.py` | Rifà `dati/base2023.json`, i risultati 2023 per circoscrizione. |
| `strumenti/mappa.py` | Rifà `dati/mappa.json`, i confini delle province già proiettati. |
| `strumenti/incorpora.py` | Copia i due file di `dati/` dentro `index.html`. |
| `dati/comuni2023.json` | Il voto del 2023 negli 8.131 comuni. Si carica solo quando si apre la mappa dei comuni. |
| `dati/senato2023.json` | I senatori del 2023 collegio per collegio, con i voti dei candidati: base della scheda del Senato. |
| `dati/comuni-mappa.json` | I confini dei comuni, già proiettati (li scrive `strumenti/mappa.py`). |
| `strumenti/comuni.py` | Legge i pacchetti ufficiali del Ministero per comune (`strumenti/fonti/`): rifà `dati/comuni2023.json` e i file del backtest. |
| `proxy/lib/modello.js` | La proiezione dello spoglio, usata dalla pagina (in un Web Worker, `proxy/lib/lavoratore.js`) e dal backtest. |
| `strumenti/backtest/` | I backtest della proiezione dello spoglio e della media dei sondaggi, con i dati e i risultati. |
| `.github/workflows/pages.yml` | Pubblica il sito a ogni push su `main`, senza il limite di 10 ricostruzioni l'ora. |

## Cosa mostra

- **Scrutinio, affluenza, primo partito** e la fonte dell'emiciclo.
- **Chi ha la maggioranza:** PP e Vox contro la soglia di 176, con il PSOE e i suoi alleati e i nazionalisti di centro. Dal 15% dello scrutinio, sotto la barra, **le linee della proiezione** come nella dashboard del Brasile: una per PP e Vox e una per PSOE e alleati, sulla stessa scala, divise dai 176 seggi in «senza maggioranza» e «maggioranza», con la proiezione (linea bianca), la forchetta all’80% e al 95%, i seggi dei voti contati (triangolo giallo) e, sulla linea del PSOE, un cerchio per la somma con i nazionalisti di centro (Junts, PNV, CC). Prima del 10% un rigo dice quando parte.
- **Come finirà lo spoglio:** la proiezione del risultato finale dai comuni già contati, con le forchette e la probabilità della maggioranza (vedi «La proiezione dello spoglio»).
- **La forchetta che si stringe:** il grafico della notte, come quello del Brasile. Sull'asse orizzontale i seggi elettorali scrutinati; la linea gialla è il riparto sui voti contati, quella chiara la proiezione con la forchetta all'80%. Si sceglie fra PP e Vox, PSOE e alleati, PP, PSOE, Vox e Frente Amplio (vedi «La forchetta che si stringe»).
- **Da dove vengono i voti:** i flussi elettorali dal 2023, dall'80% dello scrutinio (vedi «I flussi elettorali»).
- **Voto nazionale:** voti, percentuali, differenza dal 2023, seggi sullo scrutinio, seggi 2023 e una colonna per ogni exit poll.
- **I 350 seggi:** emiciclo con la fonte a scelta (Congresso 2023, exit poll, scrutinio, seggi manuali) e i blocchi secondo ogni fonte.
- **I seggi in bilico:** in ogni circoscrizione l'ultimo seggio assegnato e quanti voti mancano al primo escluso per prenderlo.
- **Simulatore di maggioranza**, con le coalizioni già pronte.
- **Il Senato:** i 209 senatori eletti per partito con il confronto con il 2023, i seggi più contesi e, in una tendina, i 60 collegi con eletti, voti e margine; filtro per i collegi dell'accordo PP-Vox (vedi «Il Senato»).
- **La mappa delle province:** primo partito, blocchi, un partito, spostamento di PP e Vox rispetto al 2023, avanzamento dello scrutinio. Toccando una provincia: voti, seggi, ultimo seggio, confronto con il 2023.
- **La mappa dei comuni:** gli 8.131 comuni, con i voti di stanotte man mano che arrivano (livello «Comuni») o quelli del 2023 («Comuni 2023»). Toccando un comune la mappa ingrandisce la sua provincia; la scheda mostra i voti e il confronto con il 2023 nello stesso comune. Si può cercare un comune per nome. Nella legenda «Il primo partito» ogni partito è un filtro: un tocco lascia accese solo le province o i comuni dove è primo, un secondo tocco (o «Mostra tutti») torna alla mappa completa.
- **Stato dello scrutinio** provincia per provincia.
- **Card per X e Instagram** (modalità redazione): seggi, voto, mappa, seggi in bilico, exit poll, la forchetta che si stringe, i flussi elettorali.

I seggi si ricalcolano dalla pagina: soglia del 3% dei voti validi (schede bianche comprese) in ogni circoscrizione, poi D'Hondt; a parità di quoziente vince la lista con più voti. I seggi per circoscrizione sono quelli del Real Decreto 806/2026 (BOE del 6 ottobre): rispetto al 2023 Madrid passa da 37 a 38, Cadice da 9 a 8.

Le liste territoriali confluiscono nel partito nazionale (PSC, PSdeG e PSE nel PSOE). Il Frente Amplio è confrontato con Sumar del 2023; Front Valencià (Compromís, Podemos ed EUPV nella Comunità Valenciana) e Adelante Andalucía non hanno un termine di confronto. Il riconoscimento è nella costante `GRUPPI`, in testa allo script: una lista che nessuna regola riconosce compare con la sua sigla, in grigio, fra gli altri partiti. **Sigle controllate il 15 novembre 2026** sulle candidature proclamate (BOE-A-2026-23103 del 3 novembre: 534 liste al Congresso, 361 al Senato). Tutte le liste dei partiti principali sono riconosciute, comprese le alleanze locali: Chunta Aragonesista-Frente Amplio, Comuns-Front Ampli, Aramés-Front Ampli, Frente Amplio-Fronte Ampla e -Fronte Zabala, Compromís-Front Valencià, «Paz, casa y trabajo» di Podemos a Ceuta, Unidad del Pueblo Canario (Nueva Canarias, Podemos, IU e Sumar) con il Frente Amplio, UPN-PP in Navarra con UPN. Al Senato: «Senado de Progreso» (PSOE e Frente Amplio) in 44 circoscrizioni, compresa Ceuta; le liste comuni del PSOE a Mallorca, Menorca, Eivissa e Formentera con il PSOE; «Sa Unió» (PP-Compromís) a Formentera con il PP; Formentera Viva (sigla FV) resta una lista a sé e non si confonde con Front Valencià. L'accordo PP-Vox al Senato corrisponde alle liste ufficiali (vedi «Il Senato»). Le altre liste (Frente Obrero, PCTE, Por un mundo más justo, Escaños en blanco, Falange, Geroa Bai, Alhora e le liste locali) compaiono con la loro sigla fra gli altri partiti.

I blocchi (`BLOCCHI` e il campo `b` di `GRUPPI`):

| Blocco | Partiti |
|---|---|
| PP e Vox | PP, Vox, UPN |
| PSOE e alleati | PSOE, Frente Amplio (l'alleanza che ha preso il posto di Sumar), Podemos, Front Valencià, Adelante Andalucía, ERC, EH Bildu, BNG |
| Nazionalisti di centro | Junts, PNV, Coalizione canaria |
| Altri | tutti gli altri (SALF, CUP, PACMA…) |

## La media dei sondaggi e la proiezione

Fino agli exit poll l'emiciclo e il verdetto mostrano **come potrebbe finire secondo i sondaggi**, e il riquadro omonimo dà i dettagli: media per partito, seggi proiettati con la forchetta, seggi medi stimati dagli istituti, probabilità della maggioranza e l'elenco dei sondaggi usati.

**La media** la calcola `strumenti/sondaggi.py` dalla tabella «2026 (with Broad Front)» di [Opinion polling for the 2026 Spanish general election](https://en.wikipedia.org/wiki/Opinion_polling_for_the_2026_Spanish_general_election) e la scrive nel campo `sondaggi` di `stime.json`:
- solo i sondaggi con il campo chiuso nei 21 giorni prima del più recente, uno per istituto (l'ultimo);
- peso che si dimezza ogni 7 giorni e cresce con la radice del campione (fra 0,5 e 2 volte);
- esclusi i sondaggi commissionati dai partiti;
- il PP comprende UPN, come nella tabella; dove Frente Amplio e Front Valencià sono una cifra sola, si toglie la media di Front Valencià.

Il workflow **Media dei sondaggi** (`.github/workflows/sondaggi.yml`) la rifà alle 7:23 e alle 17:23 UTC fino al 28 novembre e fa commit solo se è cambiata; si lancia anche a mano da *Actions → Media dei sondaggi → Run workflow*. Siccome fa commit su `main`, prima di un push a mano conviene un `git pull --rebase`. In locale: `python -I strumenti/sondaggi.py` (con `--prova` stampa senza scrivere).

**La proiezione** si fa nella pagina (`proiezioneSondaggi()`): la media di ogni partito si distribuisce sulle province con il voto del 2023, in proporzione (PSOE, Vox, PP con UPN e i partiti regionali); Frente Amplio e Podemos fuori dalla Comunità Valenciana, Front Valencià solo lì e Adelante Andalucía solo in Andalusia, tutti sulle province dove era forte Sumar; SALF con la stessa quota ovunque. Poi il D'Hondt nelle 52 circoscrizioni con i seggi 2026. Le forchette vengono da 1.000 simulazioni con tre errori: uno comune fra destra e sinistra (2 punti, perché i sondaggi sbagliano spesso tutti dalla stessa parte: nel 2023 il PSOE era sottostimato di circa tre punti), uno per partito e uno per provincia. Al 30 ottobre la proiezione centrale (PP 131, PSOE 108, Vox 68) coincide quasi con la media dei seggi stimati dagli istituti (131, 109, 66).

## L'affluenza della giornata

Il Ministero pubblica l'affluenza alle 14 e alle 18 per la Spagna, le province e ogni comune, con il dato del 2023 alla stessa ora (nel 2023: 40,48% e 53,13%). Il proxy la legge dal «momento» diurno del sito (`getScopeData/<id>/1/2/0/…`, verificato il 28 novembre): `?affluenza=1` è la Spagna con le province, una richiesta, 30 secondi di cache; `?affluenza=comuni` sono le 52 province con i comuni, 52 richieste, 120 secondi di cache (dal Ministero arrivano 17,5 MB, alla pagina 237 KB).

La scheda «L'affluenza» compare il 29 alle 14. **Ogni rilevazione ha la sua finestra di lettura**: dalle 14 (e poi dalle 18) la pagina chiede la Spagna con le province ogni minuto e i comuni ogni due minuti; quando il Ministero dichiara il 100% dei seggi smette di chiedere la Spagna, legge i comuni finché sono arrivati quasi tutti (al massimo 10 minuti) e si ferma. Se il 100% non arriva, la finestra si chiude comunque due ore e mezza dopo l'inizio. Fuori dalle finestre nessuna richiesta di affluenza: chi apre la pagina più tardi fa una sola lettura, e l'affluenza alla chiusura viene dallo scrutinio. Mostra le rilevazioni della Spagna, una tabella **«Dove si vota di più»**, comuni o province raggruppati secondo il primo partito del 2023 (PP, PSOE, Vox, Sumar, partiti regionali e altri) con l'affluenza di oggi, quella del 2023 alla stessa ora e la differenza, e un **grafico di correlazione**: un punto per comune, in orizzontale il voto del 2023 a PP e Vox, al PSOE o a Sumar, in verticale i punti di affluenza in più o in meno del 2023, con la retta di regressione e la r. Il grafico compare per una rilevazione quando l'ha comunicata almeno l'80% dei comuni. Medie, retta e correlazione sono pesate sugli elettori. Nella scheda di ogni provincia e di ogni comune c'è la riga dell'affluenza; fino all'inizio dello scrutinio il riquadro «Affluenza» in alto mostra l'ultima rilevazione.

Oltre alle 14 e alle 18 c'è un terzo momento, **la chiusura**, che viene dallo scrutinio: per la Spagna e le province l'affluenza sui seggi scrutinati, per i comuni quando hanno contato tutti i seggi, confrontata con l'affluenza finale del 2023 calcolata dai comuni (70,4%, senza l'estero). Dalla metà dello scrutinio la scheda mostra la chiusura; il grafico della chiusura compare quando l'80% dei comuni ha contato tutti i seggi.

Nella scheda «Card» ci sono due card in più, che seguono sempre l'ultimo dato: **Card 8 — L'affluenza** (le 14, le 18 e la chiusura, più le barre «dove si vota di più» per primo partito del 2023) e **Card 9 — Affluenza e voto del 2023** (il grafico di correlazione dell'ultimo momento che ha superato l'80% dei comuni, con la variabile scelta nella pagina: PP e Vox, PSOE o Sumar).

Con `?prova=2023` le rilevazioni di oggi sono simulate a partire da quelle vere del 2023 (alle 18 ha comunicato solo il 62% dei comuni, per vedere il grafico che aspetta).

## Le analisi apribili

Tre schede di analisi partono chiuse, con il titolo, una riga di sintesi e il pulsante giallo «Apri l'analisi», e si aprono toccando l'intestazione (la pagina ricorda la scelta, in questo browser): **Il voto nelle comunità autonome** (voti contati e seggi del D'Hondt provincia per provincia, sommati per comunità, con la differenza dal 2023), **Le grandi città** (i dodici comuni con più elettori, con PP, PSOE, Vox, Frente Amplio e l'affluenza a conteggio finito), **Voti e seggi** (quote di voti e di seggi, voti per seggio, i seggi con un proporzionale puro nazionale, cioè D'Hondt sui 350 senza soglia, e l'indice di sproporzione di Gallagher, confrontato con il 2023). Prima dei voti contati mostrano il 2023. I flussi (**Da dove vengono i voti**, dall'80% dello scrutinio) restano sempre aperti, subito dopo «Il voto, partito per partito».

Nella tabella del voto nazionale la colonna **Sondaggi** dà la media degli ultimi sondaggi e, a voti contati, quanto il risultato se ne discosta; dal 90% dello scrutinio la scheda degli exit poll aggiunge i seggi sbagliati da ognuno e lo scarto su PP e Vox.

**Il voto dall'estero, una stima.** Il voto dei residenti all'estero (CERA) si conta allo scrutinio generale, da venerdì 4 dicembre (il quinto giorno dopo il voto). Nella scheda dei seggi in bilico, per ogni provincia contata almeno al 90%, la pagina aggiunge ai voti di stanotte il voto dall'estero del 2023 di ogni partito (il totale della provincia nel 2023 meno la somma dei comuni) e rifà il D'Hondt: se un seggio cambia, lo scrive come stima. Sui voti del 2023 ritrova lo spostamento vero di allora, a Madrid dal PSOE al PP. Da fare lunedì 30: il passaggio ai risultati definitivi (il campo `def` del Ministero, che comprende il voto dall'estero) e una mappa del voto dall'estero per provincia.

**Le mappe**: un dito sposta la mappa, due la ingrandiscono, la rotellina ingrandisce con Ctrl (o quando la mappa è già ingrandita); i pulsanti + e − sono sempre visibili, «Tutta la Spagna» quando la mappa è ingrandita. Sul telefono la pagina si scorre toccando fuori dalla mappa. La modalità **Affluenza** colora province e comuni secondo l'affluenza rispetto al 2023 (alle 14, alle 18 o alla chiusura), da −5 a +5 punti.

## Togliere un blocco dalla pagina

In modalità redazione, in cima alla pagina, la scheda **«I blocchi della pagina»** elenca i blocchi con due caselle. **«Qui»** toglie il blocco solo dal proprio schermo, subito, e resta salvato in quel browser (per screenshot, dirette, schermi in studio). **«A tutti»** prepara il testo di `blocchi.json` (`{ "nascosti": ["senCard", …] }`): pubblicato il file (lo modifica Claude su richiesta, o si incolla il testo su GitHub), le pagine aperte lo rileggono ogni minuto e tolgono il blocco senza ricaricare. Il file è separato da `stime.json`, dove scrivono i bot. Gli identificativi sono quelli delle sezioni: `affCard`, `verdetto`, `sondCard`, `proiezCard`, `trCard`, `natCard`, `mainGrid`, `bilicoCard`, `barreCard`, `flCard`, `ccaaCard`, `cittaCard`, `vsCard`, `mappaCard`, `senCard`, `simCard`, `scrCard`.

## I comuni

**Il 2023.** I voti per comune vengono dal pacchetto ufficiale del Ministero `02202307_MUNI.zip` («Área de descargas» di infoelectoral), conservato in `strumenti/fonti/`. Il server di infoelectoral non risponde alla rete della redazione né ai server di GitHub (403): il file è stato scaricato il 10 novembre dal browser integrato di Claude, che invece lo raggiunge. I file sono a lunghezza fissa, descritti nel `FICHEROS.doc` dentro lo zip. Controlli fatti da `strumenti/comuni.py`: in tutti gli 8.131 comuni i voti delle liste tornano con il totale; la somma dei comuni è 204.649 voti validi sotto il totale nazionale, cioè il voto dall'estero (CERA), che il Ministero conta solo per provincia.

**I confini** sono quelli dell'IGN nella versione di es-atlas (MIT), proiettati come le province da `strumenti/mappa.py` e salvati con la topologia (archi condivisi), circa 1 MB. I codici INE dei comuni coincidono con quelli del Ministero: 8.131 su 8.131.

**Il disegno.** I comuni sono disegnati su un canvas, non come forme SVG: 8.133 forme SVG erano lente sul telefono (35-50 ms a ogni aggiornamento sul computer, 4-6 volte tanto su un telefono). Ora i colori si calcolano una volta per ogni nuovo dato, la mappa intera si ridisegna in circa 6 ms e una provincia ingrandita in meno di 1 ms; il comune toccato si trova con una griglia di celle in 0,2 ms. Sul telefono: un tocco ingrandisce la provincia e apre il comune nella scheda, subito sotto la mappa; due dita ingrandiscono, un dito sposta la mappa ingrandita, il doppio tocco ingrandisce. Sul computer la rotella ingrandisce e il puntatore mostra il nome del comune.

**La sera del voto** il proxy chiede al Ministero le 52 province, ognuna con la mappa dei suoi comuni (percorso `MIR_COMUNI`, che nel 2023 era `getScopeData/<provincia>/1/2/1/1/90`: da verificare quando il sito apre), e le restituisce in una risposta sola (`?comuni=tutti`). La pagina la chiede ogni due minuti dai primi voti contati: serve alla mappa dei comuni e alla proiezione dello spoglio. La cache del proxy tiene la risposta 90 secondi, quindi al Ministero arrivano al massimo 52 richieste ogni 90 secondi, comunque vada il traffico. Se i comuni non arrivano, la pagina lo scrive sotto la mappa e il resto funziona come prima; `?comuni=28` restituisce una provincia sola, per controllo.

**La prova generale** (`?prova=2023`) ora rifà lo spoglio comune per comune: dentro ogni provincia arrivano prima i comuni piccoli, con un po' di disordine, e l'ultimo comune del momento è contato in parte. Il vantaggio iniziale del PP nei comuni piccoli si vede da solo. A fine spoglio si aggiunge il voto dall'estero di ogni provincia, e il riparto ridà esattamente i 350 seggi del 2023.

## Il Senato

Si vota anche per il Senato, con una scheda a parte. I senatori eletti sono **209** in **60 collegi**: 4 per provincia, 3 a Mallorca, Gran Canaria e Tenerife, 1 in ciascuna delle altre isole, 2 a Ceuta e 2 a Melilla. Dal 2026 Formentera elegge un senatore suo, separata da Eivissa (riforma dell'articolo 69.3 della Costituzione, sancita a maggio 2026, e Ley Orgánica 2/2026 sulla legge elettorale): nel 2023 i collegi erano 59 e gli eletti 208. Il voto è limitato (3 preferenze dove si eleggono 4 senatori, 2 dove 3, una dove 1 o 2) e sono eletti i candidati più votati. I senatori designati dai parlamenti delle comunità autonome non si votano alle generali e la pagina non li conta.

**Nella pagina** c'è una scheda «Il Senato» prima della mappa, compatta: una barra con i senatori eletti o in testa per partito e, sotto, ogni partito con la differenza dal 2023 (prima dei voti, gli eletti del 2023); poi, solo con i voti, i quattro seggi più contesi, cioè dove la sfida più stretta fra un escluso e l'ultimo eletto di un altro partito si decide per meno voti. Tutti i collegi sono in una tendina chiusa, una riga ciascuno con gli eletti in pallini e il margine; toccando una riga si aprono nomi, voti, scrutinio ed esito del 2023, e la riga resta aperta agli aggiornamenti. Il filtro «Accordo PP-Vox» lascia i collegi toccati dall'accordo del 26 ottobre 2026: Vox non presenta candidati a Valencia, Castellón, Cádiz, nelle Baleari, a Las Palmas e a Santa Cruz de Tenerife (nelle liste del PP c'è un indipendente indicato da Vox); il PP non si presenta a Gipuzkoa, Girona e Tarragona. Nel dettaglio di ogni provincia, sotto la mappa, c'è anche il suo risultato al Senato.

**I gruppi.** Le candidature del Senato passano per le stesse regole del Congresso, con due eccezioni: «Sa Unió de Formentera» (PP e Compromís di Formentera) va al PP e non al Front Valencià; le coalizioni «Senado de Progreso» (PSOE e Movimiento Sumar, in alcune province) hanno un gruppo loro, nel blocco della sinistra.

**Il 2023** è in `dati/senato2023.json`: per ogni collegio nome, senatori, voti validi e i candidati con candidatura, voti ed esito (il nome solo per gli eletti). Viene dal pacchetto ufficiale del Ministero `03202307_MUNI.zip` (file 03, 04, 07 e 08), scaricato il 11 novembre dal browser integrato e letto lì: il file JSON è uscito dal browser, lo zip no. Controlli: 59 collegi, 208 eletti, PP 120; la prova generale a spoglio completo rielegge gli stessi senatori in tutti i 59 collegi.

**La sera del voto** il proxy risponde a `?senato=1` con quattro richieste al Ministero: la Spagna con le province dentro (`MIR_SENATO`) e le tre province con le isole (`MIR_SENATO_ISOLE`, livello 70), con 30 secondi di cache. La pagina la chiede al massimo una volta al minuto, dopo ogni aggiornamento del Congresso. Il percorso del Senato (`2/3` al posto di `1/2`) è verificato il 28 novembre: 66 ambiti tra province e isole, con i 1.604 candidati in `escrutinio.candidaturas`. Se il Senato non arriva, la scheda lo scrive in fondo e il Congresso funziona come prima.

**La prova generale** rifà anche il Senato: i voti dei candidati del 2023, nella parte contata della loro provincia, con un po' di rumore finché lo spoglio non finisce.

## La proiezione dello spoglio

Durante lo spoglio il riquadro **Come finirà lo spoglio** stima il risultato finale del conteggio a partire dai comuni già contati.

**Quando si vede** (le soglie vengono dal backtest qui sotto, e sono sulla quota di seggi elettorali scrutinati che pubblica il Ministero):
- **sotto il 15%, mai** (deciso il 29 novembre 2026, il giorno del voto; dal 15 novembre era il 10%, prima il 5%): al 5% la forchetta all'80% contiene il risultato vero 3 volte su 4 e su PP+Vox l'errore medio è di 1-3 seggi, ma sale a 8 in un'elezione di grandi spostamenti fra città e campagna come aprile 2019 (vedi il backtest);
- **dal 15%, il riquadro, l'emiciclo e il titolo principale,** l'emiciclo e il titolo solo se il controllo sull'ordine di arrivo è superato: su PP+Vox l'errore medio è di 2-4 seggi; dal 90% tornano i voti contati (fino al 29 novembre era il 97%), e i blocchi del risultato reale salgono sopra quelli della proiezione;
- **solo con i dati dei comuni:** in ogni provincia dove il Ministero ha contato qualcosa, i comuni ricevuti devono coprire almeno l'85% dei seggi elettorali che il Ministero dà per scrutinati. Se mancano province o i comuni restano indietro, la proiezione non si vede; in modalità redazione il riquadro dello scrutinio dice perché.

**Il controllo sull'ordine di arrivo.** Il backtest prova ordini di arrivo simulati; quello vero di stanotte può essere diverso. A ogni aggiornamento il modello si mette alla prova da solo: con gli stessi comuni contati finora, nella stessa misura, rifà la proiezione da novembre 2019 al 2023, di cui conosce il risultato. Se così sbaglia più del doppio di quanto sbagliava in media nel backtest allo stesso punto dello spoglio (in seggi spostati, o 2,5 volte su PP+Vox, con un minimo di 3 seggi), il riquadro avverte in giallo che con quest'ordine di arrivo la proiezione è meno affidabile, e la proiezione non va nei titoli. Altrimenti il riquadro lo dice in verde. Il controllo è in `proxy/lib/lavoratore.js`, le soglie in `BACKTEST` nella pagina.

**Il problema.** In Spagna arrivano prima i comuni piccoli, più a destra della media, e le grandi città per ultime. Il riparto sui voti contati, quello che mostra il Ministero, all'inizio sbaglia di molto: con il 2% dello spoglio di decine di seggi.

**Il metodo** (`proxy/lib/modello.js`, usato dalla pagina in un Web Worker e dal backtest):
- ogni comune contato si confronta con se stesso all'elezione precedente (per il 2026 il 2023), per famiglie di partiti che esistono in entrambe (Sumar 2023 è la famiglia di Frente Amplio, Podemos, Front Valencià e Adelante Andalucía; PP e UPN stanno insieme; le bianche sono una famiglia a sé);
- per ogni famiglia si misura il rapporto fra i voti presi e quelli attesi con le quote della volta precedente, nella stessa provincia e nella stessa classe di dimensione dei comuni; dove i comuni contati sono pochi la stima si avvicina a quella della provincia e poi a quella nazionale della stessa classe;
- un partito che la volta precedente non c'era (SALF) prende la quota osservata nei comuni contati della stessa provincia e classe;
- i comuni non contati votano come la volta precedente, corretti da quei rapporti e dall'affluenza stimata allo stesso modo; un comune contato in parte vota, nella parte che manca, come nella parte contata;
- poi il D'Hondt in ogni circoscrizione. L'incertezza viene da 400 simulazioni con un errore per famiglia comune a tutto il paese e uno per provincia, più largo dove si è contato poco.

Il voto dall'estero (CERA) non entra: si conta giorni dopo. La proiezione stima il conteggio della notte, cioè il 100% del Ministero.

**I dati.** La sera del voto la pagina chiede al proxy tutti i comuni insieme (`?comuni=tutti`) ogni due minuti, dai primi voti contati. Servono sia alla proiezione sia alla mappa dei comuni.

### Il backtest dello spoglio

`node strumenti/backtest/backtest.mjs 30` rifà lo spoglio di tre elezioni vere partendo da quella precedente, con i dati ufficiali per comune (`strumenti/fonti/`, il 2016 e i 2019 dal repository JaimeObregon/infoelectoral che conserva i file del Ministero): giugno 2016 → aprile 2019, aprile 2019 → novembre 2019 e novembre 2019 → luglio 2023. `SCENARI=…` (nomi separati da virgola, come in `risultati.json`) ne rifà solo alcuni; `DETTAGLIO=1` stampa lo scarto per partito al 5% e al 10%. Per ognuna 30 notti simulate, con l'ordine di arrivo della prova generale (prima i comuni piccoli, ogni provincia con il suo ritmo); per aprile 2019 e per il 2023 anche 30 notti con un ordine del tutto casuale. A ogni punto si confronta con il risultato finale del conteggio. «Seggi spostati» è la metà della somma degli scarti fra partiti; la forchetta è quella all'80%. I risultati completi sono in `strumenti/backtest/risultati.txt`.

| Spoglio | Apr→nov 2019: grezzo | modello | forchetta 80% | Nov 2019→2023: grezzo | modello | forchetta 80% |
|---|---|---|---|---|---|---|
| 2% | 90,8 | 21,8 | 75% | 91,3 | 18,8 | 73% |
| 5% | 49,4 | 17,2 | 81% | 49,2 | 11,9 | 81% |
| 10% | 26,7 | 11,5 | 88% | 18,9 | 7,1 | 87% |
| 20% | 12,7 | 5,4 | 97% | 10,9 | 4,5 | 91% |
| 30% | 8,6 | 3,1 | 99% | 8,2 | 3,1 | 92% |
| 50% | 4,7 | 1,9 | 100% | 5,3 | 2,3 | 94% |
| 80% | 2,6 | 0,7 | 100% | 2,2 | 0,6 | 99% |

Seggi spostati in media su 30 notti; «forchetta» è la quota di partiti il cui risultato vero cade nella forchetta all'80%. Sulla somma di PP e Vox, con il 5% contato, il riparto grezzo sbagliava in media di 27-39 seggi, la proiezione di 1-3; con il 10%, 4-7 contro 2.

Con un ordine di arrivo del tutto casuale (2023, 30 notti) la proiezione fa anche meglio: 11,2 seggi spostati con il 2% contro 87,6 del riparto grezzo, 3,7 con il 10% contro 11,3, forchetta all'80% fra il 77% e il 100%.

**Un'elezione molto diversa dalla precedente: giugno 2016 → aprile 2019** (backtest aggiunto il 15 novembre 2026). In tre anni Vox passò dallo 0,2% al 10%, il PP perse metà dei voti, il PSOE ne guadagnò un terzo; nel 2016 Convergència (CDC) è collegata a Junts.

| Spoglio | Seggi spostati: grezzo | modello | PP+Vox: grezzo | modello | forchetta 80% | Ordine casuale: modello | PP+Vox |
|---|---|---|---|---|---|---|---|
| 2% | 91,9 | 24,3 | 29,3 | 12,0 | 68% | 15,9 | 5,8 |
| 5% | 58,2 | 18,3 | 7,2 | 7,9 | 76% | 10,0 | 4,4 |
| 10% | 39,0 | 10,5 | 13,1 | 3,5 | 86% | 6,4 | 2,4 |
| 20% | 23,9 | 5,0 | 9,8 | 1,6 | 93% | 4,8 | 1,7 |
| 30% | 15,5 | 4,2 | 5,4 | 1,1 | 93% | 4,4 | 1,8 |
| 50% | 8,4 | 3,0 | 2,6 | 0,8 | 98% | 3,2 | 1,3 |
| 80% | 2,9 | 1,2 | 0,8 | 0,4 | 99% | 0,9 | 0,3 |

Anche qui la proiezione batte il riparto grezzo a ogni punto sul totale dei seggi. Il punto debole è il 5% con i comuni piccoli per primi: su PP e Vox la proiezione sbaglia in media di 8 seggi, come il riparto grezzo, contro 1-3 negli altri due backtest. Non è Vox, che la proiezione segue bene pur partendo quasi da zero (+1 seggio): è il PP, sovrastimato di 8 seggi, con il PSOE sottostimato di 6. Nel 2019 il PP crollò soprattutto nelle città, e al 5% si sono contati quasi solo paesi: lo spostamento delle città non si vede ancora. Dal 10% l'errore su PP e Vox scende a 3,5 seggi, dal 20% sotto 2. Per questo la proiezione si mostra solo dal 10%, nel riquadro come nel titolo e nell'emiciclo: in una notte di grandi spostamenti fra città e campagna, i numeri del primo quarto d'ora sarebbero fuorvianti.

La proiezione batte sempre il riparto sui voti contati, e di molto all'inizio. La forchetta all'80% contiene il risultato vero circa 3 volte su 4 nei primissimi minuti e quasi sempre dopo il 20%: all'inizio è un po' stretta, dopo è prudente. Il backtest non può provare un ordine di arrivo molto diverso da quelli simulati, né un'elezione molto diversa dalla precedente: in quei casi l'errore iniziale sarà più alto.

### Il backtest della media dei sondaggi

`python -I strumenti/backtest/sondaggi2023.py` rifà la media dei sondaggi come sarebbe stata il 17 luglio 2023, ultimo giorno in cui si potevano pubblicare, con lo stesso codice di `strumenti/sondaggi.py` (26 istituti); `node strumenti/backtest/sondaggi2023.mjs` la proietta in seggi con le regole della pagina, partendo da novembre 2019.

| | PP | PSOE | Vox | Sumar | PP+Vox+UPN |
|---|---|---|---|---|---|
| Media dei sondaggi, voti | 33,9% | 28,3% | 13,2% | 13,4% | |
| Risultato, voti | 33,1% | 31,7% | 12,4% | 12,3% | |
| Proiezione della media, seggi | 140 (122–152) | 104 (95–125) | 38 (29–44) | 36 (28–42) | 181 (159–193) |
| Seggi medi stimati dagli istituti | 143 | 109 | 34 | 33 | |
| Risultato, seggi | 137 | 121 | 33 | 31 | 171 |

La proiezione avrebbe dato a PP e Vox la maggioranza in 56 simulazioni su 100; finirono a 171, dentro la forchetta, come 10 partiti su 11 (fuori UPN, per come Navarra Suma del 2019 è stata attribuita). L'errore viene soprattutto dai sondaggi, che sottostimavano il PSOE di 3,4 punti: date alla stessa proiezione le percentuali vere del 2023, i seggi spostati scendono da 19 a 6 (PP 134, PSOE 124, Vox 31, Sumar 30). La traduzione da voti a seggi regge; l'incertezza vera è quella dei sondaggi, e per questo la forchetta tiene conto di un errore comune fra destra e sinistra.

## La forchetta che si stringe

A ogni aggiornamento la pagina segna, al punto dello scrutinio, due cose: i seggi che darebbe il riparto D'Hondt sui voti contati (linea gialla, solo quando tutte le 52 circoscrizioni hanno voti, altrimenti mancano seggi) e, quando il riquadro della proiezione si vede (dal 15%), la proiezione con la forchetta all'80% e al 95% (linea chiara e due fasce, come nel grafico del Brasile). Il grafico è disegnato alla larghezza vera dello schermo, così le scritte hanno le misure e i colori del resto della pagina; sul telefono i numeri finali stanno in un rigo sotto il grafico. La linea della maggioranza assoluta (176) compare nelle viste dei blocchi; in quelle dei partiti c'è il risultato del 2023. La proiezione si segna solo se è stata calcolata sui dati di quel momento, non su quelli del giro prima. Passando sul grafico col mouse, o toccandolo sul telefono, una riga verticale si ferma sul punto più vicino e un riquadro dà i numeri di quel momento: proiezione, forchetta all'80% e al 95%, seggi con i voti contati. Il riquadro resta al suo posto quando arrivano dati nuovi; sul telefono sparisce quando si scorre la pagina o si tocca altrove.

La storia resta nel browser di chi tiene aperta la pagina (`localStorage`, per tre giorni): chi la ricarica ritrova il grafico. **Per chi apre la pagina a metà notte, la storia è pubblicata**:

- il workflow «Storia della notte» (`.github/workflows/notte.yml`) parte domenica 29 novembre alle 19:17 italiane, con un secondo orario di riserva alle 19:47;
- un browser senza schermo, su GitHub, apre la pagina con `?registra=1` e la lascia lavorare come un lettore (`strumenti/registra-notte.mjs`, con Playwright). Il calcolo è quello della pagina, non una copia: i numeri pubblicati sono identici;
- ogni minuto, se la storia è cambiata, la scrive in `dati/live/traccia.json` nel ramo `notte` del repository, con le API di GitHub. Il ramo `main` e Pages non si toccano; circa 20 KB compressi a fine notte;
- la pagina dei lettori la rilegge da raw.githubusercontent.com ogni due minuti. Fino all'ultimo punto pubblicato vale quella, dopo i punti visti da quel browser: due calcoli diversi non si alternano sulla stessa linea. Nella notte vera un dato più vecchio di quello già segnato si ignora, non cancella punti;
- se il registratore riparte a notte iniziata, tiene i punti già pubblicati prima del suo primo punto;
- si ferma a spoglio concluso o dopo 5 ore e 40 minuti. **Se alle 19:50 non è partito**, si lancia a mano: Actions → Storia della notte → Run workflow, modo «notte». Il workflow riparte ogni 29 novembre: dopo il voto va spento o cancellato;
- **la prova:** Run workflow con il modo «prova» rifà la prova generale del 2023 al 100% e scrive nel ramo `notte-prova`; la pagina lo legge con `?storia=notte-prova&feed=1`. Nella prova generale il grafico si ricostruisce da solo fino al punto del cursore, come in Brasile: chi salta al 60% vede tutta la notte fin lì (un passo ogni 2 punti del cursore, con un secondo lavoratore e 200 simulazioni per passo, in qualche decina di secondi: intanto in alto a destra si legge «ricostruzione della notte in corso»). Tornando indietro si cancellano i punti più avanti; «Nuova simulazione» lo azzera e lo ricostruisce.

La card 6 disegna lo stesso grafico, con la vista scelta nella pagina.

## I flussi elettorali

Come nella dashboard di Israele: nessuno sa come ha votato il singolo elettore, e i flussi si stimano con la **regressione ecologica**. Per ogni comune già contato del tutto si prendono le quote degli elettori che nel 2023 hanno votato ciascun partito o non hanno votato, e le stesse quote di oggi; si cercano le probabilità di passaggio (ogni riga somma a 1, nessuna negativa) che spiegano meglio il voto di oggi, pesando i comuni per numero di elettori. Il calcolo è nella pagina (`flStima`, minimi quadrati vincolati con FISTA).

- **A parte in ogni comunità autonoma** (Ceuta e Melilla con l'Andalusia): la Catalogna o i Paesi Baschi non votano come il resto del paese, e una stima unica darebbe flussi falsi. Il totale è la somma. Il menu del riquadro mostra le comunità con almeno 15 comuni contati e metà degli elettori coperti; le stime per comunità sono più fragili di quella nazionale.
- **I gruppi:** PP, PSOE, Vox, Sumar (2023) e Frente Amplio, Podemos, Se acabó la fiesta (2026), i partiti regionali e nazionalisti insieme (ERC, Junts, Bildu, PNV, BNG, CC, CUP, Front Valencià, Adelante Andalucía e le liste di una sola provincia), le altre liste con le schede bianche e nulle, i non votanti. UPN, che nel 2026 corre con il PP in Navarra, è contata con il PP. Sono in `FL_ORD` e `flCat`.
- **Restano fuori** il voto dall'estero, che non ha comune, e i comuni contati a metà. I nuovi elettori finiscono soprattutto fra i non votanti del 2023.
- **Quando si vedono:** dall'80% dello scrutinio e solo se i comuni contati del tutto hanno almeno il 60% degli elettori del 2023 (`FL_DA`, `FL_COP`). Prima arrivano soprattutto i comuni piccoli, e la stima descriverebbe la Spagna dei paesi più che quella delle città. `?flussi=1` li accende prima, per le prove.

**La prova sul 2019.** Nella prova generale i flussi vanno da novembre 2019 al 2023. All'80% dello scrutinio simulato i comuni contati del tutto avevano il 72% degli elettori, e ogni flusso era entro 3 punti da quello calcolato a spoglio finito; già al 60% (49% degli elettori) la differenza era la stessa. I risultati sono plausibili e in linea con i sondaggi post-voto di allora: 70 elettori di Ciudadanos su 100 al PP, 28 di Vox su 100 tornati al PP, 20 di Unidas Podemos su 100 al PSOE. La soglia dell'80% è quindi prudente: lascia margine per un ordine di arrivo diverso da quello simulato. La stima vede bene i flussi grandi e male quelli di pochi punti, soprattutto fra due partiti che crescono e calano negli stessi comuni.

La card 7 disegna il diagramma nazionale; il titolo automatico riporta il passaggio più grande fra due partiti diversi.

## Da dove arrivano i dati

**Il sito dei risultati del 2026 è `resultados.29neleccionesgenerales.com` e apre sabato 28 novembre alle 13:00**, lo dice il [comunicato del Ministero dell'Interno del 26 novembre](https://www.interior.gob.es/opencms/es/detalle/articulo/Una-web-y-una-app-facilitaran-el-seguimiento-en-tiempo-real-de-los-resultados-electorales-del-29N/), con l'app «Elecciones Generales 29N». Il 27 risponde 403; **il 28 alle 13 è aperto e il proxy legge Congresso, comuni (52 province, 8.132 comuni) e Senato** (la pagina pubblica del sito dice «disponibile dal 29», ma il backend risponde già). Nel 2023 il Ministero li pubblicava su `resultados.generales23j.es`. Dal 10 novembre rispondeva anche `resultados.29neleccionesgenerales.es`, su CloudFront e con una password (HTTP «Basic», 401): era la fase di preparazione, e il proxy lo ha interrogato fino al 27, quando è passato al `.com`. Appena il sito apre, la diagnostica del proxy lo dice.

Il formato è quello del 2023, ricostruito dall'archivio di Wayback Machine: un'API JSON chiamata `backend-difu`, con un file per ambito.

```
backend-difu/scope/data/getScopeData/<scopeId>/1/2/1/0         un ambito (Spagna, provincia, comune)
backend-difu/scope/data/getScopeData/<scopeId>/1/2/1/1/30      la Spagna con le 52 province dentro
backend-difu/nomenclator/getNomenclator?v=…                   l'elenco di tutti gli ambiti
```

Lo scopeId è il codice seguito dal livello, scritto in esadecimale su 24 cifre: la Spagna è `…0b` (codice 1, livello 1), Madrid `…b0e` (codice 28, livello 30). Ogni ambito ha `escrutinio.partidos[]` con sigla, voti e seggi, e la sigla nazionale (`agrupaciones` di livello 1). I dettagli sono in testa a `proxy/lib/normalizza.js`.

**Nel 2026 tre differenze, verificate il 28 novembre.** Le candidature negli ambiti hanno solo il codice, senza sigla né nome, e i codici non sono quelli del 2023: sigla, nome e partito nazionale stanno nel catalogo `backend-difu/nomenclator/getPartidosColorAgrup`, copiato in `proxy/lib/candidature.js` (versione 12; Congresso = elezione 2, Senato = 3, convocatoria `11-26`). Anche la data (`fecha`) è una coppia `{ pro, def }`. I candidati del Senato stanno in `escrutinio.candidaturas`, con `partido.codigo` e `cargo` vero per gli eletti. Se `getConfig` porta una versione nuova del catalogo, va ricopiato.

Se nel 2026 il Ministero cambia fornitore o formato, va riscritto solo `normalizza.js` (la pagina legge il riassunto del proxy, non il formato del Ministero). Se cambia solo l'indirizzo, bastano le variabili d'ambiente su Vercel, senza toccare il codice:

| Variabile | Predefinito |
|---|---|
| `MIR_BASE` | `https://resultados.29neleccionesgenerales.com/` |
| `MIR_RUTA` | `backend-difu/scope/data/getScopeData/{id}/1/2/1/0` |
| `MIR_MAPA` | `backend-difu/scope/data/getScopeData/{id}/1/2/1/1/30` |
| `MIR_COMUNI` | `backend-difu/scope/data/getScopeData/{id}/1/2/1/1/90` |
| `MIR_SENATO` | `backend-difu/scope/data/getScopeData/{id}/2/3/1/1/30` |
| `MIR_SENATO_ISOLE` | `backend-difu/scope/data/getScopeData/{id}/2/3/1/1/70` |

**Il canale per i media.** Il Ministero apre un repository di dati riservato ai media accreditati, con i file di avanzamento e scrutinio e un documento che ne descrive il formato. La richiesta andava fatta alla Secretaría de Estado de Comunicación entro il **28 ottobre alle 15**; credenziali il 17 novembre, una connessione per testata. Se una testata con cui lavori è accreditata, quella è la fonte più solida: il proxy si adatta con una funzione nuova in `normalizza.js`.

**I dati 2023** (`dati/base2023.json`) vengono dalle voci «… (Congress of Deputies constituency)» di Wikipedia in inglese, che riportano i risultati definitivi della Junta Electoral Central, voto dall'estero compreso. Il server dei dati storici del Ministero (`infoelectoral.interior.gob.es`) non risponde da fuori Spagna. Il controllo: con le stesse regole della pagina, il riparto dà PP 137, PSOE 121, Vox 33, Sumar 31, ERC 7, Junts 7, EH Bildu 6, PNV 5, BNG 1, CC 1, UPN 1, cioè il risultato ufficiale, provincia per provincia. Nella voce di Cáceres i «Valid votes» hanno una cifra sbagliata; lo script la corregge con la somma di liste e bianche.

## 1. Pubblicare il proxy su Vercel

Il nome del progetto deve essere `spagna-2026-feed-proxy`, così l'indirizzo coincide con quello predefinito nella pagina: `https://spagna-2026-feed-proxy.vercel.app/api/mir`.

```
cd proxy
npx vercel link        # crea il progetto «spagna-2026-feed-proxy»
npx vercel --prod
```

**Il progetto Vercel non deve essere collegato al repository GitHub.** Il 10 novembre lo era (Vercel lo collega da solo al primo `vercel link`): a ogni commit, compresi quelli automatici della media dei sondaggi, ripubblicava la cartella principale, cioè la pagina, al posto del proxy, e `/api/mir` rispondeva 404. È stato scollegato con `npx vercel git disconnect`; il proxy si pubblica solo dalla cartella `proxy/` con `npx vercel --prod`. Se un giorno lo si vuole collegare di nuovo, va impostata **Root Directory = `proxy`** nelle impostazioni del progetto. La funzione gira a Parigi (`cdg1`, in `vercel.json`: Vercel non ha una regione in Spagna). Le richieste ammesse arrivano da `https://angrisanidj.github.io` e da `localhost`; per altri domini modifica `ORIGINI` in `api/mir.js`.

Il proxy prova prima la Spagna con le province dentro (una richiesta); se la risposta non le contiene tutte, chiede le 52 province, 6 alla volta. La cache del CDN di Vercel tiene ogni risposta 20 secondi, quindi molti lettori aperti producono al massimo un giro di richieste al Ministero ogni 20 secondi. Dopo un 429 o un 403 il proxy si ferma un minuto.

**Anche gli errori restano in cache.** Il CDN di Vercel conserva solo le risposte 200: un errore con il suo stato vero (502, 503) passerebbe ogni volta dalla funzione, e con il Ministero in difficoltà ogni lettore, ogni 30 secondi, farebbe ripartire una lettura completa. Per questo, dal 17 novembre, gli errori escono con 200, il messaggio in `errore` e lo stato vero nell'intestazione `X-Mir-Errore`; la pagina guarda la forma della risposta, non lo stato. Ogni istanza della funzione ricorda poi l'ultima risposta per i secondi del suo `s-maxage`, e le richieste che arrivano mentre una lettura è in corso aspettano quella. Se la prima richiesta riceve un errore del server (5xx), il proxy non prova le 52 province una per una: 53 richieste in più non aiutano un Ministero in difficoltà. Provato con un finto Ministero in errore: 20 lettori insieme, 1 richiesta (prima 1.080); sul proxy vero, dalla seconda richiesta in poi `X-Vercel-Cache: HIT`, anche con `Cache-Control: no-cache` del browser.

### Diagnostica, appena il sito dei risultati esiste e poi il giorno prima

```
https://spagna-2026-feed-proxy.vercel.app/api/mir?diag=1
https://spagna-2026-feed-proxy.vercel.app/api/mir?grezzo=28
```

La diagnostica prova la Spagna con le province, la Spagna da sola e Madrid: stato HTTP, latenza, intestazioni anti-bot (`waf`) e un riassunto (province trovate, seggi elettorali, voti validi). `?grezzo=28` restituisce Madrid così come la pubblica il Ministero (`1` per la Spagna), utile per controllare il formato.

| Esito | Significato |
|---|---|
| 200 con un riassunto | La catena funziona. Prima del voto i voti sono zero. |
| 404 o errore DNS | Il sito non c'è ancora, o ha un altro indirizzo: imposta `MIR_BASE`. |
| 200 con `riassunto: null` | Il formato è cambiato: guarda `inizio` e `?grezzo=1`, poi adatta `normalizza.js`. |
| 403, o 202 con `waf` | Blocco anti-bot verso Vercel, come in Israele: vedi «Se il feed si blocca». |

## 2. Pubblicare la pagina

Crea il repository `angrisanidj/risultati-spagna` e carica tutto (`proxy/` non dà fastidio). Poi passa GitHub Pages alla pubblicazione con il workflow, una volta:

```
gh api -X POST repos/angrisanidj/risultati-spagna/pages -f build_type=workflow
```

La pagina va aperta da un server (GitHub Pages o `python -m http.server`): dal disco funziona, ma senza `stime.json`.

## 3. La prova generale

- **`…/risultati-spagna/?prova=2023`** simula una notte di spoglio con i risultati veri del 2023. Ogni circoscrizione ha un suo ritmo (le grandi più lente) e i primi seggi contati sono più a destra della media, come nelle notti vere: si vede il vantaggio iniziale del PP restringersi. Al 100% il riparto deve dare il risultato ufficiale. «Nuova simulazione» cambia l'ordine di arrivo.
- **`?feed=1`** accende subito il feed (senza, la pagina non chiama il proxy fino a domenica 29 novembre alle 19:30, poi si accende da sola).
- **`?proxy=https://…`** sostituisce il proxy predefinito.
- **`?copia=1`** legge solo la copia in `dati/live/escrutinio.json`, senza proxy.
- **`?stime=prova`** legge gli exit poll da `stime-prova.json` invece che da `stime.json`: si prova tutto il percorso degli exit poll (screenshot, file, push, Pages) senza mostrarli ai lettori. La media dei sondaggi resta quella di `stime.json`, il file si rilegge ogni 15 secondi a qualunque ora e in alto compare l'etichetta «Exit poll di prova». Si combina con `?prova=2023`.

## La sera del voto

La scaletta della notte, ora per ora, con cosa fare se qualcosa si rompe, è in [NOTTE.md](NOTTE.md).

**Orari:** i seggi chiudono alle **20**, la stessa ora in Italia; alle Canarie alle 20 locali, cioè le 21. Gli exit poll escono alle 20. Il voto degli spagnoli residenti all'estero (CERA) si conta allo scrutinio generale, da venerdì 4 dicembre, e può spostare qualche ultimo seggio: nel 2023 ha tolto un seggio di Madrid al PSOE per darlo al PP.

### Exit poll

Si scrivono in `stime.json`, in seggi, per partito. Un numero o una forchetta `[min, max]`: la pagina mostra il valore centrale e la forchetta sotto.

```json
{
  "aggiornato": "29 novembre 2026, 20:02",
  "exit": {
    "rtve": { "n": "RTVE · Sigma Dos", "s": "RTVE", "ora": "20:00",
              "seggi": { "PP": [140, 145], "PSOE": [110, 115], "VOX": [30, 33], "FA": [8, 11], "ERC": 7, "JUNTS": 7 } },
    "gad3": { "n": "GAD3 · Mediaset", "s": "GAD3", "ora": "20:00", "seggi": { "PP": 148, "PSOE": 112 } }
  }
}
```

- `n` è il nome lungo (istituto e rete), `s` quello breve per le colonne, `ora` l'ora di pubblicazione.
- Le chiavi dei partiti sono quelle di `GRUPPI`: `PP`, `PSOE`, `VOX`, `FA` (Frente Amplio), `FV` (Front Valencià), `PODEMOS`, `AA` (Adelante Andalucía), `ERC`, `JUNTS`, `BILDU`, `PNV`, `BNG`, `CC`, `UPN`, `SALF`, `CUP`, `NC`, `TE`, `UPL`, `SY`, `PACMA`. Una chiave sconosciuta compare con il suo nome fra gli altri partiti.
- L'ordine degli exit poll nel file è l'ordine delle colonne; in automatico l'emiciclo usa la proiezione dei sondaggi fino al primo exit poll, gli exit poll fino al 15% dello scrutinio, poi la proiezione dello spoglio (se ha superato il controllo sull'ordine di arrivo; altrimenti i voti contati dal 40%) e, dal 90%, i voti contati.
- Il campo `sondaggi` lo scrive il workflow: quando si modifica `stime.json` a mano va lasciato com'è.
- La pagina rilegge `stime.json` ogni 15 secondi fra le 19:55 e le 22 italiane, ogni due minuti il resto del tempo.

**La riserva da Wikipedia.** Se nessuno inserisce gli exit poll a mano, li scrive `strumenti/exit-wikipedia.py`, nel lavoro «exit» del workflow **Storia della notte**: dalle 19:58 alle 22:30 legge ogni minuto la tabella dei sondaggi di Wikipedia, la stessa della media, e prende le righe con la data del voto (nel 2023 la prima è comparsa alle 20:21). Le scrive in `stime.json` con la chiave `wiki-…`, `"fonte": "wikipedia"` e l'ora in cui sono comparse, fa commit su `main` e lancia la pubblicazione del sito (il push del token di Actions non la fa partire da solo).

- Non tocca gli exit poll scritti a mano e salta gli istituti che ci sono già (`SigmaDos` si riconosce in `RTVE · Sigma Dos`). Le sue voci seguono la tabella: se una riga cambia o sparisce, cambia o sparisce.
- I controlli, perché Wikipedia la modifica chiunque: seggi di PP, PSOE e Vox presenti, valori fra 0 e 200, minimi che non superano 350 e, con almeno otto partiti, centri fra 320 e 360. Prima delle 20 non pubblica niente.
- Dove Frente Amplio e Front Valencià sono una cella sola, i seggi vanno a Frente Amplio.
- In locale: `python -I strumenti/exit-wikipedia.py` stampa cosa scriverebbe (`--scrivi` scrive `stime.json`). `--prova --scrivi --ogni=2` rifà la notte del 2023 in `stime-prova.json`. `--giro` e `--pubblica` girano solo su GitHub Actions, perché rifanno la cartella da `origin/main`.

La via più rapida è la stessa di Israele: gli screenshot dei grafici delle reti a Claude, che scrive `stime.json`, fa commit e push e aspetta Pages. Le reti aggiornano le stime nella notte: si ripete con la nuova ora.

### Modalità redazione

Una chiave propria, scelta il 12 novembre 2026 (non più quella di Israele e Brasile): `?redazione=CHIAVE` una volta (il browser la ricorda, `?redazione=esci` la dimentica). Compaiono:
- «Aggiorna ora» e «Metti in pausa» del feed;
- **Importa file**: i JSON del Ministero scaricati a mano dal sito dei risultati (anche la Spagna e più province insieme), oppure il riassunto del proxy; il feed va in pausa;
- **Inserimento manuale**: i seggi nazionali come li mostra il sito del Ministero, se il feed si ferma; valgono finché non li rimuovi;
- la scheda **Card per X**.

### Se il feed si blocca

- **Il Ministero blocca Vercel** (anti-bot, come a Israele): scarica dal browser il file della Spagna con le province e importalo con «Importa file». Per tutti i lettori, si pubblica il riassunto in `dati/live/escrutinio.json`: la pagina lo legge da sola quando il proxy non risponde. Lo script che lo fa a ogni download (come `pubblica-feed.mjs` per Israele) non c'è ancora: conviene scriverlo appena si conosce il sito vero.
- **Il Ministero non risponde per nessuno:** l'inserimento manuale dei seggi.

## Condivisione

- **Pulsanti per i lettori:** X, Threads, Facebook, LinkedIn, Telegram, WhatsApp e il link. Il testo segue i dati: prima del voto presenta la pagina, poi riporta i seggi di PP e Vox e del PSOE con gli alleati secondo la fonte dell'emiciclo. Icone da [Bootstrap Icons](https://icons.getbootstrap.com) (MIT).
- **Anteprima del link:** `condivisione.jpg`, 1200×630, con l'emiciclo del Congresso uscente.
- **Card per X e Instagram:** sette card (seggi, voto, mappa, seggi in bilico, exit poll, la forchetta che si stringe, i flussi elettorali) in 16:9 o 4:5, con titolo e testo del post che si rigenerano da soli finché non li modifichi. Scarica PNG, Condividi (menu del sistema con immagine e testo), Pubblica su X (l'immagine si allega a mano).

## Fonti e licenze

- Bandiera: «Flag of Spain.svg» di Wikimedia Commons, pubblico dominio, disegnata secondo il Real Decreto 441/1981 (stemma compreso); aggiunto solo il `viewBox` perché si ridimensioni.

- Voti: Ministero dell'Interno, dati provvisori.
- Seggi per circoscrizione: Real Decreto 806/2026, BOE-A-2026-20742.
- Senato 2023: Ministero dell'Interno, `03202307_MUNI.zip` (infoelectoral). Candidature del Senato 2026 e accordo PP-Vox: BOE delle candidature proclamate e le agenzie del 26 ottobre 2026.
- Base 2023: Junta Electoral Central, tramite le voci di Wikipedia in inglese sulle circoscrizioni (CC BY-SA).
- Sondaggi: la tabella di Wikipedia in inglese (CC BY-SA), con gli istituti e i committenti indicati sulla pagina.
- Confini delle province: Istituto geografico nazionale (IGN), nella versione TopoJSON di [es-atlas](https://github.com/martgnz/es-atlas) 0.6.0 (MIT), proiettati da `strumenti/mappa.py`; le Canarie spostate in un riquadro.
