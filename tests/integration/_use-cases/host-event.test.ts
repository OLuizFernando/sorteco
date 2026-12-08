import orchestrator from "tests/orchestrator";
import webserver from "infra/webserver";
import postgres from "infra/postgres";
import publicEvent from "models/publicEvent";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

async function getPage(path: string, cookie?: string) {
  const response = await fetch(`${webserver.origin}${path}`, {
    headers: orchestrator.headersFromUniqueIp(cookie ? { cookie } : {}),
    redirect: "manual",
  });
  return {
    response,
    html: response.status === 200 ? await response.text() : "",
  };
}

describe("Host manages an event", () => {
  test("Create, see the host in the list, add people, draw becomes available", async () => {
    const { cookie } = await orchestrator.createUserWithSession({
      name: "Helena Prado",
    });

    const createResponse = await fetch(`${webserver.origin}/api/events`, {
      method: "POST",
      headers: orchestrator.headersFromUniqueIp({
        "Content-Type": "application/json",
        cookie,
      }),
      body: JSON.stringify({
        name: "Amigo secreto da firma",
        exchange_date: orchestrator.dateFromToday(15),
      }),
    });
    const createdEvent = await createResponse.json();

    const before = await getPage(`/eventos/${createdEvent.id}`, cookie);

    expect(before.response.status).toBe(200);
    expect(before.html).toContain("Amigo secreto da firma");
    expect(before.html).toContain("Helena Prado");
    expect(before.html).toContain("Você (anfitrião)");
    expect(before.html).toContain(
      "Você já está na lista! Agora adicione os outros participantes.",
    );
    expect(before.html).toContain(
      "Para sortear, a lista precisa de pelo menos 3 pessoas.",
    );

    await fetch(
      `${webserver.origin}/api/events/${createdEvent.id}/participants`,
      {
        method: "POST",
        headers: orchestrator.headersFromUniqueIp({
          "Content-Type": "application/json",
          cookie,
        }),
        body: JSON.stringify({ names: ["Ana", "Bruno", "Caio"] }),
      },
    );

    const after = await getPage(`/eventos/${createdEvent.id}`, cookie);

    expect(after.html).toContain("Sortear agora!");
    // O link e as mensagens prontas só aparecem depois do sorteio.
    expect(after.html).not.toContain("Link da turma");
    expect(after.html).not.toContain(
      "Para sortear, a lista precisa de pelo menos 3 pessoas.",
    );

    const list = await getPage("/eventos", cookie);

    expect(list.response.status).toBe(200);
    expect(list.html).toContain("Amigo secreto da firma");
  });

  // O anfitrião também tirou alguém: o painel leva ao mesmo link da turma,
  // com o nome dele já escolhido, só depois do sorteio.
  test("After the draw the host has a way to see who they drew", async () => {
    const { user, cookie, createdEvent, participants } =
      await orchestrator.createEventWithParticipants(["Ana", "Bruno"]);
    const host = participants.find((item) => item.is_host)!;
    const ownLink = `/e/${createdEvent.access_token}?pessoa=${host.id}`;

    const before = await getPage(`/eventos/${createdEvent.id}`, cookie);
    expect(before.html).not.toContain("Ver quem eu tirei");
    expect(before.html).not.toContain(ownLink);

    await orchestrator.runDraw(createdEvent.id, user.id);

    const drawn = await getPage(`/eventos/${createdEvent.id}`, cookie);
    expect(drawn.html).toContain("Ver quem eu tirei");
    expect(drawn.html).toContain(ownLink);

    await publicEvent.reveal(createdEvent.access_token, host.id);

    const revealed = await getPage(`/eventos/${createdEvent.id}`, cookie);
    expect(revealed.html).not.toContain("Ver quem eu tirei");
    expect(revealed.html).toContain("Abrir meu perfil");
    expect(revealed.html).toContain(ownLink);
  });

  test("Someone else's event is a 404 page", async () => {
    const { user: owner } = await orchestrator.createUserWithSession({
      name: "Dona",
    });
    const { cookie } = await orchestrator.createUserWithSession({
      name: "Curioso",
    });
    const createdEvent = await orchestrator.createEvent(owner.id);

    const { response } = await getPage(`/eventos/${createdEvent.id}`, cookie);

    expect(response.status).toBe(404);
  });

  test("Without a session the panel sends to sign in", async () => {
    const { response } = await getPage("/eventos");

    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toBe("/entrar?next=%2Feventos");
  });

  test("A host without a name is asked for it first", async () => {
    const { cookie } = await orchestrator.createUserWithSession({ name: null });

    const { response } = await getPage("/eventos", cookie);

    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toContain("/boas-vindas");
  });

  // "30 dias, renovada a cada uso": abrir o painel empurra a validade.
  test("Opening the panel renews the session", async () => {
    const { cookie, session } = await orchestrator.createUserWithSession({
      name: "Anfitriã",
    });
    await postgres.query({
      text: "UPDATE sessions SET expires_at = now() + interval '1 day' WHERE id = $1;",
      values: [session.id],
    });

    const response = await fetch(`${webserver.origin}/eventos`, {
      headers: orchestrator.headersFromUniqueIp({ cookie }),
      redirect: "manual",
    });

    expect(response.status).toBe(200);
    expect(response.headers.get("set-cookie")).toContain("session_id=");

    const results = await postgres.query({
      text: "SELECT expires_at FROM sessions WHERE id = $1;",
      values: [session.id],
    });
    const daysLeft =
      (new Date(results.rows[0].expires_at).getTime() - Date.now()) /
      86_400_000;
    expect(daysLeft).toBeGreaterThan(29);
  });
});
