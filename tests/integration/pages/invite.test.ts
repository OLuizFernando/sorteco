import orchestrator from "tests/orchestrator";
import webserver from "infra/webserver";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

describe("GET /e/[accessToken]", () => {
  test("Shows a link preview with the event's own image", async () => {
    const { createdEvent } = await orchestrator.createEventWithParticipants();
    const link = `${webserver.origin}/e/${createdEvent.access_token}`;

    const response = await fetch(link, {
      headers: orchestrator.headersFromUniqueIp(),
    });

    expect(response.status).toBe(200);

    const html = await response.text();

    expect(html).toContain(
      `<meta property="og:image" content="${webserver.origin}/api/p/${createdEvent.access_token}/og"`,
    );
    expect(html).toContain(`<meta property="og:url" content="${link}"`);
    expect(html).toContain(
      '<meta property="og:title" content="Psiu... tenho um convite pra você"',
    );
    expect(html).toContain(
      '<meta name="twitter:card" content="summary_large_image"',
    );
  });

  test("A link that does not exist has no preview", async () => {
    const response = await fetch(`${webserver.origin}/e/link-que-nao-existe`, {
      headers: orchestrator.headersFromUniqueIp(),
    });

    expect(response.status).toBe(404);
    expect(await response.text()).not.toContain('property="og:image"');
  });
});
