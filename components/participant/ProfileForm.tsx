import { useEffect, useMemo, useRef, useState } from "react";
import { CheckCircle, CircleNotch, WarningCircle } from "@phosphor-icons/react";
import Chip from "components/Chip";
import Field from "components/Field";
import InterestPicker, {
  CUSTOMS_PER_PARENT,
} from "components/participant/InterestPicker";
import type {
  CustomInterest,
  PublicParticipant,
} from "components/participant/types";
import { api } from "utils/api";

const SHIRT_SIZES = ["PP", "P", "M", "G", "GG", "XGG"];

// Espera um pouco depois do último toque antes de salvar: quem marca cinco
// interesses seguidos manda um salvamento só, e quem digita não salva a
// cada letra.
const SAVE_DELAY_MS = 700;

type Props = {
  accessToken: string;
  me: PublicParticipant;
  readOnly: boolean;
  onSaved: (updated: PublicParticipant) => void;
};

type Payload = {
  shirt_sizes: string[];
  pants_size: string | null;
  shoe_size: string | null;
  notes: string | null;
  interests: string[];
  custom_interests: CustomInterest[];
};

type SaveState = "idle" | "pending" | "saving" | "saved" | "error";

// Salva sozinho: cada toque num interesse ou tamanho, e cada pausa ao
// digitar. Um botão "Salvar" no fim da página era fácil de não ver, e quem
// saía sem tocar nele perdia tudo.
function useAutosave(
  url: string,
  payload: Payload,
  onSaved: (updated: PublicParticipant) => void,
) {
  const [state, setState] = useState<SaveState>("idle");
  const [error, setError] = useState<string | null>(null);
  const latest = useRef(payload);
  // O que o servidor já tem: um estado igual a este não precisa ir de novo
  // (vale para a primeira renderização, e para marcar e desmarcar seguidos).
  const savedJson = useRef(JSON.stringify(payload));
  const inFlight = useRef(false);
  const queued = useRef(false);
  const stateRef = useRef<SaveState>("idle");
  const onSavedRef = useRef(onSaved);

  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  useEffect(() => {
    onSavedRef.current = onSaved;
  }, [onSaved]);

  const save = useRef(async () => {
    // Um salvamento por vez; o que mudou no meio vai no próximo, com o estado
    // mais novo (o servidor substitui o perfil inteiro).
    if (inFlight.current) {
      queued.current = true;
      return;
    }

    inFlight.current = true;
    setState("saving");
    setError(null);

    const sent = latest.current;
    const result = await api<PublicParticipant>(url, {
      method: "PUT",
      body: sent,
    });

    inFlight.current = false;

    if (queued.current) {
      queued.current = false;
      void save.current();
      return;
    }

    if (!result.ok) {
      setState("error");
      setError(`${result.error.message} ${result.error.action}`);
      return;
    }

    savedJson.current = JSON.stringify(sent);
    setState("saved");
    onSavedRef.current(result.data);
  });

  useEffect(() => {
    latest.current = payload;
    if (JSON.stringify(payload) === savedJson.current) return;

    setState("pending");
    const timer = setTimeout(() => void save.current(), SAVE_DELAY_MS);
    return () => clearTimeout(timer);
  }, [payload]);

  // Trocou de aba no meio da espera (o formulário sai da tela) ou fechou a
  // página: manda o que falta na hora, sem esperar o tempo do toque.
  useEffect(() => {
    const saveNow = save.current;

    function flushOnPageHide() {
      if (stateRef.current !== "pending") return;
      void fetch(url, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(latest.current),
        keepalive: true,
      });
    }

    window.addEventListener("pagehide", flushOnPageHide);
    return () => {
      window.removeEventListener("pagehide", flushOnPageHide);
      if (JSON.stringify(latest.current) !== savedJson.current) {
        void saveNow();
      }
    };
  }, [url]);

  // "Salvo" fica um instante e some; o erro fica até dar certo.
  useEffect(() => {
    if (state !== "saved") return;
    const timer = setTimeout(() => setState("idle"), 2500);
    return () => clearTimeout(timer);
  }, [state]);

  return { state, error, retry: () => void save.current() };
}

function SaveStatus({
  state,
  error,
  onRetry,
}: {
  state: SaveState;
  error: string | null;
  onRetry: () => void;
}) {
  const visible = state !== "idle";

  return (
    <div
      className={`pointer-events-none fixed inset-x-0 bottom-4 z-30 flex justify-center px-5 transition-[opacity,translate] duration-200 ${
        visible ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0"
      }`}
    >
      <div
        role="status"
        aria-live="polite"
        className={`pointer-events-auto flex min-h-11 max-w-[520px] items-center gap-2 rounded-pill px-4 py-2 text-[15px] font-semibold shadow-lift ${
          state === "error"
            ? "bg-danger-soft text-danger"
            : state === "saved"
              ? "bg-success-soft text-success"
              : "bg-navy text-cream"
        }`}
      >
        {state === "error" ? (
          <>
            <WarningCircle size={20} className="shrink-0" />
            <span className="min-w-0">{error ?? "Não deu para salvar."}</span>
            <button
              type="button"
              onClick={onRetry}
              className="ml-1 min-h-9 shrink-0 rounded-pill bg-white px-3 text-danger underline-offset-2 hover:underline"
            >
              Tentar de novo
            </button>
          </>
        ) : state === "saved" ? (
          <>
            <CheckCircle size={20} weight="fill" className="shrink-0" />
            Salvo
          </>
        ) : visible ? (
          <>
            <CircleNotch size={20} className="shrink-0 animate-spin" />
            Salvando...
          </>
        ) : null}
      </div>
    </div>
  );
}

