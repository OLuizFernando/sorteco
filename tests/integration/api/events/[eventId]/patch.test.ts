import orchestrator from "tests/orchestrator";
import webserver from "infra/webserver";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

async function patchEvent(eventId: string, body: unknown, cookie?: string) {
  return await fetch(`${webserver.origin}/api/events/${eventId}`, {
    method: "PATCH",
    headers: orchestrator.headersFromUniqueIp({
      "Content-Type": "application/json",
      ...(cookie ? { cookie } : {}),
    }),
    body: JSON.stringify(body),
  });
}

describe("PATCH /api/events/[eventId]", () => {
  test("Anonymous user gets 403", async () => {
    const { user: host } = await orchestrator.createUserWithSession();
    const createdEvent = await orchestrator.createEvent(host.id);

    const response = await patchEvent(createdEvent.id, { name: "X" });

    expect(response.status).toBe(403);
  });

  test("Owner updates whitelisted fields; extra fields are ignored", async () => {
    const { user: host, cookie } = await orchestrator.createUserWithSession();
    const createdEvent = await orchestrator.createEvent(host.id);

    const response = await patchEvent(
      createdEvent.id,
      {
        name: "Novo nome",
        location: "Escritório",
        budget_max_cents: 8000,
        drawn_at: "2026-01-01T00:00:00Z",
        access_token: "trocado",
      },
      cookie,
    );

    expect(response.status).toBe(200);

    const body = await response.json();

    expect(body.name).toBe("Novo nome");
    expect(body.location).toBe("Escritório");
    expect(body.budget_max_cents).toBe(8000);
    expect(body.drawn_at).toBeNull();
    expect(body.access_token).toBe(createdEvent.access_token);
    expect(body.exchange_date).toBe(createdEvent.exchange_date);
  });

  test("Clearing an optional field with null", async () => {
    const { user: host, cookie } = await orchestrator.createUserWithSession();
    const createdEvent = await orchestrator.createEvent(host.id, {
      location: "Praia",
    });

    const response = await patchEvent(
      createdEvent.id,
      { location: null },
      cookie,
    );

    expect(response.status).toBe(200);
    expect((await response.json()).location).toBeNull();
  });

  test("Archived event cannot be changed", async () => {
    const { user: host, cookie } = await orchestrator.createUserWithSession();
    const createdEvent = await orchestrator.createEvent(host.id);
    await orchestrator.moveEventDate(createdEvent.id, "2020-12-20");

    const response = await patchEvent(
      createdEvent.id,
      { name: "Tarde demais" },
      cookie,
    );

    expect(response.status).toBe(400);
  });

  test("Budget max below the stored budget min is rejected", async () => {
    const { user: host, cookie } = await orchestrator.createUserWithSession();
    const createdEvent = await orchestrator.createEvent(host.id, {
      budget_min_cents: 5000,
    });

    const response = await patchEvent(
      createdEvent.id,
      { budget_max_cents: 1000 },
      cookie,
    );

    expect(response.status).toBe(400);
  });

  test("Another user's event is 404", async () => {
    const { user: owner } = await orchestrator.createUserWithSession();
    const { cookie } = await orchestrator.createUserWithSession();
    const createdEvent = await orchestrator.createEvent(owner.id);

    const response = await patchEvent(
      createdEvent.id,
      { name: "Invasão" },
      cookie,
    );

    expect(response.status).toBe(404);
  });
});
