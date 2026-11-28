export const assets = [
  { key: "stocks", label: "Акции", color: "#ff687d", detail: "Отдельные акции или доля в фонде акций." },
  { key: "bonds", label: "Облигации", color: "#a99cff", detail: "Отдельные облигации или доля в облигационном фонде." },
  { key: "cash", label: "Деньги и денежный рынок", color: "#f0be88", detail: "Деньги и краткосрочные инструменты денежного рынка." },
] as const;

export type Asset = typeof assets[number]["key"];
export type Allocation = Record<Asset, number>;

export const questions = [
  { key: "goal", label: "Какая у вас цель?", options: ["Сохранить деньги на крупную покупку", "Накопить на цель в ближайшие годы", "Увеличить капитал в долгосрочной перспективе"] },
  { key: "horizon", label: "Через сколько лет понадобятся эти деньги?", options: ["До 3 лет", "От 3 до 7 лет", "Более 7 лет"] },
  { key: "liquidity", label: "Что, если деньги понадобятся раньше?", options: ["Придётся взять их из портфеля", "Есть резерв, но его может не хватить", "Есть отдельный резерв, плановый срок можно выдержать"] },
  { key: "capacity", label: "Какое снижение стоимости не сорвёт вашу цель?", options: ["Даже падение на 10% поставит цель под угрозу", "Падение на 10% переживу, на 25% — поставит цель под угрозу", "Падение на 25% не сорвёт цель, есть время пересмотреть план"] },
  { key: "reaction", label: "Что вы сделаете, если портфель временно подешевеет на 20%?", options: ["Скорее всего, захочу продать большую часть", "Перепроверю риски и решу, что изменить", "Сверю причины и продолжу по плану, если цель и условия не изменились"] },
] as const;

export const regions = [
  { key: "local", label: "Беларусь" },
  { key: "us", label: "США" },
  { key: "europe", label: "Европа" },
  { key: "other", label: "Другие регионы" },
] as const;

const profiles = [
  {
    name: "Консервативный",
    detail: "Короткий срок, потребность в деньгах или ограниченная способность переносить убыток повышают важность ликвидности и сохранения суммы.",
    allocation: { stocks: 0, bonds: 20, cash: 80 },
  },
  {
    name: "Умеренный",
    detail: "Есть возможность принять часть колебаний, но крупная просадка или необходимость раннего вывода могут повлиять на цель.",
    allocation: { stocks: 45, bonds: 40, cash: 15 },
  },
  {
    name: "Ориентированный на рост",
    detail: "Длинный срок, отдельный резерв и готовность переносить заметные просадки позволяют изучить сценарий с большей долей акций.",
    allocation: { stocks: 70, bonds: 25, cash: 5 },
  },
];

export function getProfile(draft: Record<string, string>) {
  const answers = questions.map(({ key }) => draft[key]);
  if (answers.some(answer => !["0", "1", "2"].includes(answer))) return null;

  const riskAnswers = answers.slice(1).map(Number);
  const level = Math.min(...riskAnswers);
  return profiles[level];
}

export function readWeight(value: string) {
  if (!value.trim()) return 0;
  const normalized = value.trim().replace(",", ".");
  if (!/^\d+(?:\.\d?)?$/.test(normalized)) return null;
  const number = Number(normalized);
  return number <= 100 ? Math.round(number * 10) : null;
}

export function compareAllocation(allocation: Allocation, example: Allocation) {
  const deviations = assets.map(({ key, label }) => ({
    label,
    difference: Math.round((allocation[key] - example[key]) * 10) / 10,
  }));
  return deviations.filter(({ difference }) => Math.abs(difference) > 10);
}
