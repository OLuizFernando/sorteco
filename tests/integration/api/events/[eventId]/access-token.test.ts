import orchestrator from "tests/orchestrator";
import webserver from "infra/webserver";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

async function rotate(eventId: string, cookie?: string) {
  return await fetch(`${webserver.origin}/api/events/${eventId}/access-token`, {
    method: "POST",
    headers: orchestrator.headersFromUniqueIp(cookie ? { cookie } : {}),
  });
}

describe("POST /api/events/[eventId]/access-token", () => {
  test("Anonymous user gets 403", async () => {
    const { user: host } = await orchestrator.createUserWithSession();
    const createdEvent = await orchestrator.createEvent(host.id);

    expect((await rotate(createdEvent.id)).status).toBe(403);
  });

  test("Owner gets a new link token", async () => {
    const { user: host, cookie } = await orchestrator.createUserWithSession();
    const createdEvent = await orchestrator.createEvent(host.id);

    const response = await rotate(createdEvent.id, cookie);

    expect(response.status).toBe(200);

    const body = await response.json();

    expect(body.access_token).toMatch(/^[A-Za-z0-9_-]{32}$/);
    expect(body.access_token).not.toBe(createdEvent.access_token);
  });

  test("Another user's event is 404", async () => {
    const { user: owner } = await orchestrator.createUserWithSession();
    const { cookie } = await orchestrator.createUserWithSession();
    const createdEvent = await orchestrator.createEvent(owner.id);

    expect((await rotate(createdEvent.id, cookie)).status).toBe(404);
  });
});
