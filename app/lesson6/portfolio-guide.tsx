"use client";

import { useState } from "react";
import { downloadHomework, useHomeworkDraft } from "@/lib/homework";
import { assets, compareAllocation, getProfile, questions, readWeight, regions, type Allocation, type Asset } from "./model";

const sections = [
  { id: "profile", label: "Профиль" },
  { id: "allocation", label: "Конструктор" },
  { id: "diversification", label: "Диверсификация" },
  { id: "hedging", label: "Хеджирование" },
  { id: "monitoring", label: "Контроль" },
];

const percent = new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 1 });
const signed = new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 1, signDisplay: "exceptZero" });
const inputKey = (asset: Asset) => `weight-${asset}`;

function AllocationChart({ title, allocation }: { title: string; allocation: Allocation | null }) {
  let start = 0;
  const segments = allocation && assets.flatMap(({ key, color }) => {
    const end = start + allocation[key];
    const segment = end > start ? [`${color} ${start}% ${end}%`] : [];
    start = end;
    return segment;
  });

  return (
    <figure className="portfolio-chart">
      <figcaption>{title}</figcaption>
      <div className="portfolio-chart-body">
        <div className="portfolio-donut" aria-hidden="true"
          style={segments ? { background: `conic-gradient(${segments.join(", ")})` } : undefined}>
          <span>{allocation ? "100%" : "—"}</span>
        </div>
        {allocation ? (
          <ul className="portfolio-legend">
            {assets.map(({ key, label, color }) => (
              <li key={key}><i style={{ background: color }} aria-hidden="true" />{label}<strong>{percent.format(allocation[key])}%</strong></li>
            ))}
          </ul>
        ) : <p>Диаграмма появится, когда доли составят 100%.</p>}
      </div>
    </figure>
  );
}

function SectorExample() {
  const [tech, setTech] = useState(100);
  const [marketFall, setMarketFall] = useState(0);
  const result = -(tech * 30 + (100 - tech) * marketFall) / 100;
  return (
    <div className="portfolio-stress">
      <div>
        <h3>Что если технологии упадут на 30%?</h3>
        <p>Меняйте долю технологических компаний и падение остальных активов. Модель считает взвешенный результат для всего портфеля.</p>
        <label htmlFor="tech-share">Доля технологий <strong>{tech}%</strong></label>
        <input type="range" id="tech-share" min={0} max={100} step={5} value={tech}
          onChange={event => setTech(event.target.valueAsNumber)} />
        <label htmlFor="other-fall">Падение остальных активов <strong>{marketFall}%</strong></label>
        <input type="range" id="other-fall" min={0} max={30} step={5} value={marketFall}
          onChange={event => setMarketFall(event.target.valueAsNumber)} />
      </div>
      <div className="portfolio-stress-result" aria-live="polite">
        <span>Изменение портфеля в сценарии</span>
        <strong>{signed.format(result || 0)}%</strong>
        <p>Количество акций само по себе не меняет результат. Важна доля портфеля, подверженная одному риску.</p>
      </div>
    </div>
  );
}

