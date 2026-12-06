import setCookieParser from "set-cookie-parser";
import orchestrator from "tests/orchestrator";
import webserver from "infra/webserver";
import googleOAuth from "infra/google-oauth";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

// As duas rotas do login pelo Google são navegações de página, não chamadas de
// API: a resposta certa é sempre um 302, e o que der errado vira uma volta ao
// login com um código na query string, nunca um corpo JSON.
//
// O que **não** dá para testar daqui é o caminho feliz completo: ele depende de
// o Google emitir um `code` e trocá-lo por um `id_token`, e o `jest.spyOn` não
// alcança o processo do servidor. A decisão que esse caminho toma depois da
// resposta do Google (criar conta, ligar a uma que existe, recusar) está
// coberta em `tests/integration/models/googleSignIn.test.ts`, chamada direto.
// Aqui ficam as guardas: o handshake, o `state` e as saídas de erro.

// O `.env.development` traz credenciais de mentira justamente para o fluxo
// existir aqui. Sem elas, as rotas respondem "indisponivel", que é o
// comportamento correto de um ambiente sem o login pelo Google configurado.
const isConfigured = googleOAuth.isConfigured();

function redirectTargetOf(response: Response) {
  return new URL(response.headers.get("location") ?? "", webserver.origin);
}

function handshakeCookieOf(response: Response) {
  return setCookieParser(
    setCookieParser.splitCookiesString(
      response.headers.get("set-cookie") ?? "",
    ),
    { map: true },
  ).google_oauth;
}

describe("GET /api/oauth/google", () => {
  describe("Anonymous user", () => {
    test("Manda para o Google com os parâmetros do fluxo", async () => {
      if (!isConfigured) return;

      const response = await fetch(`${webserver.origin}/api/oauth/google`, {
        headers: orchestrator.headersFromUniqueIp(),
        redirect: "manual",
      });

      expect(response.status).toBe(302);

      const target = redirectTargetOf(response);

      expect(target.origin).toBe("https://accounts.google.com");
      expect(target.searchParams.get("response_type")).toBe("code");
      expect(target.searchParams.get("scope")).toBe("openid email profile");
      expect(target.searchParams.get("redirect_uri")).toBe(
        `${webserver.origin}/api/oauth/google/callback`,
      );

      // PKCE: o desafio vai na URL, o verificador fica no cookie. Sem os dois,
      // um `code` interceptado bastaria para entrar.
      expect(target.searchParams.get("code_challenge_method")).toBe("S256");
      expect(target.searchParams.get("code_challenge")).toBeTruthy();

      // Nenhum segredo nosso viaja na barra de endereços.
      expect(target.searchParams.get("client_secret")).toBeNull();
    });

    test("Guarda o handshake em cookie httpOnly, e não na URL", async () => {
      if (!isConfigured) return;

      const response = await fetch(`${webserver.origin}/api/oauth/google`, {
        headers: orchestrator.headersFromUniqueIp(),
        redirect: "manual",
      });

      const handshakeCookie = handshakeCookieOf(response);

      expect(handshakeCookie).toBeDefined();
      expect(handshakeCookie.httpOnly).toBe(true);
      expect(handshakeCookie.sameSite).toBe("Lax");
      expect(handshakeCookie.maxAge).toBe(600);

      const handshake = JSON.parse(
        Buffer.from(handshakeCookie.value, "base64url").toString("utf8"),
      );

      const stateInUrl = redirectTargetOf(response).searchParams.get("state");

      expect(handshake.state).toBe(stateInUrl);
      expect(handshake.codeVerifier).toBeTruthy();

      // O verificador do PKCE existe só no cookie: na URL vai o hash dele.
      expect(redirectTargetOf(response).toString()).not.toContain(
        handshake.codeVerifier,
      );
    });

    test("Leva o destino pós-login junto, se for caminho do site", async () => {
      if (!isConfigured) return;

      const response = await fetch(
        `${webserver.origin}/api/oauth/google?next=%2Feventos%2Fabc`,
        { headers: orchestrator.headersFromUniqueIp(), redirect: "manual" },
      );

      const handshake = JSON.parse(
        Buffer.from(handshakeCookieOf(response).value, "base64url").toString(
          "utf8",
        ),
      );

      expect(handshake.returnPath).toBe("/eventos/abc");
    });

    test("Destino de fora do site não passa", async () => {
      if (!isConfigured) return;

      const response = await fetch(
        `${webserver.origin}/api/oauth/google?next=%2F%2Foutro.site`,
        { headers: orchestrator.headersFromUniqueIp(), redirect: "manual" },
      );

      const handshake = JSON.parse(
        Buffer.from(handshakeCookieOf(response).value, "base64url").toString(
          "utf8",
        ),
      );

      // `//outro.site` é lido pelo navegador como outro domínio: viraria um
      // redirecionamento aberto na volta.
      expect(handshake.returnPath).toBe("/eventos");
    });

    test("Sem as credenciais configuradas, volta ao login com recado", async () => {
      if (isConfigured) return;

      const response = await fetch(`${webserver.origin}/api/oauth/google`, {
        headers: orchestrator.headersFromUniqueIp(),
        redirect: "manual",
      });

      expect(response.status).toBe(302);
      expect(redirectTargetOf(response).pathname).toBe("/entrar");
      expect(redirectTargetOf(response).searchParams.get("erro_google")).toBe(
        "indisponivel",
      );
    });

    test("Método que não é GET não passa", async () => {
      const response = await fetch(`${webserver.origin}/api/oauth/google`, {
        method: "POST",
        headers: orchestrator.headersFromUniqueIp(),
        redirect: "manual",
      });

      expect(response.status).toBe(405);
    });
  });
});

