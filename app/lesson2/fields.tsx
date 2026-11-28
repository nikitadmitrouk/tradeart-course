"use client";

import { useId, useState, type ComponentProps } from "react";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";

export type Currency = "BYN" | "USD";

const whole = new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 0, useGrouping: "always" });
const editable = new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 2, useGrouping: false });
const yearPlural = new Intl.PluralRules("ru");
const yearUnits = { one: "год", few: "года", many: "лет", other: "лет" };

export function formatYears(years: number) {
  const form = yearPlural.select(years);
  return `${years} ${form === "one" || form === "few" ? yearUnits[form] : yearUnits.other}`;
}

export function formatMoney(value: number, currency: Currency, fx: number, signed = false) {
  const amount = Math.round(currency === "BYN" ? value : value / fx) || 0;
  const plus = signed && amount > 0 ? "+" : "";
  return `${plus}${whole.format(amount)}\u00a0${currency}`;
}

type DecimalInputProps = {
  id?: string;
  label?: string;
  value: number;
  min: number;
  max: number;
  integer?: boolean;
  onChange: (value: number) => void;
};

export function DecimalInput({ id, label, value, min, max, integer, onChange }: DecimalInputProps) {
  const [draft, setDraft] = useState<string | null>(null);
  const format = (number: number) => editable.format(number);
  const parse = (text: string) => {
    const compact = text.trim().replace(/\s/g, "").replace(",", ".");
    return /^-?(?:\d+(?:\.\d*)?|\.\d+)$/.test(compact) ? Number(compact) : NaN;
  };
  const normalize = (number: number) => {
    const bounded = Math.min(max, Math.max(min, number));
    return integer ? Math.round(bounded) : Math.round(bounded * 100) / 100;
  };

  return (
    <Input
      id={id}
      aria-label={label}
      type="text"
      inputMode={integer && min >= 0 ? "numeric" : "decimal"}
      value={draft ?? format(value)}
      onChange={event => {
        setDraft(event.target.value);
        const next = parse(event.target.value);
        if (Number.isFinite(next) && next >= min && next <= max) onChange(normalize(next));
      }}
      onBlur={() => {
        if (draft === null) return;
        const next = parse(draft);
        if (Number.isFinite(next)) onChange(normalize(next));
        setDraft(null);
      }}
      onKeyDown={event => {
        if (event.key === "Enter") event.currentTarget.blur();
      }}
    />
  );
}

type NumberFieldProps = Omit<DecimalInputProps, "id" | "label" | "integer"> & {
  label: string;
  step?: number;
  suffix?: string;
};

export function NumberField({ label, value, min, max, step = 0.5, suffix = "%", onChange }: NumberFieldProps) {
  const id = useId();
  return (
    <div className="field">
      <div className="field-top">
        <label htmlFor={id}>{label}</label>
        <div className="manual-input">
          <DecimalInput id={id} value={value} min={min} max={max}
            integer={suffix === "лет" || suffix === "шт."} onChange={onChange} />
          <span>{suffix}</span>
        </div>
      </div>
      <Slider min={min} max={max} step={step} value={[value]}
        onValueChange={([next]) => onChange(next)} aria-label={label} />
      <div className="range" aria-hidden="true">
        <span>{editable.format(min)}</span>
        <span>{whole.format(max)}</span>
      </div>
    </div>
  );
}

type MoneyFieldProps = Pick<ComponentProps<typeof NumberField>, "label" | "onChange"> & {
  value: number;
  max: number;
  currency: Currency;
  fx: number;
  step?: number;
};

export function MoneyField({ value, max, currency, fx, onChange, step = 100, label }: MoneyFieldProps) {
  const factor = currency === "BYN" ? 1 : fx;
  const displayMax = Math.round(max / factor * 100) / 100;
  return (
    <NumberField
      key={currency}
      label={label}
      value={Math.min(displayMax, value / factor)}
      min={0}
      max={displayMax}
      suffix={currency}
      step={Math.max(0.01, Math.round(step / factor * 100) / 100)}
      onChange={next => onChange(Math.min(max, next * factor))}
    />
  );
}
