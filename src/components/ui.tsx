"use client";

import { type ReactNode } from "react";

// The three primitives ego.ist is built on. Tag them so the audience can map
// what they see -> the concept. Color-coded, consistent everywhere.
export type Primitive = "context" | "permissions" | "proof";

const PRIMITIVE_STYLE: Record<Primitive, string> = {
  context: "text-passport border-passport/40 bg-passport-soft",
  permissions: "text-grant border-grant/40 bg-grant-soft",
  proof: "text-warn border-warn/40 bg-[rgba(251,191,36,0.10)]",
};

export function PrimitiveTag({ kind }: { kind: Primitive }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[11px] uppercase tracking-[0.14em] ${PRIMITIVE_STYLE[kind]}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {kind}
    </span>
  );
}

export function SectionLabel({
  children,
  tone = "muted",
}: {
  children: ReactNode;
  tone?: "muted" | "danger" | "passport";
}) {
  const c =
    tone === "danger" ? "text-danger" : tone === "passport" ? "text-passport" : "text-faint";
  return (
    <div className={`font-mono text-[11px] uppercase tracking-[0.22em] ${c}`}>{children}</div>
  );
}

export function Button({
  children,
  onClick,
  variant = "primary",
  disabled,
  busy,
  full,
  type = "button",
}: {
  children: ReactNode;
  onClick?: () => void;
  variant?: "primary" | "grant" | "danger" | "ghost";
  disabled?: boolean;
  busy?: boolean;
  full?: boolean;
  type?: "button" | "submit";
}) {
  const base =
    "relative inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-[15px] font-semibold tracking-tight transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-45 min-h-[48px]";
  const styles: Record<string, string> = {
    primary:
      "bg-passport text-white shadow-[0_8px_30px_-8px_rgba(99,102,241,0.7)] hover:brightness-110 active:scale-[0.98]",
    grant:
      "bg-grant text-[#05271c] shadow-[0_8px_30px_-8px_rgba(52,211,153,0.6)] hover:brightness-110 active:scale-[0.98]",
    danger:
      "bg-danger/15 text-danger border border-danger/40 hover:bg-danger/25 active:scale-[0.98]",
    ghost:
      "border border-hairline text-muted hover:text-fg hover:border-white/20 active:scale-[0.98]",
  };
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || busy}
      className={`${base} ${styles[variant]} ${full ? "w-full" : ""}`}
    >
      {busy && (
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
      )}
      {children}
    </button>
  );
}

// Accessible per-field switch. 44px+ target, aria-checked, keyboard operable.
export function Switch({
  checked,
  onChange,
  label,
  disabled,
  tone = "passport",
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
  disabled?: boolean;
  tone?: "passport" | "danger";
}) {
  const on = tone === "danger" ? "bg-danger" : "bg-passport";
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors duration-200 disabled:opacity-40 ${
        checked ? on : "bg-white/12"
      }`}
    >
      <span
        className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform duration-200 ${
          checked ? "translate-x-6" : "translate-x-1"
        }`}
      />
    </button>
  );
}

// Monospace JSON / payload block — the "machine truth" idiom for proof + scope.
export function Code({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <pre
      className={`scroll-slim overflow-x-auto rounded-xl border border-hairline bg-black/40 p-4 font-mono text-[13px] leading-relaxed text-fg ${className}`}
    >
      {children}
    </pre>
  );
}

export function Dot({ tone }: { tone: "danger" | "grant" | "passport" | "muted" }) {
  const c = {
    danger: "bg-danger",
    grant: "bg-grant",
    passport: "bg-passport",
    muted: "bg-faint",
  }[tone];
  return <span className={`inline-block h-2 w-2 rounded-full ${c}`} />;
}

export function Stamp({ children }: { children: ReactNode }) {
  return (
    <div className="pointer-events-none absolute right-4 top-4 animate-stamp-in select-none rounded-md border-2 border-danger/70 px-3 py-1 font-mono text-[12px] font-bold uppercase tracking-[0.2em] text-danger">
      {children}
    </div>
  );
}
