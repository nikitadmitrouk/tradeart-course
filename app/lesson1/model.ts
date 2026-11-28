export type Inputs = {
  income: number | null;
  expenses: number | null;
  irregular: number | null;
  goal: number | null;
  goalMonths: number | null;
  reserveMonths: number | null;
  savings: number | null;
};

export function calculate({
  income, expenses, irregular, goal, goalMonths, reserveMonths, savings,
}: Inputs) {
  const irregularMonthly = irregular === null ? null : irregular / 12;
  const surplus = income === null || expenses === null || irregularMonthly === null
    ? null : income - expenses - irregularMonthly;
  const goalDuration = goal === 0 ? 0 : goalMonths;
  const goalMonthly = goal === 0 ? 0 : goal === null || goalDuration === null ? null : goal / goalDuration;
  const reserve = expenses === null || reserveMonths === null ? null : expenses * reserveMonths;
  const remaining = reserve === null || savings === null ? null : Math.max(0, reserve - savings);
  const risk = reserve === null || savings === null ? null : Math.max(0, savings - reserve);

  let months = remaining === 0 ? 0 : null;
  if (remaining !== null && remaining > 0 && surplus !== null && surplus > 0 &&
      goalMonthly !== null && goalDuration !== null && goalMonthly <= surplus) {
    const available = surplus - goalMonthly;
    const savedByGoalEnd = available * goalDuration;
    const exactMonths = remaining <= savedByGoalEnd && available > 0
      ? remaining / available
      : goalDuration + (remaining - savedByGoalEnd) / surplus;
    // Ignore floating-point noise when a result lands on a whole month.
    months = Math.max(1, Math.ceil(exactMonths - Number.EPSILON * Math.max(1, exactMonths) * 4));
  }

  return { irregularMonthly, surplus, goalMonthly, reserve, remaining, risk, months };
}
