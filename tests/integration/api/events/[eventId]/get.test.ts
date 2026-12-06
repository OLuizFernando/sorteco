import orchestrator from "tests/orchestrator";
import webserver from "infra/webserver";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

describe("GET /api/events/[eventId]", () => {
  test("Anonymous user gets 403", async () => {
    const { user: host } = await orchestrator.createUserWithSession();
    const createdEvent = await orchestrator.createEvent(host.id);

    const response = await fetch(
      `${webserver.origin}/api/events/${createdEvent.id}`,
      { headers: orchestrator.headersFromUniqueIp() },
    );

    expect(response.status).toBe(403);
  });

  test("Owner gets the event", async () => {
    const { user: host, cookie } = await orchestrator.createUserWithSession();
    const createdEvent = await orchestrator.createEvent(host.id, {
      name: "Turma do vôlei",
    });

    const response = await fetch(
      `${webserver.origin}/api/events/${createdEvent.id}`,
      { headers: orchestrator.headersFromUniqueIp({ cookie }) },
    );

    expect(response.status).toBe(200);

    const body = await response.json();

    expect(body.name).toBe("Turma do vôlei");
    expect(body.access_token).toBe(createdEvent.access_token);
  });

  test("Another user's event is 404, as if it did not exist", async () => {
    const { user: owner } = await orchestrator.createUserWithSession();
    const { cookie } = await orchestrator.createUserWithSession();
    const createdEvent = await orchestrator.createEvent(owner.id);

    const response = await fetch(
      `${webserver.origin}/api/events/${createdEvent.id}`,
      { headers: orchestrator.headersFromUniqueIp({ cookie }) },
    );

    expect(response.status).toBe(404);
  });

  test("A malformed id is 404", async () => {
    const { cookie } = await orchestrator.createUserWithSession();

    const response = await fetch(`${webserver.origin}/api/events/nao-e-uuid`, {
      headers: orchestrator.headersFromUniqueIp({ cookie }),
    });

    expect(response.status).toBe(404);
  });
});
