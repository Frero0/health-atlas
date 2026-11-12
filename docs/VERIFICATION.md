# Verifica della release

## Dati e dipendenze

- Endpoint JHU e GHO scaricati realmente, senza credenziali. Verificati i codici nel registro GHO: `TB_1` è copertura terapeutica ed è escluso; usato `MDG_0000000020` per l’incidenza. Selezionata la fascia 18+ del diabete, esclusa quella 30+.
- Snapshot: 12 paesi, COVID 2020–2023, diabete 1990–2022, TB 2000–2025. Risposte originali identificate dagli hash nel manifest. Replay della normalizzazione verificato sugli originali scaricati.
- Installazione pulita: `npm ci --offline` riuscita usando i pacchetti in cache; il lockfile è versionato. L’installazione normale richiede accesso al registro npm.
- Installazione finale: zero vulnerabilità segnalate. L’advisory moderato di minimatch presente nella prima installazione è stato corretto con override a 11.0.1 o successiva. Non si considera un audit offline vuoto prova sufficiente: controllato anche il servizio advisories del registro npm.

## Controlli automatici

`npm test -- --all --browser` esegue nell’ordine typecheck, lint, test, build e verifica browser. Esito: tutti superati.

- TypeScript strict: nessun errore.
- ESLint: nessun errore.
- Vitest: 13 test superati (mancanti, differenze, rettifiche, medie, settimane, filtri, URL, CSV, snapshot, intervalli, anni mancanti e struttura dati).
- Python unittest: 3 test superati (mancanti/zero, dimensioni e duplicati, CSV e aggregazione provinciale).
- Build Vite di produzione: riuscita. Circa 551 KB JavaScript, 166 KB gzip; circa 14 KB CSS, 4 KB gzip; circa 240 KB di dataset JSON. Nessuna chiave o servizio remoto richiesto dalla build.

## Browser reale

Chrome headless su Linux, Playwright, **build di produzione** servita da Vite preview. Viewport desktop 1440×1000, mobile 390×844 e verifica overflow a 320×750.

Superati:

1. Apertura panoramica e accesso ai moduli.
2. Diabete: paese Francia, intervallo 2010–2020, scheda coerente con il 2020.
3. CSV: download effettivo e lettura del file, paese, periodo e colonne di incertezza.
4. Preferiti: salvataggio, persistenza dopo reload, ripristino dalla panoramica.
5. Pulsante Condividi: copia effettiva negli appunti verificata. URL condivisibile: riapertura dopo reload e ripristino della selezione.
6. COVID: cambio indicatore in decessi, cumulativi, giornalieri, settimane e media mobile.
7. TB e confronto di quattro paesi; gli altri checkbox risultano disabilitati al limite.
8. Fonti e metadati consultabili, inclusi i codici OMS.
9. Navigazione con tastiera nel grafico e focus dei controlli.
10. Nessun overflow della pagina a 390 px; confronto con quattro paesi anche a 320 px. Le tabelle ampie scorrono nel proprio contenitore.
11. Ricaricamento con le fonti remote bloccate: nessuna richiesta a servizi esterni e dati correttamente disponibili.
12. Nessun errore console, eccezione JavaScript o richiesta fallita nei percorsi ordinari di produzione.
13. Nessun risultato verificato con la prima differenza COVID (non calcolabile).
14. Errore verificato simulando un HTTP 503 sullo snapshot locale; pulsante Riprova verificato dopo ripristino del file. Si tratta esclusivamente di una simulazione nel test: nessun mock è distribuito nell’app.

Screenshot reali nella cartella `screenshots/`, esaminati visivamente: panoramica, confronto e mobile.

Anche l’intera suite browser è stata superata con una build aggiuntiva generata con `--base=/health-atlas/` e servita sotto tale prefisso per verificare l’hosting in sottocartella.

## Limiti della verifica

Il connettore Chrome DevTools non disponeva di un display; il browser collegato CUA non era disponibile. La verifica è stata comunque completata con Chrome headless locale tramite lo script di test. Nessun test su dispositivi fisici, Safari, Firefox o screen reader; il controllo da tastiera e la tabella non costituiscono una certificazione WCAG. Gli annullamenti intenzionali di React StrictMode in sviluppo non sono stati confusi con richieste fallite della produzione.

La CI è predisposta ma non è stata eseguita su GitHub: non è stato creato alcun repository remoto e non sono stati fatti push o deploy. Le condizioni e attribuzioni dei dataset sono documentate separatamente.
