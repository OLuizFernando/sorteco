import orchestrator from "tests/orchestrator";
import webserver from "infra/webserver";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

describe("DELETE /api/events/[eventId]", () => {
  test("Anonymous user gets 403", async () => {
    const { user: host } = await orchestrator.createUserWithSession();
    const createdEvent = await orchestrator.createEvent(host.id);

    const response = await fetch(
      `${webserver.origin}/api/events/${createdEvent.id}`,
      { method: "DELETE", headers: orchestrator.headersFromUniqueIp() },
    );

    expect(response.status).toBe(403);
  });

  test("Owner deletes the event and it leaves the list", async () => {
    const { user: host, cookie } = await orchestrator.createUserWithSession();
    const createdEvent = await orchestrator.createEvent(host.id);

    const response = await fetch(
      `${webserver.origin}/api/events/${createdEvent.id}`,
      {
        method: "DELETE",
        headers: orchestrator.headersFromUniqueIp({ cookie }),
      },
    );

    expect(response.status).toBe(200);

    const listResponse = await fetch(`${webserver.origin}/api/events`, {
      headers: orchestrator.headersFromUniqueIp({ cookie }),
    });

    expect(await listResponse.json()).toEqual([]);
  });

  test("Another user's event is 404 and stays", async () => {
    const { user: owner, cookie: ownerCookie } =
      await orchestrator.createUserWithSession();
    const { cookie } = await orchestrator.createUserWithSession();
    const createdEvent = await orchestrator.createEvent(owner.id);

    const response = await fetch(
      `${webserver.origin}/api/events/${createdEvent.id}`,
      {
        method: "DELETE",
        headers: orchestrator.headersFromUniqueIp({ cookie }),
      },
    );

    expect(response.status).toBe(404);

    const ownerView = await fetch(
      `${webserver.origin}/api/events/${createdEvent.id}`,
      { headers: orchestrator.headersFromUniqueIp({ cookie: ownerCookie }) },
    );

    expect(ownerView.status).toBe(200);
  });
});
