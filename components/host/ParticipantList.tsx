import { useState, type FormEvent } from "react";
import { PencilSimple, Trash, UserPlus } from "@phosphor-icons/react";
import Button from "components/Button";
import ConfirmBox from "components/ConfirmBox";
import { api } from "utils/api";
import {
  cleanName,
  firstNameKey,
  normalizeName,
  parsePastedNames,
} from "utils/names";
import type { HostParticipant } from "components/host/types";

type Props = {
  eventId: string;
  participants: HostParticipant[];
  drawn: boolean;
  archived: boolean;
  onChange: () => Promise<void>;
};

type Warning = { incoming: string; existing: string };

// Aviso de "parece a mesma pessoa": primeiro nome igual, nome completo
// diferente ("Luiz" × "Luiz Fernando"). Nome igual de verdade quem recusa é
// a API.
function findLookalikes(
  incoming: string[],
  participants: HostParticipant[],
): Warning[] {
  const warnings: Warning[] = [];

  for (const name of incoming) {
    const match = participants.find(
      (item) =>
        firstNameKey(item.name) === firstNameKey(name) &&
        normalizeName(item.name) !== normalizeName(name),
    );

    if (match) {
      warnings.push({
        incoming: name,
        existing: match.is_host ? `${match.name} (você)` : match.name,
      });
    }
  }

  return warnings;
}

