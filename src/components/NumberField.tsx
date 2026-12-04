"use client";

import { useState } from "react";

interface NumberFieldProps {
  id?: string;
  value: number;
  min: number;
  max: number;
  decimals?: number;
  onCommit: (v: number) => void;
  className?: string;
  ariaLabel?: string;
}

/** Campo numérico que deixa digitar livremente (vírgula ou ponto) e ajusta ao sair do campo. */
export function NumberField({ id, value, min, max, decimals = 0, onCommit, className, ariaLabel }: NumberFieldProps) {
  const [text, setText] = useState<string | null>(null);
  const toText = (n: number) => String(n).replace(".", ",");
  const round = (n: number) => {
    const f = 10 ** decimals;
    return Math.round(n * f) / f;
  };
  const parse = (s: string) => parseFloat(s.replace(",", "."));

  return (
    <input
      id={id}
      inputMode="decimal"
      aria-label={ariaLabel}
      value={text ?? toText(value)}
      onFocus={(e) => {
        setText(toText(value));
        e.target.select();
      }}
      onChange={(e) => {
        const s = e.target.value;
        if (!/^\d*[.,]?\d*$/.test(s)) return;
        setText(s);
        const n = parse(s);
        if (!isNaN(n) && n >= min && n <= max) onCommit(round(n));
      }}
      onBlur={() => {
        const n = parse(text ?? "");
        onCommit(isNaN(n) ? value : round(Math.min(max, Math.max(min, n))));
        setText(null);
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter") (e.target as HTMLInputElement).blur();
      }}
      className={className}
    />
  );
}

interface MeasureFieldProps {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  decimals?: number;
  onChange: (v: number) => void;
  hint?: string;
}

/** Medida em destaque: número grande digitável + slider. */
export function MeasureField({ id, label, value, min, max, step, decimals = 0, onChange, hint }: MeasureFieldProps) {
  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <label htmlFor={id} className="text-xs font-bold text-slate-300">{label}</label>
        <div className="flex items-baseline gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3 py-1.5 focus-within:border-[#58AEFA]">
          <NumberField
            id={id}
            value={value}
            min={min}
            max={max}
            decimals={decimals}
            onCommit={onChange}
            className="w-24 bg-transparent text-right font-mono text-2xl font-extrabold text-[#58AEFA] focus:outline-none"
          />
          <span className="font-mono text-sm text-slate-400">mm</span>
        </div>
      </div>
      <input
        type="range"
        aria-label={label}
        min={min}
        max={max}
        step={step}
        value={Math.min(max, Math.max(min, value))}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="mt-3 h-2 w-full cursor-pointer appearance-none rounded-lg bg-slate-800"
      />
      <div className="mt-1 flex justify-between font-mono text-[10px] text-slate-500">
        <span>{String(min).replace(".", ",")} mm</span>
        <span>{String(max).replace(".", ",")} mm</span>
      </div>
      {hint && <p className="mt-1 text-[11px] text-slate-400">{hint}</p>}
    </div>
  );
}