export default function PortfolioGuide() {
  const { draft, update, updateFields, storageFailed } = useHomeworkDraft("trade-art-invest:lesson6");
  const profile = getProfile(draft);
  const weights = {
    stocks: readWeight(draft[inputKey("stocks")] ?? ""),
    bonds: readWeight(draft[inputKey("bonds")] ?? ""),
    cash: readWeight(draft[inputKey("cash")] ?? ""),
  };
  const hasInvalidWeight = Object.values(weights).some(weight => weight === null);
  const total = Object.values(weights).reduce<number>((sum, weight) => sum + (weight ?? 0), 0);
  const allocation = !hasInvalidWeight && total === 1000 ? {
    stocks: (weights.stocks ?? 0) / 10, bonds: (weights.bonds ?? 0) / 10, cash: (weights.cash ?? 0) / 10,
  } : null;
  const selectedRegions = regions.filter(region => draft[`market-${region.key}`] === "yes");
  const deviations = profile && allocation ? compareAllocation(allocation, profile.allocation) : [];
  const formatter = (value: number) => `${percent.format(value)}%`;

  function download() {
    if (!profile || !allocation) return;
    const report = [
      "Урок 6. Ваш первый портфель",
      `Учебный профиль: ${profile.name}`,
      ...questions.map(({ key, label, options }) => `${label}\n${options[Number(draft[key])]}`),
      ["Моё распределение", ...assets.map(({ key, label }) => `${label}: ${formatter(allocation[key])}`)].join("\n"),
      `Рынки: ${selectedRegions.map(({ label }) => label).join(", ") || "—"}`,
      `Проверка концентрации\n${draft.concentration?.trim() || "—"}`,
      `План пересмотра\n${draft.review?.trim() || "—"}`,
    ].join("\n\n");
    downloadHomework("lesson-6-first-portfolio.txt", report);
  }

  return (
    <>
      <nav className="portfolio-nav" aria-label="Разделы памятки">
        {sections.map(({ id, label }, index) => <a key={id} href={`#${id}`}>{index + 1}. {label}</a>)}
      </nav>

      <section id="profile" className="portfolio-step" aria-labelledby="profile-title">
        <h2 id="profile-title">1. Определите профиль инвестора</h2>
        <p className="portfolio-copy">Профиль помогает соотнести инвестиции с целью, сроком и риском. Важно, как вы реагируете на падение, и сможете ли вы дождаться восстановления без ущерба для цели.</p>
        <div className="portfolio-questions">
          {questions.map(({ key, label, options }) => (
            <fieldset key={key} className="portfolio-question">
              <legend>{label}</legend>
              {options.map((option, index) => (
                <label key={option}>
                  <input type="radio" name={key} value={index} checked={draft[key] === String(index)}
                    onChange={() => update(key, String(index))} />
                  <span>{option}</span>
                </label>
              ))}
            </fieldset>
          ))}
        </div>
        <div className="portfolio-result" aria-live="polite">
          {profile ? (
            <>
              <h3>Учебный профиль: {profile.name.toLocaleLowerCase("ru-RU")}</h3>
              <p>{profile.detail}</p>
              <p>Итог определяет самый осторожный ответ о сроке, резерве, допустимом убытке или реакции на просадку. Цель нужна для контекста.</p>
            </>
          ) : <p>Ответьте на все пять вопросов, чтобы увидеть профиль и пример распределения.</p>}
        </div>
      </section>

      <section id="allocation" className="portfolio-step" aria-labelledby="allocation-title">
        <h2 id="allocation-title">2. Выберите рынки и распределите активы</h2>
        <p className="portfolio-copy">Акции и облигации — классы активов. ETF — способ получить доступ к активам через биржевой фонд. Долю фонда учитывайте по его содержимому: ETF на акции идёт в долю акций, ETF на облигации — в долю облигаций. Индекс измеряет динамику корзины бумаг, а повторить её можно через индексный фонд.</p>
        <fieldset className="portfolio-regions">
          <legend>Какие рынки будете изучать?</legend>
          <p>Отмечайте регионы, где находятся базовые активы. Перед покупкой проверьте доступ к бирже, валютные расходы и тарифы посредника.</p>
          <div>
            {regions.map(({ key, label }) => (
              <label key={key}><input type="checkbox" checked={draft[`market-${key}`] === "yes"}
                onChange={event => update(`market-${key}`, event.target.checked ? "yes" : "")} /> {label}</label>
            ))}
          </div>
        </fieldset>

        {profile && (
          <div className="portfolio-example">
            <AllocationChart title={`Учебный пример: ${profile.name.toLocaleLowerCase("ru-RU")} профиль`} allocation={profile.allocation} />
            <div>
              <p>Доли в примере условные. Они нужны для сравнения в упражнении. В консервативном примере тоже есть облигации, цена которых может снижаться. Если деньги нужны к фиксированной дате, отдельно проверьте сроки погашения и доступность денег.</p>
              <button type="button" className="portfolio-button portfolio-button-secondary"
                onClick={() => updateFields(Object.fromEntries(assets.map(({ key }) => [inputKey(key), String(profile.allocation[key])])))}>Подставить доли примера</button>
            </div>
          </div>
        )}

        <div className="portfolio-builder">
          <div>
            <h3>Мой портфель по классам активов</h3>
            <p>Введите долю каждого класса в процентах. Сумма долей должна быть 100%.</p>
            {assets.map(({ key, label, detail, color }) => (
              <div key={key} className="portfolio-weight">
                <label htmlFor={inputKey(key)}><i style={{ background: color }} aria-hidden="true" />{label}</label>
                <div><input type="text" id={inputKey(key)} inputMode="decimal" value={draft[inputKey(key)] ?? ""}
                  aria-describedby={`${key}-weight-help`} aria-invalid={weights[key] === null || undefined}
                  onChange={event => update(inputKey(key), event.target.value)} /><span aria-hidden="true">%</span></div>
                <small id={`${key}-weight-help`}>{weights[key] === null ? "Укажите число от 0 до 100 с одним знаком после запятой." : detail}</small>
              </div>
            ))}
            <p className="portfolio-total" aria-live="polite">Всего <strong>{hasInvalidWeight ? "—" : formatter(total / 10)}</strong>
              {!hasInvalidWeight && total !== 1000 && <> · {total < 1000 ? "Осталось распределить" : "Уберите лишние"} {formatter(Math.abs(1000 - total) / 10)}</>}</p>
          </div>
          <AllocationChart title="Ваше распределение" allocation={allocation} />
        </div>

        <div className="portfolio-result" aria-live="polite">
          <h3>Сравнение с профилем</h3>
          {!profile || !allocation ? <p>Заполните анкету и распределите 100%, чтобы сравнить портфель с учебным примером.</p> : (
            <>
              {deviations.length === 0 ? <p>По долям классов портфель близок к учебному примеру.</p> : (
                <ul className="portfolio-bullets">
                  {deviations.map(({ label, difference }) => <li key={label}>{label}: {signed.format(difference)} п. п. к учебному примеру.</li>)}
                </ul>
              )}
              <p>Упражнение отмечает отклонения больше 10 процентных пунктов. Оно сравнивает доли классов. Валюту, ликвидность и риски конкретных инструментов проверьте отдельно.</p>
            </>
          )}
        </div>
      </section>

      <section id="diversification" className="portfolio-step" aria-labelledby="diversification-title">
        <h2 id="diversification-title">3. Проверьте диверсификацию</h2>
        <p className="portfolio-copy">Три отдельные акции могут иметь три тикера и один общий источник риска. Посмотрите, как деньги распределены между классами активов и внутри каждого класса: по эмитентам, секторам, регионам и валютам.</p>
        <ul className="portfolio-bullets">
          <li>Сверьте крупнейшие позиции внутри фондов. Одна компания может одновременно быть в двух ETF и среди ваших отдельных акций.</li>
          <li>Посмотрите на веса. Одна позиция с долей 40% заметно сильнее влияет на портфель, чем небольшая позиция из того же списка.</li>
          <li>Проверьте регион и валюту базовых активов. Валюта, в которой торгуется ETF, даёт лишь часть информации о валютном риске.</li>
        </ul>
        <div className="portfolio-note-field">
          <label htmlFor="concentration">Что проверите на концентрацию в своём портфеле?</label>
          <textarea id="concentration" rows={2} value={draft.concentration ?? ""}
            onChange={event => update("concentration", event.target.value)} />
        </div>
      </section>

      <section id="hedging" className="portfolio-step" aria-labelledby="hedging-title">
        <h2 id="hedging-title">4. Разведите секторный риск и хеджирование</h2>
        <p className="portfolio-copy">Десять акций технологических компаний могут падать одновременно. Добавление других секторов, например финансового, энергетического или здравоохранения, снижает зависимость от технологического сектора. Во время общего спада эти позиции тоже могут подешеветь.</p>
        <p className="portfolio-copy">Хеджирование направлено на конкретный риск: защитная позиция должна частично или полностью компенсировать потери по нему. Например, валютный хедж может уменьшить влияние курса на результат в выбранной валюте. У такой защиты есть цена и ограничения.</p>
        <SectorExample />
      </section>

      <section id="monitoring" className="portfolio-step" aria-labelledby="monitoring-title">
        <h2 id="monitoring-title">5. Следите за портфелем и позициями</h2>
        <p className="portfolio-copy">На уровне портфеля сравнивайте текущие доли с планом, проверяйте концентрацию и учитывайте пополнения при оценке результата. На уровне позиции отслеживайте её вес, исходную причину покупки и заранее записанные условия пересмотра.</p>
        <div className="portfolio-result">
          <h3>Пример: акция выросла на 40%</h3>
          <p>Если она занимала 10% портфеля, а остальные позиции не изменились, её доля вырастет примерно до 13,5%. Сверьте исходную цель и лимит веса. Если план предусматривает полную продажу при достижении цели, оцените комиссии и налоги и решите, куда направить выручку. Если задача только восстановить долю, можно сократить позицию частично или направить новые взносы в другие классы активов.</p>
        </div>
        <div className="portfolio-note-field">
          <label htmlFor="review">Мой план пересмотра</label>
          <p id="review-hint">Запишите, как часто проверяете портфель, что запускает пересмотр позиции и куда направите выручку, если решите продать.</p>
          <textarea id="review" rows={3} aria-describedby="review-hint" value={draft.review ?? ""}
            onChange={event => update("review", event.target.value)} />
        </div>
        <div className="portfolio-actions">
          <p role="status">{storageFailed ? "Черновик не сохранился. Скачайте план перед закрытием страницы."
            : "Профиль, доли и заметки сохраняются в этом браузере."}</p>
          <button className="portfolio-button" type="button" disabled={!profile || !allocation} onClick={download}>Скачать план (.txt)</button>
          {(!profile || !allocation) && <small>Для скачивания заполните профиль и распределите 100% портфеля.</small>}
        </div>
      </section>
    </>
  );
}
