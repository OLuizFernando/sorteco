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

  test("Shows a link preview with the site image", async () => {
    const response = await fetch(webserver.origin, {
      headers: orchestrator.headersFromUniqueIp(),
    });

    const html = await response.text();

    expect(html).toContain(
      `<meta property="og:image" content="${webserver.origin}/api/og/site"`,
    );
    expect(html).toContain(
      '<meta property="og:title" content="Sorteco | Amigo secreto com dicas de presente"',
    );
    expect(html).toContain('<meta property="og:locale" content="pt_BR"');
    expect(html).toContain(
      '<meta name="twitter:card" content="summary_large_image"',
    );
  });
});
