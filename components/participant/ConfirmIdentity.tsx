import { useState } from "react";
import Button from "components/Button";
import { confirmationText } from "utils/confirmationText";
import { callName } from "utils/names";

type Props = {
  name: string;
  exchangeDate: string;
  // Quem já entrou neste aparelho só confirma; quem é novo marca o checkbox.
  remembered: boolean;
  onConfirm: () => void;
  onCancel: () => void;
};

export default function ConfirmIdentity({
  name,
  exchangeDate,
  remembered,
  onConfirm,
  onCancel,
}: Props) {
  const [checked, setChecked] = useState(false);
  const text = confirmationText(name, exchangeDate);

  return (
    <div className="rounded-card bg-white p-6 shadow-lift">
      {remembered ? (
        <p className="font-display text-3xl font-bold">
          Quer mesmo entrar como {name}?
        </p>
      ) : (
        <label className="flex cursor-pointer gap-4 text-lg leading-snug">
          <input
            type="checkbox"
            checked={checked}
            onChange={(changeEvent) => setChecked(changeEvent.target.checked)}
            className="mt-0.5 size-7 shrink-0 cursor-pointer accent-navy"
          />
          <span>
            {text.before}
            <strong>{text.name}</strong>
            {text.after}
          </span>
        </label>
      )}
      <div className="mt-6 flex flex-col gap-2 sm:flex-row">
        <Button block onClick={onConfirm} disabled={!remembered && !checked}>
          Entrar como {callName(name)}
        </Button>
        <Button variant="ghost" block onClick={onCancel}>
          Escolher outro nome
        </Button>
      </div>
    </div>
  );
}
