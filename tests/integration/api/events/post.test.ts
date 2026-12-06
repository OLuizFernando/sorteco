import orchestrator from "tests/orchestrator";
import webserver from "infra/webserver";
import postgres from "infra/postgres";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

async function createEvent(body: unknown, cookie?: string) {
  return await fetch(`${webserver.origin}/api/events`, {
    method: "POST",
    headers: orchestrator.headersFromUniqueIp({
      "Content-Type": "application/json",
      ...(cookie ? { cookie } : {}),
    }),
    body: JSON.stringify(body),
  });
}

describe("POST /api/events", () => {
  describe("Anonymous user", () => {
    test("Without a session", async () => {
      const response = await createEvent({
        name: "Firma",
        exchange_date: orchestrator.dateFromToday(10),
      });

      expect(response.status).toBe(403);
    });
  });

  describe("Default user", () => {
    test("With name and date only", async () => {
      const { cookie } = await orchestrator.createUserWithSession();
      const exchangeDate = orchestrator.dateFromToday(20);

      const response = await createEvent(
        { name: "  Amigo secreto da firma ", exchange_date: exchangeDate },
        cookie,
      );

      expect(response.status).toBe(201);

      const body = await response.json();

      expect(body).toEqual({
        id: expect.any(String),
        name: "Amigo secreto da firma",
        exchange_date: exchangeDate,
        budget_min_cents: null,
        budget_max_cents: null,
        location: null,
        description: null,
        access_token: expect.stringMatching(/^[A-Za-z0-9_-]{32}$/),
        drawn_at: null,
        archived: false,
        created_at: expect.any(String),
        updated_at: expect.any(String),
      });
    });

    test("The host joins the participants automatically", async () => {
      const { cookie } = await orchestrator.createUserWithSession({
        name: "Luiz Fernando",
      });

      const response = await createEvent(
        { name: "Com anfitrião", exchange_date: orchestrator.dateFromToday(9) },
        cookie,
      );
      const createdEvent = await response.json();

      const participantsResponse = await fetch(
        `${webserver.origin}/api/events/${createdEvent.id}/participants`,
        { headers: orchestrator.headersFromUniqueIp({ cookie }) },
      );

      expect(await participantsResponse.json()).toEqual([
        {
          id: expect.any(String),
          name: "Luiz Fernando",
          is_host: true,
          created_at: expect.any(String),
          updated_at: expect.any(String),
        },
      ]);
    });

    test("A host without a name cannot create events yet", async () => {
      const { cookie } = await orchestrator.createUserWithSession({
        name: null,
      });

      const response = await createEvent(
        { name: "Sem nome", exchange_date: orchestrator.dateFromToday(9) },
        cookie,
      );

      expect(response.status).toBe(400);
    });

    test("With every optional field", async () => {
      const { cookie } = await orchestrator.createUserWithSession();

      const response = await createEvent(
        {
          name: "Família",
          exchange_date: orchestrator.dateFromToday(5),
          budget_min_cents: 5000,
          budget_max_cents: 10000,
          location: "Casa da vó",
          description: "Levar sobremesa.",
        },
        cookie,
      );

      expect(response.status).toBe(201);

      const body = await response.json();

      expect(body.budget_min_cents).toBe(5000);
      expect(body.budget_max_cents).toBe(10000);
      expect(body.location).toBe("Casa da vó");
      expect(body.description).toBe("Levar sobremesa.");
    });

    test("Without a date", async () => {
      const { cookie } = await orchestrator.createUserWithSession();

      const response = await createEvent({ name: "Sem data" }, cookie);

      expect(response.status).toBe(400);
    });

    test("With a date in the past", async () => {
      const { cookie } = await orchestrator.createUserWithSession();

      const response = await createEvent(
        { name: "Atrasado", exchange_date: orchestrator.dateFromToday(-1) },
        cookie,
      );

      expect(response.status).toBe(400);
    });

    test("Without a name", async () => {
      const { cookie } = await orchestrator.createUserWithSession();

      const response = await createEvent(
        { name: " ", exchange_date: orchestrator.dateFromToday(3) },
        cookie,
      );

      expect(response.status).toBe(400);
    });

    test("With budget max lower than budget min", async () => {
      const { cookie } = await orchestrator.createUserWithSession();

      const response = await createEvent(
        {
          name: "Orçamento invertido",
          exchange_date: orchestrator.dateFromToday(3),
          budget_min_cents: 10000,
          budget_max_cents: 5000,
        },
        cookie,
      );

      expect(response.status).toBe(400);
    });
  });

  describe("Host with a long account name", () => {
    // Contas antigas (ou nomes vindos do Google) podem passar do limite de
    // nome de participante; criar o evento não pode travar por isso.
    test("The host enters the list with the name shortened", async () => {
      const longName = `Maria ${"de Souza ".repeat(10)}`.trim();
      const { cookie, user } = await orchestrator.createUserWithSession({
        name: "Maria",
      });
      await postgres.query({
        text: "UPDATE users SET name = $2 WHERE id = $1;",
        values: [user.id, longName],
      });

      const response = await createEvent(
        { name: "Família", exchange_date: orchestrator.dateFromToday(10) },
        cookie,
      );

      expect(response.status).toBe(201);
      const created = await response.json();
      const listResponse = await fetch(
        `${webserver.origin}/api/events/${created.id}/participants`,
        { headers: orchestrator.headersFromUniqueIp({ cookie }) },
      );
      const [host] = await listResponse.json();
      expect(host.is_host).toBe(true);
      expect(host.name.length).toBeLessThanOrEqual(60);
      expect(longName.startsWith(host.name)).toBe(true);
    });
  });
});
