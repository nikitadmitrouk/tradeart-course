"use client";

import { useState } from "react";
import { calculate, type Inputs } from "./model";

const fields = {
  income: { label: "Чистый доход", unit: "BYN", hint: "Доход после налогов за месяц." },
  expenses: { label: "Регулярные расходы", unit: "BYN", hint: "Жильё, еда, транспорт, кредиты и другие ежемесячные расходы." },
  irregular: { label: "Нерегулярные расходы за год", unit: "BYN", hint: "Страховки, обслуживание авто, подарки, ежегодные платежи." },
  goal: { label: "Сумма на ближайшую цель", unit: "BYN", hint: "Укажите 0, если отдельной цели сейчас нет." },
  goalMonths: { label: "Срок до цели", unit: "мес.", hint: "Срок в целых месяцах. Для расчёта без цели срок не нужен.", min: 1 },
  reserveMonths: { label: "Желаемый размер подушки", unit: "мес.", hint: "Выберите от 3 до 6 месяцев регулярных расходов.", min: 3, max: 6 },
  savings: { label: "Уже накоплено", unit: "BYN", hint: "Текущие свободные сбережения. Если их нет, укажите 0." },
} satisfies Record<keyof Inputs, { label: string; unit: string; hint: string; min?: number; max?: number }>;

type InputName = keyof Inputs;
const emptyValues: Record<InputName, string> = {
  income: "", expenses: "", irregular: "", goal: "", goalMonths: "", reserveMonths: "", savings: "",
};
const exampleValues: typeof emptyValues = {
  income: "2500", expenses: "1500", irregular: "1200", goal: "3000",
  goalMonths: "10", reserveMonths: "6", savings: "0",
};

const formatter = new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 2, useGrouping: "always" });

function parseInput(name: InputName, raw: string) {
  const normalized = raw.trim().replace(/\s/g, "").replace(",", ".");
  const field = fields[name];
  const validFormat = field.unit === "мес." ? /^\d+$/ : /^(?:\d+(?:\.\d{0,2})?|\.\d{1,2})$/;
  if (!validFormat.test(normalized)) return null;
  const value = Number(normalized);
  const minimum = "min" in field ? field.min : 0;
  const maximum = "max" in field ? field.max : Number.MAX_SAFE_INTEGER / 100;
  return value >= minimum && value <= maximum ? value : null;
}

function Result({ label, value, unit = "BYN", detail }: {
  label: string;
  value: number | null;
  unit?: string;
  detail?: string;
}) {
  return (
    <div>
      <dt>{label}</dt>
      <dd>{value === null ? "—" : `${formatter.format(value)}\u00a0${unit}`}</dd>
      {detail && <dd className="maturity-result-note">{detail}</dd>}
    </div>
  );
}

export default function MaturityTest() {
  const [values, setValues] = useState(emptyValues);
  const [isExample, setIsExample] = useState(false);
  const goal = parseInput("goal", values.goal);
  const inputs = {
    income: parseInput("income", values.income),
    expenses: parseInput("expenses", values.expenses),
    irregular: parseInput("irregular", values.irregular),
    goal,
    goalMonths: parseInput("goalMonths", values.goalMonths),
    reserveMonths: parseInput("reserveMonths", values.reserveMonths),
    savings: parseInput("savings", values.savings),
  };
  const result = calculate(inputs);

  function renderField(name: InputName) {
    const { label, unit, hint } = fields[name];
    const disabled = name === "goalMonths" && goal === 0;
    const invalid = !disabled && values[name].trim() !== "" && parseInput(name, values[name]) === null;
    return (
      <div className="maturity-field">
        <label htmlFor={name}>{label}</label>
        <div className="maturity-input">
          <input
            id={name}
            type="text"
            inputMode={unit === "мес." ? "numeric" : "decimal"}
            value={values[name]}
            disabled={disabled}
            aria-invalid={invalid || undefined}
            aria-describedby={`${name}-hint${invalid ? ` ${name}-error` : ""}`}
            onChange={event => {
              setValues({ ...values, [name]: event.target.value });
              setIsExample(false);
            }}
          />
          <span aria-hidden="true">{unit}</span>
        </div>
        <small id={`${name}-hint`}>{hint}</small>
        {invalid && (
          <small id={`${name}-error`} className="maturity-error">
            {name === "reserveMonths" ? "Укажите целое число от 3 до 6."
              : unit === "мес." ? "Укажите положительное целое число."
              : "Введите сумму от 0 с точностью до двух знаков после запятой."}
          </small>
        )}
      </div>
    );
  }

  const surplusNote = result.surplus !== null && result.surplus <= 0
    ? "В месячном бюджете нет свободных денег для новых вложений."
    : undefined;
  const monthsNote = result.remaining === 0
    ? "Подушка уже собрана."
    : result.surplus !== null && result.surplus <= 0
      ? "Чтобы рассчитать срок, нужен положительный свободный остаток."
      : result.goalMonthly !== null && result.surplus !== null && result.goalMonthly > result.surplus
        ? "Ежемесячный взнос на цель превышает свободный остаток."
        : "После достижения ближайшей цели её взнос тоже идёт в подушку.";

  return (
    <>
      <div className="maturity-controls">
        <p>{isExample ? "Загружены цифры из Excel. Замените их своими." : "Введите свои значения в BYN. Итоги обновятся автоматически."}</p>
        <div className="maturity-actions">
          <button type="button" onClick={() => { setValues(exampleValues); setIsExample(true); }}>Заполнить пример</button>
          <button type="button" onClick={() => { setValues(emptyValues); setIsExample(false); }}>Очистить</button>
        </div>
      </div>

      <div className="maturity-grid">
        <section className="maturity-card" aria-labelledby="flow-title">
          <h2 id="flow-title">1. Реальный денежный поток</h2>
          {renderField("income")}
          {renderField("expenses")}
          {renderField("irregular")}
          <dl className="maturity-results">
            <Result label="Доля нерегулярных расходов в месяц" value={result.irregularMonthly} />
            <Result label="Свободный остаток в месяц" value={result.surplus} detail={surplusNote} />
          </dl>
        </section>

        <section className="maturity-card" aria-labelledby="goal-title">
          <h2 id="goal-title">2. Ближайшая цель</h2>
          {renderField("goal")}
          {renderField("goalMonths")}
          <dl className="maturity-results">
            <Result label="Ежемесячный взнос на цель" value={result.goalMonthly} detail="Сумма цели, разделённая на срок. Доход от инвестиций не учитывается." />
          </dl>
        </section>

        <section className="maturity-card" aria-labelledby="reserve-title">
          <h2 id="reserve-title">3. Подушка безопасности</h2>
          {renderField("reserveMonths")}
          {renderField("savings")}
          <dl className="maturity-results">
            <Result label="Расходы за один месяц" value={inputs.expenses} />
            <Result label="Целевой размер подушки" value={result.reserve} />
            <Result label="Осталось накопить" value={result.remaining} />
            <Result label="Срок накопления" value={result.months} unit="мес." detail={monthsNote} />
          </dl>
        </section>

        <section className="maturity-card" aria-labelledby="risk-title">
          <h2 id="risk-title">4. Цена риска</h2>
          <dl className="maturity-results">
            <Result label="Доступно для риска сейчас" value={result.risk} detail="Излишек сбережений сверх целевой подушки. Если подушка ещё не собрана, сумма равна нулю." />
          </dl>
        </section>
      </div>
    </>
  );
}
