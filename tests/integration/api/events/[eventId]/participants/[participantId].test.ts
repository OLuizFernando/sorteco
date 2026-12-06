import orchestrator from "tests/orchestrator";
import webserver from "infra/webserver";
import participant from "models/participant";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

async function setup() {
  const session = await orchestrator.createUserWithSession({ name: "Luiz" });
  const createdEvent = await orchestrator.createEvent(session.user.id);
  const [ana, bruno] = await orchestrator.addParticipants(
    createdEvent.id,
    session.user.id,
    ["Ana", "Bruno"],
  );
  const host = (await participant.listByEvent(createdEvent.id)).find(
    (item) => item.is_host,
  )!;
  return { ...session, createdEvent, ana, bruno, host };
}

function url(eventId: string, participantId: string) {
  return `${webserver.origin}/api/events/${eventId}/participants/${participantId}`;
}

async function rename(
  eventId: string,
  participantId: string,
  name: unknown,
  cookie?: string,
) {
  return await fetch(url(eventId, participantId), {
    method: "PATCH",
    headers: orchestrator.headersFromUniqueIp({
      "Content-Type": "application/json",
      ...(cookie ? { cookie } : {}),
    }),
    body: JSON.stringify({ name }),
  });
}

async function remove(eventId: string, participantId: string, cookie?: string) {
  return await fetch(url(eventId, participantId), {
    method: "DELETE",
    headers: orchestrator.headersFromUniqueIp(cookie ? { cookie } : {}),
  });
}

describe("/api/events/[eventId]/participants/[participantId]", () => {
  test("Anonymous user gets 403", async () => {
    const { createdEvent, ana } = await setup();

    expect((await rename(createdEvent.id, ana.id, "X")).status).toBe(403);
    expect((await remove(createdEvent.id, ana.id)).status).toBe(403);
  });

  test("Renaming", async () => {
    const { createdEvent, ana, cookie } = await setup();

    const response = await rename(createdEvent.id, ana.id, "Ana Souza", cookie);

    expect(response.status).toBe(200);
    expect((await response.json()).name).toBe("Ana Souza");
  });

  test("Renaming to a name already in use", async () => {
    const { createdEvent, ana, cookie } = await setup();

    const response = await rename(createdEvent.id, ana.id, " BRUNO ", cookie);

    expect(response.status).toBe(400);
  });

  test("Renaming to the same name with different case is fine", async () => {
    const { createdEvent, ana, cookie } = await setup();

    const response = await rename(createdEvent.id, ana.id, "ANA", cookie);

    expect(response.status).toBe(200);
  });

  test("Removing a participant", async () => {
    const { createdEvent, ana, cookie } = await setup();

    const response = await remove(createdEvent.id, ana.id, cookie);

    expect(response.status).toBe(200);
    expect(
      (await participant.listByEvent(createdEvent.id)).map((item) => item.name),
    ).toEqual(["Luiz", "Bruno"]);
  });

  test("The host cannot be removed", async () => {
    const { createdEvent, host, cookie } = await setup();

    const response = await remove(createdEvent.id, host.id, cookie);

    expect(response.status).toBe(400);
    expect((await response.json()).message).toBe(
      "O anfitrião sempre participa.",
    );
  });

  test("A participant of another event is 404", async () => {
    const first = await setup();
    const second = await orchestrator.createEvent(first.user.id);

    const response = await rename(
      second.id,
      first.ana.id,
      "Troca",
      first.cookie,
    );

    expect(response.status).toBe(404);
  });

  test("Another user's event is 404", async () => {
    const { createdEvent, ana } = await setup();
    const { cookie } = await orchestrator.createUserWithSession();

    expect((await rename(createdEvent.id, ana.id, "X", cookie)).status).toBe(
      404,
    );
    expect((await remove(createdEvent.id, ana.id, cookie)).status).toBe(404);
  });

  test("After the draw: renaming is allowed, removing is a conflict", async () => {
    const { createdEvent, ana, bruno, cookie } = await setup();
    await orchestrator.markEventAsDrawn(createdEvent.id);

    expect(
      (await rename(createdEvent.id, ana.id, "Ana Paula", cookie)).status,
    ).toBe(200);
    expect((await remove(createdEvent.id, bruno.id, cookie)).status).toBe(409);
  });
});
