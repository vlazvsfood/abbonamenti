# Medusa Tracker

Web app per tenere sotto controllo gli abbonamenti. Nella Home una medusa vista
dall'alto rappresenta gli abbonamenti attivi:

- ogni tentacolo è un abbonamento;
- più il tentacolo è corto, più il rinnovo è vicino (da oggi a 30+ giorni);
- più è spesso, più l'abbonamento costa all'anno;
- il corpo cresce con il numero di abbonamenti.

## Pubblicarla su GitHub Pages (gratis)

1. Su github.com crea un nuovo repository, per esempio `abbonamenti`, **pubblico**.
2. Nella pagina del repository: **Add file → Upload files**. Trascina tutto il
   contenuto di questa cartella (`index.html`, `manifest.webmanifest`, `sw.js`,
   `README.md` e le cartelle `css`, `js`, `icons`) e premi **Commit changes**.
3. Vai in **Settings → Pages**. In *Build and deployment* scegli
   *Deploy from a branch*, ramo `main`, cartella `/ (root)`, poi **Save**.
4. Dopo uno o due minuti l'app è online su
   `https://TUO-NOME-UTENTE.github.io/abbonamenti/`.
5. Sull'iPhone apri l'indirizzo con **Safari → Condividi → Aggiungi alla schermata Home**.

## Account e dati

Ogni persona crea il suo account (email e password) e vede solo i propri abbonamenti.
I dati stanno nel database Supabase e anche sul telefono, così l'app si apre pure
senza rete: le modifiche fatte offline partono appena torna la connessione.

- Indirizzo del progetto e chiave pubblica sono in `js/config.js` (`SB_URL`, `SB_KEY`).
- Nome e foto del profilo stanno nella tabella `profiles`.
- Le tabelle e le regole di sicurezza si creano con `schema.sql` (si può rieseguire),
  da incollare in Supabase → SQL Editor → Run (il file non va caricato su GitHub).
- La chiave **secret / service_role** non va mai messa nel codice.
- **Impostazioni → Esporta in CSV** scarica una copia leggibile in Excel o Numbers.

## Aggiornare l'app

Carica di nuovo su GitHub i file modificati e in `sw.js` aumenta `VERSION`
(es. da `v1` a `v2`), così il telefono scarica la nuova versione.

## Struttura delle cartelle

```
index.html            pagina principale: struttura delle 4 schede, schede di modifica, avvisi
manifest.webmanifest  nome, icona e colori per l'installazione sulla schermata Home
sw.js                 service worker: salva i file sul telefono per l'uso offline
icons/                icona dell'app in varie dimensioni
css/              stili, da caricare nell'ordine di index.html
js/               logica, da caricare nell'ordine di index.html
```

### css/

| File | Contenuto |
|---|---|
| `base.css` | Colori, tema giorno/notte, font di sistema Apple, impostazioni di base, zona medusa |
| `lists.css` | Righe degli abbonamenti, icone in vetro, swipe Elimina/Attiva |
| `tabbar.css` | Barra in basso stile Revolut con pillola scorrevole |
| `calendar.css` | Calendario stile Apple e controlli segmentati |
| `settings.css` | Impostazioni, schede in vetro, info, avvisi in basso, ricerca, riepilogo del mese, grafico |
| `sheets.css` | Schede che salgono dal basso, avvisi stile iOS, Dettaglio, ritocchi finali |
| `auth.css` | Schermata di accesso e gruppo Account nelle Impostazioni |
| `ios.css` | Rifinitura stile iOS 26: angoli, vetro, tocchi e animazioni (va caricato per ultimo) |

### js/

| File | Contenuto |
|---|---|
| `icons.js` | Disegni delle 20 icone degli abbonamenti |
| `config.js` | Costanti: colori, servizi suggeriti, cadenze, utility (`$`, `eur`) |
| `state.js` | Stato: abbonamenti, impostazioni |
| `i18n.js` | Italiano/inglese: dizionario e traduzione automatica dei testi |
| `theme.js` | Tema giorno/notte |
| `dates.js` | Calcoli su date e soldi: prossimo rinnovo, costo mensile/annuo |
| `ui.js` | Elementi comuni: righe, swipe, avvisi, eliminazione con "Annulla" |
| `detail.js` | Scheda Dettaglio: righe compatte, ricerca, riepilogo del mese, budget, statistiche |
| `render.js` | Grafico della spesa, prossimi 30 giorni, Home |
| `medusa.js` | La medusa: corpo, tentacoli, scheda rapida al tocco |
| `seabed.js` | Fondale marino animato |
| `loop.js` | Ciclo di animazione |
| `calendar.js` | Calendario |
| `settings.js` | Impostazioni, funzioni avanzate, popup info, esportazione CSV |
| `tabs.js` | Barra in basso, controlli segmentati, swipe tra le schede |
| `auth.js` | Account: accesso, registrazione, password dimenticata, esci, elimina account |
| `storage.js` | Salvataggio: account Medusa con copia sul telefono e sincronizzazione (o account Claude dentro Claude) |
| `editor.js` | Scheda di modifica dell'abbonamento |
| `main.js` | Avvio dell'app e comportamenti globali |

## Note tecniche

- I file JS sono script classici che condividono le stesse variabili globali:
  **l'ordine di caricamento in `index.html` è importante**. Anche nei CSS l'ordine
  conta, perché le regole successive ritoccano quelle precedenti.
- Unica risorsa esterna: il font delle piccole icone di interfaccia (Material
  Symbols, Google Fonts). Medusa, fondale e icone degli abbonamenti sono disegnati
  dal codice.
- L'app funziona anche dentro Claude: lì usa il salvataggio nell'account
  (`claude.use("db")`). Fuori da Claude salva sul dispositivo; l'esportazione CSV
  apre il foglio di condivisione dell'iPhone o scarica il file.
- Icone degli abbonamenti: Ionicons (licenza MIT). Icone della barra e info:
  Phosphor (licenza MIT).
