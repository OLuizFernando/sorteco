import orchestrator from "tests/orchestrator";
import webserver from "infra/webserver";
import event from "models/event";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

describe("Participant uses the event link", () => {
  test("Chooses a name, fills the profile, reveals and sees others", async () => {
    const {
      createdEvent,
      participants,
      user: host,
    } = await orchestrator.createEventWithParticipants([
      "Ana Souza",
      "Pedrinho",
    ]);
    const token = createdEvent.access_token;
    const ana = participants.find((item) => item.name === "Ana Souza")!;
    const pedrinho = participants.find((item) => item.name === "Pedrinho")!;

    // 1. A página do link lista os nomes.
    const choosePage = await fetch(`${webserver.origin}/e/${token}`, {
      headers: orchestrator.headersFromUniqueIp(),
    });
    expect(choosePage.status).toBe(200);
    const chooseHtml = await choosePage.text();
    expect(chooseHtml).toContain("Ana Souza");
    expect(chooseHtml).toContain("Pedrinho");

    // 2. A página da pessoa abre.
    const personPage = await fetch(`${webserver.origin}/e/${token}/${ana.id}`, {
      headers: orchestrator.headersFromUniqueIp(),
    });
    expect(personPage.status).toBe(200);
    // Não há "Trocar de pessoa": para entrar como outra pessoa, abre-se o
    // link de novo, que sempre começa no "quem é você?".
    expect(await personPage.text()).not.toContain("Trocar de pessoa");

    // 3. Ana salva o perfil.
    const saveResponse = await fetch(
      `${webserver.origin}/api/p/${token}/participants/${ana.id}/profile`,
      {
        method: "PUT",
        headers: orchestrator.headersFromUniqueIp({
          "Content-Type": "application/json",
        }),
        body: JSON.stringify({
          shoe_size: "37",
          interests: ["leitura", "esportes.corrida.tenis-de-corrida"],
          custom_interests: [{ parent_slug: "outros", text: "Origami" }],
        }),
      },
    );
    expect(saveResponse.status).toBe(200);

    // 4. Sorteio e revelação.
    await orchestrator.runDraw(createdEvent.id, host.id);

    const revealResponse = await fetch(
      `${webserver.origin}/api/p/${token}/participants/${pedrinho.id}/reveal`,
      { method: "POST", headers: orchestrator.headersFromUniqueIp() },
    );
    expect(revealResponse.status).toBe(200);

    // 5. Qualquer pessoa do evento vê o perfil da Ana.
    const publicResponse = await fetch(`${webserver.origin}/api/p/${token}`, {
      headers: orchestrator.headersFromUniqueIp(),
    });
    const publicView = await publicResponse.json();
    const anaProfile = publicView.participants.find(
      (item: { id: string }) => item.id === ana.id,
    );

    expect(anaProfile.shoe_size).toBe("37");
    expect(anaProfile.interests).toHaveLength(2);
    expect(anaProfile.custom_interests).toEqual([
      { parent_slug: "outros", parent_label: "Outros", text: "Origami" },
    ]);
  });

  test("The link of a deleted event shows that it no longer exists", async () => {
    const { createdEvent, user: host } =
      await orchestrator.createEventWithParticipants();
    await event.remove(createdEvent.id, host.id);

    const response = await fetch(
      `${webserver.origin}/e/${createdEvent.access_token}`,
      { headers: orchestrator.headersFromUniqueIp() },
    );

    expect(response.status).toBe(404);
    expect(await response.text()).toContain("Este link não existe mais");
  });

  test("A participant id from another event is a 404 page", async () => {
    const first = await orchestrator.createEventWithParticipants();
    const second = await orchestrator.createEventWithParticipants();

    const response = await fetch(
      `${webserver.origin}/e/${first.createdEvent.access_token}/${second.participants[1].id}`,
      { headers: orchestrator.headersFromUniqueIp() },
    );

    expect(response.status).toBe(404);
  });
});
