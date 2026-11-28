import type { Metadata } from "next";
import Link from "next/link";
import PortfolioGuide from "./portfolio-guide";
import "../course.css";
import "./portfolio.css";

export const metadata: Metadata = {
  title: "Урок 6. Первый портфель | Trade Art Invest",
  description: "Определите учебный профиль инвестора, соберите портфель по классам активов и продумайте, как следить за его рисками.",
  icons: { icon: "/lesson2/favicon.svg" },
};

export default function Lesson6() {
  return (
    <div className="course-home">
      <div className="course-shell">
        <header className="course-header portfolio-header">
          <Link href="/">Все уроки</Link>
          <span>Trade Art Invest</span>
        </header>
        <main className="portfolio-main">
          <div className="course-intro portfolio-intro">
            <p>Урок 6 · Памятка и практика</p>
            <h1>Ваш первый портфель</h1>
          </div>
          <p className="portfolio-lead">Определите, какой риск вы можете взять на себя, соберите портфель по классам активов и запишите правила его пересмотра.</p>
          <PortfolioGuide />
          <footer className="portfolio-sources">
            <h2>Источники</h2>
            <ul>
              <li><a href="https://www.investor.gov/introduction-investing/getting-started/asset-allocation" target="_blank" rel="noopener noreferrer">Investor.gov · Распределение и ребалансировка</a></li>
              <li><a href="https://www.investor.gov/introduction-investing/investing-basics/investment-products/mutual-funds-and-exchange-traded-4" target="_blank" rel="noopener noreferrer">Investor.gov · Индексные фонды</a></li>
              <li><a href="https://syndication.finra.org/content/concentrate-concentration-risk-0" target="_blank" rel="noopener noreferrer">FINRA · Риск концентрации</a></li>
            </ul>
          </footer>
        </main>
      </div>
    </div>
  );
}
