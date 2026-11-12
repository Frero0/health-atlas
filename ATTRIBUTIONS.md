# Attribuzioni dei dati e delle dipendenze

## Dati JHU

COVID-19 Data Repository by the Center for Systems Science and Engineering (CSSE) at Johns Hopkins University. Copyright Johns Hopkins University 2020. [Archivio e condizioni CC BY 4.0](https://github.com/CSSEGISandData/COVID-19#terms-of-use).

Dong E, Du H, Gardner L. An interactive web-based dashboard to track COVID-19 in real time. Lancet Infect Dis. 2020;20(5):533–534. DOI: 10.1016/S1473-3099(20)30120-1.

Adattamenti: selezione di 12 paesi, somma delle province per Country/Region, nomi italiani, normalizzazione JSON; differenze, somme settimanali e medie mobili calcolate dall’app, con rettifiche conservate.

## Dati OMS

World Health Organization, Global Health Observatory, *Prevalence of diabetes, age-standardized* (`NCD_DIABETES_PREVALENCE_AGESTD`, NCD-RisC) e *Incidence of tuberculosis (per 100 000 population per year)* (`MDG_0000000020`). Consultati il 12 novembre 2026. Si riconoscono i paesi fornitori dei dati di base: Australia, Brasile, Canada, Francia, Germania, Giappone, Italia, Portogallo, Spagna, Stati Uniti, Sudafrica, Svezia.

[Metadati diabete](https://www.who.int/data/gho/data/indicators/indicator-details/GHO/prevalence-of-diabetes-age-standardized), [metadati TB](https://www.who.int/data/gho/data/indicators/indicator-details/GHO/incidence-of-tuberculosis-(per-100-000-population-per-year)), [condizioni dati OMS](https://data.who.int/about/data/terms-and-conditions), [condizioni storiche GHO](https://www.who.int/about/policies/publishing/data-policy/terms-and-conditions).

La policy data.who.int prevede CC BY 4.0 con termini aggiuntivi, salvo componenti di terzi; i termini storici GHO consentono l’uso per salute pubblica e contengono restrizioni ulteriori. Health Atlas è un esploratore educativo di salute pubblica: non vende dati e non implica affiliazione o approvazione OMS. Non usa il logo OMS. Prima di riutilizzare questi dati in prodotti commerciali verificare le condizioni specifiche del canale e dei contributori, incluso NCD-RisC.

Adattamenti: sola selezione di paesi e dimensioni, rinomina dei campi, traduzione delle etichette e conversione JSON. Stime e limiti di incertezza conservati senza ricalcoli. Gli hash delle risposte originali e gli endpoint esatti sono in `public/data/manifest.json`.

## Dipendenze

React, Recharts, Lucide e gli strumenti di sviluppo conservano i rispettivi copyright e le licenze distribuite nei loro pacchetti. Consultare i file LICENSE dei pacchetti installati; queste attribuzioni non trasferiscono la titolarità di componenti terzi.
