"use client";

import { downloadHomework, useHomeworkDraft } from "@/lib/homework";
import { brokerGroups } from "./content";

const storageKey = "trade-art-invest:lesson5";
const criteria = brokerGroups.flatMap(group => group.criteria);
const fields = [
  { key: "answer", label: "Ваш ответ", rows: 3 },
  { key: "evidence", label: "Ссылка или пункт договора", rows: 3 },
] as const;

export default function VerificationForm() {
  const { draft, update, storageFailed } = useHomeworkDraft(storageKey);
  const completed = criteria.filter(({ id }) =>
    fields.every(({ key }) => draft[`${id}-${key}`]?.trim())).length;

  function download() {
    const answer = (key: string) => draft[key]?.trim() || "—";
    const sections = brokerGroups.map(group => [
      group.title,
      ...group.criteria.map(({ id, label }) => [
        label,
        ...fields.map(field => `${field.label}: ${answer(`${id}-${field.key}`)}`),
      ].join("\n")),
    ].join("\n\n"));
    downloadHomework("lesson-5-broker-verification.txt", [
      "Урок 5. Проверка брокера", ...sections, `Вывод\n${answer("conclusion")}`,
    ].join("\n\n"));
  }

  return (
    <section aria-labelledby="verification-form-title">
      <div className="verification-form-heading">
        <h2 id="verification-form-title">Карточка проверки</h2>
        <p>Заполнено с подтверждениями {completed} из {criteria.length}</p>
      </div>

      {brokerGroups.map((group, index) => (
        <section className="verification-panel" key={group.title} aria-labelledby={`verification-group-${index}`}>
          <h3 id={`verification-group-${index}`}>{group.title}</h3>
          {group.criteria.map(criterion => (
            <fieldset className="verification-criterion" key={criterion.id}>
              <legend>{criterion.label}</legend>
              <p id={`${criterion.id}-hint`}>{criterion.hint}</p>
              <div className="verification-fields">
                {fields.map(field => {
                  const id = `${criterion.id}-${field.key}`;
                  return (
                    <div key={id}>
                      <label htmlFor={id}>{field.label}</label>
                      <textarea id={id} aria-describedby={`${criterion.id}-hint`} rows={field.rows}
                        value={draft[id] ?? ""} onChange={event => update(id, event.target.value)} />
                    </div>
                  );
                })}
              </div>
            </fieldset>
          ))}
        </section>
      ))}

      <div className="verification-panel">
        <label htmlFor="broker-conclusion">Вывод</label>
        <p id="conclusion-hint">Какие условия удалось подтвердить? Какие вопросы к брокеру остались?</p>
        <textarea id="broker-conclusion" aria-describedby="conclusion-hint" rows={3}
          value={draft.conclusion ?? ""} onChange={event => update("conclusion", event.target.value)} />
        <div className="verification-actions">
          <p role="status">{storageFailed
            ? "Браузер не сохранил черновик. Скачайте ответ перед закрытием страницы."
            : "Черновик сохраняется в этом браузере."}</p>
          <button type="button" disabled={!Object.values(draft).some(value => value.trim())} onClick={download}>Скачать ответ (.txt)</button>
        </div>
      </div>
    </section>
  );
}
