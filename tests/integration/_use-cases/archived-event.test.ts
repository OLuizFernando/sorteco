import orchestrator from "tests/orchestrator";
import webserver from "infra/webserver";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

async function call(
  method: string,
  path: string,
  cookie: string,
  body?: unknown,
) {
  return await fetch(`${webserver.origin}${path}`, {
    method,
    headers: orchestrator.headersFromUniqueIp({
      "Content-Type": "application/json",
      cookie,
    }),
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

// Evento arquivado é modo leitura também no servidor, não só na tela.
describe("Archived event is read-only for the host", () => {
  async function archivedEvent({ drawn }: { drawn: boolean }) {
    const setup = await orchestrator.createEventWithParticipants([
      "Ana",
      "Bruno",
    ]);
    if (drawn) {
      await orchestrator.runDraw(setup.createdEvent.id, setup.user.id);
    }
    await orchestrator.moveEventDate(
      setup.createdEvent.id,
      orchestrator.dateFromToday(-1),
    );
    return setup;
  }

  test("Undoing the draw keeps the pairs", async () => {
    const { cookie, createdEvent, participants } = await archivedEvent({
      drawn: true,
    });
    const base = `/api/events/${createdEvent.id}`;

    const response = await call("DELETE", `${base}/draw`, cookie);
    expect(response.status).toBe(400);

    const giver = participants[1];
    expect(await orchestrator.receiverOf(giver.id)).toBeTruthy();
  });

  test("Adding, renaming and removing people are refused", async () => {
    const { cookie, createdEvent, participants } = await archivedEvent({
      drawn: false,
    });
    const base = `/api/events/${createdEvent.id}/participants`;
    const ana = participants.find((item) => item.name === "Ana")!;

    const added = await call("POST", base, cookie, { names: ["Caio"] });
    const renamed = await call("PATCH", `${base}/${ana.id}`, cookie, {
      name: "Ana Souza",
    });
    const removed = await call("DELETE", `${base}/${ana.id}`, cookie);

    expect([added.status, renamed.status, removed.status]).toEqual([
      400, 400, 400,
    ]);
    expect((await added.json()).message).toBe(
      "Este evento já aconteceu e não pode mais ser alterado.",
    );
  });

  test("Generating a new link is refused", async () => {
    const { cookie, createdEvent } = await archivedEvent({ drawn: false });

    const response = await call(
      "POST",
      `/api/events/${createdEvent.id}/access-token`,
      cookie,
    );

    expect(response.status).toBe(400);
  });

  test("Deleting the event is still allowed", async () => {
    const { cookie, createdEvent } = await archivedEvent({ drawn: false });

    const response = await call(
      "DELETE",
      `/api/events/${createdEvent.id}`,
      cookie,
    );

    expect(response.status).toBe(200);
  });
});