describe("GET /api/oauth/google/callback", () => {
  describe("Anonymous user", () => {
    test("Sem o cookie do handshake, volta ao login sem abrir sessão", async () => {
      const response = await fetch(
        `${webserver.origin}/api/oauth/google/callback?code=qualquer&state=qualquer`,
        { headers: orchestrator.headersFromUniqueIp(), redirect: "manual" },
      );

      expect(response.status).toBe(302);
      expect(redirectTargetOf(response).searchParams.get("erro_google")).toBe(
        "expirado",
      );
      expect(response.headers.get("set-cookie")).not.toContain("session_id");
    });

    test("Com state que não confere, volta ao login sem abrir sessão", async () => {
      if (!isConfigured) return;

      // Um handshake de verdade, começado pela rota de ida.
      const startResponse = await fetch(
        `${webserver.origin}/api/oauth/google`,
        { headers: orchestrator.headersFromUniqueIp(), redirect: "manual" },
      );

      const handshakeCookie = handshakeCookieOf(startResponse);

      const response = await fetch(
        `${webserver.origin}/api/oauth/google/callback?code=qualquer&state=state-de-outra-pessoa`,
        {
          headers: orchestrator.headersFromUniqueIp({
            cookie: `google_oauth=${handshakeCookie.value}`,
          }),
          redirect: "manual",
        },
      );

      // É esta conferência que impede alguém de fazer o navegador de outra
      // pessoa terminar um fluxo que ela não começou.
      expect(response.status).toBe(302);
      expect(redirectTargetOf(response).searchParams.get("erro_google")).toBe(
        "expirado",
      );
      expect(response.headers.get("set-cookie")).not.toContain("session_id");
    });

    test("Quando a pessoa desiste no Google, volta com o recado certo", async () => {
      const response = await fetch(
        `${webserver.origin}/api/oauth/google/callback?error=access_denied`,
        { headers: orchestrator.headersFromUniqueIp(), redirect: "manual" },
      );

      expect(response.status).toBe(302);
      expect(redirectTargetOf(response).pathname).toBe("/entrar");
      expect(redirectTargetOf(response).searchParams.get("erro_google")).toBe(
        "recusado",
      );
    });

    test("Toda saída de erro queima o cookie do handshake", async () => {
      const response = await fetch(
        `${webserver.origin}/api/oauth/google/callback?error=access_denied`,
        { headers: orchestrator.headersFromUniqueIp(), redirect: "manual" },
      );

      const handshakeCookie = handshakeCookieOf(response);

      expect(handshakeCookie.value).toBe("");
      expect(handshakeCookie.maxAge).toBeLessThan(0);
    });
  });
});
