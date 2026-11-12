import { afterEach, describe, it, expect, vi } from "vitest";
import { setLanguage, translate, locale, t } from "./i18n";
import { defaults, parseSelection, serialize } from "./state";
import { formatValue, formatDate, diseases, indicators } from "./model";
import { exportCSV } from "./stats";
import english from "./translations.en.json";
import { readFileSync } from "node:fs";
afterEach(() => {
  vi.unstubAllGlobals();
  setLanguage("en");
});
describe("Language selection and presentation", () => {
  it("defaults to English and honours explicit URL language over local preference", () => {
    expect(parseSelection("").language).toBe("en");
    vi.stubGlobal("localStorage", { getItem: () => "it", setItem: () => {} });
    expect(parseSelection("").language).toBe("it");
    expect(parseSelection("?lang=en").language).toBe("en");
    expect(parseSelection("?lang=invalid").language).toBe("it");
  });
  it("preserves Italian in a complete shareable selection", () => {
    const s = { ...defaults, language: "it" as const };
    expect(parseSelection(serialize(s))).toEqual(s);
  });
  it("localises labels, placeholders, dates and numbers without changing values", () => {
    setLanguage("en");
    expect(t("Diabete")).toBe("Diabetes");
    expect(locale()).toBe("en-GB");
    expect(formatValue(1234.5)).toBe("1,234.5");
    expect(formatDate("2023-03-09")).toBe("9 Mar 2023");
    expect(t("Ultima osservazione selezionata · {0}", "2022")).toBe(
      "Latest selected observation · 2022",
    );
    setLanguage("it");
    expect(t("Diabete")).toBe("Diabete");
    expect(formatValue(1234.5)).toBe("1.234,5");
    expect(formatDate("2023-03-09")).toBe("9 mar 2023");
    expect(formatValue(null)).toBe("Non disponibile");
  });
  it("covers every translatable literal used by the interface", () => {
    const dictionary = english as Record<string, string>;
    for (const file of [
      "App.tsx",
      "ChartPanel.tsx",
      "Sources.tsx",
      "PeriodInput.tsx",
    ]) {
      const code = readFileSync("src/" + file, "utf8");
      for (const match of code.matchAll(/\bt\(\s*("(?:\\.|[^"\\])*")/g)) {
        const key = JSON.parse(match[1]);
        expect(dictionary[key], key).toBeDefined();
      }
    }
    for (const disease of Object.values(diseases))
      for (const value of [disease.name, disease.description])
        expect(translate(value, "en")).not.toMatch(
          /\bDiabete\b|Tubercolosi|Esplorare|Comprendere/,
        );
    for (const list of Object.values(indicators))
      for (const indicator of list)
        for (const key of [
          "name",
          "definition",
          "dimensions",
          "unit",
          "nature",
          "frequency",
          "uncertainty",
        ] as const)
          expect(dictionary[indicator[key]], indicator[key]).toBeDefined();
  });
  it("exports in the selection language independently of the active interface", () => {
    setLanguage("it");
    const series = [
      { id: "FRA", name: "Francia", points: [{ date: "2022", value: 3 }] },
    ];
    const en = exportCSV(defaults, series, "% degli adulti 18+", "2026-11-12");
    expect(en).toContain('"country";"code";"observation_date"');
    expect(en).toContain('"France"');
    expect(en).toContain('"% of adults aged 18+"');
    const it = exportCSV(
      { ...defaults, language: "it" },
      series,
      "% degli adulti 18+",
      "2026-11-12",
    );
    expect(it).toContain('"paese";"codice";"data_osservazione"');
    expect(it).toContain('"Francia"');
  });
});
