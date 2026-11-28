import type { Metadata } from "next";
import Link from "next/link";
import { Calculator, ChartColumnIncreasing, ClipboardList, PieChart, Scale, ShieldCheck } from "lucide-react";
import "./course.css";

export const metadata: Metadata = {
  description: "Домашние задания курса Trade Art Invest. Тест на финансовую зрелость, калькулятор капитала, сравнение вклада с облигациями, акции и фонды, проверка брокера и первый портфель.",
  icons: { icon: "/lesson2/favicon.svg" },
};

const lessons = [
  { number: 1, title: "Тест на финансовую зрелость", href: "/lesson1", action: "Пройти тест", Icon: ClipboardList },
  { number: 2, title: "Калькулятор капитала", href: "/lesson2", action: "Открыть калькулятор", Icon: Calculator },
  { number: 3, title: "Вклад и облигации", href: "/lesson3", action: "Открыть задание", Icon: Scale },
  { number: 4, title: "Акции, фонды и зарубежные рынки", href: "/lesson4", action: "Открыть задание", Icon: ChartColumnIncreasing },
  { number: 5, title: "Проверка брокера", href: "/lesson5", action: "Открыть задание", Icon: ShieldCheck },
  { number: 6, title: "Ваш первый портфель", href: "/lesson6", action: "Собрать портфель", Icon: PieChart },
];

export default function Home() {
  const available = lessons.filter(lesson => lesson.href).length;

  return (
    <div className="course-home">
      <div className="course-shell">
        <header className="course-header">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/lesson2/trade-art-invest-logo.png" alt="" width="44" height="36" />
          <span>Trade Art Invest</span>
        </header>

        <main className="course-main">
          <div className="course-intro">
            <p>Учебный курс</p>
            <h1>Домашние задания</h1>
          </div>

          <section aria-labelledby="course-lessons">
            <div className="course-list-heading">
              <h2 id="course-lessons">Уроки</h2>
              <p>Доступно {available} из {lessons.length}</p>
            </div>

            <ol className="course-lessons" role="list">
              {lessons.map(lesson => (
                <li key={lesson.number}>
                  {lesson.href && lesson.Icon ? (
                    <Link href={lesson.href} className="course-card course-card-link">
                      <div className="course-card-top">
                        <span>Урок {lesson.number}</span>
                        <lesson.Icon size={20} aria-hidden="true" />
                      </div>
                      <h3>{lesson.title}</h3>
                      <span className="course-card-action">{lesson.action}</span>
                    </Link>
                  ) : (
                    <div className="course-card course-card-placeholder">
                      <h3>Урок {lesson.number}</h3>
                      <span>Скоро</span>
                    </div>
                  )}
                </li>
              ))}
            </ol>
          </section>
        </main>
      </div>
    </div>
  );
}
