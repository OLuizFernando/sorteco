import { useState } from "react";
import { useRouter } from "next/router";
import AuthLayout from "components/AuthLayout";
import Button, { ButtonLink } from "components/Button";
import Notice from "components/Notice";
import { api } from "utils/api";
import { safeReturnPath } from "utils/loginRedirect";

// O link do e-mail abre esta tela, que só mostra um botão. O token é gasto no
// clique, nunca no carregamento: leitores de e-mail que abrem links para
// conferir segurança não queimam o login de ninguém.
export default function ConfirmSignIn() {
  const router = useRouter();
  const [state, setState] = useState<"idle" | "sending" | "expired">("idle");
  const token =
    typeof router.query.token === "string" ? router.query.token : "";

  async function handleSignIn() {
    setState("sending");

    const result = await api<{ needs_name: boolean }>(
      "/api/sessions/magic-link",
      {
        method: "POST",
        body: { token },
      },
    );

    if (!result.ok) {
      setState("expired");
      return;
    }

    // O caminho de volta veio no link do e-mail; vale só se for do site.
    const next = safeReturnPath(router.query.next);
    await router.replace(
      result.data.needs_name
        ? `/boas-vindas?next=${encodeURIComponent(next)}`
        : next,
    );
  }

  if (state === "expired" || (router.isReady && !token)) {
    return (
      <AuthLayout title="Link expirado" heading="Esse link não vale mais">
        <Notice tone="error">
          Este link expirou ou já foi usado. Peça um novo.
        </Notice>
        <ButtonLink href="/entrar" block className="mt-6">
          Pedir um novo link
        </ButtonLink>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Entrar"
      heading="Psiu... é você mesmo?"
      intro="Toque no botão para entrar no Sorteco neste aparelho."
    >
      <Button
        block
        onClick={handleSignIn}
        disabled={!token || state === "sending"}
      >
        {state === "sending" ? "Entrando..." : "Entrar"}
      </Button>
    </AuthLayout>
  );
}
