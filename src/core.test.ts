import { describe, it, expect } from "vitest";
import {
  differences,
  rolling,
  weekly,
  filterPeriod,
  exportCSV,
  getSeries,
} from "./stats";
import { defaults, parseSelection, serialize, changeDisease } from "./state";
import { indicators, type Data } from "./model";
import { readFileSync } from "node:fs";
const points = [10, 12, 9, null, 15, 20, 21, 24, 30, 31, 33, 34].map(
  (value, i) => ({ date: `2020-01-${String(i + 1).padStart(2, "0")}`, value }),
);
describe("Statistica e valori mancanti", () => {
  it("differenze: non inventa il primo giorno e conserva rettifiche", () => {
    const p = differences(points);
    expect(p[0].value).toBeNull();
    expect(p[2]).toMatchObject({ value: -3, correction: true });
    expect(p[4].value).toBeNull();
  });
  it("media richiede sette valori completi e propaga le rettifiche", () => {
    expect(rolling(differences(points))[10].value).toBeNull();
    expect(rolling(differences(points))[11].value).toBeCloseTo(19 / 7);
    expect(
      rolling([{ date: "x", value: -3, correction: true }], 1)[0],
    ).toMatchObject({ value: -3, correction: true });
  });
  it("settimane da lunedì: mancante non è zero, bordi parziali", () => {
    const w = weekly(points);
    expect(w[0]).toMatchObject({
      date: "2019-12-30",
      value: null,
      partial: true,
    });
    expect(w[1]).toMatchObject({
      date: "2020-01-06",
      value: 193,
      partial: false,
    });
  });
  it("filtra estremi inclusivi", () =>
    expect(
      filterPeriod(points, "2020-01-02", "2020-01-03").map((p) => p.value),
    ).toEqual([12, 9]));
});
describe("URL e CSV", () => {
  it("conserva tutti i filtri nel roundtrip", () => {
    const s = {
      ...changeDisease(defaults, "covid"),
      page: "compare" as const,
      countries: ["ITA", "FRA"],
      mode: "weekly" as const,
    };
    expect(parseSelection(serialize(s))).toEqual(s);
  });
  it("sanifica selezioni estranee e limiti di confronto", () => {
    const s = parseSelection(
      "?disease=evil&countries=ITA,FRA,DEU,USA,BRA,ITA,XX&start=9999&end=0010",
    );
    expect(s.countries).toHaveLength(4);
    expect(s.start).toBe("1990");
    expect(s.end).toBe("2022");
  });
  it("rifiuta date impossibili", () =>
    expect(parseSelection("?disease=covid&start=2022-02-31").start).toBe(
      "2020-01-22",
    ));
  it("CSV mantiene null vuoto, zero, negativi e quoting", () => {
    const csv = exportCSV(
      defaults,
      [
        {
          id: "ITA",
          name: 'Paese "A"',
          points: [
            { date: "2020", value: null },
            { date: "2021", value: 0 },
            { date: "2022", value: -2, correction: true },
          ],
        },
      ],
      "%",
      "2026-11-12",
    );
    expect(csv).toContain('"Paese ""A"""');
    expect(csv).toContain('"2020";"";');
    expect(csv).toContain('"2021";"0";');
    expect(csv).toContain('"-2"');
  });
});
const read = (file: string) =>
  JSON.parse(readFileSync(`public/data/${file}.json`, "utf8"));
const data: Data = {
  manifest: read("manifest"),
  covid: read("covid"),
  diabetes: read("diabetes"),
  tb: read("tb"),
};
describe("Snapshot ufficiali e coerenza", () => {
  it("tre moduli e 12 paesi con limiti di incertezza coerenti", () => {
    expect(data.manifest.countries).toHaveLength(12);
    for (const c of data.manifest.countries) {
      expect(data.covid.cases[c.id]).toHaveLength(data.covid.dates.length);
      for (const key of ["diabetes", "tb"] as const) {
        const ps = data[key][c.id];
        expect(ps.length).toBeGreaterThan(20);
        for (const p of ps)
          if (p.value != null && p.low != null && p.high != null) {
            expect(p.low).toBeLessThanOrEqual(p.value);
            expect(p.high).toBeGreaterThanOrEqual(p.value);
          }
      }
    }
  });
  it("indicatori non mescolano dimensioni", () => {
    expect(indicators.diabetes[0].dimensions).toContain("18 anni");
    expect(indicators.tb[0].unit).toBe("casi per 100.000 abitanti");
    expect(data.manifest.periods.covid.at(-1)).toBe("2023-03-09");
  });
  it("schede e serie rispettano periodo, anche per settimane parziali", () => {
    const s = {
      ...changeDisease(defaults, "covid"),
      start: "2022-01-05",
      end: "2022-01-07",
      mode: "weekly" as const,
    };
    const p = getSeries(data, s, "ITA");
    expect(p).toHaveLength(1);
    expect(p[0].partial).toBe(true);
    const daily = getSeries(data, { ...s, mode: "daily" }, "ITA");
    expect(p[0].value).toBe(daily.reduce((sum, p) => sum + p.value!, 0));
  });
  it("lacune annuali rimangono sull’anno corretto", () => {
    const fixture = {
      ...data,
      diabetes: {
        ITA: [
          { date: "2020", value: 5 },
          { date: "2022", value: 8 },
        ],
      },
    };
    const s = { ...defaults, start: "2020", end: "2022" };
    expect(getSeries(fixture, s, "ITA")).toEqual([
      { date: "2020", value: 5 },
      { date: "2021", value: null },
      { date: "2022", value: 8 },
    ]);
  });
});

import { validateData } from "./data";
it("valida gli snapshot e rifiuta serie danneggiate", () => {
  expect(validateData(data)).toBe(data);
  expect(() =>
    validateData({ ...data, covid: { ...data.covid, cases: { ITA: [] } } }),
  ).toThrow();
});
