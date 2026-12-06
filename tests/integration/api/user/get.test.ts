import setCookieParser from "set-cookie-parser";
import orchestrator from "tests/orchestrator";
import webserver from "infra/webserver";
import postgres from "infra/postgres";
import session from "models/session";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

describe("GET /api/user", () => {
  describe("Default user", () => {
    test("With a valid session", async () => {
      const { user: host, cookie } = await orchestrator.createUserWithSession({
        name: "Marina Alencar",
        email: "anfitria@example.com",
      });

      const response = await fetch(`${webserver.origin}/api/user`, {
        headers: orchestrator.headersFromUniqueIp({ cookie }),
      });

      expect(response.status).toBe(200);

      // Sem `features` nem `google_sub`: a tela nunca precisa deles.
      expect(await response.json()).toEqual({
        id: host.id,
        name: "Marina Alencar",
        email: "anfitria@example.com",
        created_at: host.created_at.toISOString(),
        updated_at: expect.any(String),
      });
    });

    test("Renews the session on every request", async () => {
      const { session: createdSession, cookie } =
        await orchestrator.createUserWithSession();

      const response = await fetch(`${webserver.origin}/api/user`, {
        headers: orchestrator.headersFromUniqueIp({ cookie }),
      });

      expect(response.status).toBe(200);

      const parsedSetCookie = setCookieParser(
        response.headers.get("set-cookie") ?? "",
        { map: true },
      );

      expect(parsedSetCookie.session_id.value).toBe(createdSession.token);
      expect(parsedSetCookie.session_id.maxAge).toBe(
        session.EXPIRATION_IN_MILLISECONDS / 1000,
      );
    });

    test("With an expired session", async () => {
      const { session: createdSession, cookie } =
        await orchestrator.createUserWithSession();

      await postgres.query({
        text: "UPDATE sessions SET expires_at = now() - interval '1 minute' WHERE id = $1;",
        values: [createdSession.id],
      });

      const response = await fetch(`${webserver.origin}/api/user`, {
        headers: orchestrator.headersFromUniqueIp({ cookie }),
      });

      expect(response.status).toBe(401);
      expect((await response.json()).name).toBe("UnauthorizedError");

      const parsedSetCookie = setCookieParser(
        response.headers.get("set-cookie") ?? "",
        { map: true },
      );

      expect(parsedSetCookie.session_id.value).toBe("invalid");
      expect(parsedSetCookie.session_id.maxAge).toBe(-1);
    });
  });

  describe("Anonymous user", () => {
    test("Without a session", async () => {
      const response = await fetch(`${webserver.origin}/api/user`, {
        headers: orchestrator.headersFromUniqueIp(),
      });

      expect(response.status).toBe(403);
      expect((await response.json()).name).toBe("ForbiddenError");
    });
  });
});
