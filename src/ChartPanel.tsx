import { serialize } from "./state";
import { ArrowDownToLine } from "lucide-react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";
import {
  formatDate,
  formatValue,
  modeLabels,
  type Selection,
  type Indicator,
  type Point,
} from "./model";
const colors = ["#087f78", "#bd6338", "#6655b2", "#2676b6"];
interface Props {
  s: Selection;
  indicator: Indicator;
  series: { id: string; name: string; points: Point[] }[];
  rows: ({ date: string } & Record<string, string | number | null>)[];
  missing: boolean;
  corrections: boolean;
  download: () => void;
  update: (s: Selection) => void;
}
export default function ChartPanel({
  s,
  indicator,
  series,
  rows,
  missing,
  corrections,
  download,
  update,
}: Props) {
  return (
    <section className="chart-panel">
      <div className="chart-heading">
        <div>
          <div className="eyebrow">
            {s.disease === "covid" ? modeLabels[s.mode] : "SERIE ANNUALE"}
          </div>
          <h2>{indicator.name}</h2>
          <p>
            {indicator.unit} · {formatDate(s.start)} — {formatDate(s.end)}
          </p>
        </div>
        <button onClick={download}>
          <ArrowDownToLine size={16} />
          Esporta CSV
        </button>
      </div>
      {missing && (
        <p className="warning">
          Dati parziali: i valori mancanti restano vuoti, senza interpolazione.
        </p>
      )}
      {corrections && (
        <p className="warning">
          Rettifiche negative presenti: conservate nei valori e nelle
          elaborazioni.
        </p>
      )}
      {!rows.length ||
      series.every((c) => c.points.every((p) => p.value == null)) ? (
        <div className="empty">
          Nessun risultato per questo intervallo. Modifica i filtri.
        </div>
      ) : (
        <div
          className="chart"
          aria-label={`Grafico ${indicator.name}. Alternativa accessibile nella tabella seguente.`}
        >
          <ResponsiveContainer width="100%" height="100%" minWidth={0}>
            <LineChart
              data={rows}
              margin={{ top: 20, right: 20, left: 8, bottom: 10 }}
              accessibilityLayer
            >
              <CartesianGrid
                strokeDasharray="3 5"
                vertical={false}
                stroke="#e1e7e4"
              />
              <XAxis
                dataKey="date"
                tickFormatter={(v) =>
                  String(v).length === 4
                    ? String(v)
                    : new Date(String(v)).toLocaleDateString("it-IT", {
                        month: "short",
                        year: "2-digit",
                      })
                }
                minTickGap={42}
                tickLine={false}
                axisLine={false}
                tick={{ fontSize: 12, fill: "#657670" }}
              />
              <YAxis
                width={62}
                tickFormatter={(v) =>
                  new Intl.NumberFormat("it-IT", {
                    notation: "compact",
                    maximumFractionDigits: 1,
                  }).format(v)
                }
                tickLine={false}
                axisLine={false}
                tick={{ fontSize: 12, fill: "#657670" }}
                domain={["auto", "auto"]}
              />
              <Tooltip
                labelFormatter={(v) => formatDate(String(v))}
                formatter={(v, name) => [
                  `${formatValue(Number(v))} ${indicator.unit}`,
                  name,
                ]}
                contentStyle={{
                  border: "1px solid #dce4df",
                  borderRadius: 10,
                  fontSize: 13,
                }}
              />
              <Legend verticalAlign="bottom" iconType="plainline" />
              {series.map((c, i) => (
                <Line
                  key={c.id}
                  name={c.name}
                  type="linear"
                  dataKey={c.id}
                  stroke={colors[i]}
                  strokeWidth={2.5}
                  dot={rows.length < 50 ? { r: 2.5 } : false}
                  activeDot={{ r: 5 }}
                  connectNulls={false}
                  isAnimationActive={false}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
      <div className="chart-footer">
        <span>Fonte: {indicator.source}</span>
        <a
          href={serialize({ ...s, page: "sources" })}
          onClick={(e) => {
            e.preventDefault();
            update({ ...s, page: "sources" });
          }}
        >
          Definizione e limiti ↗
        </a>
      </div>
    </section>
  );
}
