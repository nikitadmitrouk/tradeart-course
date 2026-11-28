import type { Metadata } from "next";
import Link from "next/link";
import MaturityTest from "./maturity-test";
import "../course.css";
import "./maturity.css";

export const metadata: Metadata = {
  title: "Урок 1. Тест на финансовую зрелость | Trade Art Invest",
  description: "Посчитайте свободный остаток, взнос на ближайшую цель и размер финансовой подушки.",
  icons: { icon: "/lesson2/favicon.svg" },
};

export default function Lesson1() {
  return (
    <div className="course-home">
      <div className="course-shell">
        <header className="course-header maturity-header">
          <Link href="/">Все уроки</Link>
          <span>Trade Art Invest</span>
        </header>

        <main className="maturity-main">
          <div className="course-intro maturity-intro">
            <p>Урок 1 · Домашнее задание</p>
            <h1>Тест на финансовую зрелость</h1>
          </div>
          <MaturityTest />
        </main>
      </div>
    </div>
  );
}
