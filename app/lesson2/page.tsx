import type { Metadata } from "next";
import Calculator from "./calculator";
import "./calculator.css";

export const metadata: Metadata = {
  title: "Урок 2. Калькулятор капитала | Trade Art Invest",
  description: "Сравните рост капитала с учётом пополнений, инфляции, комиссий и рыночной волатильности.",
  icons: { icon: "/lesson2/favicon.svg" },
};

export default function Lesson2() {
  return <Calculator />;
}
