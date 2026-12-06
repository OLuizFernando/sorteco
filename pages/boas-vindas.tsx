import { useState, type FormEvent } from "react";
import type { GetServerSideProps } from "next";
import { useRouter } from "next/router";
import AuthLayout from "components/AuthLayout";
import Button from "components/Button";
import Field from "components/Field";
import pageSession from "infra/pageSession";
import { api } from "utils/api";
import { safeReturnPath } from "utils/loginRedirect";

type Props = { next: string; currentName: string };

export const getServerSideProps: GetServerSideProps<Props> = async (
  context,
) => {
  const { user, redirect } = await pageSession.requireUser(context);
  if (redirect) return redirect;

  return {
    props: {
      next: safeReturnPath(context.query.next),
      currentName: user.name ?? "",
    },
  };
};

export default function Welcome({ next, currentName }: Props) {
  const router = useRouter();
  const [name, setName] = useState(currentName);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(formEvent: FormEvent) {
    formEvent.preventDefault();
    setSaving(true);
    setError(null);

    const result = await api("/api/user", { method: "PATCH", body: { name } });

    if (!result.ok) {
      setSaving(false);
      setError(result.error.message);
      return;
    }

    await router.replace(next);
  }

  return (
    <AuthLayout
      title="Boas-vindas"
      heading="Como você se chama?"
      intro="É assim que seu nome vai aparecer na lista dos eventos que você criar."
    >
      <form onSubmit={handleSubmit} noValidate>
        <Field
          id="nome"
          label="Seu nome"
          autoComplete="name"
          maxLength={100}
          required
          value={name}
          onChange={(changeEvent) => setName(changeEvent.target.value)}
          hint="Use o nome que a turma reconhece. Dá para incluir o sobrenome."
          error={error}
        />
        <Button
          type="submit"
          block
          className="mt-6"
          disabled={saving || !name.trim()}
        >
          {saving ? "Salvando..." : "Continuar"}
        </Button>
      </form>
    </AuthLayout>
  );
}
