import type { ReactNode } from "react";

export function Section({ title, children, right }: { title: string; children: ReactNode; right?: ReactNode }) {
  return (
    <section className="glass-panel p-5 flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h2 className="font-display font-bold tracking-wider text-sm text-arena-blue">{title}</h2>
        {right}
      </div>
      {children}
    </section>
  );
}

export function Button({
  children,
  onClick,
  variant = "primary",
  disabled,
  type = "button",
}: {
  children: ReactNode;
  onClick?: () => void;
  variant?: "primary" | "danger" | "ghost" | "gold";
  disabled?: boolean;
  type?: "button" | "submit";
}) {
  const styles = {
    primary: "bg-arena-purple hover:bg-arena-purple2 text-white",
    danger: "bg-arena-danger/80 hover:bg-arena-danger text-white",
    ghost: "bg-white/5 hover:bg-white/10 text-white/80 border border-white/10",
    gold: "bg-gradient-to-r from-arena-gold to-arena-gold2 text-black font-bold hover:brightness-110",
  }[variant];

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`px-4 py-2 rounded-lg text-sm font-body font-semibold transition disabled:opacity-40 disabled:cursor-not-allowed ${styles}`}
    >
      {children}
    </button>
  );
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="flex flex-col gap-1 text-sm">
      <span className="text-white/50 text-xs font-body">{label}</span>
      {children}
    </label>
  );
}

export const inputClass =
  "bg-black/30 border border-white/15 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-arena-blue";
