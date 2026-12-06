import orchestrator from "tests/orchestrator";
import webserver from "infra/webserver";
import event from "models/event";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

async function openLink(accessToken: string) {
  return await fetch(`${webserver.origin}/api/p/${accessToken}`, {
    headers: orchestrator.headersFromUniqueIp(),
  });
}

describe("GET /api/p/[accessToken]", () => {
  test("With a valid link", async () => {
    const { createdEvent, participants } =
      await orchestrator.createEventWithParticipants(["Ana", "Bruno"]);

    const response = await openLink(createdEvent.access_token);

    expect(response.status).toBe(200);

    const body = await response.json();

    expect(body.event).toEqual({
      id: createdEvent.id,
      name: createdEvent.name,
      exchange_date: createdEvent.exchange_date,
      budget_min_cents: null,
      budget_max_cents: null,
      location: null,
      description: null,
      drawn: false,
      archived: false,
      december: createdEvent.exchange_date.slice(5, 7) === "12",
    });

    expect(body.participants).toEqual(
      participants.map((item) => ({
        id: item.id,
        name: item.name,
        is_host: item.is_host,
        shirt_size: null,
        pants_size: null,
        shoe_size: null,
        notes: null,
        interests: [],
        custom_interests: [],
      })),
    );

    const serialized = JSON.stringify(body);

    expect(serialized).not.toContain(createdEvent.access_token);
    expect(serialized).not.toContain("owner_user_id");
    expect(serialized).not.toContain("receiver");
    expect(serialized).not.toContain("revealed");
  });

  test("After the draw, only the flag tells it happened", async () => {
    const { createdEvent, user: host } =
      await orchestrator.createEventWithParticipants();
    await orchestrator.runDraw(createdEvent.id, host.id);

    const body = await (await openLink(createdEvent.access_token)).json();

    expect(body.event.drawn).toBe(true);
    expect(JSON.stringify(body)).not.toContain("receiver");
  });

  test("December exchange date is flagged", async () => {
    const { createdEvent, user: host } =
      await orchestrator.createEventWithParticipants();
    await orchestrator.moveEventDate(createdEvent.id, "2099-12-20");

    const body = await (await openLink(createdEvent.access_token)).json();

    expect(body.event.december).toBe(true);

    await orchestrator.moveEventDate(createdEvent.id, "2099-11-20");
    const later = await (await openLink(createdEvent.access_token)).json();
    expect(later.event.december).toBe(false);
    expect(host).toBeDefined();
  });

  test("The old link stops working after a new one is generated", async () => {
    const { createdEvent, user: host } =
      await orchestrator.createEventWithParticipants();
    const newToken = await event.rotateAccessToken(createdEvent.id, host.id);

    const oldResponse = await openLink(createdEvent.access_token);

    expect(oldResponse.status).toBe(404);
    expect((await oldResponse.json()).message).toBe(
      "Este link não existe mais. Peça o link novo para quem organizou.",
    );

    expect((await openLink(newToken)).status).toBe(200);
  });

  test("An unknown link", async () => {
    expect((await openLink("nao-existe")).status).toBe(404);
  });
});
