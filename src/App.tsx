import { t, setLanguage, type Language } from "./i18n";
import PeriodInput from "./PeriodInput";
import { loadData } from "./data";
import Sources from "./Sources";
import { useEffect, useState } from "react";
import {
  Activity,
  ArrowRight,
  Bookmark,
  Check,
  ChevronRight,
  Database,
  Globe2,
  Layers3,
  Link2,
  MoveUpRight,
  ShieldCheck,
} from "lucide-react";
import ChartPanel from "./ChartPanel";
import {
  diseases,
  indicators,
  modeLabels,
  formatDate,
  formatValue,
  type Data,
  type Disease,
  type Page,
  type Selection,
  type Mode,
} from "./model";
import { getSeries, exportCSV } from "./stats";
import {
  parseSelection,
  serialize,
  changeDisease,
  readFavorites,
  ranges,
} from "./state";
const colors = ["#087f78", "#bd6338", "#6655b2", "#2676b6"];
const navigation: { id: Page; label: string }[] = [
  { id: "overview", label: "Panoramica" },
  { id: "explore", label: "Esplora" },
  { id: "compare", label: "Confronta" },
  { id: "sources", label: "Fonti e metodologia" },
];
export default function App() {
  const [s, setS] = useState<Selection>(() => {
    const initial = parseSelection(location.search);
    setLanguage(initial.language);
    return initial;
  });
  const [data, setData] = useState<Data | null>(null);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  const [favorites, setFavorites] = useState(readFavorites);
  const [notice, setNotice] = useState("");
  const [tablePage, setTablePage] = useState(0);
  useEffect(() => {
    const abort = new AbortController();
    loadData(abort.signal)
      .then((loaded) => {
        setData(loaded);
        setError("");
      })
      .catch((e) => {
        if (e.name !== "AbortError")
          setError(
            "Impossibile leggere i dataset inclusi. Controlla che la cartella data sia presente nella pubblicazione.",
          );
      });
    return () => abort.abort();
  }, [retry]);
  useEffect(() => {
    const pop = () => {
      const next = parseSelection(location.search);
      setLanguage(next.language);
      setS(next);
    };
    addEventListener("popstate", pop);
    return () => removeEventListener("popstate", pop);
  }, []);
  useEffect(() => {
    setTablePage(0);
  }, [s]);
  function update(next: Selection) {
    setLanguage(next.language);
    setS(next);
    history.pushState(null, "", serialize(next));
    setNotice("");
  }
  function save() {
    const url = serialize(s);
    const next = favorites.includes(url)
      ? favorites.filter((f) => f !== url)
      : [url, ...favorites].slice(0, 20);
    try {
      localStorage.setItem("health-atlas:favorites", JSON.stringify(next));
      setFavorites(next);
      setNotice(
        next.includes(url)
          ? t("Vista salvata nei preferiti su questo dispositivo.")
          : t("Vista rimossa dai preferiti."),
      );
    } catch {
      setNotice(t("Il browser non permette il salvataggio locale."));
    }
  }
  async function share() {
    try {
      await navigator.clipboard.writeText(location.href);
      setNotice(t("Link della vista copiato."));
    } catch {
      setNotice(
        t(
          "Copia l’indirizzo dalla barra del browser per condividere questa vista.",
        ),
      );
    }
  }
  const rawIndicator = indicators[s.disease].find((i) => i.id === s.indicator)!;
  const indicator = {
    ...rawIndicator,
    name: t(rawIndicator.name),
    unit: t(rawIndicator.unit),
    dimensions: t(rawIndicator.dimensions),
    nature: t(rawIndicator.nature),
    frequency: t(rawIndicator.frequency),
    source: t(rawIndicator.source),
  };
  const selectedIds =
    s.page === "compare" ? s.countries : s.countries.slice(0, 1);
  const series = data
    ? selectedIds.map((id) => ({
        id,
        name: t(data.manifest.countries.find((c) => c.id === id)!.name),
        points: getSeries(data, s, id),
      }))
    : [];
  const dates = [
    ...new Set(series.flatMap((c) => c.points.map((p) => p.date))),
  ].sort();
  const rows = dates.map((date) => ({
    date,
    ...Object.fromEntries(
      series.map((c) => [
        c.id,
        c.points.find((p) => p.date === date)?.value ?? null,
      ]),
    ),
  }));
  const missing = series.some((c) => c.points.some((p) => p.value == null));
  const corrections = series.some((c) => c.points.some((p) => p.correction));
  function download() {
    const blob = new Blob(
      [exportCSV(s, series, indicator.unit, data!.manifest.acquired)],
      { type: "text/csv;charset=utf-8;" },
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `health-atlas-${s.disease}-${s.start}-${s.end}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setNotice(
      t("CSV esportato con dati, unità, incertezza e attribuzione temporale."),
    );
  }
  return (
    <>
      <a className="skip" href="#main">
        {t("Vai al contenuto")}
      </a>
      <header>
        <div className="header-inner">
          <a
            className="brand"
            href="?"
            onClick={(e) => {
              e.preventDefault();
              update({ ...s, page: "overview" });
            }}
          >
            <span className="brand-icon">
              <Activity size={24} />
            </span>
            Health Atlas<span className="brand-dot">.</span>
          </a>
          <nav aria-label={t("Navigazione principale")}>
            {navigation.map((n) => (
              <a
                key={n.id}
                href={serialize({ ...s, page: n.id })}
                aria-current={s.page === n.id ? "page" : undefined}
                onClick={(e) => {
                  e.preventDefault();
                  update({ ...s, page: n.id });
                }}
              >
                {t(n.label)}
              </a>
            ))}
          </nav>
          <label className="language-select">
            <span className="sr-only">
              {s.language === "en" ? "Language" : "Lingua"}
            </span>
            <select
              aria-label={s.language === "en" ? "Language" : "Lingua"}
              value={s.language}
              onChange={(e) =>
                update({ ...s, language: e.target.value as Language })
              }
            >
              <option value="en">English</option>
              <option value="it">Italiano</option>
            </select>
          </label>
          <span className="header-note">
            <span className="live-dot" />
            {t(" Dati ufficiali, accesso libero")}
          </span>
        </div>
      </header>
      <main id="main">
        <div className="breadcrumb">
          Health Atlas <ChevronRight size={13} />
          <span>{t(navigation.find((n) => n.id === s.page)!.label)}</span>
        </div>
        {!data && !error ? (
          <div className="empty" role="status">
            {t("Caricamento dei dataset inclusi…")}
          </div>
        ) : error ? (
          <div className="empty" role="alert">
            <h1>{t("Dati non disponibili")}</h1>
            <p>{t(error)}</p>
            <button onClick={() => setRetry(retry + 1)}>{t("Riprova")}</button>
          </div>
        ) : (
          data && (
            <>
              {s.page === "overview" ? (
                <>
                  <div className="hero">
                    <div>
                      <div className="eyebrow">
                        {t("L’OSSERVATORIO DELLA SALUTE PUBBLICA")}
                      </div>
                      <h1>
                        {t("I dati di salute.")}
                        <br />
                        <span>{t("Una prospettiva più chiara.")}</span>
                      </h1>
                      <p>
                        {t(
                          "Esplora le evidenze, leggi gli andamenti, confronta i paesi.",
                        )}
                        <br className="desktop" />
                        {t(
                          " Tre percorsi per comprendere la salute pubblica, con fonti trasparenti.",
                        )}
                      </p>
                      <button
                        className="primary"
                        onClick={() => update({ ...s, page: "explore" })}
                      >
                        {t("Inizia a esplorare ")}
                        <ArrowRight size={17} />
                      </button>
                    </div>
                    <div className="hero-facts">
                      <Globe2 size={34} strokeWidth={1.3} />
                      <strong>{t("12 paesi. Tre prospettive.")}</strong>
                      <p>
                        {t("Serie storiche e stime ufficiali,")}
                        <br />
                        {t("raccolte in un unico spazio.")}
                      </p>
                      <div>
                        <span>JHU CSSE</span>
                        <span>{t("OMS / WHO")}</span>
                      </div>
                    </div>
                  </div>
                  <div className="section-heading">
                    <div>
                      <div className="eyebrow">{t("ESPLORA PER TEMA")}</div>
                      <h2>{t("Un atlante, tre percorsi")}</h2>
                    </div>
                    <span className="muted">
                      {t("Dati inclusi · nessun account richiesto")}
                    </span>
                  </div>
                  <div className="module-grid">
                    {(Object.keys(diseases) as Disease[]).map((d, i) => (
                      <a
                        className={`module module-${d}`}
                        key={d}
                        href={serialize({
                          ...changeDisease(s, d),
                          page: "explore",
                        })}
                        onClick={(e) => {
                          e.preventDefault();
                          update({ ...changeDisease(s, d), page: "explore" });
                        }}
                      >
                        <div className="module-top">
                          <span className="module-symbol">
                            {i === 0 ? (
                              <Activity />
                            ) : i === 1 ? (
                              <Layers3 />
                            ) : (
                              <Globe2 />
                            )}
                          </span>
                          <span className="tag">
                            {d === "covid"
                              ? t("ARCHIVIO STORICO")
                              : t("STIME ANNUALI")}
                          </span>
                        </div>
                        <h3>{t(diseases[d].name)}</h3>
                        <p>{t(diseases[d].description)}</p>
                        <div className="module-period">
                          {data.manifest.periods[d].map(formatDate).join(" — ")}
                        </div>
                        <div className="module-bottom">
                          <span>
                            {d === "covid"
                              ? t("Casi e decessi")
                              : d === "diabetes"
                                ? t("Prevalenza · adulti 18+")
                                : t("Incidenza · per 100.000 abitanti")}
                          </span>
                          <MoveUpRight size={19} />
                        </div>
                      </a>
                    ))}
                  </div>
                  <div className="principles">
                    <div>
                      <ShieldCheck />
                      <div>
                        <h3>{t("La fonte viene prima")}</h3>
                        <p>
                          {t(
                            "Definizioni, dimensioni e limiti sempre consultabili.",
                          )}
                        </p>
                      </div>
                    </div>
                    <div>
                      <Database />
                      <div>
                        <h3>{t("Una demo riproducibile")}</h3>
                        <p>
                          {t(
                            "Snapshot inclusi, senza richieste alle fonti durante l’uso.",
                          )}
                        </p>
                      </div>
                    </div>
                    <a
                      href={serialize({ ...s, page: "sources" })}
                      onClick={(e) => {
                        e.preventDefault();
                        update({ ...s, page: "sources" });
                      }}
                    >
                      {t("Leggi la metodologia ")}
                      <ArrowRight size={16} />
                    </a>
                  </div>
                  {favorites.length > 0 && (
                    <section className="favorites">
                      <h2>{t("Le tue viste salvate")}</h2>
                      {favorites.map((f) => {
                        const v = parseSelection(f);
                        return (
                          <div key={f}>
                            <button onClick={() => update(v)}>
                              <Bookmark size={16} />
                              {t(diseases[v.disease].name)} ·{" "}
                              {v.countries.join(", ")} · {v.start}–{v.end}
                            </button>
                            <button
                              aria-label={t(
                                "Elimina preferito {0}",
                                t(diseases[v.disease].name),
                              )}
                              onClick={() => {
                                const next = favorites.filter((x) => x !== f);
                                try {
                                  localStorage.setItem(
                                    "health-atlas:favorites",
                                    JSON.stringify(next),
                                  );
                                  setFavorites(next);
                                } catch {
                                  setNotice(
                                    t("Impossibile aggiornare i preferiti."),
                                  );
                                }
                              }}
                            >
                              {t("Elimina")}
                            </button>
                          </div>
                        );
                      })}
                    </section>
                  )}
                </>
              ) : s.page === "sources" ? (
                <>
                  <Sources data={data} />
                </>
              ) : (
                <>
                  <div className="page-heading split">
                    <div>
                      <div className="eyebrow">
                        {s.page === "compare"
                          ? t("LEGGI LE DIFFERENZE")
                          : t("SEGUI GLI ANDAMENTI")}
                      </div>
                      <h1>
                        {s.page === "compare"
                          ? t("Confronta i paesi")
                          : t("Esplora i dati")}
                      </h1>
                      <p>
                        {s.page === "compare"
                          ? t(
                              "Lo stesso indicatore, sulla stessa linea del tempo. Fino a quattro paesi.",
                            )
                          : t(
                              "Scegli un tema e osserva come cambia nel tempo.",
                            )}
                      </p>
                    </div>
                    <div className="actions">
                      <button onClick={save}>
                        <Bookmark size={16} />
                        {favorites.includes(serialize(s))
                          ? t("Salvata")
                          : t("Salva vista")}
                      </button>
                      <button onClick={share}>
                        <Link2 size={16} />
                        {t("Condividi")}
                      </button>
                    </div>
                  </div>
                  <div
                    className="disease-tabs"
                    role="group"
                    aria-label={t("Malattia")}
                  >
                    {(Object.keys(diseases) as Disease[]).map((d) => (
                      <button
                        key={d}
                        aria-pressed={s.disease === d}
                        onClick={() => update(changeDisease(s, d))}
                      >
                        {t(diseases[d].name)}
                        <span>
                          {d === "covid" ? t("Storico") : t("Annuale")}
                        </span>
                      </button>
                    ))}
                  </div>
                  <section
                    className="filters"
                    aria-label={t("Filtri dei dati")}
                  >
                    <label>
                      {t("Indicatore")}
                      <select
                        value={s.indicator}
                        onChange={(e) =>
                          update({ ...s, indicator: e.target.value })
                        }
                      >
                        {indicators[s.disease].map((i) => (
                          <option value={i.id} key={i.id}>
                            {t(i.name)}
                          </option>
                        ))}
                      </select>
                    </label>
                    {s.page === "explore" && (
                      <label>
                        {t("Paese")}
                        <select
                          value={s.countries[0]}
                          onChange={(e) =>
                            update({ ...s, countries: [e.target.value] })
                          }
                        >
                          {data.manifest.countries.map((c) => (
                            <option value={c.id} key={c.id}>
                              {t(c.name)}
                            </option>
                          ))}
                        </select>
                      </label>
                    )}
                    <label>
                      {t("Dal ")}
                      {s.disease === "covid" ? t("giorno") : t("anno")}
                      <PeriodInput
                        label={t("Inizio periodo")}
                        annual={s.disease !== "covid"}
                        min={ranges[s.disease][0]}
                        max={s.end}
                        value={s.start}
                        onCommit={(start) => {
                          if (start !== s.start) update({ ...s, start });
                        }}
                      />
                    </label>
                    <label>
                      {t("Al ")}
                      {s.disease === "covid" ? t("giorno") : t("anno")}
                      <PeriodInput
                        label={t("Fine periodo")}
                        annual={s.disease !== "covid"}
                        min={s.start}
                        max={ranges[s.disease][1]}
                        value={s.end}
                        onCommit={(end) => {
                          if (end !== s.end) update({ ...s, end });
                        }}
                      />
                    </label>
                    {s.disease === "covid" && (
                      <label>
                        {t("Elaborazione")}
                        <select
                          value={s.mode}
                          onChange={(e) =>
                            update({ ...s, mode: e.target.value as Mode })
                          }
                        >
                          {Object.entries(modeLabels).map(([v, n]) => (
                            <option value={v} key={v}>
                              {t(n)}
                            </option>
                          ))}
                        </select>
                      </label>
                    )}
                    {s.page === "compare" && (
                      <fieldset>
                        <legend>
                          {t("Paesi selezionati · ")}
                          {s.countries.length}/4
                        </legend>
                        <div className="country-checks">
                          {data.manifest.countries.map((c) => (
                            <label key={c.id}>
                              <input
                                type="checkbox"
                                checked={s.countries.includes(c.id)}
                                disabled={
                                  (!s.countries.includes(c.id) &&
                                    s.countries.length === 4) ||
                                  (s.countries.includes(c.id) &&
                                    s.countries.length === 1)
                                }
                                onChange={() =>
                                  update({
                                    ...s,
                                    countries: s.countries.includes(c.id)
                                      ? s.countries.filter((id) => id !== c.id)
                                      : [...s.countries, c.id],
                                  })
                                }
                              />
                              {t(c.name)}
                            </label>
                          ))}
                        </div>
                      </fieldset>
                    )}
                  </section>
                  <div className="data-note">
                    <ShieldCheck size={16} />
                    <span>
                      {t(indicator.nature)} · {t(indicator.dimensions)}.{" "}
                      {s.disease === "covid"
                        ? t("Archivio concluso il 9 marzo 2023.")
                        : t("Le stime non sono conteggi di casi segnalati.")}
                    </span>
                  </div>
                  <div className="stats-grid">
                    {series.map((c, index) => {
                      const available = c.points.filter((p) => p.value != null);
                      const last = available.at(-1);
                      return (
                        <article
                          className="stat"
                          key={c.id}
                          style={{ borderTopColor: colors[index] }}
                        >
                          <div>
                            {t(c.name)}
                            <span>{t(indicator.nature)}</span>
                          </div>
                          <strong>{formatValue(last?.value)}</strong>
                          <p>
                            {t(indicator.unit)}
                            {s.disease === "covid" && s.mode === "average"
                              ? t(" / giorno")
                              : ""}
                          </p>
                          <small>
                            {last
                              ? t(
                                  "Ultima osservazione selezionata · {0}",
                                  formatDate(last.date),
                                )
                              : t("Nessuna osservazione nel periodo")}
                          </small>
                        </article>
                      );
                    })}
                  </div>
                  <ChartPanel
                    {...{
                      s,
                      indicator,
                      series,
                      rows,
                      missing,
                      corrections,
                      download,
                      update,
                    }}
                  />
                  <section className="table-panel">
                    <div className="chart-heading">
                      <div>
                        <h2>{t("I dati, nel dettaglio")}</h2>
                        <p>
                          {t("Stessi filtri del grafico · ")}
                          {dates.length} {t("osservazioni per serie")}
                        </p>
                      </div>
                      <span className="tag">{t(indicator.frequency)}</span>
                    </div>
                    <div className="table-scroll">
                      <table>
                        <caption>
                          {t(indicator.name)} · {t(indicator.unit)}
                          {t(
                            ". ND = non disponibile. Limiti di incertezza tra parentesi.",
                          )}
                        </caption>
                        <thead>
                          <tr>
                            <th scope="col">
                              {s.mode === "weekly" && s.disease === "covid"
                                ? t("Settimana dal lunedì")
                                : t("Osservazione")}
                            </th>
                            {series.map((c) => (
                              <th scope="col" key={c.id}>
                                {t(c.name)}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {dates
                            .slice()
                            .reverse()
                            .slice(tablePage * 12, tablePage * 12 + 12)
                            .map((date) => (
                              <tr key={date}>
                                <th scope="row">{formatDate(date)}</th>
                                {series.map((c) => {
                                  const p = c.points.find(
                                    (p) => p.date === date,
                                  );
                                  return (
                                    <td key={c.id}>
                                      {p?.value == null
                                        ? t("ND")
                                        : formatValue(p.value)}
                                      {p?.low != null && p.high != null && (
                                        <small className="bounds">
                                          {" "}
                                          [{formatValue(p.low)} –{" "}
                                          {formatValue(p.high)}]
                                        </small>
                                      )}
                                      {p?.partial && (
                                        <span className="flag">
                                          {t(" parziale")}
                                        </span>
                                      )}
                                      {p?.correction && (
                                        <span className="flag">
                                          {t(" rettifica")}
                                        </span>
                                      )}
                                    </td>
                                  );
                                })}
                              </tr>
                            ))}
                        </tbody>
                      </table>
                    </div>
                    <div className="pagination">
                      <span>
                        {t("Pagina ")}
                        {tablePage + 1}
                        {t(" di")} {Math.max(1, Math.ceil(dates.length / 12))}
                        {t(" · più recenti prima")}
                      </span>
                      <div>
                        <button
                          disabled={tablePage === 0}
                          onClick={() => setTablePage(tablePage - 1)}
                        >
                          {t("Precedente")}
                        </button>
                        <button
                          disabled={(tablePage + 1) * 12 >= dates.length}
                          onClick={() => setTablePage(tablePage + 1)}
                        >
                          {t("Successiva")}
                        </button>
                      </div>
                    </div>
                  </section>
                </>
              )}
            </>
          )
        )}
        <div className="notice" role="status">
          {notice && (
            <>
              <Check size={16} />
              {notice}
            </>
          )}
        </div>
      </main>
      <footer>
        <div>
          <span className="footer-brand">Health Atlas.</span>
          <span>{t("Una prospettiva sui dati di salute pubblica.")}</span>
        </div>
        <span>{t("Progetto di Federico Santorsola")}</span>
      </footer>
    </>
  );
}
