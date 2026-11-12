# Health Atlas

Webapp in italiano per esplorare dati ufficiali di salute pubblica, sviluppata per il portfolio di Federico Santorsola. Health Atlas usa React, TypeScript, Vite e Recharts, con snapshot ufficiali, statistiche e confronto fra paesi.

![Panoramica di Health Atlas](docs/screenshots/panoramica.png)

## Funzionalità

- Panoramica e moduli COVID-19, diabete e tubercolosi.
- Esplorazione per indicatore, paese e periodo; confronto dello stesso indicatore fra massimo quattro paesi.
- Grafici con tooltip, legenda, unità e navigazione da tastiera; tabella completa paginata con limiti di incertezza.
- COVID: cumulativi, differenze giornaliere, settimane da lunedì, media mobile a sette giorni. Rettifiche negative conservate e segnalate.
- CSV di tutte le righe selezionate, inclusi dati mancanti, incertezza, fonte, unità e dimensioni.
- Filtri nell’URL, pulsante Condividi, cronologia del browser e preferiti in localStorage (massimo 20, senza account).
- Fonti e metodologia, stati di caricamento, errore con riprova, nessun risultato e dati parziali.
- Layout responsive, focus visibile e tabella come alternativa accessibile ai grafici.

Non sono previsti account, backend, mappe, previsioni o aggiornamenti in tempo reale.

## Avvio

Requisiti: **Node.js 22.22.1 o successivo**, npm; **Python 3.10+** per i test di acquisizione e l’aggiornamento dei dati. Per aggiornare serve anche curl e accesso Internet. Non servono credenziali.

```sh
npm ci
npm run dev
```

Aprire **http://localhost:3016**. Se la porta è occupata Vite stampa quella alternativa; si può scegliere con `npm run dev -- --port 3020`.

```sh
npm run typecheck
npm run lint
npm test
npm run build
npm run preview
```

La build è in `dist/`. `preview` serve la build su http://localhost:3016 (fermare prima il server di sviluppo). Non aprire `index.html` con `file://`: i dataset JSON vengono serviti dallo stesso hosting dell’app.

### Test nel browser

Con la preview avviata, in un secondo terminale:

```sh
npx playwright install chromium
npm test -- --browser
```

Lo script usa Google Chrome se presente in `/usr/bin/google-chrome`, altrimenti Chromium di Playwright. `CHROME_PATH` permette di specificare un eseguibile diverso; `APP_URL` permette di scegliere URL/porta/base path. Il test acquisisce screenshot reali in `docs/screenshots/`. `npm run test:browser` esegue solo la parte browser. `npm test -- --all --browser` esegue typecheck, lint, test, build e verifica browser in un unico comando (con preview già avviata).

## Fonti e copertura inclusa

Acquisizione: **12 novembre 2026**, distinta dalle date delle osservazioni. Circa **240 KB di JSON complessivi**, senza richieste a servizi terzi durante l’uso.

| Modulo | Indicatore ufficiale | Periodo | Unità e dimensioni |
| --- | --- | --- | --- |
| COVID-19 | JHU CSSE: confirmed / deaths global time series | 22/01/2020–09/03/2023 | Segnalazioni cumulative; tutti i sessi e tutte le età |
| Diabete | OMS GHO `NCD_DIABETES_PREVALENCE_AGESTD` | 1990–2022 | % adulti 18+, entrambi i sessi, standardizzazione per età OMS |
| Tubercolosi | OMS GHO `MDG_0000000020` | 2000–2025 | Incidenza stimata per 100.000 abitanti, tutte le età, entrambi i sessi, tasso grezzo |

Paesi: Australia, Brasile, Canada, Francia, Germania, Giappone, Italia, Portogallo, Spagna, Stati Uniti, Sudafrica e Svezia. La copertura è deliberatamente limitata a una selezione comune ai tre moduli; non è una stima mondiale. Tutti i nomi pubblicati hanno una corrispondenza esplicita ISO3 / italiano / JHU in `scripts/update_data.py`.

Fonti e documentazione ufficiale consultate:

