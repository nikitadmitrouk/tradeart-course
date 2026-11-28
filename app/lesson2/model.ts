export type TraderPeriod = "month" | "quarter" | "year";
export type Plan = {
  initial: number;
  monthly: number;
  years: number;
  rate: number;
  inflation: number;
  fee: number;
};

const monthlyFactor = (annualReturn: number) => (1 + annualReturn / 100) ** (1 / 12);

export function simulate({ initial, monthly, years, rate, inflation, fee }: Plan) {
  let nominal = initial;
  const factor = monthlyFactor(rate - fee);
  const points = [{ year: 0, nominal, real: nominal, invested: initial }];
  for (let year = 1; year <= years; year++) {
    for (let month = 0; month < 12; month++) {
      nominal = nominal * factor + monthly;
    }
    points.push({
      year,
      nominal,
      real: nominal / (1 + inflation / 100) ** year,
      invested: initial + monthly * year * 12,
    });
  }
  return points;
}

function normalGenerator(seed: number) {
  const random = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
  return () => Math.sqrt(-2 * Math.log(Math.max(random(), 1e-9))) * Math.cos(2 * Math.PI * random());
}

function percentile(sorted: number[], fraction: number) {
  const index = (sorted.length - 1) * fraction;
  const lower = Math.floor(index);
  return sorted[lower] + (sorted[Math.ceil(index)] - sorted[lower]) * (index - lower);
}

export function forecast({ initial, monthly, years, rate, inflation, fee }: Plan, volatility: number, target: number) {
  const normal = normalGenerator(14731);
  const outcomes: number[] = [];
  for (let path = 0; path < 600; path++) {
    let value = initial;
    for (let year = 0; year < years; year++) {
      const factor = monthlyFactor(Math.max(-85, rate - fee + volatility * normal()));
      for (let month = 0; month < 12; month++) {
        value = value * factor + monthly;
      }
    }
    outcomes.push(value);
  }
  outcomes.sort((a, b) => a - b);
  const median = percentile(outcomes, 0.5);
  const reached = outcomes.filter(value => value >= target).length;

  return {
    low: percentile(outcomes, 0.1),
    median,
    high: percentile(outcomes, 0.9),
    realMedian: median / (1 + inflation / 100) ** years,
    reached,
    total: outcomes.length,
    probability: reached / outcomes.length * 100,
  };
}

export function traderForecast(capital: number, period: TraderPeriod, years: number, average: number, volatility: number) {
  const periodsPerYear = { month: 12, quarter: 4, year: 1 }[period];
  const values: number[] = [];
  const drawdowns: number[] = [];
  const normal = normalGenerator(982451653);

  for (let path = 0; path < 700; path++) {
    let value = capital;
    let peak = capital;
    let maxDrawdown = 0;
    for (let index = 0; index < years * periodsPerYear; index++) {
      value *= 1 + Math.max(-95, average + volatility * normal()) / 100;
      peak = Math.max(peak, value);
      if (peak > 0) maxDrawdown = Math.max(maxDrawdown, (peak - value) / peak);
    }
    values.push(value);
    drawdowns.push(maxDrawdown * 100);
  }
  values.sort((a, b) => a - b);
  drawdowns.sort((a, b) => a - b);

  return {
    low: percentile(values, 0.1),
    median: percentile(values, 0.5),
    high: percentile(values, 0.9),
    loss: values.filter(value => value < capital).length / values.length * 100,
    drawdown: percentile(drawdowns, 0.5),
    stressDrawdown: percentile(drawdowns, 0.9),
    annual: ((1 + average / 100) ** periodsPerYear - 1) * 100,
  };
}
