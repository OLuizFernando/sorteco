import { useState } from "react";
import { CheckCircle, Circle, Shuffle } from "@phosphor-icons/react";
import Button from "components/Button";
import ConfirmBox from "components/ConfirmBox";
import { api } from "utils/api";
import type { DrawStatusItem } from "components/host/types";

const MIN_PARTICIPANTS = 3;

type Props = {
  eventId: string;
  participantsCount: number;
  drawn: boolean;
  archived: boolean;
  status: DrawStatusItem[];
  onChange: () => Promise<void>;
};

export default function DrawPanel({
  eventId,
  participantsCount,
  drawn,
  archived,
  status,
  onChange,
}: Props) {
  const [busy, setBusy] = useState(false);
  const [confirmingRedo, setConfirmingRedo] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function call(method: "POST" | "DELETE") {
    setBusy(true);
    setError(null);
    const result = await api(`/api/events/${eventId}/draw`, { method });
    setBusy(false);
    setConfirmingRedo(false);

    if (!result.ok) {
      setError(result.error.message);
    }

    await onChange();
  }

  if (!drawn) {
    const missing = participantsCount < MIN_PARTICIPANTS;

    return (
      <section
        aria-labelledby="sorteio"
        className="rounded-card bg-navy p-5 text-cream shadow-lift sm:p-6"
      >
        <h2 id="sorteio" className="text-2xl font-bold">
          Sorteio
        </h2>
        {archived ? (
          <p className="mt-2 text-cream/80">
            Este evento já passou e não foi sorteado.
          </p>
        ) : (
          <>
            <p className="mt-2 text-cream/85">
              {missing
                ? "Para sortear, adicione pelo menos 3 participantes."
                : "Quando a lista estiver completa, é só sortear. Cada um vai descobrir quem tirou pelo link."}
            </p>
            <button
              type="button"
              disabled={missing || busy}
              onClick={() => void call("POST")}
              className="mt-5 inline-flex min-h-14 w-full items-center justify-center gap-2 rounded-button bg-coral px-5 font-display text-xl font-extrabold sm:text-2xl text-navy shadow-soft transition-transform active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
            >
              <Shuffle />
              {busy ? "Sorteando..." : "Sortear agora!"}
            </button>
          </>
        )}
        {error ? (
          <p role="alert" className="mt-3 font-semibold text-coral-soft">
            {error}
          </p>
        ) : null}
      </section>
    );
  }

  const revealedCount = status.filter((item) => item.revealed).length;

  return (
    <section
      aria-labelledby="sorteio"
      className="rounded-card bg-white p-5 shadow-soft sm:p-6"
    >
      <h2 id="sorteio" className="text-2xl font-bold">
        Psiu... sorteio feito!
      </h2>
      <p className="mt-1 text-navy-muted">
        {revealedCount} de {status.length} já viram quem tiraram. Você só vê
        quem já olhou, nunca o par.
      </p>

      <ul className="mt-4 grid gap-1.5 sm:grid-cols-2">
        {status.map((item) => (
          <li
            key={item.participant_id}
            className="flex items-center gap-2.5 py-1"
          >
            {item.revealed ? (
              <span className="text-success">
                <CheckCircle weight="fill" />
              </span>
            ) : (
              <span className="text-navy-muted">
                <Circle />
              </span>
            )}
            <span className="font-semibold">{item.name}</span>
            <span className="text-[15px] text-navy-muted">
              {item.revealed ? "já viu" : "ainda não viu"}
            </span>
          </li>
        ))}
      </ul>

      {!archived ? (
        <div className="mt-5 border-t border-line pt-5">
          {confirmingRedo ? (
            <ConfirmBox
              tone="danger"
              confirmLabel="Refazer sorteio"
              busy={busy}
              onConfirm={() => void call("DELETE")}
              onCancel={() => setConfirmingRedo(false)}
            >
              <p className="font-semibold">
                Os pares atuais somem. Depois de sortear de novo, todo mundo vai
                precisar abrir o link e revelar quem tirou outra vez.
              </p>
            </ConfirmBox>
          ) : (
            <Button variant="secondary" onClick={() => setConfirmingRedo(true)}>
              Refazer sorteio
            </Button>
          )}
        </div>
      ) : null}

      {error ? (
        <p role="alert" className="mt-3 font-semibold text-danger">
          {error}
        </p>
      ) : null}
    </section>
  );
}
