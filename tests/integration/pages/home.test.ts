import orchestrator from "tests/orchestrator";
import webserver from "infra/webserver";
import { catalog } from "models/catalog";
import { LANDING_FAQ } from "content/landing";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
});

async function fetchHome() {
  const response = await fetch(webserver.origin, {
    headers: orchestrator.headersFromUniqueIp(),
  });

  return { response, html: await response.text() };
}

function readJsonLd(html: string): Array<Record<string, unknown>> {
  return [
    ...html.matchAll(
      /<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g,
    ),
  ].map((match) => JSON.parse(match[1]));
}

describe("GET /", () => {
  test("Shows the brand and the way in for hosts", async () => {
    const { response, html } = await fetchHome();

    expect(response.status).toBe(200);
    expect(html).toContain('lang="pt-BR"');
    expect(html).toContain("sorteco");
    expect(html).toContain('href="/entrar"');
    expect(html).toContain("Criar meu amigo secreto");
  });

  test("Shows a link preview with the site image", async () => {
    const { html } = await fetchHome();

    expect(html).toContain(
      `<meta property="og:image" content="${webserver.origin}/api/og/site"`,
    );
    expect(html).toContain(
      '<meta property="og:title" content="Amigo secreto online grátis, com dicas de presente | Sorteco"',
    );
    expect(html).toContain('<meta property="og:locale" content="pt_BR"');
    expect(html).toContain(
      '<meta name="twitter:card" content="summary_large_image"',
    );
  });

  test("Is indexable, with the production URL as canonical", async () => {
    const { html } = await fetchHome();

    // Fixo em produção, mesmo num deploy de preview: é o que impede a URL de
    // preview de ser indexada no lugar da real.
    expect(html).toContain(
      '<link rel="canonical" href="https://www.sorteco.com.br/"',
    );
    expect(html).not.toContain('name="robots"');
  });

  test("Says what people search for in the title and the headline", async () => {
    const { html } = await fetchHome();

    expect(html).toMatch(
      /<title[^>]*>Amigo secreto online grátis, com dicas de presente \| Sorteco<\/title>/,
    );
    expect(html).toMatch(
      /<h1[^>]*>Amigo secreto online, com dicas de presente/,
    );
  });

  test("Answers the common questions, with the same text in the markup", async () => {
    const { html } = await fetchHome();
    const faqPage = readJsonLd(html).find(
      (block) => block["@type"] === "FAQPage",
    );

    expect(faqPage).toBeDefined();
    expect(faqPage?.mainEntity).toHaveLength(LANDING_FAQ.length);

    for (const item of LANDING_FAQ) {
      expect(html).toContain(item.question);
    }
  });

  test("Describes the app and who runs it in structured data", async () => {
    const { html } = await fetchHome();
    const types = readJsonLd(html).map((block) => block["@type"]);

    expect(types).toEqual(
      expect.arrayContaining(["Organization", "WebSite", "WebApplication"]),
    );
  });

  test("Links to the gift ideas of every category", async () => {
    const { html } = await fetchHome();

    expect(html).toContain('href="/ideias-de-presente"');

    for (const category of catalog.filter((node) => !node.deprecated)) {
      expect(html).toContain(`href="/ideias-de-presente/${category.slug}"`);
    }
  });
});
