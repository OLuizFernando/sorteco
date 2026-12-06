import orchestrator from "tests/orchestrator";
import webserver from "infra/webserver";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

describe("GET /api/events", () => {
  describe("Anonymous user", () => {
    test("Without a session", async () => {
      const response = await fetch(`${webserver.origin}/api/events`, {
        headers: orchestrator.headersFromUniqueIp(),
      });

      expect(response.status).toBe(403);
    });
  });

  describe("Default user", () => {
    test("Lists only the user's own events, with archived computed", async () => {
      const { user: host, cookie } = await orchestrator.createUserWithSession();
      const { user: otherHost } = await orchestrator.createUserWithSession();

      const upcoming = await orchestrator.createEvent(host.id, {
        name: "Próximo",
      });
      const past = await orchestrator.createEvent(host.id, { name: "Passado" });
      await orchestrator.moveEventDate(past.id, "2020-12-20");
      await orchestrator.createEvent(otherHost.id, { name: "De outra pessoa" });

      const response = await fetch(`${webserver.origin}/api/events`, {
        headers: orchestrator.headersFromUniqueIp({ cookie }),
      });

      expect(response.status).toBe(200);

      const body = await response.json();

      expect(body).toHaveLength(2);
      expect(body.map((item: { name: string }) => item.name).sort()).toEqual([
        "Passado",
        "Próximo",
      ]);
      expect(
        body.find((item: { id: string }) => item.id === upcoming.id).archived,
      ).toBe(false);
      expect(
        body.find((item: { id: string }) => item.id === past.id).archived,
      ).toBe(true);
    });
  });
});