export default function ParticipantList({
  eventId,
  participants,
  drawn,
  archived,
  onChange,
}: Props) {
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [warnings, setWarnings] = useState<Warning[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState("");
  const [removingId, setRemovingId] = useState<string | null>(null);

  const canAdd = !drawn && !archived;
  const others = participants.filter((item) => !item.is_host);
  const host = participants.find((item) => item.is_host);

  async function send(names: string[]) {
    setBusy(true);
    setError(null);

    const result = await api(`/api/events/${eventId}/participants`, {
      method: "POST",
      body: { names },
    });

    setBusy(false);
    setWarnings([]);

    if (!result.ok) {
      const duplicates = result.error.details?.duplicates as
        | string[]
        | undefined;
      setError(
        duplicates
          ? `${duplicates.length === 1 ? "Este nome já está" : "Estes nomes já estão"} na lista: ${duplicates.join(", ")}. Use um sobrenome ou apelido para diferenciar.`
          : result.error.message,
      );
      return;
    }

    setText("");
    await onChange();
  }

  async function handleAdd(formEvent: FormEvent) {
    formEvent.preventDefault();
    const names = parsePastedNames(text);
    if (names.length === 0) return;

    const lookalikes = findLookalikes(names, participants);
    if (lookalikes.length > 0) {
      setWarnings(lookalikes);
      return;
    }

    await send(names);
  }

  async function handleRename(participantId: string) {
    setBusy(true);
    setError(null);

    const result = await api(
      `/api/events/${eventId}/participants/${participantId}`,
      {
        method: "PATCH",
        body: { name: cleanName(editingName) },
      },
    );

    setBusy(false);

    if (!result.ok) {
      setError(result.error.message);
      return;
    }

    setEditingId(null);
    await onChange();
  }

  async function handleRemove(participantId: string) {
    setBusy(true);
    setError(null);

    const result = await api(
      `/api/events/${eventId}/participants/${participantId}`,
      {
        method: "DELETE",
      },
    );

    setBusy(false);
    setRemovingId(null);

    if (!result.ok) {
      setError(result.error.message);
      return;
    }

    await onChange();
  }

  function renderRow(item: HostParticipant) {
    if (editingId === item.id) {
      return (
        <form
          className="flex flex-wrap items-center gap-2"
          onSubmit={(formEvent) => {
            formEvent.preventDefault();
            void handleRename(item.id);
          }}
        >
          <label htmlFor={`renomear-${item.id}`} className="sr-only">
            Novo nome para {item.name}
          </label>
          <input
            id={`renomear-${item.id}`}
            value={editingName}
            maxLength={60}
            autoFocus
            onChange={(changeEvent) => setEditingName(changeEvent.target.value)}
            className="min-h-11 flex-1 rounded-field bg-white px-3 ring-1 ring-line focus:outline-none focus-visible:ring-2 focus-visible:ring-navy"
          />
          <Button type="submit" disabled={busy || !editingName.trim()}>
            Salvar
          </Button>
          <Button variant="ghost" onClick={() => setEditingId(null)}>
            Cancelar
          </Button>
        </form>
      );
    }

    return (
      <div className="flex items-center gap-2">
        <span className="flex-1 font-semibold break-words">{item.name}</span>
        {item.is_host ? (
          <span className="rounded-pill bg-navy px-3 py-1 text-[14px] font-bold text-cream">
            Você (anfitrião)
          </span>
        ) : null}
        {!archived ? (
          <button
            type="button"
            onClick={() => {
              setEditingId(item.id);
              setEditingName(item.name);
            }}
            className="inline-flex size-11 items-center justify-center rounded-button text-navy-muted hover:bg-coral-soft/60 hover:text-navy"
            aria-label={`Corrigir o nome de ${item.name}`}
          >
            <PencilSimple />
          </button>
        ) : null}
        {!item.is_host && canAdd ? (
          <button
            type="button"
            onClick={() => setRemovingId(item.id)}
            className="inline-flex size-11 items-center justify-center rounded-button text-navy-muted hover:bg-danger-soft hover:text-danger"
            aria-label={`Tirar ${item.name} da lista`}
          >
            <Trash />
          </button>
        ) : null}
      </div>
    );
  }

  return (
    <section
      aria-labelledby="participantes"
      className="rounded-card bg-white p-5 shadow-soft sm:p-6"
    >
      <div className="flex items-baseline justify-between gap-3">
        <h2 id="participantes" className="text-2xl font-bold">
          Participantes
        </h2>
        <span className="text-navy-muted">
          {participants.length}{" "}
          {participants.length === 1 ? "pessoa" : "pessoas"}
        </span>
      </div>

      <ul className="mt-4 divide-y divide-line">
        {[host, ...others].filter(Boolean).map((item) => (
          <li key={item!.id} className="py-2.5">
            {renderRow(item!)}
            {removingId === item!.id ? (
              <div className="mt-2">
                <ConfirmBox
                  tone="danger"
                  confirmLabel={`Tirar ${item!.name}`}
                  busy={busy}
                  onConfirm={() => void handleRemove(item!.id)}
                  onCancel={() => setRemovingId(null)}
                >
                  {item!.name} sai da lista e perde o perfil de interesses.
                </ConfirmBox>
              </div>
            ) : null}
          </li>
        ))}
      </ul>

      {canAdd ? (
        <form onSubmit={handleAdd} className="mt-5 border-t border-line pt-5">
          <label htmlFor="novos-nomes" className="block font-bold">
            {others.length === 0
              ? "Você já está na lista! Agora adicione os outros participantes."
              : "Adicionar mais gente"}
          </label>
          <p id="novos-nomes-dica" className="mt-1 text-[15px] text-navy-muted">
            Um nome por linha. Dá para colar a lista inteira de uma vez.
          </p>
          <textarea
            id="novos-nomes"
            aria-describedby="novos-nomes-dica"
            rows={4}
            value={text}
            onChange={(changeEvent) => {
              setText(changeEvent.target.value);
              setWarnings([]);
            }}
            placeholder={"Ana Souza\nBruno Lima"}
            className="mt-2 block w-full rounded-field bg-cream/60 px-4 py-3 text-[17px] ring-1 ring-line focus:outline-none focus-visible:ring-2 focus-visible:ring-navy"
          />

          {warnings.length > 0 ? (
            <div className="mt-3">
              <ConfirmBox
                confirmLabel="Adicionar mesmo assim"
                busy={busy}
                onConfirm={() => void send(parsePastedNames(text))}
                onCancel={() => setWarnings([])}
              >
                <ul className="space-y-1 font-semibold">
                  {warnings.map((warning) => (
                    <li key={warning.incoming}>
                      O nome &apos;{warning.incoming}&apos; parece já estar na
                      lista como &apos;
                      {warning.existing}&apos;. Adicionar mesmo assim?
                    </li>
                  ))}
                </ul>
              </ConfirmBox>
            </div>
          ) : (
            <Button
              type="submit"
              className="mt-3"
              disabled={busy || !text.trim()}
            >
              <UserPlus />
              {busy ? "Adicionando..." : "Adicionar à lista"}
            </Button>
          )}
        </form>
      ) : drawn && !archived ? (
        <p className="mt-5 border-t border-line pt-4 text-[15px] text-navy-muted">
          Para adicionar ou tirar alguém depois do sorteio, refaça o sorteio.
          Corrigir um nome pode à vontade.
        </p>
      ) : null}

      {error ? (
        <p role="alert" className="mt-3 font-semibold text-danger">
          {error}
        </p>
      ) : null}
    </section>
  );
}
