import setCookieParser from "set-cookie-parser";
import orchestrator from "tests/orchestrator";
import webserver from "infra/webserver";
import postgres from "infra/postgres";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

describe("DELETE /api/sessions", () => {
  describe("Default user", () => {
    test("Signing out", async () => {
      const { session: createdSession, cookie } =
        await orchestrator.createUserWithSession();

      const response = await fetch(`${webserver.origin}/api/sessions`, {
        method: "DELETE",
        headers: orchestrator.headersFromUniqueIp({ cookie }),
      });

      expect(response.status).toBe(200);

      const parsedSetCookie = setCookieParser(
        response.headers.get("set-cookie") ?? "",
        { map: true },
      );

      expect(parsedSetCookie.session_id.maxAge).toBe(-1);

      const stored = await postgres.query({
        text: "SELECT expires_at < now() AS expired FROM sessions WHERE id = $1;",
        values: [createdSession.id],
      });

      expect(stored.rows[0].expired).toBe(true);

      const afterSignOut = await fetch(`${webserver.origin}/api/user`, {
        headers: orchestrator.headersFromUniqueIp({ cookie }),
      });

      expect(afterSignOut.status).toBe(401);
    });
  });

  describe("Anonymous user", () => {
    test("Without a session", async () => {
      const response = await fetch(`${webserver.origin}/api/sessions`, {
        method: "DELETE",
        headers: orchestrator.headersFromUniqueIp(),
      });

      expect(response.status).toBe(403);
    });
  });
});
