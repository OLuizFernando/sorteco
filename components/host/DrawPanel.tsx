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
                ? `Para sortear, a lista precisa de pelo menos 3 pessoas. Faltam ${MIN_PARTICIPANTS - participantsCount}.`
                : "Lista completa? É só sortear."}
            </p>
            <p className="mt-2 text-[15px] text-cream/70">
              Depois do sorteio aparecem o link da turma e as mensagens prontas
              para mandar no grupo.
            </p>
            <button
              type="button"
              disabled={missing || busy}
              onClick={() => void call("POST")}
              className="mt-5 inline-flex min-h-14 w-full items-center justify-center gap-2 rounded-button bg-coral px-5 font-display text-xl font-extrabold text-navy shadow-soft transition-[background-color,transform] duration-150 hover:bg-coral-strong active:scale-[0.98] disabled:opacity-50 disabled:hover:bg-coral"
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
  const total = status.length;
  // Quem ainda não viu vem primeiro: é de quem o anfitrião vai atrás.
  const ordered = [
    ...status.filter((item) => !item.revealed),
    ...status.filter((item) => item.revealed),
  ];

  return (
    <section
      aria-labelledby="sorteio"
      className="rounded-card bg-white p-5 shadow-soft sm:p-6"
    >
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
        <div>
          <h2 id="sorteio" className="text-2xl font-bold">
            Psiu... sorteio feito!
          </h2>
          <p className="mt-1 text-navy-muted">
            {total > 0 && revealedCount === total
              ? "Todo mundo já sabe quem tirou. Agora é esperar o dia da troca!"
              : "Você vê quem já olhou, nunca quem tirou quem."}
          </p>
        </div>
        <p className="font-display text-3xl leading-none font-extrabold">
          {revealedCount}
          <span className="text-xl text-navy-muted">/{total}</span>
          <span className="ml-2 font-sans text-[15px] font-semibold text-navy-muted">
            já viram
          </span>
        </p>
      </div>

      <div
        className="mt-4 h-2.5 overflow-hidden rounded-pill bg-cream"
        role="progressbar"
        aria-label="Quem já viu quem tirou"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={revealedCount}
      >
        <div
          className="h-full rounded-pill bg-success transition-[width] duration-500"
          style={{ width: `${total ? (revealedCount / total) * 100 : 0}%` }}
        />
      </div>

      {/* Uma linha por pessoa: o ícone (✓ ou ○) e o fundo dizem o estado, e
          o leitor de tela ouve "já viu" / "ainda não viu". Com a turma toda,
          três linhas por nome viravam uma rolagem sem fim no celular. */}
      <ul className="mt-5 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {ordered.map((item) => (
          <li
            key={item.participant_id}
            className={`flex min-h-11 items-center gap-2.5 rounded-field px-3 py-2 ${
              item.revealed ? "bg-success-soft" : "bg-cream"
            }`}
          >
            {item.revealed ? (
              <CheckCircle
                weight="fill"
                size={22}
                className="shrink-0 text-success"
                aria-hidden="true"
              />
            ) : (
              <Circle
                size={22}
                className="shrink-0 text-navy-muted"
                aria-hidden="true"
              />
            )}
            <span className="min-w-0 flex-1 leading-tight font-semibold break-words">
              {item.name}
              <span className="sr-only">
                {item.revealed ? ", já viu" : ", ainda não viu"}
              </span>
            </span>
          </li>
        ))}
      </ul>
      <p
        aria-hidden="true"
        className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-[14px] text-navy-muted"
      >
        <span className="inline-flex items-center gap-1.5">
          <CheckCircle weight="fill" size={16} className="text-success" />
          já viu quem tirou
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Circle size={16} />
          ainda não viu
        </span>
      </p>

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
