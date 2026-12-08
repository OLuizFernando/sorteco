import {
  Fragment,
  useRef,
  useState,
  type ClipboardEvent,
  type FormEvent,
} from "react";
import { Crown, PencilSimple, Plus, Trash } from "@phosphor-icons/react";
import Button from "components/Button";
import ConfirmBox from "components/ConfirmBox";
import { api } from "utils/api";
import {
  cleanName,
  firstNameKey,
  normalizeName,
  parsePastedNames,
  PARTICIPANT_NAME_MAX_LENGTH,
  callName,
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

const ICON_BUTTON =
  "inline-flex size-11 shrink-0 items-center justify-center rounded-button";

export default function ParticipantList({
  eventId,
  participants,
  drawn,
  archived,
  onChange,
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [text, setText] = useState("");
  const [pending, setPending] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [warnings, setWarnings] = useState<Warning[]>([]);
  const [justAdded, setJustAdded] = useState<Set<string>>(new Set());
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState("");
  const [removingId, setRemovingId] = useState<string | null>(null);

  const canAdd = !drawn && !archived;
  const others = participants.filter((item) => !item.is_host);
  const host = participants.find((item) => item.is_host);
  const ordered = host ? [host, ...others] : others;

  async function send(names: string[]) {
    setBusy(true);
    setError(null);

    const result = await api(`/api/events/${eventId}/participants`, {
      method: "POST",
      body: { names },
    });

    setBusy(false);
    setWarnings([]);
    setPending([]);

    if (!result.ok) {
      setError(`${result.error.message} ${result.error.action}`);
      return;
    }

    setText("");
    setJustAdded(new Set(names.map(normalizeName)));
    await onChange();
    inputRef.current?.focus();
  }

  async function add(names: string[]) {
    if (names.length === 0) return;

    const lookalikes = findLookalikes(names, participants);
    if (lookalikes.length > 0) {
      setPending(names);
      setWarnings(lookalikes);
      return;
    }

    await send(names);
  }

  function handleAdd(formEvent: FormEvent) {
    formEvent.preventDefault();
    const name = cleanName(text);
    if (name) void add([name]);
  }

  // Colar uma lista (um nome por linha) adiciona todos de uma vez: o campo é
  // de uma linha só, então sem isto as quebras virariam um nome gigante.
  function handlePaste(pasteEvent: ClipboardEvent<HTMLInputElement>) {
    const pasted = pasteEvent.clipboardData.getData("text");
    const names = parsePastedNames(pasted);
    if (names.length < 2) return;

    pasteEvent.preventDefault();
    setText("");
    void add(names);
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

  function renderCard(item: HostParticipant) {
    if (editingId === item.id) {
      return (
        <li className="rounded-field bg-cream p-3 @lg:col-span-2">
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
              maxLength={PARTICIPANT_NAME_MAX_LENGTH}
              autoFocus
              onChange={(changeEvent) =>
                setEditingName(changeEvent.target.value)
              }
              className="min-h-11 min-w-0 flex-1 basis-48 rounded-field bg-white px-3 ring-1 ring-field-line focus:outline-none focus-visible:ring-2 focus-visible:ring-navy"
            />
            <div className="flex gap-2">
              <Button type="submit" disabled={busy || !editingName.trim()}>
                Salvar
              </Button>
              <Button variant="ghost" onClick={() => setEditingId(null)}>
                Cancelar
              </Button>
            </div>
          </form>
        </li>
      );
    }

    if (removingId === item.id) {
      return (
        <li className="@lg:col-span-2">
          <ConfirmBox
            tone="danger"
            confirmLabel={`Tirar ${callName(item.name)}`}
            busy={busy}
            onConfirm={() => void handleRemove(item.id)}
            onCancel={() => setRemovingId(null)}
          >
            <p className="font-semibold">
              {item.name} sai da lista e perde o perfil de interesses.
            </p>
          </ConfirmBox>
        </li>
      );
    }

    const fresh = justAdded.has(normalizeName(item.name));

    return (
      <li
        className={`flex min-h-14 items-center gap-1 rounded-field py-1.5 pr-1 pl-4 ${
          item.is_host ? "bg-navy text-cream" : "bg-cream text-navy"
        } ${fresh ? "sorteco-pop" : ""}`}
      >
        <span className="min-w-0 flex-1 leading-tight">
          <span className="block font-bold break-words">{item.name}</span>
          {item.is_host ? (
            <span className="mt-0.5 inline-flex items-center gap-1 text-[14px] text-cream/80">
              <Crown weight="fill" className="text-coral" aria-hidden="true" />
              Você (anfitrião)
            </span>
          ) : null}
        </span>
        {!archived ? (
          <button
            type="button"
            onClick={() => {
              setEditingId(item.id);
              setEditingName(item.name);
              setRemovingId(null);
            }}
            className={`${ICON_BUTTON} ${
              item.is_host
                ? "text-cream/80 hover:bg-white/10 hover:text-cream"
                : "text-navy-muted hover:bg-white hover:text-navy"
            }`}
            aria-label={`Corrigir o nome de ${item.name}`}
          >
            <PencilSimple size={20} />
          </button>
        ) : null}
        {!item.is_host && canAdd ? (
          <button
            type="button"
            onClick={() => {
              setRemovingId(item.id);
              setEditingId(null);
            }}
            className={`${ICON_BUTTON} text-navy-muted hover:bg-danger-soft hover:text-danger`}
            aria-label={`Tirar ${item.name} da lista`}
          >
            <Trash size={20} />
          </button>
        ) : null}
      </li>
    );
  }

  return (
    <section
      aria-labelledby="participantes"
      className="@container rounded-card bg-white p-5 shadow-soft sm:p-6"
    >
      <div className="flex items-baseline justify-between gap-3">
        <h2 id="participantes" className="text-2xl font-bold">
          Participantes
        </h2>
        <span className="shrink-0 text-navy-muted" aria-live="polite">
          {participants.length}{" "}
          {participants.length === 1 ? "pessoa" : "pessoas"}
        </span>
      </div>

      {canAdd ? (
        <form onSubmit={handleAdd} className="mt-4">
          <label htmlFor="novo-nome" className="block font-bold">
            {others.length === 0
              ? "Você já está na lista! Agora adicione os outros participantes."
              : "Adicionar mais gente"}
          </label>
          <div className="mt-2 flex gap-2">
            <input
              ref={inputRef}
              id="novo-nome"
              aria-describedby="novo-nome-dica"
              value={text}
              maxLength={PARTICIPANT_NAME_MAX_LENGTH}
              autoComplete="off"
              enterKeyHint="done"
              onChange={(changeEvent) => {
                setText(changeEvent.target.value);
                setWarnings([]);
              }}
              onPaste={handlePaste}
              placeholder="Ex.: Ana Souza"
              className="min-h-12 min-w-0 flex-1 rounded-field bg-white px-4 text-[17px] ring-1 ring-field-line placeholder:text-navy-muted/80 focus:outline-none focus-visible:ring-2 focus-visible:ring-navy"
            />
            <button
              type="submit"
              disabled={busy || !text.trim()}
              aria-label="Adicionar à lista"
              className="inline-flex size-12 shrink-0 items-center justify-center rounded-button bg-navy text-white shadow-soft transition-[background-color,transform] duration-150 hover:bg-[#2b2766] active:scale-95 disabled:opacity-45"
            >
              <Plus size={24} weight="bold" />
            </button>
          </div>
          <p id="novo-nome-dica" className="mt-1.5 text-[15px] text-navy-muted">
            Um nome por vez. Tem a lista pronta? Cole tudo de uma vez, um nome
            por linha.
          </p>

          {warnings.length > 0 ? (
            <div className="mt-3">
              <ConfirmBox
                confirmLabel="Adicionar mesmo assim"
                busy={busy}
                onConfirm={() => void send(pending)}
                onCancel={() => {
                  setWarnings([]);
                  setPending([]);
                }}
              >
                <ul className="space-y-1 font-semibold">
                  {warnings.map((warning) => (
                    <li key={warning.incoming}>
                      O nome &apos;{warning.incoming}&apos; parece já estar na
                      lista como &apos;{warning.existing}&apos;. Adicionar mesmo
                      assim?
                    </li>
                  ))}
                </ul>
              </ConfirmBox>
            </div>
          ) : null}
        </form>
      ) : null}

      {error ? (
        <p role="alert" className="mt-3 font-semibold text-danger">
          {error}
        </p>
      ) : null}

      <ul className="mt-5 grid gap-2 @lg:grid-cols-2">
        {ordered.map((item) => (
          <Fragment key={item.id}>{renderCard(item)}</Fragment>
        ))}
      </ul>

      {drawn && !archived ? (
        <p className="mt-5 border-t border-line pt-4 text-[15px] text-navy-muted">
          Para adicionar ou tirar alguém depois do sorteio, refaça o sorteio.
          Corrigir um nome pode à vontade.
        </p>
      ) : null}
    </section>
  );
}
