import { useState } from "react";
import { Gift } from "@phosphor-icons/react";
import { api } from "utils/api";
import { callName } from "utils/names";

type Receiver = { id: string; name: string };

type Props = {
  accessToken: string;
  participantId: string;
  drawn: boolean;
  receiver: Receiver | null;
  onRevealed: (receiver: Receiver) => void;
};

const CONFETTI = Array.from({ length: 18 }, (_, index) => index);

// Dois passos de propósito: o nome sorteado só aparece depois de um toque,
// para quem está olhando por cima do ombro não ver sem querer.
export default function Reveal({
  accessToken,
  participantId,
  drawn,
  receiver,
  onRevealed,
}: Props) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleReveal() {
    setBusy(true);
    setError(null);

    const result = await api<{ receiver: Receiver }>(
      `/api/p/${accessToken}/participants/${participantId}/reveal`,
      { method: "POST" },
    );

    setBusy(false);

    if (!result.ok) {
      setError(result.error.message);
      return;
    }

    onRevealed(result.data.receiver);
  }

  if (!drawn) {
    return (
      <section className="rounded-card bg-white p-6 shadow-soft">
        <h2 className="text-3xl font-extrabold">
          Psiu... o sorteio ainda não aconteceu.
        </h2>
        <p className="mt-2 text-navy-muted">
          Enquanto isso, conte do que você gosta. Quem tirar você vai agradecer.
        </p>
      </section>
    );
  }

  if (receiver) {
    return (
      <section
        aria-live="polite"
        className="relative overflow-hidden rounded-card bg-coral p-6 text-navy shadow-lift"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
        >
          {CONFETTI.map((index) => (
            <span
              key={index}
              className="sorteco-confetti absolute top-0 block h-3 w-2 rounded-[2px]"
              style={{
                left: `${(index * 53) % 100}%`,
                background:
                  index % 3 === 0
                    ? "#1E1B4B"
                    : index % 3 === 1
                      ? "#FFF4EE"
                      : "#FFE1D7",
                animationDelay: `${(index % 6) * 90}ms`,
                transform: `rotate(${index * 37}deg)`,
              }}
            />
          ))}
        </div>
        <p className="relative text-lg font-bold">Você tirou</p>
        <p className="relative mt-1 font-display text-5xl leading-none font-extrabold break-words">
          {receiver.name}
        </p>
        <p className="relative mt-4 font-semibold">
          Guarde segredo! O perfil de {callName(receiver.name)} está logo
          abaixo.
        </p>
      </section>
    );
  }

  return (
    <section className="rounded-card bg-navy p-6 text-cream shadow-lift">
      <h2 className="text-3xl font-extrabold">
        Psiu... já sabe quem você tirou?
      </h2>
      <p className="mt-2 text-cream/85">
        Confira se ninguém está olhando a sua tela.
      </p>
      <button
        type="button"
        onClick={handleReveal}
        disabled={busy}
        className="mt-5 inline-flex min-h-14 w-full items-center justify-center gap-2 rounded-button bg-coral px-5 font-display text-xl font-extrabold sm:text-2xl text-navy shadow-soft transition-transform active:scale-[0.98] disabled:opacity-60"
      >
        <Gift />
        {busy ? "Revelando..." : "Revelar quem eu tirei"}
      </button>
      {error ? (
        <p role="alert" className="mt-3 font-semibold text-coral-soft">
          {error}
        </p>
      ) : null}
    </section>
  );
}