- [JHU CSSE COVID-19 Data](https://github.com/CSSEGISandData/COVID-19), archivio concluso il 9 marzo 2023.
- [OMS: definizione della prevalenza del diabete](https://www.who.int/data/gho/data/indicators/indicator-details/GHO/prevalence-of-diabetes-age-standardized), stime NCD-RisC; adulti con FPG ≥7 mmol/l, HbA1c ≥6,5% oppure terapia ipoglicemizzante.
- [OMS: definizione dell’incidenza TB](https://www.who.int/data/gho/data/indicators/indicator-details/GHO/incidence-of-tuberculosis-(per-100-000-population-per-year)), nuovi episodi e recidive, incluse persone HIV-positive.
- [API GHO OData](https://www.who.int/data/gho/info/gho-odata-api). Endpoint e SHA-256 delle risposte originali in `public/data/manifest.json`.

### Limiti e metodi

I mancanti restano `null`, distinti da zero. Gli anni mancanti restano sullo stesso asse temporale e non vengono sostituiti con altri anni. I limiti OMS sono conservati in tabella e CSV; il grafico visualizza la stima centrale, senza bande. Gli indicatori non sono direttamente intercambiabili: la prevalenza del diabete è standardizzata 18+, il tasso TB è grezzo e riguarda tutte le età. Nessun denominatore viene inventato.

Le schede riportano l’ultima osservazione disponibile **entro il periodo selezionato**, con la sua data. Non vengono sommate prevalenze annuali. Per COVID la prima differenza è mancante, perché non esiste il cumulativo precedente nell’archivio. La media mobile richiede sette differenze complete e usa anche giorni precedenti l’inizio del filtro. Le settimane sommano le differenze dei soli giorni selezionati; ai bordi sono marcate parziali. L’etichetta è il lunedì della settimana e può precedere l’inizio del filtro. Le rettifiche negative non vengono azzerate e restano anche nelle somme e medie. Una settimana con un giorno mancante resta mancante.

Le righe JHU sono aggregate secondo `Country/Region`, comprese eventuali aree associate a Francia e Australia. I confini non coincidono necessariamente con quelli OMS: non confrontare rapporti fra malattie usando questi totali. Navi, aggregati e territori elencati separatamente non sono presentati come paesi e non fanno parte di questa selezione. La vecchia scheda Guariti è eliminata.

## Aggiornamento e riproducibilità

```sh
npm run data:update
npm test
npm run build
```

Lo script Python (sola libreria standard + curl) scarica le due serie JHU e i due endpoint GHO, seleziona i 12 paesi, verifica le dimensioni, scarta la fascia 30+ del diabete, conserva la fascia 18+ / entrambi i sessi e i limiti di incertezza. Rifiuta anni duplicati, paesi assenti, CSV troncati e risposte paginate non gestite. Non sostituisce una fonte non disponibile con dati sintetici. Gli snapshot correnti continuano a funzionare se le fonti sono irraggiungibili.

Genera `public/data/{covid,diabetes,tb,manifest}.json` e `src/catalog.json` (catalogo compilato per validare URL e filtri). Il manifest registra URL esatti, hash SHA-256 delle risposte originali, data UTC di acquisizione e periodi effettivi. Nessun input originale voluminoso è versionato. Per ripetere la normalizzazione sugli stessi byte, conservare le risposte originali con i nomi `health-confirmed.csv`, `health-deaths.csv`, `health-diabetes-all.json`, `health-tb-all.json` e usare:

```sh
python3 scripts/update_data.py --input-dir /percorso/ai/download
```

L’API OMS può revisionare retroattivamente le serie; gli hash permettono di distinguere gli aggiornamenti. La data di acquisizione viene aggiornata anche nei replay; i valori risultano identici a parità di input. Revisionare sempre i diff prima di committare nuovi dati. Per ampliare la copertura, modificare `COUNTRIES`, verificarne i confini e rieseguire acquisizione e test.

## Architettura

- `scripts/update_data.py`: acquisizione, validazione dimensionale e normalizzazione; test Python dedicati.
- `src/model.ts`: tipi, indicatori e metadati in italiano.
- `src/data.ts`: caricamento locale e verifica della struttura degli snapshot.
- `src/stats.ts`: differenze, settimane, medie, filtri e CSV; funzioni pure.
- `src/state.ts`: filtri, URL validati e preferiti locali.
- `src/ChartPanel.tsx`, `PeriodInput.tsx`, `Sources.tsx`: grafico, input temporali e metodologia; `App.tsx` compone i percorsi e la tabella.
- `src/core.test.ts`, `scripts/test_update_data.py`: test su mancanti, trasformazioni, dimensioni, CSV, URL e snapshot reali.
- `scripts/browser-check.mjs`: verifica dei percorsi desktop e mobile con Playwright.

Scelte verificate sulla documentazione ufficiale di [React TypeScript](https://react.dev/learn/typescript), [Vite](https://vite.dev/guide/static-deploy.html), [Recharts](https://recharts.github.io/en-US/examples/SimpleLineChart/), [Vitest](https://vitest.dev/guide/) ed [ESLint](https://eslint.org/docs/latest/use/getting-started). Il lockfile fissa le versioni effettive. L’override `minimatch >=11.0.1` corregge un advisory nelle dipendenze degli strumenti; lint e test ne verificano la compatibilità.

## Hosting statico e GitHub Pages

Pubblicare il contenuto di `dist/`. Non serve un server applicativo: i percorsi sono parametri della query, quindi non è necessario un fallback per rotte SPA. Per un repository GitHub Pages pubblicato sotto `/nome-repository/`:

```sh
BASE_PATH=/nome-repository/ npm run build
npm run preview
```

Per un dominio alla radice usare il valore predefinito `/`. `BASE_PATH` viene letto durante la build; anche le richieste ai dataset rispettano questo prefisso. La CI `.github/workflows/ci.yml` esegue installazione pulita, typecheck, lint, test e build, senza pubblicare. Nessun repository remoto, push o deploy fa parte di questa consegna.

## Verifiche della release

I risultati e i limiti della verifica sono registrati in [docs/VERIFICATION.md](docs/VERIFICATION.md). Screenshot reali: [panoramica](docs/screenshots/panoramica.png), [confronto desktop](docs/screenshots/confronto.png), [esplora da mobile](docs/screenshots/mobile.png).

## Attribuzioni e licenze

Vedere [ATTRIBUTIONS.md](ATTRIBUTIONS.md): JHU CC BY 4.0, attribuzioni OMS/NCD-RisC e paesi fornitori, condizioni OMS e diritti delle dipendenze. Il repository non concede automaticamente una licenza di riuso sul codice applicativo; le licenze dei dati e delle dipendenze restano separate. Health Atlas è un progetto educativo di salute pubblica, senza affiliazione OMS o JHU; non è uno strumento clinico.
