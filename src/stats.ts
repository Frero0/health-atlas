import { translate } from "./i18n";
import { indicators } from "./model";
import type { Data, Point, Selection, Mode } from "./model";
export function differences(points: Point[]): Point[] {
  return points.map((p, i) => {
    const prev = points[i - 1]?.value;
    const value = p.value == null || prev == null ? null : p.value - prev;
    return { date: p.date, value, correction: value != null && value < 0 };
  });
}
export function rolling(points: Point[], window = 7): Point[] {
  return points.map((p, i) => {
    const slice = points.slice(Math.max(0, i - window + 1), i + 1);
    return {
      date: p.date,
      value:
        slice.length !== window || slice.some((p) => p.value == null)
          ? null
          : slice.reduce((s, p) => s + p.value!, 0) / window,
      correction: slice.some((p) => p.correction),
    };
  });
}
export function weekly(points: Point[]): Point[] {
  const groups = new Map<string, Point[]>();
  for (const p of points) {
    const date = new Date(p.date + "T12:00:00Z");
    date.setUTCDate(date.getUTCDate() - ((date.getUTCDay() + 6) % 7));
    const key = date.toISOString().slice(0, 10);
    groups.set(key, [...(groups.get(key) || []), p]);
  }
  return [...groups].map(([date, ps]) => ({
    date,
    value: ps.some((p) => p.value == null)
      ? null
      : ps.reduce((s, p) => s + p.value!, 0),
    partial: ps.length < 7,
    correction: ps.some((p) => p.correction),
  }));
}
export const filterPeriod = (points: Point[], start: string, end: string) =>
  points.filter((p) => p.date >= start && p.date <= end);
export function transform(points: Point[], mode: Mode): Point[] {
  const daily = differences(points);
  return mode === "cumulative"
    ? points
    : mode === "daily"
      ? daily
      : mode === "average"
        ? rolling(daily)
        : weekly(daily);
}
export function getSeries(data: Data, s: Selection, id: string): Point[] {
  if (s.disease !== "covid") {
    const existing = data[s.disease][id] || [];
    const byDate = new Map(existing.map((p) => [p.date, p]));
    const [a, b] = data.manifest.periods[s.disease];
    return filterPeriod(
      Array.from(
        { length: Number(b) - Number(a) + 1 },
        (_, i) =>
          byDate.get(String(Number(a) + i)) || {
            date: String(Number(a) + i),
            value: null,
          },
      ),
      s.start,
      s.end,
    );
  }
  const values =
    (s.indicator === "deaths" ? data.covid.deaths : data.covid.cases)[id] || [];
  const original = data.covid.dates.map((date, i) => ({
    date,
    value: values[i] ?? null,
  }));
  // Weekly bins are computed AFTER filtering daily changes: edge weeks represent only selected days.
  return s.mode === "weekly"
    ? weekly(filterPeriod(differences(original), s.start, s.end))
    : filterPeriod(transform(original, s.mode), s.start, s.end);
}
export function exportCSV(
  s: Selection,
  series: { id: string; name: string; points: Point[] }[],
  unit: string,
  acquired: string,
): string {
  const quote = (v: unknown) => '"' + String(v ?? "").replace(/"/g, '""') + '"';
  const tr = (key: string) => translate(key, s.language);
  const metadata = indicators[s.disease].find((i) => i.id === s.indicator)!;
  const rows: unknown[][] = [
    [
      "paese",
      "codice",
      "data_osservazione",
      "valore",
      "limite_inferiore",
      "limite_superiore",
      "unita",
      "indicatore",
      "elaborazione",
      "settimana_parziale",
      "rettifica",
      "data_acquisizione",
      "fonte",
      "url_fonte",
      "dimensioni",
    ].map(tr),
  ];
  for (const c of series)
    for (const p of c.points)
      rows.push([
        tr(c.name),
        c.id,
        p.date,
        p.value,
        p.low,
        p.high,
        tr(unit),
        s.indicator,
        s.disease === "covid" ? s.mode : tr("annuale"),
        p.partial ? tr("sì") : "",
        p.correction ? tr("sì") : "",
        acquired,
        tr(metadata.source),
        metadata.url,
        tr(metadata.dimensions),
      ]);
  return "\uFEFF" + rows.map((r) => r.map(quote).join(";")).join("\r\n");
}
