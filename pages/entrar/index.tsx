import { useState, type FormEvent } from "react";
import type { GetServerSideProps } from "next";
import Link from "next/link";
import { EnvelopeSimple } from "@phosphor-icons/react";
import AuthLayout from "components/AuthLayout";
import Button, { buttonClasses } from "components/Button";
import Field from "components/Field";
import GoogleMark from "components/GoogleMark";
import Notice from "components/Notice";
import pageSession from "infra/pageSession";
import { api } from "utils/api";
import {
  googleOAuthErrorMessage,
  GOOGLE_OAUTH_ERROR_PARAM,
} from "utils/googleOAuthError";
import { safeReturnPath } from "utils/loginRedirect";

type Props = {
  next: string;
  googleError: string | null;
};

export const getServerSideProps: GetServerSideProps<Props> = async (
  context,
) => {
  const next = safeReturnPath(context.query.next);

  // Quem já está logado não tem o que fazer aqui.
  if (await pageSession.findUser(context)) {
    return { redirect: { destination: next, permanent: false } };
  }

  return {
    props: {
      next,
      googleError: googleOAuthErrorMessage(
        context.query[GOOGLE_OAUTH_ERROR_PARAM],
      ),
    },
  };
};

export default function SignIn({ next, googleError }: Props) {
  const [email, setEmail] = useState("");
  const [sending, setSending] = useState(false);
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(formEvent: FormEvent) {
    formEvent.preventDefault();
    setSending(true);
    setError(null);

    const result = await api("/api/login-tokens", {
      method: "POST",
      body: { email: email.trim(), next },
    });

    setSending(false);

    if (result.ok) {
      setSentTo(email.trim());
      return;
    }

    setError(`${result.error.message} ${result.error.action}`);
  }

  if (sentTo) {
    return (
      <AuthLayout title="Confira seu e-mail" heading="Confira seu e-mail">
        <p className="text-lg">
          Enviamos um link para <strong className="break-all">{sentTo}</strong>.
          Ele vale por 15 minutos.
        </p>
        <p className="mt-3 text-navy-muted">
          Não chegou? Veja a caixa de spam ou peça de novo daqui a pouco.
        </p>
        <Button
          variant="secondary"
          className="mt-6"
          onClick={() => {
            setSentTo(null);
            setEmail("");
          }}
        >
          Usar outro e-mail
        </Button>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Entrar"
      heading="Vamos organizar o amigo secreto"
      intro="Entre para criar o evento e cadastrar a turma. Quem participa não precisa de conta."
    >
      {googleError ? (
        <div className="mb-5">
          <Notice tone="error">{googleError}</Notice>
        </div>
      ) : null}

      <a
        href={`/api/oauth/google?next=${encodeURIComponent(next)}`}
        className={buttonClasses({ variant: "secondary", block: true })}
      >
        <GoogleMark />
        Entrar com o Google
      </a>

      <div className="my-6 flex items-center gap-3 text-[15px] text-navy-muted">
        <span className="h-px flex-1 bg-line" />
        ou receba um link por e-mail
        <span className="h-px flex-1 bg-line" />
      </div>

      <form onSubmit={handleSubmit} noValidate>
        <Field
          id="email"
          label="Seu e-mail"
          type="email"
          inputMode="email"
          autoComplete="email"
          required
          value={email}
          onChange={(changeEvent) => setEmail(changeEvent.target.value)}
          error={error}
        />
        <Button
          type="submit"
          block
          className="mt-5"
          disabled={sending || !email.trim()}
        >
          <EnvelopeSimple />
          {sending ? "Enviando..." : "Receber link para entrar"}
        </Button>
      </form>

      {/* Abaixo das duas formas de entrar, onde o olho está quando a decisão
          é tomada. Sem caixa de seleção: é a entrada de quem já decidiu. */}
      <p className="mt-6 text-[15px] leading-relaxed text-navy-muted">
        Ao entrar, você aceita os{" "}
        <Link href="/termos" className="underline underline-offset-2">
          Termos de Uso
        </Link>{" "}
        e a{" "}
        <Link href="/privacidade" className="underline underline-offset-2">
          Política de Privacidade
        </Link>
        .
      </p>
    </AuthLayout>
  );
}
