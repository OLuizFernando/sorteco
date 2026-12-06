import orchestrator from "tests/orchestrator";
import webserver from "infra/webserver";
import postgres from "infra/postgres";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

function drawUrl(eventId: string) {
  return `${webserver.origin}/api/events/${eventId}/draw`;
}

async function callDraw(method: string, eventId: string, cookie?: string) {
  return await fetch(drawUrl(eventId), {
    method,
    headers: orchestrator.headersFromUniqueIp(cookie ? { cookie } : {}),
  });
}

async function countAssignments(eventId: string) {
  const results = await postgres.query({
    text: "SELECT COUNT(*)::int AS count FROM draw_assignments WHERE event_id = $1;",
    values: [eventId],
  });
  return results.rows[0].count;
}

async function drawnAtOf(eventId: string) {
  const results = await postgres.query({
    text: "SELECT drawn_at FROM events WHERE id = $1;",
    values: [eventId],
  });
  return results.rows[0].drawn_at;
}

describe("/api/events/[eventId]/draw", () => {
  test("Anonymous user gets 403", async () => {
    const { createdEvent } = await orchestrator.createEventWithParticipants();

    expect((await callDraw("POST", createdEvent.id)).status).toBe(403);
    expect((await callDraw("GET", createdEvent.id)).status).toBe(403);
    expect((await callDraw("DELETE", createdEvent.id)).status).toBe(403);
  });

  test("With only 2 participants", async () => {
    const { createdEvent, cookie } =
      await orchestrator.createEventWithParticipants(["Ana"]);

    const response = await callDraw("POST", createdEvent.id, cookie);

    expect(response.status).toBe(400);
    expect((await response.json()).message).toBe(
      "Para sortear, o evento precisa de pelo menos 3 participantes.",
    );
    expect(await countAssignments(createdEvent.id)).toBe(0);
  });

  test("With 4 participants", async () => {
    const { createdEvent, cookie } =
      await orchestrator.createEventWithParticipants(["Ana", "Bruno", "Caio"]);

    const response = await callDraw("POST", createdEvent.id, cookie);

    expect(response.status).toBe(201);

    const body = await response.json();

    expect(new Date(body.drawn_at).toISOString()).toBe(body.drawn_at);
    expect(await countAssignments(createdEvent.id)).toBe(4);
  });

  test("Drawing twice is a conflict", async () => {
    const { createdEvent, cookie } =
      await orchestrator.createEventWithParticipants();

    expect((await callDraw("POST", createdEvent.id, cookie)).status).toBe(201);

    const response = await callDraw("POST", createdEvent.id, cookie);

    expect(response.status).toBe(409);
    expect((await response.json()).message).toBe("O sorteio já foi feito.");
  });

  test("Two simultaneous draws: one wins, the other is a conflict", async () => {
    const { createdEvent, cookie } =
      await orchestrator.createEventWithParticipants(["Ana", "Bruno", "Caio"]);

    const statuses = (
      await Promise.all([
        callDraw("POST", createdEvent.id, cookie),
        callDraw("POST", createdEvent.id, cookie),
      ])
    ).map((response) => response.status);

    expect(statuses.sort()).toEqual([201, 409]);
    expect(await countAssignments(createdEvent.id)).toBe(4);
  });

  test("Archived event cannot be drawn", async () => {
    const { createdEvent, cookie } =
      await orchestrator.createEventWithParticipants();
    await orchestrator.moveEventDate(createdEvent.id, "2020-12-20");

    expect((await callDraw("POST", createdEvent.id, cookie)).status).toBe(400);
  });

  test("Status lists who revealed, never who drew whom", async () => {
    const { createdEvent, cookie, participants } =
      await orchestrator.createEventWithParticipants();

    await callDraw("POST", createdEvent.id, cookie);

    await postgres.query({
      text: "UPDATE draw_assignments SET revealed_at = now() WHERE giver_id = $1;",
      values: [participants[1].id],
    });

    const response = await callDraw("GET", createdEvent.id, cookie);

    expect(response.status).toBe(200);

    const body = await response.json();

    expect(body).toEqual([
      {
        participant_id: participants[0].id,
        name: participants[0].name,
        revealed: false,
      },
      {
        participant_id: participants[1].id,
        name: participants[1].name,
        revealed: true,
      },
      {
        participant_id: participants[2].id,
        name: participants[2].name,
        revealed: false,
      },
    ]);

    const serialized = JSON.stringify(body);
    expect(serialized).not.toContain("receiver");
  });

  test("Redoing clears the pairs and the reveals", async () => {
    const { createdEvent, cookie } =
      await orchestrator.createEventWithParticipants();

    await callDraw("POST", createdEvent.id, cookie);
    await postgres.query({
      text: "UPDATE draw_assignments SET revealed_at = now() WHERE event_id = $1;",
      values: [createdEvent.id],
    });

    const resetResponse = await callDraw("DELETE", createdEvent.id, cookie);

    expect(resetResponse.status).toBe(200);
    expect(await countAssignments(createdEvent.id)).toBe(0);
    expect(await drawnAtOf(createdEvent.id)).toBeNull();

    expect((await callDraw("POST", createdEvent.id, cookie)).status).toBe(201);

    const status = await (
      await callDraw("GET", createdEvent.id, cookie)
    ).json();
    expect(status.every((item: { revealed: boolean }) => !item.revealed)).toBe(
      true,
    );
  });

  test("Another user's event is 404", async () => {
    const { createdEvent } = await orchestrator.createEventWithParticipants();
    const { cookie } = await orchestrator.createUserWithSession();

    expect((await callDraw("POST", createdEvent.id, cookie)).status).toBe(404);
    expect((await callDraw("GET", createdEvent.id, cookie)).status).toBe(404);
    expect((await callDraw("DELETE", createdEvent.id, cookie)).status).toBe(
      404,
    );
  });
});
