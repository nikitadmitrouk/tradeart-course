"use client";

import { downloadHomework, useHomeworkDraft } from "@/lib/homework";
import { lessonTitle, tasks } from "./content";

const fields = tasks.flatMap(task => task.fields);

export default function MarketHomework() {
  const { draft, update, storageFailed } = useHomeworkDraft("trade-art-invest:lesson4");
  const completed = fields.filter(field => draft[field.id]?.trim()).length;

  function download() {
    const sections = tasks.map(({ title, fields }) => [
      title,
      ...fields.map(({ id, label }) => `${label}\n${draft[id]?.trim() || "—"}`),
    ].join("\n\n"));
    downloadHomework("lesson-4-stocks-and-funds.txt", [`Урок 4. ${lessonTitle}`, ...sections].join("\n\n"));
  }

  return (
    <section aria-labelledby="market-homework-title">
      <div className="market-homework-heading">
        <h2 id="market-homework-title">Практическое задание</h2>
        <p>Заполнено {completed} из {fields.length} полей</p>
      </div>

      {tasks.map(({ title, intro, fields }, index) => (
        <section className="market-panel" key={title} aria-labelledby={`market-task-${index}`}>
          <h3 id={`market-task-${index}`}>{index + 1}. {title}</h3>
          <p className="market-task-intro">{intro}</p>
          {fields.map(({ id, label, hint }) => (
            <div className="market-field" key={id}>
              <label htmlFor={id}>{label}</label>
              <p id={`${id}-hint`}>{hint}</p>
              <textarea id={id} aria-describedby={`${id}-hint`} rows={3}
                value={draft[id] ?? ""} onChange={event => update(id, event.target.value)} />
            </div>
          ))}
        </section>
      ))}

      <div className="market-actions">
        <p role="status">{storageFailed
          ? "Браузер не сохранил черновик. Скачайте ответ перед закрытием страницы."
          : "Черновик сохраняется в этом браузере."}</p>
        <button type="button" disabled={completed === 0} onClick={download}>Скачать ответ (.txt)</button>
      </div>
    </section>
  );
}
