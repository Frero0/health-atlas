import { preferredLanguage } from "./i18n";
import { indicators, type Selection, type Disease } from "./model";
import manifest from "./catalog.json";
export const ranges = manifest.periods as Record<Disease, [string, string]>;
export const countryIds = manifest.countries.map((c) => c.id);
export const defaults: Selection = {
  language: "en",
  page: "overview",
  disease: "diabetes",
  indicator: indicators.diabetes[0].id,
  countries: ["ITA"],
  start: "1990",
  end: "2022",
  mode: "cumulative",
};
function validDate(v: string, d: Disease) {
  if (d !== "covid") return /^\d{4}$/.test(v);
  return (
    /^\d{4}-\d{2}-\d{2}$/.test(v) &&
    !Number.isNaN(Date.parse(v)) &&
    new Date(v).toISOString().slice(0, 10) === v
  );
}
export function parseSelection(search: string): Selection {
  const q = new URLSearchParams(search);
  const d = q.get("disease");
  const disease: Disease = d === "covid" || d === "tb" ? d : "diabetes";
  const [min, max] = ranges[disease];
  const indicator =
    indicators[disease].find((i) => i.id === q.get("indicator"))?.id ||
    indicators[disease][0].id;
  const countries = [
    ...new Set(
      (q.get("countries") || "ITA")
        .split(",")
        .filter((c) => countryIds.includes(c)),
    ),
  ].slice(0, 4);
  const a = q.get("start") || min,
    b = q.get("end") || max;
  const start = validDate(a, disease) && a >= min && a <= max ? a : min;
  const end = validDate(b, disease) && b >= start && b <= max ? b : max;
  const page = q.get("page");
  const mode = q.get("mode");
  return {
    language:
      q.get("lang") === "it"
        ? "it"
        : q.get("lang") === "en"
          ? "en"
          : preferredLanguage(),
    disease,
    indicator,
    countries: countries.length ? countries : ["ITA"],
    start,
    end,
    page:
      page === "explore" || page === "compare" || page === "sources"
        ? page
        : "overview",
    mode:
      mode === "daily" || mode === "weekly" || mode === "average"
        ? mode
        : "cumulative",
  };
}
export function serialize(s: Selection) {
  return (
    "?" +
    new URLSearchParams({
      lang: s.language,
      page: s.page,
      disease: s.disease,
      indicator: s.indicator,
      countries: s.countries.join(","),
      start: s.start,
      end: s.end,
      mode: s.mode,
    }).toString()
  );
}
export function changeDisease(s: Selection, disease: Disease): Selection {
  return {
    ...s,
    disease,
    indicator: indicators[disease][0].id,
    start: ranges[disease][0],
    end: ranges[disease][1],
    mode: "cumulative",
  };
}
export function readFavorites(): string[] {
  try {
    const value = JSON.parse(
      localStorage.getItem("health-atlas:favorites") || "[]",
    );
    return Array.isArray(value)
      ? value.filter((v) => typeof v === "string").slice(0, 20)
      : [];
  } catch {
    return [];
  }
}
