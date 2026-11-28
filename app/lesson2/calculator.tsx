"use client";

import Link from "next/link";
import { useMemo, useState, type CSSProperties } from "react";
import { Activity, BarChart3, CandlestickChart, RotateCcw } from "lucide-react";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CapitalChart } from "./capital-chart";
import { DecimalInput, MoneyField, NumberField, formatMoney, formatYears, type Currency } from "./fields";
import { forecast, simulate, traderForecast, type Plan, type TraderPeriod } from "./model";

const defaultPlan: Plan = { initial: 15000, monthly: 600, years: 20, rate: 10, inflation: 6, fee: 0.8 };
const defaultRisk = { volatility: 15, target: 500000 };
const defaultTrader = {
  capital: 15000, period: "month" as TraderPeriod, years: 3, rate: 3, volatility: 6,
  risk: 1, winRate: 48, reward: 1.8, trades: 20,
};

const percent = (value: number) => `${value.toLocaleString("ru-RU", { maximumFractionDigits: 1 })}%`;

export default function Calculator() {
  const [currency, setCurrency] = useState<Currency>("BYN");
  const [fx, setFx] = useState(3);
  const [plan, setPlan] = useState(defaultPlan);
  const [risk, setRisk] = useState(defaultRisk);
  const [trader, setTrader] = useState(defaultTrader);
  const [tab, setTab] = useState("basic");

  const data = useMemo(() => simulate(plan), [plan]);
  const end = data.at(-1)!;
  const projected = useMemo(() => tab === "advanced" ? forecast(plan, risk.volatility, risk.target) : null,
    [tab, plan, risk]);
  const { capital, period, years, rate, volatility } = trader;
  const traded = useMemo(() => tab === "trader" ? traderForecast(capital, period, years, rate, volatility) : null,
    [tab, capital, period, years, rate, volatility]);
  const expectancy = trader.winRate / 100 * trader.reward - (1 - trader.winRate / 100);
  const realRate = ((1 + (plan.rate - plan.fee) / 100) / (1 + plan.inflation / 100) - 1) * 100;
  const money = (value: number, signed = false) => formatMoney(value, currency, fx, signed);
  const updatePlan = (key: keyof Plan) => (value: number) => setPlan(previous => ({ ...previous, [key]: value }));
  const updateTrader = <Key extends keyof typeof trader>(key: Key) => (value: typeof trader[Key]) =>
    setTrader(previous => ({ ...previous, [key]: value }));

  function reset() {
    setCurrency("BYN");
    setFx(3);
    setPlan(defaultPlan);
    setRisk(defaultRisk);
    setTrader(defaultTrader);
  }

  const moneyProps = { currency, fx };
  const planFields = (
    <>
      <MoneyField label="Стартовый капитал" value={plan.initial} max={50000} onChange={updatePlan("initial")} {...moneyProps} />
      <MoneyField label="Пополнение в месяц" value={plan.monthly} max={10000} onChange={updatePlan("monthly")} {...moneyProps} />
      <NumberField label="Срок инвестирования" value={plan.years} min={1} max={40} step={1} suffix="лет" onChange={updatePlan("years")} />
      <NumberField label="Годовая доходность" value={plan.rate} min={-20} max={50} onChange={updatePlan("rate")} />
      <NumberField label="Годовая инфляция" value={plan.inflation} min={0} max={30} onChange={updatePlan("inflation")} />
      <NumberField label="Комиссия в год" value={plan.fee} min={0} max={20} step={0.1} onChange={updatePlan("fee")} />
    </>
  );

  return (
    <main className="lesson-calculator">
      <div className="lesson-shell">
        <header className="lesson-header">
          <div className="brand">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/lesson2/trade-art-invest-logo.png" alt="" width="44" height="36" />
            <strong>TRADE ART INVEST</strong>
          </div>
          <div className="toolbar">
            <RadioGroup className="segments currency" value={currency} onValueChange={value => setCurrency(value as Currency)} aria-label="Валюта">
              <label><RadioGroupItem value="BYN" />BYN</label>
              <label><RadioGroupItem value="USD" />USD</label>
            </RadioGroup>
            <label className="fx-input">
              <span>1 USD =</span>
              <DecimalInput label="Курс доллара в BYN" value={fx} min={0.01} max={100} onChange={setFx} />
              <span>BYN</span>
            </label>
            <button type="button" className="reset" onClick={reset}><RotateCcw size={16} /> Сбросить<span className="sr-only"> параметры</span></button>
          </div>
        </header>

        <section className="intro" aria-labelledby="lesson-title">
          <p className="eyebrow"><Link className="course-back" href="/">Все уроки</Link> · Урок 2</p>
          <h1 id="lesson-title">Калькулятор капитала</h1>
          <p>Задайте стартовую сумму и ежемесячный взнос. Затем измените срок или доходность и сравните, как меняется результат.</p>
        </section>

        <Tabs value={tab} onValueChange={setTab} className="calculator-tabs">
          <TabsList aria-label="Режим расчёта">
            <TabsTrigger value="basic"><BarChart3 />Рост капитала</TabsTrigger>
            <TabsTrigger value="advanced"><Activity />Сценарии риска</TabsTrigger>
            <TabsTrigger value="trader"><CandlestickChart />Калькулятор трейдера</TabsTrigger>
          </TabsList>

          <TabsContent value="basic">
            <section className="workspace">
              <div className="parameters">
                <h2>Параметры плана</h2>
                {planFields}
                <p className="note">Пополнения учитываются в конце месяца. Комиссия вычитается из годовой доходности.</p>
              </div>
              <div className="results">
                <div className="result-heading">
                  <span>Капитал через {formatYears(plan.years)}</span>
                  <strong>{money(end.nominal)}</strong>
                  <p>{money(end.real)} в сегодняшних деньгах</p>
                </div>
                <dl className="metrics">
                  <div><dt>Сумма взносов</dt><dd>{money(end.invested)}</dd></div>
                  <div><dt>Результат сверх взносов</dt><dd>{money(end.nominal - end.invested, true)}</dd></div>
                  <div><dt>Реальная доходность в год</dt><dd>{percent(realRate)}</dd></div>
                </dl>
                <CapitalChart data={data} {...moneyProps} />
              </div>
            </section>
          </TabsContent>

          <TabsContent value="advanced">
            {projected && (
              <section className="workspace">
                <div className="parameters">
                  <h2>Параметры модели</h2>
                  {planFields}
                  <NumberField label="Годовая волатильность" value={risk.volatility} min={0} max={60} step={1}
                    onChange={value => setRisk(previous => ({ ...previous, volatility: value }))} />
                  <MoneyField label="Цель в будущих деньгах" value={risk.target} max={3000000} step={5000}
                    {...moneyProps} onChange={value => setRisk(previous => ({ ...previous, target: value }))} />
                  <p className="note">Доходность меняется от года к году. Модель ограничивает годовой убыток 85%.</p>
                </div>
                <div className="results">
                  <div className="probability">
                    <div className="ring" style={{ "--prob": `${projected.probability}%` } as CSSProperties}>
                      <strong>{percent(projected.probability)}</strong>
                    </div>
                    <div>
                      <h2>Шанс достичь цели</h2>
                      <p>{money(risk.target)} за {formatYears(plan.years)}</p>
                      <p className="secondary">Цель достигнута в {projected.reached} из {projected.total} сценариев модели.</p>
                    </div>
                  </div>
                  <dl className="metrics">
                    <div><dt>10-й перцентиль</dt><dd>{money(projected.low)}</dd><small>Около 10% исходов на этом уровне или ниже</small></div>
                    <div><dt>Медиана</dt><dd>{money(projected.median)}</dd><small>{money(projected.realMedian)} в сегодняшних деньгах</small></div>
                    <div><dt>90-й перцентиль</dt><dd>{money(projected.high)}</dd><small>Около 10% исходов на этом уровне или выше</small></div>
                  </dl>
                  <p className="note">Сравните два расчёта с одинаковым взносом и разной волатильностью. Как меняется диапазон между 10-м и 90-м перцентилями?</p>
                </div>
              </section>
            )}
          </TabsContent>

          <TabsContent value="trader">
            {traded && (
              <section className="workspace">
                <div className="parameters">
                  <h2>Параметры прогноза</h2>
                  <MoneyField label="Торговый капитал" value={capital} max={50000} {...moneyProps} onChange={updateTrader("capital")} />
                  <div className="period">
                    <p id="period-label">Период доходности</p>
                    <RadioGroup className="segments" value={period} onValueChange={value => updateTrader("period")(value as TraderPeriod)} aria-labelledby="period-label">
                      <label><RadioGroupItem value="month" />Месяц</label>
                      <label><RadioGroupItem value="quarter" />Квартал</label>
                      <label><RadioGroupItem value="year" />Год</label>
                    </RadioGroup>
                  </div>
                  <NumberField label="Доходность за период" value={rate} min={-20} max={50} onChange={updateTrader("rate")} />
                  <NumberField label="Разброс доходности" value={volatility} min={0} max={60} step={1} onChange={updateTrader("volatility")} />
                  <NumberField label="Горизонт расчёта" value={years} min={1} max={10} step={1} suffix="лет" onChange={updateTrader("years")} />
                  <h2 className="subheading">Статистика сделок</h2>
                  <NumberField label="Риск на сделку" value={trader.risk} min={0} max={10} step={0.1} onChange={updateTrader("risk")} />
                  <NumberField label="Доля прибыльных сделок" value={trader.winRate} min={0} max={100} step={1} onChange={updateTrader("winRate")} />
                  <NumberField label="Средняя прибыль к риску" value={trader.reward} min={0} max={10} step={0.1} suffix="R" onChange={updateTrader("reward")} />
                  <NumberField label="Сделок за период" value={trader.trades} min={1} max={500} step={1} suffix="шт." onChange={updateTrader("trades")} />
                </div>
                <div className="results">
                  <div className="result-heading">
                    <span>Медианный капитал через {formatYears(years)}</span>
                    <strong>{money(traded.median)}</strong>
                    <p>{percent(traded.annual)} годовых при постоянной доходности за период</p>
                  </div>
                  <dl className="metrics">
                    <div><dt>Медианная макс. просадка</dt><dd>{percent(traded.drawdown)}</dd></div>
                    <div><dt>Просадка, 90-й перцентиль</dt><dd>{percent(traded.stressDrawdown)}</dd></div>
                    <div><dt>Шанс закончить в убытке</dt><dd>{percent(traded.loss)}</dd></div>
                  </dl>
                  <p className="note">Конечный капитал от {money(traded.low)} до {money(traded.high)} между 10-м и 90-м перцентилями. Модель использует 700 траекторий и ограничивает убыток за период 95%.</p>
                  <section className="expectancy">
                    <h2>Матожидание сделки</h2>
                    <strong>{expectancy.toLocaleString("ru-RU", { signDisplay: "exceptZero", maximumFractionDigits: 2 })} R</strong>
                    <p>Примерно {percent(expectancy * trader.risk * trader.trades)} за период при неизменном размере позиции.</p>
                    <p className="secondary">1 R — сумма риска на одну сделку. Прогноз капитала использует заданную доходность за период и её разброс. Матожидание можно сравнить с этой доходностью.</p>
                  </section>
                </div>
              </section>
            )}
          </TabsContent>
        </Tabs>

        <footer>Trade Art Invest <span>Курс USD/BYN задаётся вручную</span></footer>
      </div>
    </main>
  );
}
