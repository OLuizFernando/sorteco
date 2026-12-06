import orchestrator from "tests/orchestrator";
import webserver from "infra/webserver";
import participant from "models/participant";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

async function addNames(eventId: string, names: unknown, cookie?: string) {
  return await fetch(`${webserver.origin}/api/events/${eventId}/participants`, {
    method: "POST",
    headers: orchestrator.headersFromUniqueIp({
      "Content-Type": "application/json",
      ...(cookie ? { cookie } : {}),
    }),
    body: JSON.stringify({ names }),
  });
}

async function setup() {
  const session = await orchestrator.createUserWithSession({ name: "Luiz" });
  const createdEvent = await orchestrator.createEvent(session.user.id);
  return { ...session, createdEvent };
}

describe("/api/events/[eventId]/participants", () => {
  test("Anonymous user gets 403", async () => {
    const { createdEvent } = await setup();

    expect((await addNames(createdEvent.id, ["Ana"])).status).toBe(403);
  });

  test("Adding two names", async () => {
    const { createdEvent, cookie } = await setup();

    const response = await addNames(
      createdEvent.id,
      ["Ana", " Bruno  Lima "],
      cookie,
    );

    expect(response.status).toBe(201);

    const body = await response.json();

    expect(body.map((item: { name: string }) => item.name)).toEqual([
      "Ana",
      "Bruno Lima",
    ]);
    expect(body.every((item: { is_host: boolean }) => !item.is_host)).toBe(
      true,
    );
  });

  test("Duplicates inside the same paste: 400 and nothing saved", async () => {
    const { createdEvent, cookie, user: host } = await setup();

    const response = await addNames(
      createdEvent.id,
      ["Carla", "Davi", " carla "],
      cookie,
    );

    expect(response.status).toBe(400);
    const body = await response.json();
    expect(body.details).toEqual({ duplicates: [["Carla", "carla"]] });
    expect(body.message).toBe(
      "Estes nomes ficariam repetidos na lista: Carla e carla.",
    );

    const stored = await participant.listByEvent(createdEvent.id);
    expect(stored.map((item) => item.name)).toEqual([host.name]);
  });

  test("Every spelling of the same name comes in one group", async () => {
    const { createdEvent, cookie } = await setup();

    const response = await addNames(
      createdEvent.id,
      ["Ana", "Bia", " ana ", "Ána", "bia"],
      cookie,
    );

    expect((await response.json()).details).toEqual({
      duplicates: [
        ["Ana", "ana", "Ána"],
        ["Bia", "bia"],
      ],
    });
  });

  test("Duplicate of an existing name, ignoring accents", async () => {
    const { createdEvent, cookie, user: host } = await setup();
    await orchestrator.addParticipants(createdEvent.id, host.id, ["Ana"]);

    const response = await addNames(createdEvent.id, ["Ána"], cookie);

    expect(response.status).toBe(400);
    // O grupo traz o nome que já estava na lista, para o anfitrião ver com
    // quem o novo bate.
    expect((await response.json()).details).toEqual({
      duplicates: [["Ana", "Ána"]],
    });
  });

  test("Duplicate of the host's own name", async () => {
    const { createdEvent, cookie } = await setup();

    const response = await addNames(createdEvent.id, ["luiz"], cookie);

    expect(response.status).toBe(400);
  });

  test("Empty list or invalid names are rejected", async () => {
    const { createdEvent, cookie } = await setup();

    expect((await addNames(createdEvent.id, [], cookie)).status).toBe(400);
    expect((await addNames(createdEvent.id, ["  "], cookie)).status).toBe(400);
    expect(
      (await addNames(createdEvent.id, ["a".repeat(61)], cookie)).status,
    ).toBe(400);
    expect((await addNames(createdEvent.id, "Ana", cookie)).status).toBe(400);
  });

  test("Another user's event is 404", async () => {
    const { createdEvent } = await setup();
    const { cookie } = await orchestrator.createUserWithSession();

    expect((await addNames(createdEvent.id, ["Ana"], cookie)).status).toBe(404);

    const listResponse = await fetch(
      `${webserver.origin}/api/events/${createdEvent.id}/participants`,
      { headers: orchestrator.headersFromUniqueIp({ cookie }) },
    );

    expect(listResponse.status).toBe(404);
  });

  test("After the draw, adding is a conflict", async () => {
    const { createdEvent, cookie } = await setup();
    await orchestrator.markEventAsDrawn(createdEvent.id);

    const response = await addNames(createdEvent.id, ["Tardia"], cookie);

    expect(response.status).toBe(409);
    expect((await response.json()).message).toBe(
      "Para adicionar alguém depois do sorteio, refaça o sorteio.",
    );
  });

  test("Listing puts the host first, then by name", async () => {
    const { createdEvent, cookie, user: host } = await setup();
    await orchestrator.addParticipants(createdEvent.id, host.id, [
      "Zeca",
      "Ana",
      "Mateus",
    ]);

    const response = await fetch(
      `${webserver.origin}/api/events/${createdEvent.id}/participants`,
      { headers: orchestrator.headersFromUniqueIp({ cookie }) },
    );

    expect(response.status).toBe(200);
    expect(
      (await response.json()).map((item: { name: string }) => item.name),
    ).toEqual(["Luiz", "Ana", "Mateus", "Zeca"]);
  });

  test("The event list counts participants", async () => {
    const { createdEvent, cookie, user: host } = await setup();
    await orchestrator.addParticipants(createdEvent.id, host.id, [
      "Ana",
      "Bia",
    ]);

    const response = await fetch(`${webserver.origin}/api/events`, {
      headers: orchestrator.headersFromUniqueIp({ cookie }),
    });

    const listed = (await response.json()).find(
      (item: { id: string }) => item.id === createdEvent.id,
    );

    expect(listed.participants_count).toBe(3);
  });
});
