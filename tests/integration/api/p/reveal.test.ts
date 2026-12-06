import orchestrator from "tests/orchestrator";
import webserver from "infra/webserver";
import postgres from "infra/postgres";
import draw from "models/draw";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

async function reveal(accessToken: string, participantId: string) {
  return await fetch(
    `${webserver.origin}/api/p/${accessToken}/participants/${participantId}/reveal`,
    { method: "POST", headers: orchestrator.headersFromUniqueIp() },
  );
}

async function revealedAtOf(giverId: string) {
  const results = await postgres.query({
    text: "SELECT revealed_at FROM draw_assignments WHERE giver_id = $1;",
    values: [giverId],
  });
  return results.rows[0]?.revealed_at ?? null;
}

describe("POST /api/p/[accessToken]/participants/[participantId]/reveal", () => {
  test("Before the draw", async () => {
    const { createdEvent, participants } =
      await orchestrator.createEventWithParticipants();

    const response = await reveal(
      createdEvent.access_token,
      participants[1].id,
    );

    expect(response.status).toBe(409);
    expect((await response.json()).message).toBe(
      "O sorteio ainda não foi feito.",
    );
  });

  test("After the draw it returns the receiver and records the reveal", async () => {
    const {
      createdEvent,
      participants,
      user: host,
    } = await orchestrator.createEventWithParticipants([
      "Ana",
      "Bruno",
      "Caio",
    ]);
    await orchestrator.runDraw(createdEvent.id, host.id);

    const giver = participants[2];
    const response = await reveal(createdEvent.access_token, giver.id);

    expect(response.status).toBe(200);

    const expectedReceiverId = await orchestrator.receiverOf(giver.id);
    const expectedReceiver = participants.find(
      (item) => item.id === expectedReceiverId,
    )!;

    expect(await response.json()).toEqual({
      receiver: { id: expectedReceiver.id, name: expectedReceiver.name },
    });
    expect(await revealedAtOf(giver.id)).not.toBeNull();

    const status = await draw.status(createdEvent.id, host.id);
    expect(
      status.find((item) => item.participant_id === giver.id)?.revealed,
    ).toBe(true);
  });

  test("Revealing again keeps the first reveal time", async () => {
    const {
      createdEvent,
      participants,
      user: host,
    } = await orchestrator.createEventWithParticipants();
    await orchestrator.runDraw(createdEvent.id, host.id);

    await reveal(createdEvent.access_token, participants[0].id);
    const firstRevealedAt = await revealedAtOf(participants[0].id);

    const again = await reveal(createdEvent.access_token, participants[0].id);

    expect(again.status).toBe(200);
    expect(await revealedAtOf(participants[0].id)).toEqual(firstRevealedAt);
  });

  test("After redoing the draw it returns the new receiver", async () => {
    const {
      createdEvent,
      participants,
      user: host,
    } = await orchestrator.createEventWithParticipants([
      "Ana",
      "Bruno",
      "Caio",
      "Duda",
    ]);
    await orchestrator.runDraw(createdEvent.id, host.id);
    await reveal(createdEvent.access_token, participants[0].id);

    await draw.reset(createdEvent.id, host.id);
    await orchestrator.runDraw(createdEvent.id, host.id);

    const response = await reveal(
      createdEvent.access_token,
      participants[0].id,
    );
    const newReceiverId = await orchestrator.receiverOf(participants[0].id);

    expect((await response.json()).receiver.id).toBe(newReceiverId);
  });

  test("A participant of another event is 404", async () => {
    const first = await orchestrator.createEventWithParticipants();
    const second = await orchestrator.createEventWithParticipants();
    await orchestrator.runDraw(first.createdEvent.id, first.user.id);
    await orchestrator.runDraw(second.createdEvent.id, second.user.id);

    const response = await reveal(
      first.createdEvent.access_token,
      second.participants[0].id,
    );

    expect(response.status).toBe(404);
  });

  test("An old link after rotation is 404", async () => {
    const {
      createdEvent,
      participants,
      user: host,
    } = await orchestrator.createEventWithParticipants();
    await orchestrator.runDraw(createdEvent.id, host.id);
    const { default: event } = await import("models/event");
    await event.rotateAccessToken(createdEvent.id, host.id);

    const response = await reveal(
      createdEvent.access_token,
      participants[0].id,
    );

    expect(response.status).toBe(404);
  });
});
