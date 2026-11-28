import type { Metadata } from "next";
import Link from "next/link";
import { sourceGroups } from "./content";
import ComparisonForm from "./comparison-form";
import "../course.css";
import "./comparison.css";

export const metadata: Metadata = {
  title: "Урок 3. Вклад и облигации | Trade Art Invest",
  description: "Сравните условия банковского вклада и выпуска облигаций по десяти критериям.",
  icons: { icon: "/lesson2/favicon.svg" },
};

export default function Lesson3() {
  return (
    <div className="course-home">
      <div className="course-shell">
        <header className="course-header comparison-header">
          <Link href="/">Все уроки</Link>
          <span>Trade Art Invest</span>
        </header>

        <main className="comparison-main">
          <div className="course-intro comparison-intro">
            <p>Урок 3 · Домашнее задание</p>
            <h1>Вклад и облигации</h1>
          </div>
          <p className="comparison-assignment">
            Выберите один банковский вклад и один выпуск облигаций. Заполните карточку по условиям вклада,
            проспекту эмиссии и тарифам. В выводе объясните, чем инструменты отличаются по чистому доходу, риску и возможности досрочного выхода.
          </p>

          <section className="comparison-sources" aria-labelledby="comparison-sources-title">
            <h2 id="comparison-sources-title">Где искать условия</h2>
            <div className="comparison-source-grid">
              {sourceGroups.map(group => (
                <details key={group.title}>
                  <summary>{group.title}</summary>
                  <ul>
                    {group.links.map(link => (
                      <li key={link.href}>
                        <a href={link.href} target="_blank" rel="noopener noreferrer">{link.label}</a>
                        <p>{link.detail}</p>
                      </li>
                    ))}
                  </ul>
                </details>
              ))}
            </div>
          </section>

          <ComparisonForm />
        </main>
      </div>
    </div>
  );
}
