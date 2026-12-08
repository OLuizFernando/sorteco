import orchestrator from "tests/orchestrator";
import webserver from "infra/webserver";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

async function openPreview(accessToken: string) {
  return await fetch(`${webserver.origin}/api/p/${accessToken}/og`, {
    headers: orchestrator.headersFromUniqueIp(),
  });
}

describe("GET /api/p/[accessToken]/og", () => {
  test("With a valid link", async () => {
    const { createdEvent } = await orchestrator.createEventWithParticipants();

    const response = await openPreview(createdEvent.access_token);

    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toBe("image/png");
    // A URL carrega o segredo do link: nada de cache compartilhado.
    expect(response.headers.get("cache-control")).toBe("no-store");

    const bytes = new Uint8Array(await response.arrayBuffer());

    expect(Array.from(bytes.slice(0, 8))).toEqual(PNG_SIGNATURE);
  });

  test("With a link that does not exist", async () => {
    const response = await openPreview("link-que-nao-existe");

    expect(response.status).toBe(404);
  });
});
