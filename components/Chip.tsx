import { Check } from "@phosphor-icons/react";
import type { ReactNode } from "react";

type ChipProps = {
  selected: boolean;
  onToggle: () => void;
  children: ReactNode;
  disabled?: boolean;
};

// Marcado = fundo coral-soft, borda coral e o ✓. O estado nunca depende só da
// cor: o ícone e o `aria-pressed` dizem a mesma coisa.
export default function Chip({
  selected,
  onToggle,
  children,
  disabled,
}: ChipProps) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      disabled={disabled}
      onClick={onToggle}
      className={`inline-flex min-h-11 items-center gap-1.5 rounded-pill px-4 py-2 text-[15px] font-semibold transition-colors duration-150 disabled:opacity-60 ${
        selected
          ? "bg-coral-soft text-coral-ink ring-2 ring-coral"
          : "bg-white text-navy ring-1 ring-line hover:ring-navy-muted"
      }`}
    >
      {selected ? <Check /> : null}
      {children}
    </button>
  );
}
