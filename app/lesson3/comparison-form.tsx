"use client";

import { downloadHomework, useHomeworkDraft } from "@/lib/homework";
import { groups } from "./content";

const storageKey = "trade-art-invest:lesson3";
const instruments = [
  { key: "deposit", label: "Банковский вклад" },
  { key: "bond", label: "Облигация" },
] as const;
const notes = [
  { key: "sources", label: "Источники и дата проверки", hint: "Укажите ссылки на условия вклада, проспект выпуска и тарифы." },
  { key: "conclusion", label: "Вывод", hint: "Сравните доход после расходов, условия выхода и худший сценарий." },
] as const;

const answerKeys = groups.flatMap(group => group.criteria.flatMap(criterion =>
  instruments.map(instrument => `${criterion.id}-${instrument.key}`)));

export default function ComparisonForm() {
  const { draft, update, storageFailed } = useHomeworkDraft(storageKey);
  const completed = answerKeys.filter(key => draft[key]?.trim()).length;

  function download() {
    const answer = (key: string) => draft[key]?.trim() || "—";
    const sections = groups.map(group => [
      group.title,
      ...group.criteria.map(criterion => [
        criterion.label,
        ...instruments.map(({ key, label }) => `${label}: ${answer(`${criterion.id}-${key}`)}`),
      ].join("\n")),
    ].join("\n\n"));
    const report = [
      "Урок 3. Вклад и облигации",
      ...sections,
      ...notes.map(({ key, label }) => `${label}\n${answer(key)}`),
    ].join("\n\n");
    downloadHomework("lesson-3-comparison.txt", report);
  }

  return (
    <section aria-labelledby="comparison-form-title">
      <div className="comparison-form-heading">
        <h2 id="comparison-form-title">Карточка сравнения</h2>
        <p>Заполнено {completed} из {answerKeys.length} полей</p>
      </div>

      {groups.map((group, index) => (
        <section key={group.title} className="comparison-panel" aria-labelledby={`comparison-group-${index}`}>
          <h3 id={`comparison-group-${index}`}>{group.title}</h3>
          {group.criteria.map(criterion => (
            <fieldset className="comparison-criterion" key={criterion.id}>
              <legend>{criterion.label}</legend>
              <p id={`${criterion.id}-hint`}>{criterion.hint}</p>
              <div className="comparison-pair">
                {instruments.map(({ key, label }) => {
                  const id = `${criterion.id}-${key}`;
                  return (
                    <div key={key}>
                      <label htmlFor={id}>{label}</label>
                      <textarea id={id} aria-describedby={`${criterion.id}-hint`} rows={2}
                        placeholder={criterion[key]} value={draft[id] ?? ""} onChange={event => update(id, event.target.value)} />
                    </div>
                  );
                })}
              </div>
            </fieldset>
          ))}
        </section>
      ))}

      <div className="comparison-panel">
        <div className="comparison-pair">
          {notes.map(({ key, label, hint }) => (
            <div key={key}>
              <label htmlFor={key}>{label}</label>
              <p id={`${key}-hint`}>{hint}</p>
              <textarea id={key} aria-describedby={`${key}-hint`} rows={3} value={draft[key] ?? ""}
                onChange={event => update(key, event.target.value)} />
            </div>
          ))}
        </div>
        <div className="comparison-actions">
          <p role="status">{storageFailed
            ? "Браузер не сохранил черновик. Скачайте ответ перед закрытием страницы."
            : "Черновик сохраняется в этом браузере."}</p>
          <button type="button" disabled={!Object.values(draft).some(value => value.trim())} onClick={download}>Скачать ответ (.txt)</button>
        </div>
      </div>
    </section>
  );
}
