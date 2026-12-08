import type { ComponentProps, ReactNode } from "react";

type FieldProps = {
  label: string;
  hint?: ReactNode;
  error?: string | null;
  id: string;
} & ComponentProps<"input">;

// Rótulo sempre visível (nunca só placeholder), dica embaixo e erro colado no
// campo, anunciado pelo leitor de tela.
export default function Field({
  label,
  hint,
  error,
  id,
  className,
  ...rest
}: FieldProps) {
  const hintId = hint ? `${id}-dica` : undefined;
  const errorId = error ? `${id}-erro` : undefined;

  return (
    <div className={className}>
      <label htmlFor={id} className="block font-bold">
        {label}
      </label>
      <input
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={
          [hintId, errorId].filter(Boolean).join(" ") || undefined
        }
        className={`mt-1.5 block min-h-12 w-full rounded-field bg-white px-4 text-[17px] ring-1 placeholder:text-navy-muted/70 focus:outline-none focus-visible:ring-2 ${
          error
            ? "ring-2 ring-danger"
            : "ring-field-line focus-visible:ring-navy"
        }`}
        {...rest}
      />
      {hint ? (
        <p id={hintId} className="mt-1.5 text-[15px] text-navy-muted">
          {hint}
        </p>
      ) : null}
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
