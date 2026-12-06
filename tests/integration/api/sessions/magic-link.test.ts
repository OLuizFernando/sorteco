import setCookieParser from "set-cookie-parser";
import orchestrator from "tests/orchestrator";
import webserver from "infra/webserver";
import postgres from "infra/postgres";
import loginToken from "models/loginToken";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

async function consume(token: string) {
  return await fetch(`${webserver.origin}/api/sessions/magic-link`, {
    method: "POST",
    headers: orchestrator.headersFromUniqueIp({
      "Content-Type": "application/json",
    }),
    body: JSON.stringify({ token }),
  });
}

describe("POST /api/sessions/magic-link", () => {
  describe("Anonymous user", () => {
    test("With a valid token for a new account", async () => {
      const { token } = await loginToken.create("primeira.vez@example.com");

      const response = await consume(token);

      expect(response.status).toBe(201);
      expect(await response.json()).toEqual({ needs_name: true });

      const parsedSetCookie = setCookieParser(
        response.headers.get("set-cookie") ?? "",
        { map: true },
      );

      expect(parsedSetCookie.session_id.value).toMatch(/^[0-9a-f]{96}$/);
      expect(parsedSetCookie.session_id.httpOnly).toBe(true);

      const userResponse = await fetch(`${webserver.origin}/api/user`, {
        headers: orchestrator.headersFromUniqueIp({
          cookie: `session_id=${parsedSetCookie.session_id.value}`,
        }),
      });

      expect(userResponse.status).toBe(200);
      expect((await userResponse.json()).email).toBe(
        "primeira.vez@example.com",
      );
    });

    test("With a valid token for an account that has a name", async () => {
      await orchestrator.createUser({
        email: "com.nome@example.com",
        name: "Carla Dias",
      });
      const { token } = await loginToken.create("com.nome@example.com");

      const response = await consume(token);

      expect(response.status).toBe(201);
      expect(await response.json()).toEqual({ needs_name: false });
    });

    test("With a token that was already used", async () => {
      const { token } = await loginToken.create("duas.vezes@example.com");

      expect((await consume(token)).status).toBe(201);

      const response = await consume(token);

      expect(response.status).toBe(401);
      expect((await response.json()).message).toBe(
        "Este link expirou ou já foi usado.",
      );
    });

    test("With an expired token", async () => {
      const { token } = await loginToken.create("atrasada@example.com");

      await postgres.query({
        text: "UPDATE login_tokens SET expires_at = now() - interval '1 second' WHERE email = $1;",
        values: ["atrasada@example.com"],
      });

      const response = await consume(token);

      expect(response.status).toBe(401);
    });

    test("With an unknown token", async () => {
      const response = await consume("token-que-nao-existe");

      expect(response.status).toBe(401);
    });

    test("Two simultaneous uses of the same token", async () => {
      const { token } = await loginToken.create("corrida@example.com");

      const statuses = (
        await Promise.all([consume(token), consume(token)])
      ).map((response) => response.status);

      expect(statuses.sort()).toEqual([201, 401]);
    });
  });
});
