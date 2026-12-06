import orchestrator from "tests/orchestrator";
import webserver from "infra/webserver";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

async function requestLoginLink(email: unknown) {
  return await fetch(`${webserver.origin}/api/login-tokens`, {
    method: "POST",
    headers: orchestrator.headersFromUniqueIp({
      "Content-Type": "application/json",
    }),
    body: JSON.stringify({ email }),
  });
}

describe("POST /api/login-tokens", () => {
  describe("Anonymous user", () => {
    test("With a valid e-mail of someone without an account", async () => {
      const response = await requestLoginLink("nova.anfitria@example.com");

      expect(response.status).toBe(202);
      expect(await response.json()).toEqual({});

      const sentEmail = await orchestrator.waitForEmailTo(
        "nova.anfitria@example.com",
      );

      expect(sentEmail.subject).toBe("Seu link para entrar no Sorteco");
      expect(sentEmail.text).toContain(
        "Psiu! Aqui está o seu link para entrar no Sorteco:",
      );
      expect(sentEmail.text).toContain(
        "Ele vale por 15 minutos e só funciona uma vez.",
      );
      expect(sentEmail.text).toContain(
        `${webserver.origin}/entrar/confirmar?token=`,
      );
      expect(orchestrator.extractLoginToken(sentEmail.text!)).toMatch(
        /^[A-Za-z0-9_-]{43}$/,
      );
    });

    test("With an e-mail that already has an account", async () => {
      await orchestrator.createUser({ email: "ja.tem@example.com" });

      const response = await requestLoginLink("Ja.Tem@example.com");

      expect(response.status).toBe(202);
      expect(await response.json()).toEqual({});

      const sentEmail = await orchestrator.waitForEmailTo("ja.tem@example.com");
      expect(orchestrator.extractLoginToken(sentEmail.text!)).not.toBeNull();
    });

    test("With an invalid e-mail", async () => {
      const response = await requestLoginLink("nao-e-email");

      expect(response.status).toBe(400);
      expect((await response.json()).name).toBe("ValidationError");
    });

    test("Fourth request for the same e-mail within 15 minutes", async () => {
      const email = "insistente@example.com";

      for (let attempt = 1; attempt <= 3; attempt++) {
        expect((await requestLoginLink(email)).status).toBe(202);
      }

      const response = await requestLoginLink(email);

      expect(response.status).toBe(429);
      expect((await response.json()).name).toBe("TooManyRequestsError");
    });
  });
});
