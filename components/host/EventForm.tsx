import { useState, type FormEvent } from "react";
import Button from "components/Button";
import Field from "components/Field";
import DateField from "components/DateField";
import { todayInSaoPaulo } from "utils/dates";
import { centsFromReais, reaisFromCents } from "utils/money";

export type EventFormValues = {
  name: string;
  exchange_date: string;
  budget_min_cents: number | null;
  budget_max_cents: number | null;
  location: string | null;
  description: string | null;
};

type EventFormProps = {
  initial?: Partial<EventFormValues>;
  submitLabel: string;
  onSubmit: (values: EventFormValues) => Promise<string | null>;
  onCancel?: () => void;
};

// Só nome e data são obrigatórios; o resto fica num bloco "opcional" para não
// assustar quem só quer começar.
export default function EventForm({
  initial,
  submitLabel,
  onSubmit,
  onCancel,
}: EventFormProps) {
  const [name, setName] = useState(initial?.name ?? "");
  const [date, setDate] = useState(initial?.exchange_date ?? "");
  const [budgetMin, setBudgetMin] = useState(
    reaisFromCents(initial?.budget_min_cents),
  );
  const [budgetMax, setBudgetMax] = useState(
    reaisFromCents(initial?.budget_max_cents),
  );
  const [location, setLocation] = useState(initial?.location ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [missing, setMissing] = useState<{ name?: string; date?: string }>({});

  // O botão fica sempre ativo: um botão cinza sem explicação faz a pessoa
  // procurar o que faltou. Aqui ela tenta, e o campo que falta diz o quê.
  async function handleSubmit(formEvent: FormEvent) {
    formEvent.preventDefault();

    const problems = {
      name: name.trim() ? undefined : "Dê um nome ao evento.",
      date: date ? undefined : "Escolha o dia da troca de presentes.",
    };
    setMissing(problems);

    if (problems.name || problems.date) {
      document
        .getElementById(problems.name ? "evento-nome" : "evento-data")
        ?.focus();
      return;
    }

    setSaving(true);
    setError(null);

    const problem = await onSubmit({
      name,
      exchange_date: date,
      budget_min_cents: centsFromReais(budgetMin),
      budget_max_cents: centsFromReais(budgetMax),
      location: location.trim() || null,
      description: description.trim() || null,
    });

    setSaving(false);
    if (problem) setError(problem);
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      <Field
        id="evento-nome"
        label="Nome do evento"
        placeholder="Ex.: Amigo secreto da firma"
        maxLength={80}
        required
        value={name}
        error={missing.name}
        onChange={(changeEvent) => {
          setName(changeEvent.target.value);
          setMissing((current) => ({ ...current, name: undefined }));
        }}
      />
      <DateField
        id="evento-data"
        label="Dia da troca de presentes"
        min={todayInSaoPaulo()}
        required
        value={date}
        error={missing.date}
        onChange={(value) => {
          setDate(value);
          setMissing((current) => ({ ...current, date: undefined }));
        }}
      />

      <fieldset className="space-y-5 rounded-field border border-line p-4 [&>legend]:mb-1">
        <legend className="px-1 font-bold">
          Detalhes{" "}
          <span className="font-normal text-navy-muted">(opcional)</span>
        </legend>
        <div role="group" aria-labelledby="evento-valor">
          <p id="evento-valor" className="font-bold">
            Valor do presente
          </p>
          <div className="mt-1.5 grid grid-cols-2 gap-3">
            <Field
              id="evento-valor-min"
              label="De (R$)"
              inputMode="decimal"
              value={budgetMin}
              onChange={(changeEvent) => setBudgetMin(changeEvent.target.value)}
            />
            <Field
              id="evento-valor-max"
              label="Até (R$)"
              inputMode="decimal"
              value={budgetMax}
              onChange={(changeEvent) => setBudgetMax(changeEvent.target.value)}
            />
          </div>
        </div>
        <Field
          id="evento-local"
          label="Local"
          maxLength={200}
          value={location}
          onChange={(changeEvent) => setLocation(changeEvent.target.value)}
        />
        <div>
          <label htmlFor="evento-descricao" className="block font-bold">
            Recado para a turma
          </label>
          <textarea
            id="evento-descricao"
            maxLength={1000}
            rows={3}
            value={description}
            onChange={(changeEvent) => setDescription(changeEvent.target.value)}
            className="mt-1.5 block w-full rounded-field bg-white px-4 py-3 text-[17px] ring-1 ring-field-line focus:outline-none focus-visible:ring-2 focus-visible:ring-navy"
          />
        </div>
      </fieldset>

      {error ? (
        <p role="alert" className="font-semibold text-danger">
          {error}
        </p>
      ) : null}

      <div className="flex flex-wrap gap-3">
        <Button type="submit" disabled={saving}>
          {saving ? "Salvando..." : submitLabel}
        </Button>
        {onCancel ? (
          <Button variant="ghost" onClick={onCancel} disabled={saving}>
            Cancelar
          </Button>
        ) : null}
      </div>
    </form>
  );
}