export default function ProfileForm({
  accessToken,
  me,
  readOnly,
  onSaved,
}: Props) {
  const [selected, setSelected] = useState(
    () => new Set(me.interests.map((item) => item.path)),
  );
  const [customs, setCustoms] = useState<CustomInterest[]>(() =>
    me.custom_interests.map(({ parent_slug, text }) => ({ parent_slug, text })),
  );
  const [shirts, setShirts] = useState(() => new Set(me.shirt_sizes));
  const [pants, setPants] = useState(me.pants_size ?? "");
  const [shoe, setShoe] = useState(me.shoe_size ?? "");
  const [notes, setNotes] = useState(me.notes ?? "");

  const payload = useMemo<Payload>(
    () => ({
      shirt_sizes: SHIRT_SIZES.filter((size) => shirts.has(size)),
      pants_size: pants.trim() || null,
      shoe_size: shoe.trim() || null,
      notes: notes.trim() || null,
      interests: [...selected],
      custom_interests: customs,
    }),
    [shirts, pants, shoe, notes, selected, customs],
  );

  const { state, error, retry } = useAutosave(
    `/api/p/${accessToken}/participants/${me.id}/profile`,
    payload,
    onSaved,
  );

  function toggle(path: string) {
    setSelected((current) => {
      const next = new Set(current);
      if (next.has(path)) next.delete(path);
      else next.add(path);
      return next;
    });
  }

  function toggleShirt(size: string) {
    setShirts((current) => {
      const next = new Set(current);
      if (next.has(size)) next.delete(size);
      else next.add(size);
      return next;
    });
  }

  function addCustom(parentSlug: string, text: string) {
    setCustoms((current) => {
      const sameParent = current.filter(
        (custom) => custom.parent_slug === parentSlug,
      );
      const repeated = sameParent.some(
        (custom) => custom.text.toLowerCase() === text.toLowerCase(),
      );
      if (repeated || sameParent.length >= CUSTOMS_PER_PARENT) return current;
      return [...current, { parent_slug: parentSlug, text }];
    });
  }

  function removeCustom(target: CustomInterest) {
    setCustoms((current) =>
      current.filter(
        (custom) =>
          !(
            custom.parent_slug === target.parent_slug &&
            custom.text === target.text
          ),
      ),
    );
  }

  if (readOnly) {
    return (
      <p className="rounded-field bg-coral-soft px-4 py-3 font-semibold text-coral-ink">
        Este evento já passou. Seu perfil ficou guardado como estava.
      </p>
    );
  }

  return (
    <div className="pb-20">
      <p className="mb-5 flex items-center gap-2 text-[15px] text-navy-muted">
        <CheckCircle size={18} className="shrink-0 text-success" />
        Tudo o que você marca aqui fica salvo na hora.
      </p>

      <section aria-labelledby="interesses">
        <h3 id="interesses" className="text-2xl font-bold">
          Do que você gosta
        </h3>
        <p className="mt-1 mb-4 text-[15px] text-navy-muted">
          Marque só o que você curte. Abra as categorias ou procure pelo nome.
        </p>
        <InterestPicker
          selected={selected}
          customs={customs}
          onToggle={toggle}
          onAddCustom={addCustom}
          onRemoveCustom={removeCustom}
        />
      </section>

      <section
        aria-labelledby="tamanhos"
        className="mt-8 rounded-card bg-white p-5 shadow-soft"
      >
        <h3 id="tamanhos" className="text-xl font-bold">
          Tamanhos e recados
        </h3>
        <p className="mt-1 text-[15px] text-navy-muted">
          Tudo opcional. Ajuda muito quem for dar roupa.
        </p>

        <fieldset className="mt-4">
          <legend className="font-bold">
            Camiseta{" "}
            <span className="font-normal text-navy-muted">
              (pode marcar mais de um)
            </span>
          </legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {SHIRT_SIZES.map((size) => (
              <Chip
                key={size}
                selected={shirts.has(size)}
                onToggle={() => toggleShirt(size)}
              >
                {size}
              </Chip>
            ))}
          </div>
        </fieldset>

        <div className="mt-4 grid grid-cols-2 gap-3">
          <Field
            id="calca"
            label="Calça"
            maxLength={7}
            placeholder="Ex.: 40"
            value={pants}
            onChange={(changeEvent) => setPants(changeEvent.target.value)}
          />
          {/* Sem teclado só de números: chinelo é "39/40", e a barra não
              aparece no teclado numérico do celular. */}
          <Field
            id="calcado"
            label="Calçado"
            maxLength={7}
            placeholder="Ex.: 39/40"
            value={shoe}
            onChange={(changeEvent) => setShoe(changeEvent.target.value)}
          />
        </div>

        <div className="mt-4">
          <label htmlFor="observacoes" className="block font-bold">
            Observações
          </label>
          <textarea
            id="observacoes"
            rows={3}
            maxLength={500}
            value={notes}
            onChange={(changeEvent) => setNotes(changeEvent.target.value)}
            placeholder="Ex.: torço pro Grêmio, uso tênis 40, não gosto de perfume doce"
            className="mt-1.5 block w-full rounded-field bg-white px-4 py-3 text-[17px] ring-1 ring-field-line placeholder:text-navy-muted/80 focus:outline-none focus-visible:ring-2 focus-visible:ring-navy"
          />
        </div>
      </section>

      <SaveStatus state={state} error={error} onRetry={retry} />
    </div>
  );
}
