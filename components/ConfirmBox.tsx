import type { ReactNode } from "react";
import Button from "components/Button";

type ConfirmBoxProps = {
  children: ReactNode;
  confirmLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
  busy?: boolean;
  tone?: "danger" | "neutral";
};

// Confirmação no próprio lugar da ação, e não um `window.confirm`: dá para
// explicar a consequência com calma e o botão diz exatamente o que acontece.
export default function ConfirmBox({
  children,
  confirmLabel,
  onConfirm,
  onCancel,
  busy,
  tone = "neutral",
}: ConfirmBoxProps) {
  return (
    <div
      role="group"
      className={`rounded-field p-4 ${tone === "danger" ? "bg-danger-soft" : "bg-coral-soft"}`}
    >
      <div className={tone === "danger" ? "text-danger" : "text-coral-ink"}>
        {children}
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <Button
          variant={tone === "danger" ? "danger" : "primary"}
          onClick={onConfirm}
          disabled={busy}
        >
          {busy ? "Um instante..." : confirmLabel}
        </Button>
        <Button variant="ghost" onClick={onCancel} disabled={busy}>
          Cancelar
        </Button>
      </div>
    </div>
  );
}
