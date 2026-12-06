import orchestrator from "tests/orchestrator";
import webserver from "infra/webserver";
import user from "models/user";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

async function patchUser(body: unknown, cookie?: string) {
  return await fetch(`${webserver.origin}/api/user`, {
    method: "PATCH",
    headers: orchestrator.headersFromUniqueIp({
      "Content-Type": "application/json",
      ...(cookie ? { cookie } : {}),
    }),
    body: JSON.stringify(body),
  });
}

describe("PATCH /api/user", () => {
  describe("Anonymous user", () => {
    test("Without a session", async () => {
      const response = await patchUser({ name: "Ninguém" });

      expect(response.status).toBe(403);
    });
  });

  describe("Default user", () => {
    test("With a valid name", async () => {
      const { user: host, cookie } = await orchestrator.createUserWithSession({
        name: null,
      });

      const response = await patchUser({ name: "  Luiz   Fernando " }, cookie);

      expect(response.status).toBe(200);

      const responseBody = await response.json();

      expect(responseBody.name).toBe("Luiz Fernando");
      expect(responseBody.features).toBeUndefined();
      expect((await user.findOneById(host.id)).name).toBe("Luiz Fernando");
    });

    test("Extra fields are ignored", async () => {
      const { user: host, cookie } = await orchestrator.createUserWithSession({
        email: "fixo@example.com",
      });

      const response = await patchUser(
        { name: "Ana", email: "outro@example.com", features: [] },
        cookie,
      );

      expect(response.status).toBe(200);

      const stored = await user.findOneById(host.id);

      expect(stored.email).toBe("fixo@example.com");
      expect(stored.features.length).toBeGreaterThan(0);
    });

    test("With an empty name", async () => {
      const { cookie } = await orchestrator.createUserWithSession();

      const response = await patchUser({ name: "   " }, cookie);

      expect(response.status).toBe(400);
    });

    // O nome da conta vira o nome do anfitrião na lista de cada evento, que
    // tem o limite dos participantes.
    test("With a name longer than 60 characters", async () => {
      const { cookie } = await orchestrator.createUserWithSession();

      const response = await patchUser({ name: "a".repeat(61) }, cookie);

      expect(response.status).toBe(400);
    });
  });
});
