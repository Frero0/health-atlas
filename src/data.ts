import type { Data } from "./model";
export function validateData(data: Data): Data {
  if (!data.manifest?.countries?.length || !data.covid?.dates?.length)
    throw new Error("Snapshot incompleto");
  for (const country of data.manifest.countries) {
    if (
      data.covid.cases[country.id]?.length !== data.covid.dates.length ||
      data.covid.deaths[country.id]?.length !== data.covid.dates.length
    )
      throw new Error("Serie COVID non allineate");
    for (const disease of ["diabetes", "tb"] as const) {
      if (!Array.isArray(data[disease]?.[country.id]))
        throw new Error("Serie annuale mancante");
      for (const p of data[disease][country.id])
        if (
          !/^\d{4}$/.test(p.date) ||
          (p.value !== null && !Number.isFinite(p.value))
        )
          throw new Error("Osservazione annuale non valida");
    }
  }
  return data;
}
export async function loadData(signal: AbortSignal): Promise<Data> {
  const [manifest, covid, diabetes, tb] = await Promise.all(
    ["manifest", "covid", "diabetes", "tb"].map(async (name) => {
      const response = await fetch(
        `${import.meta.env.BASE_URL}data/${name}.json`,
        { signal },
      );
      if (!response.ok) throw new Error("Snapshot non disponibile");
      return response.json();
    }),
  );
  return validateData({ manifest, covid, diabetes, tb });
}
