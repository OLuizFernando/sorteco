import setCookieParser from "set-cookie-parser";
import orchestrator from "tests/orchestrator";
import webserver from "infra/webserver";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

describe("Host signs in with a magic link", () => {
  test("From asking for the link to having a name", async () => {
    const email = "fluxo.completo@example.com";

    // 1. A tela de entrar existe.
    const signInPage = await fetch(`${webserver.origin}/entrar`, {
      headers: orchestrator.headersFromUniqueIp(),
    });
    expect(signInPage.status).toBe(200);
    expect(await signInPage.text()).toContain("Entrar com o Google");

    // 2. Pede o link.
    const askResponse = await fetch(`${webserver.origin}/api/login-tokens`, {
      method: "POST",
      headers: orchestrator.headersFromUniqueIp({
        "Content-Type": "application/json",
      }),
      body: JSON.stringify({ email }),
    });
    expect(askResponse.status).toBe(202);

    const sentEmail = await orchestrator.waitForEmailTo(email);
    const token = orchestrator.extractLoginToken(sentEmail.text!)!;

    // 3. Abrir o link (ou um leitor de e-mail que o pré-carrega) não gasta o
    //    token: a página só mostra o botão "Entrar".
    const confirmPage = await fetch(
      `${webserver.origin}/entrar/confirmar?token=${token}`,
      { headers: orchestrator.headersFromUniqueIp() },
    );
    expect(confirmPage.status).toBe(200);
    expect(await confirmPage.text()).toContain("Entrar");

    // 4. O clique no botão consome.
    const consumeResponse = await fetch(
      `${webserver.origin}/api/sessions/magic-link`,
      {
        method: "POST",
        headers: orchestrator.headersFromUniqueIp({
          "Content-Type": "application/json",
        }),
        body: JSON.stringify({ token }),
      },
    );
    expect(consumeResponse.status).toBe(201);
    expect(await consumeResponse.json()).toEqual({ needs_name: true });

    const cookie = `session_id=${
      setCookieParser(consumeResponse.headers.get("set-cookie") ?? "", {
        map: true,
      }).session_id.value
    }`;

    // 5. A tela do nome abre para quem tem sessão.
    const welcomePage = await fetch(`${webserver.origin}/boas-vindas`, {
      headers: orchestrator.headersFromUniqueIp({ cookie }),
      redirect: "manual",
    });
    expect(welcomePage.status).toBe(200);
    expect(await welcomePage.text()).toContain("Como você se chama?");

    // 6. Salva o nome.
    const patchResponse = await fetch(`${webserver.origin}/api/user`, {
      method: "PATCH",
      headers: orchestrator.headersFromUniqueIp({
        "Content-Type": "application/json",
        cookie,
      }),
      body: JSON.stringify({ name: "Helena Prado" }),
    });
    expect(patchResponse.status).toBe(200);

    const userResponse = await fetch(`${webserver.origin}/api/user`, {
      headers: orchestrator.headersFromUniqueIp({ cookie }),
    });
    expect((await userResponse.json()).name).toBe("Helena Prado");
  });

  test("The welcome page sends visitors without a session to sign in", async () => {
    const response = await fetch(`${webserver.origin}/boas-vindas`, {
      headers: orchestrator.headersFromUniqueIp(),
      redirect: "manual",
    });

    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toContain("/entrar");
  });
});
