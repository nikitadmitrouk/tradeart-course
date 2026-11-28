import type { Metadata } from "next";
import Link from "next/link";
import { lessonTitle, lessonVideo } from "./content";
import MarketHomework from "./market-homework";
import "../course.css";
import "./market.css";

export const metadata: Metadata = {
  title: `Урок 4. ${lessonTitle} | Trade Art Invest`,
  description: "Сравните акцию и ETF, посчитайте эффект изменения курса и проверьте доступ к зарубежной бирже.",
  icons: { icon: "/lesson2/favicon.svg" },
};

export default function Lesson4() {
  return (
    <div className="course-home">
      <div className="course-shell">
        <header className="course-header market-header">
          <Link href="/">Все уроки</Link>
          <span>Trade Art Invest</span>
        </header>

        <main className="market-main">
          <div className="course-intro market-intro">
            <p>Урок 4 · Домашнее задание</p>
            <h1>{lessonTitle}</h1>
          </div>
          <a className="market-video" href={lessonVideo} target="_blank" rel="noopener noreferrer">Смотреть урок на YouTube</a>
          <MarketHomework />
        </main>
      </div>
    </div>
  );
}
