import { type simulate } from "./model";
import { formatMoney, formatYears, type Currency } from "./fields";

const series = [
  { key: "nominal", label: "Номинальный капитал" },
  { key: "real", label: "В сегодняшних деньгах" },
  { key: "invested", label: "Сумма взносов" },
] as const;

export function CapitalChart({ data, currency, fx }: {
  data: ReturnType<typeof simulate>;
  currency: Currency;
  fx: number;
}) {
  const width = 800;
  const height = 240;
  const padding = 8;
  const max = Math.max(1, ...data.flatMap(point => series.map(({ key }) => point[key])));
  const last = data.at(-1)!;
  const x = (index: number) => padding + index / last.year * (width - padding * 2);
  const y = (value: number) => height - padding - value / max * (height - padding * 2);

  return (
    <figure className="capital-chart">
      <figcaption>
        <h2>Динамика капитала</h2>
        <ul className="chart-legend">
          {series.map(({ key, label }) => <li key={key}><i className={key} />{label}</li>)}
        </ul>
      </figcaption>
      <div className="chart-body">
        <div className="chart-scale" aria-hidden="true">
          {[max, max / 2, 0].map(value => <span key={value}>{formatMoney(value, currency, fx)}</span>)}
        </div>
        <svg viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" role="img"
          aria-label={`За ${formatYears(last.year)}: ${series.map(({ key, label }) => `${label} — ${formatMoney(last[key], currency, fx)}`).join(", ")}`}>
          {[max, max / 2, 0].map(value => (
            <line className="chart-grid" key={value} x1={padding} x2={width - padding} y1={y(value)} y2={y(value)} />
          ))}
          {[...series].reverse().map(({ key }) => (
            <polyline className={key} key={key} vectorEffect="non-scaling-stroke"
              points={data.map((point, index) => `${x(index)},${y(point[key])}`).join(" ")} />
          ))}
        </svg>
        <div className="chart-time"><span>Сейчас</span><span>{formatYears(last.year)}</span></div>
      </div>
    </figure>
  );
}
