import orchestrator from "tests/orchestrator";
import webserver from "infra/webserver";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

describe("GET /api/status", () => {
  describe("Anonymous user", () => {
    test("Retrieving current system status", async () => {
      const response = await fetch(`${webserver.origin}/api/status`, {
        headers: orchestrator.headersFromUniqueIp(),
      });

      expect(response.status).toBe(200);

      const responseBody = await response.json();

      expect(new Date(responseBody.updated_at).toISOString()).toBe(
        responseBody.updated_at,
      );

      const { postgres } = responseBody.dependencies;

      expect(postgres.max_connections).toBe(100);
      expect(postgres.opened_connections).toBe(1);
      expect(postgres.version).toBeUndefined();
    });
  });
});
