import { locale, t } from "./i18n";
export type Disease = "covid" | "diabetes" | "tb";
export type Mode = "cumulative" | "daily" | "weekly" | "average";
export type Page = "overview" | "explore" | "compare" | "sources";
export interface Point {
  date: string;
  value: number | null;
  low?: number | null;
  high?: number | null;
  partial?: boolean;
  correction?: boolean;
}
export interface Selection {
  language: "en" | "it";
  page: Page;
  disease: Disease;
  indicator: string;
  countries: string[];
  start: string;
  end: string;
  mode: Mode;
}
export interface Indicator {
  id: string;
  name: string;
  unit: string;
  definition: string;
  dimensions: string;
  nature: string;
  frequency: string;
  source: string;
  url: string;
  uncertainty: string;
}
export interface Manifest {
  acquired: string;
  countries: { id: string; name: string; jhu: string; kind: string }[];
  periods: Record<Disease, string[]>;
  sources: { url: string; sha256: string; file: string }[];
}
export interface CovidData {
  dates: string[];
  cases: Record<string, (number | null)[]>;
  deaths: Record<string, (number | null)[]>;
}
export type AnnualData = Record<string, Point[]>;
export interface Data {
  manifest: Manifest;
  covid: CovidData;
  diabetes: AnnualData;
  tb: AnnualData;
}
export const diseases: Record<Disease, { name: string; description: string }> =
  {
    covid: {
      name: "COVID-19",
      description:
        "Rileggere la pandemia, attraverso le segnalazioni storiche.",
    },
    diabetes: {
      name: "Diabete",
      description: "Esplorare la prevalenza nella popolazione adulta.",
    },
    tb: {
      name: "Tubercolosi",
      description: "Comprendere l’evoluzione dell’incidenza nel tempo.",
    },
  };
const jhu = "https://github.com/CSSEGISandData/COVID-19";
export const indicators: Record<Disease, Indicator[]> = {
  covid: [
    {
      id: "cases",
      name: "Casi confermati",
      unit: "segnalazioni",
      definition:
        "Casi confermati cumulativi segnalati all’archivio JHU CSSE. Non rappresentano i casi attivi né la data di infezione.",
      dimensions:
        "Tutte le età, tutti i sessi; aggregazione delle righe provinciali JHU.",
      nature: "Segnalazioni",
      frequency: "Giornaliera",
      source: "JHU CSSE COVID-19 Data",
      url: jhu,
      uncertainty: "Non fornita; le revisioni retroattive sono conservate.",
    },
    {
      id: "deaths",
      name: "Decessi segnalati",
      unit: "decessi",
      definition:
        "Decessi cumulativi attribuiti a COVID-19 nell’archivio JHU CSSE; soggetti a differenze di rilevazione e revisioni.",
      dimensions:
        "Tutte le età, tutti i sessi; aggregazione delle righe provinciali JHU.",
      nature: "Segnalazioni",
      frequency: "Giornaliera",
      source: "JHU CSSE COVID-19 Data",
      url: jhu,
      uncertainty: "Non fornita; le revisioni retroattive sono conservate.",
    },
  ],
  diabetes: [
    {
      id: "NCD_DIABETES_PREVALENCE_AGESTD",
      name: "Prevalenza standardizzata per età",
      unit: "% degli adulti 18+",
      definition:
        "Adulti di almeno 18 anni con glicemia a digiuno ≥7 mmol/l, HbA1c ≥6,5% oppure in terapia ipoglicemizzante. Stima standardizzata sulla popolazione OMS.",
      dimensions: "18 anni e oltre · entrambi i sessi · standardizzata per età",
      nature: "Stima modellizzata",
      frequency: "Annuale",
      source: "OMS · Global Health Observatory / NCD-RisC",
      url: "https://www.who.int/data/gho/data/indicators/indicator-details/GHO/prevalence-of-diabetes-age-standardized",
      uncertainty:
        "Limiti inferiori e superiori della stima al 95%, quando forniti dalla fonte.",
    },
  ],
  tb: [
    {
      id: "MDG_0000000020",
      name: "Incidenza stimata",
      unit: "casi per 100.000 abitanti",
      definition:
        "Nuovi episodi e recidive di tubercolosi insorti nell’anno per 100.000 abitanti; tutte le forme, inclusi i casi HIV-positivi. Tasso fornito direttamente dall’OMS.",
      dimensions: "Tutte le età · entrambi i sessi · tasso grezzo",
      nature: "Stima OMS",
      frequency: "Annuale",
      source: "OMS · Global Health Observatory / Global TB Database",
      url: "https://www.who.int/data/gho/data/indicators/indicator-details/GHO/incidence-of-tuberculosis-(per-100-000-population-per-year)",
      uncertainty:
        "Limiti di incertezza inferiori e superiori forniti dall’OMS; non sono minimi e massimi annuali.",
    },
  ],
};
export const modeLabels: Record<Mode, string> = {
  cumulative: "Cumulativi",
  daily: "Nuove segnalazioni",
  weekly: "Totali settimanali",
  average: "Media mobile · 7 giorni",
};
export const formatValue = (v: number | null | undefined) =>
  v == null
    ? t("Non disponibile")
    : v.toLocaleString(locale(), {
        maximumFractionDigits: 2,
        useGrouping: true,
      });
export const formatDate = (date: string) =>
  date.length === 4
    ? date
    : new Date(date + "T12:00:00Z").toLocaleDateString(locale(), {
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: "UTC",
      });
