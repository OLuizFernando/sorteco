import orchestrator from "tests/orchestrator";
import webserver from "infra/webserver";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

const LIMIT_PER_HOUR = 120;

// Todas as rotas de escrita do anfitrião contam no mesmo balde por conta:
// um script com a sessão de alguém não martela o banco sem limite.
describe("Host write routes share a rate limit", () => {
  test("Past the limit the host gets 429, on any write route", async () => {
    const { cookie, createdEvent, participants } =
      await orchestrator.createEventWithParticipants(["Ana", "Bruno"]);
    const headers = orchestrator.headersFromUniqueIp({
      "Content-Type": "application/json",
      cookie,
    });
    const eventUrl = `${webserver.origin}/api/events/${createdEvent.id}`;

    for (let index = 0; index < LIMIT_PER_HOUR; index++) {
      const response = await fetch(eventUrl, {
        method: "PATCH",
        headers,
        body: JSON.stringify({ name: `Firma ${index}` }),
      });
      expect(response.status).toBe(200);
    }

    const overEvent = await fetch(eventUrl, {
      method: "PATCH",
      headers,
      body: JSON.stringify({ name: "Firma" }),
    });
    const overParticipant = await fetch(
      `${eventUrl}/participants/${participants[1].id}`,
      { method: "PATCH", headers, body: JSON.stringify({ name: "Ana S." }) },
    );

    expect(overEvent.status).toBe(429);
    expect(overParticipant.status).toBe(429);

    // Ler continua liberado.
    const read = await fetch(eventUrl, { headers });
    expect(read.status).toBe(200);
  });
});
