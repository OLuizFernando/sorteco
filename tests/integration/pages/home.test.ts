import orchestrator from "tests/orchestrator";
import webserver from "infra/webserver";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
});

describe("GET /", () => {
  test("Shows the brand and the way in for hosts", async () => {
    const response = await fetch(webserver.origin, {
      headers: orchestrator.headersFromUniqueIp(),
    });

    expect(response.status).toBe(200);

    const html = await response.text();

    expect(html).toContain('lang="pt-BR"');
    expect(html).toContain("sorteco");
    expect(html).toContain('href="/entrar"');
    expect(html).toContain("Criar meu amigo secreto");
  });
});
