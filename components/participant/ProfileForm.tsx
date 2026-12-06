import { useState } from "react";
import { FloppyDisk } from "@phosphor-icons/react";
import Button from "components/Button";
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

type Props = {
  accessToken: string;
  me: PublicParticipant;
  readOnly: boolean;
  onSaved: (updated: PublicParticipant) => void;
};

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
  const [shirt, setShirt] = useState(me.shirt_size ?? "");
  const [pants, setPants] = useState(me.pants_size ?? "");
  const [shoe, setShoe] = useState(me.shoe_size ?? "");
  const [notes, setNotes] = useState(me.notes ?? "");
  const [dirty, setDirty] = useState(false);
  const [state, setState] = useState<"idle" | "saving" | "saved">("idle");
  const [error, setError] = useState<string | null>(null);

  function touch() {
    setDirty(true);
    setState("idle");
  }

  function toggle(path: string) {
    setSelected((current) => {
      const next = new Set(current);
      if (next.has(path)) next.delete(path);
      else next.add(path);
      return next;
    });
    touch();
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
    touch();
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
    touch();
  }

  async function handleSave() {
    setState("saving");
    setError(null);

    const result = await api<PublicParticipant>(
      `/api/p/${accessToken}/participants/${me.id}/profile`,
      {
        method: "PUT",
        body: {
          shirt_size: shirt || null,
          pants_size: pants || null,
          shoe_size: shoe || null,
          notes: notes || null,
          interests: [...selected],
          custom_interests: customs,
        },
      },
    );

    if (!result.ok) {
      setState("idle");
      setError(`${result.error.message} ${result.error.action}`);
      return;
    }

    setDirty(false);
    setState("saved");
    onSaved(result.data);
  }

  if (readOnly) {
    return (
      <p className="rounded-field bg-coral-soft px-4 py-3 font-semibold text-coral-ink">
        Este evento já passou. Seu perfil ficou guardado como estava.
      </p>
    );
  }

  return (
    <div className="pb-28">
      <section
        aria-labelledby="tamanhos"
        className="rounded-card bg-white p-5 shadow-soft"
      >
        <h3 id="tamanhos" className="text-xl font-bold">
          Tamanhos
        </h3>
        <p className="mt-1 text-[15px] text-navy-muted">
          Tudo opcional. Ajuda muito quem for dar roupa.
        </p>

        <fieldset className="mt-4">
          <legend className="font-bold">Camiseta</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {SHIRT_SIZES.map((size) => (
              <Chip
                key={size}
                selected={shirt === size}
                onToggle={() => {
                  setShirt(shirt === size ? "" : size);
                  touch();
                }}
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
            maxLength={5}
            placeholder="Ex.: 40"
            value={pants}
            onChange={(changeEvent) => {
              setPants(changeEvent.target.value);
              touch();
            }}
          />
          <Field
            id="calcado"
            label="Calçado"
            inputMode="numeric"
            maxLength={5}
            placeholder="Ex.: 38"
            value={shoe}
            onChange={(changeEvent) => {
              setShoe(changeEvent.target.value);
              touch();
            }}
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
            onChange={(changeEvent) => {
              setNotes(changeEvent.target.value);
              touch();
            }}
            placeholder="Ex.: torço pro Grêmio, uso tênis 40, não gosto de perfume doce"
            className="mt-1.5 block w-full rounded-field bg-white px-4 py-3 text-[17px] ring-1 ring-line focus:outline-none focus-visible:ring-2 focus-visible:ring-navy"
          />
        </div>
      </section>

      <section aria-labelledby="interesses" className="mt-6">
        <h3 id="interesses" className="text-xl font-bold">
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

      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-cream/95 backdrop-blur">
        <div className="mx-auto flex max-w-[560px] items-center gap-3 px-5 py-3">
          <p className="flex-1 text-[15px] font-semibold" aria-live="polite">
            {error ? (
              <span className="text-danger">{error}</span>
            ) : state === "saved" ? (
              <span className="text-success">Perfil salvo!</span>
            ) : dirty ? (
              <span className="text-navy-muted">Alterações não salvas</span>
            ) : null}
          </p>
          <Button onClick={handleSave} disabled={!dirty || state === "saving"}>
            <FloppyDisk />
            {state === "saving" ? "Salvando..." : "Salvar perfil"}
          </Button>
        </div>
      </div>
    </div>
  );
}
