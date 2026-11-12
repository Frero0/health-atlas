import { ShieldCheck } from "lucide-react";
import {
  formatDate,
  diseases,
  indicators,
  type Data,
  type Disease,
} from "./model";
export default function Sources({ data }: { data: Data }) {
  return (
    <>
      <div className="page-heading">
        <div className="eyebrow">TRASPARENZA, PRIMA DI TUTTO</div>
        <h1>Fonti e metodologia</h1>
        <p>Cosa misuriamo, da dove arrivano i dati e come leggerli.</p>
      </div>
      <div className="method-intro">
        <ShieldCheck />
        <div>
          <h2>Snapshot ufficiali, contesto esplicito</h2>
          <p>
            Acquisizione: {formatDate(data.manifest.acquired)}. La data di
            acquisizione non è la data dell’osservazione. Nessun dataset
            descrive la situazione in tempo reale. I dati sono disponibili anche
            senza collegamento alle fonti remote.
          </p>
          <p>
            Copertura della release:{" "}
            {data.manifest.countries.map((c) => c.name).join(", ")}. Una
            selezione dimostrativa comune ai tre moduli; non rappresenta il
            mondo.
          </p>
        </div>
      </div>
      {(Object.keys(indicators) as Disease[]).map((d) => (
        <section className="source-section" key={d}>
          <div className="eyebrow">
            {diseases[d].name} ·{" "}
            {data.manifest.periods[d].map(formatDate).join(" — ")}
          </div>
          {indicators[d].map((i) => (
            <article key={i.id}>
              <h2>{i.name}</h2>
              <code>{i.id}</code>
              <p>{i.definition}</p>
              <dl>
                <div>
                  <dt>Unità e frequenza</dt>
                  <dd>
                    {i.unit} · {i.frequency}
                  </dd>
                </div>
                <div>
                  <dt>Popolazione e dimensioni</dt>
                  <dd>{i.dimensions}</dd>
                </div>
                <div>
                  <dt>Natura del dato</dt>
                  <dd>{i.nature}</dd>
                </div>
                <div>
                  <dt>Incertezza</dt>
                  <dd>{i.uncertainty}</dd>
                </div>
                <div>
                  <dt>Fonte e metadati</dt>
                  <dd>
                    <a href={i.url} target="_blank" rel="noreferrer">
                      {i.source} ↗
                    </a>
                  </dd>
                </div>
              </dl>
            </article>
          ))}
        </section>
      ))}
      <section className="source-section prose">
        <h2>Come elaboriamo e confrontiamo</h2>
        <p>
          COVID: differenze fra due cumulativi consecutivi, senza inventare la
          prima differenza. La media mobile richiede sette osservazioni
          giornaliere complete. Le settimane iniziano il lunedì: ai bordi
          dell’intervallo sono indicate come parziali. Una settimana con dati
          mancanti resta non disponibile. Le rettifiche negative restano nei
          dati, nelle somme e nelle medie e vengono segnalate.
        </p>
        <p>
          Gli indicatori annuali restano distinti: prevalenza standardizzata 18+
          e incidenza grezza su tutte le età. Non sommiamo prevalenze o tassi,
          non stimiamo denominatori e non spostiamo gli anni per riempire
          lacune. Nel confronto ogni anno resta sulla sua data. I limiti di
          incertezza sono consultabili in tabella e nel CSV.
        </p>
        <p>
          Geografia COVID: le province vengono sommate secondo il nome
          Country/Region di JHU, inclusi eventuali territori associati (in
          particolare Francia e Australia). Questa geografia non coincide sempre
          con quella OMS: i moduli non vanno combinati in rapporti fra malattie.
          Le voci speciali Diamond Princess e MS Zaandam e i territori elencati
          separatamente sono esclusi; tutti i 12 nomi pubblicati sono
          normalizzati esplicitamente in italiano.
        </p>
        <h2>Attribuzioni e riuso</h2>
        <p>
          COVID-19 Data Repository by the Center for Systems Science and
          Engineering (CSSE) at Johns Hopkins University, © Johns Hopkins
          University 2020,{" "}
          <a href="https://github.com/CSSEGISandData/COVID-19#terms-of-use">
            CC BY 4.0
          </a>
          . Dong E, Du H, Gardner L. Lancet Infect Dis. 2020;20:533–534.
        </p>
        <p>
          World Health Organization, Global Health Observatory: prevalenza del
          diabete (NCD-RisC) e incidenza della tubercolosi, acquisiti il{" "}
          {formatDate(data.manifest.acquired)}. Riconoscimento ai paesi che
          hanno fornito i dati di base.{" "}
          <a href="https://data.who.int/about/data/terms-and-conditions">
            Condizioni OMS e CC BY 4.0 con termini aggiuntivi
          </a>
          ;{" "}
          <a href="https://www.who.int/about/policies/publishing/data-policy/terms-and-conditions">
            condizioni GHO
          </a>
          . Selezione geografica, traduzione e formato adattati per Health
          Atlas; valori delle stime mantenuti. Nessuna affiliazione o
          approvazione OMS.
        </p>
        <p>
          Strumento esplorativo di salute pubblica, non destinato a decisioni
          cliniche.
        </p>
      </section>
    </>
  );
}
