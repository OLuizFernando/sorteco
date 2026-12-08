import { useState, type ComponentProps } from "react";
import { CalendarBlank } from "@phosphor-icons/react";

type DateFieldProps = {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string | null;
  min?: string;
} & Omit<ComponentProps<"input">, "value" | "onChange" | "type" | "min">;

// O `<input type="date">` vazio não mostra nada no Chrome do Android: nem
// "dd/mm/aaaa", nem ícone. Sem valor, o campo ganha um texto e o calendário
// por cima, para ninguém achar que ele não existe. No computador, clicar em
// qualquer lugar do campo abre o calendário.
export default function DateField({
  id,
  label,
  value,
  onChange,
  error,
  min,
  className,
  ...rest
}: DateFieldProps) {
  const [focused, setFocused] = useState(false);
  const errorId = error ? `${id}-erro` : undefined;
  const showPrompt = !value && !focused;

  return (
    <div className={className}>
      <label htmlFor={id} className="block font-bold">
        {label}
      </label>
      <div className="relative mt-1.5">
        <input
          id={id}
          type="date"
          min={min}
          value={value}
          aria-invalid={error ? true : undefined}
          aria-describedby={errorId}
          onChange={(changeEvent) => onChange(changeEvent.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onClick={(clickEvent) => {
            try {
              clickEvent.currentTarget.showPicker?.();
            } catch {
              // Navegador sem `showPicker` (ou que recusa): abre do jeito dele.
            }
          }}
          className={`block min-h-12 w-full appearance-none rounded-field bg-white px-4 text-[17px] text-navy ring-1 focus:outline-none focus-visible:ring-2 ${
            showPrompt ? "text-transparent" : ""
          } ${error ? "ring-2 ring-danger" : "ring-field-line focus-visible:ring-navy"}`}
          {...rest}
        />
        {showPrompt ? (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 flex items-center justify-between rounded-field bg-white px-4 text-[17px] text-navy-muted"
          >
            Escolher o dia
            <CalendarBlank size={22} className="text-navy" />
          </span>
        ) : null}
      </div>
      {error ? (
        <p
          id={errorId}
          role="alert"
          className="mt-1.5 text-[15px] font-semibold text-danger"
        >
          {error}
        </p>
      ) : null}
    </div>
  );
}
