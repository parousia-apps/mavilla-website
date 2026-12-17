"use client";

import { usePathname } from "next/navigation";
import { langOf } from "@/lib/i18n";

type Base = {
  name: string;
  label: string;
  error?: string;
  hint?: string;
  defaultValue?: string;
  required?: boolean;
};

type InputProps = Base & { as?: "input"; type?: string; autoComplete?: string; inputMode?: React.HTMLAttributes<HTMLInputElement>["inputMode"]; min?: string; max?: string; placeholder?: string };
type AreaProps = Base & { as: "textarea"; placeholder?: string };
type SelectProps = Base & { as: "select"; options: { value: string; label: string }[] };

export default function Field(p: InputProps | AreaProps | SelectProps) {
  const en = langOf(usePathname()) === "en";
  const id = `f-${p.name}`;
  const desc = p.error ? `${id}-err` : p.hint ? `${id}-hint` : undefined;
  const common = {
    id,
    name: p.name,
    defaultValue: p.defaultValue,
    required: p.required,
    "aria-invalid": p.error ? (true as const) : undefined,
    "aria-describedby": desc,
  };
  return (
    <div className="field">
      <label htmlFor={id}>
        {p.label}
        {!p.required && <span className="muted">{en ? " (optional)" : " (facultatif)"}</span>}
      </label>
      {p.as === "textarea" ? (
        <textarea className="textarea" placeholder={p.placeholder} {...common} />
      ) : p.as === "select" ? (
        <select className="select" {...common}>
          {p.options.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
      ) : (
        <input
          className="input"
          type={p.type || "text"}
          autoComplete={p.autoComplete}
          inputMode={p.inputMode}
          min={p.min}
          max={p.max}
          placeholder={p.placeholder}
          {...common}
        />
      )}
      {p.error ? (
        <p id={`${id}-err`} className="error">{p.error}</p>
      ) : p.hint ? (
        <p id={`${id}-hint`} className="hint">{p.hint}</p>
      ) : null}
    </div>
  );
}

export function Honeypot() {
  return (
    <div aria-hidden="true" style={{ position: "absolute", left: "-10000px", width: 1, height: 1, overflow: "hidden" }}>
      <label>
        Ne pas remplir
        <input type="text" name="website" tabIndex={-1} autoComplete="off" />
      </label>
    </div>
  );
}
