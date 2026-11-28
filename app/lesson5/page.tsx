import type { Metadata } from "next";
import Link from "next/link";
import VerificationForm from "./verification-form";
import { taxSources } from "./content";
import "../course.css";
import "./verification.css";

export const metadata: Metadata = {
  title: "Урок 5. Проверка брокера | Trade Art Invest",
  description: "Проверьте лицензию, тарифы, налоговые документы и порядок вывода активов выбранного брокера.",
  icons: { icon: "/lesson2/favicon.svg" },
};

export default function Lesson5() {
  return (
    <div className="course-home">
      <div className="course-shell">
        <header className="course-header verification-header">
          <Link href="/">Все уроки</Link>
          <span>Trade Art Invest</span>
        </header>

        <main className="verification-main">
          <div className="course-intro verification-intro">
            <p>Урок 5 · Домашнее задание</p>
            <h1>Проверка брокера</h1>
          </div>
          <p className="verification-assignment">
            Выберите одного брокера. Проверьте его по реестру регулятора, договору и действующим тарифам.
            Для каждого ответа приложите ссылку на источник или укажите документ и номер пункта.
            Если сведений нет в открытом доступе, отметьте, где вы их искали.
          </p>

          <section className="verification-guide" aria-labelledby="verification-guide-title">
            <h2 id="verification-guide-title">Налоговая памятка и официальные источники</h2>
            <p>
              В исходном PDF есть устаревший пункт: МНС разъясняет, что льготу при продаже акций
              белорусских организаций после трёх лет владения исключили с 1 января 2025 года.
              Для задания проверяйте ставки и обязанность подачи декларации по виду и источнику дохода.
            </p>
            <ul>
              <li><a href={taxSources.shares} target="_blank" rel="noopener noreferrer">МНС · изменения по акциям</a></li>
              <li><a href={taxSources.rates} target="_blank" rel="noopener noreferrer">МНС · ставки на 2026 год</a></li>
              <li><a href={taxSources.declaration} target="_blank" rel="noopener noreferrer">МНС · декларация по доходам за 2026 год</a></li>
              <li><a href={taxSources.currency} target="_blank" rel="noopener noreferrer">Нацбанк · регистрация валютных договоров</a></li>
            </ul>
            <a href="/lesson5/Belarus_Investor_Tax_Guide_2026.pdf" target="_blank" rel="noopener noreferrer">
              Открыть исходную памятку (PDF)
            </a>
          </section>

          <VerificationForm />
        </main>
      </div>
    </div>
  );
}
