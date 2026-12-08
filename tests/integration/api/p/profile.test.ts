import orchestrator from "tests/orchestrator";
import webserver from "infra/webserver";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

async function putProfile(
  accessToken: string,
  participantId: string,
  body: unknown,
) {
  return await fetch(
    `${webserver.origin}/api/p/${accessToken}/participants/${participantId}/profile`,
    {
      method: "PUT",
      headers: orchestrator.headersFromUniqueIp({
        "Content-Type": "application/json",
      }),
      body: JSON.stringify(body),
    },
  );
}

async function publicParticipant(accessToken: string, participantId: string) {
  const response = await fetch(`${webserver.origin}/api/p/${accessToken}`, {
    headers: orchestrator.headersFromUniqueIp(),
  });
  const body = await response.json();
  return body.participants.find(
    (item: { id: string }) => item.id === participantId,
  );
}

const validProfile = {
  shirt_sizes: ["G", "M", "G"],
  pants_size: "42",
  shoe_size: "39 / 40",
  notes: "Torço pro Grêmio",
  interests: ["esportes.corrida.tenis-de-corrida", "esportes"],
  custom_interests: [
    { parent_slug: "esportes.corrida", text: "Meia de compressão" },
    { parent_slug: "outros", text: "  Origami  " },
  ],
};

describe("PUT /api/p/[accessToken]/participants/[participantId]/profile", () => {
  test("Saving a valid profile shows up in the public view", async () => {
    const { createdEvent, participants } =
      await orchestrator.createEventWithParticipants();
    const ana = participants[1];

    const response = await putProfile(
      createdEvent.access_token,
      ana.id,
      validProfile,
    );

    expect(response.status).toBe(200);

    const expected = {
      id: ana.id,
      name: ana.name,
      is_host: false,
      // Na ordem da tabela de tamanhos, sem repetir.
      shirt_sizes: ["M", "G"],
      pants_size: "42",
      // Numeração dupla, como a de chinelo, sem os espaços em volta da barra.
      shoe_size: "39/40",
      notes: "Torço pro Grêmio",
      interests: [
        { path: "esportes", label: "Esportes e movimento" },
        {
          path: "esportes.corrida.tenis-de-corrida",
          label: "Corrida: Tênis de corrida",
        },
      ],
      custom_interests: [
        {
          parent_slug: "esportes.corrida",
          parent_label: "Corrida",
          text: "Meia de compressão",
        },
        { parent_slug: "outros", parent_label: "Outros", text: "Origami" },
      ],
    };

    expect(await response.json()).toEqual(expected);
    expect(await publicParticipant(createdEvent.access_token, ana.id)).toEqual(
      expected,
    );
  });

  test("A second save replaces the first", async () => {
    const { createdEvent, participants } =
      await orchestrator.createEventWithParticipants();
    const ana = participants[1];

    await putProfile(createdEvent.access_token, ana.id, validProfile);

    const response = await putProfile(createdEvent.access_token, ana.id, {
      interests: ["leitura"],
      custom_interests: [],
    });

    expect(response.status).toBe(200);

    const body = await response.json();

    expect(body.interests.map((item: { path: string }) => item.path)).toEqual([
      "leitura",
    ]);
    expect(body.custom_interests).toEqual([]);
    expect(body.shirt_sizes).toEqual([]);
    expect(body.notes).toBeNull();
  });

  test.each([
    [
      "unknown slug",
      { interests: ["esportes.nao-existe"], custom_interests: [] },
    ],
    [
      "six customs in the same place",
      {
        interests: [],
        custom_interests: Array.from({ length: 6 }, (_, index) => ({
          parent_slug: "esportes",
          text: `Coisa ${index}`,
        })),
      },
    ],
    [
      "custom inside an item",
      {
        interests: [],
        custom_interests: [
          { parent_slug: "esportes.corrida.tenis-de-corrida", text: "X" },
        ],
      },
    ],
    [
      "custom with 41 characters",
      {
        interests: [],
        custom_interests: [{ parent_slug: "outros", text: "a".repeat(41) }],
      },
    ],
    [
      "empty custom",
      {
        interests: [],
        custom_interests: [{ parent_slug: "outros", text: " " }],
      },
    ],
    [
      "unknown shirt size",
      { shirt_sizes: ["M", "XL"], interests: [], custom_interests: [] },
    ],
    [
      "shirt sizes not a list",
      { shirt_sizes: "M", interests: [], custom_interests: [] },
    ],
    [
      "notes too long",
      { notes: "a".repeat(501), interests: [], custom_interests: [] },
    ],
    ["interests not a list", { interests: "esportes", custom_interests: [] }],
  ])("Rejects %s", async (_label, body) => {
    const { createdEvent, participants } =
      await orchestrator.createEventWithParticipants();

    const response = await putProfile(
      createdEvent.access_token,
      participants[1].id,
      body,
    );

    expect(response.status).toBe(400);
  });

  test("Five customs in the same place are fine", async () => {
    const { createdEvent, participants } =
      await orchestrator.createEventWithParticipants();

    const response = await putProfile(
      createdEvent.access_token,
      participants[1].id,
      {
        interests: [],
        custom_interests: Array.from({ length: 5 }, (_, index) => ({
          parent_slug: "esportes",
          text: `Coisa ${index}`,
        })),
      },
    );

    expect(response.status).toBe(200);
  });

  test("Archived event is read-only", async () => {
    const { createdEvent, participants } =
      await orchestrator.createEventWithParticipants();
    await orchestrator.moveEventDate(createdEvent.id, "2020-12-20");

    const response = await putProfile(
      createdEvent.access_token,
      participants[1].id,
      validProfile,
    );

    expect(response.status).toBe(400);
    expect((await response.json()).message).toBe(
      "Este evento já passou e está só para consulta.",
    );
  });

  test("A participant of another event is 404", async () => {
    const first = await orchestrator.createEventWithParticipants();
    const second = await orchestrator.createEventWithParticipants();

    const response = await putProfile(
      first.createdEvent.access_token,
      second.participants[1].id,
      validProfile,
    );

    expect(response.status).toBe(404);
  });
});
