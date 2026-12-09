import orchestrator from "tests/orchestrator";
import webserver from "infra/webserver";
import { catalog } from "models/catalog";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

async function fetchPage(path: string) {
  const response = await fetch(`${webserver.origin}${path}`, {
    headers: orchestrator.headersFromUniqueIp(),
    redirect: "manual",
  });

  return { response, body: await response.text() };
}

describe("Crawling", () => {
  describe("GET /robots.txt", () => {
    test("Allows the public pages and points to the sitemap", async () => {
      const { response, body } = await fetchPage("/robots.txt");

      expect(response.status).toBe(200);
      expect(body).toContain("User-agent: *");
      expect(body).toContain("Disallow: /api/");
      expect(body).toContain("Sitemap: https://www.sorteco.com.br/sitemap.xml");
      // As áreas privadas mandam `noindex`; um Disallow impediria o crawler
      // de ler esse pedido.
      expect(body).not.toMatch(/Disallow: \/(e|entrar|eventos)\b/);
    });
  });

  describe("GET /sitemap.xml", () => {
    test("Lists only the public pages, with production URLs", async () => {
      const { response, body } = await fetchPage("/sitemap.xml");

      expect(response.status).toBe(200);
      expect(response.headers.get("content-type")).toBe(
        "application/xml; charset=utf-8",
      );
      expect(body.startsWith('<?xml version="1.0" encoding="UTF-8"?>')).toBe(
        true,
      );

      const locations = [...body.matchAll(/<loc>([^<]+)<\/loc>/g)].map(
        (match) => match[1],
      );

      const expected = [
        "https://www.sorteco.com.br/",
        "https://www.sorteco.com.br/ideias-de-presente",
        ...catalog
          .filter((node) => !node.deprecated)
          .map(
            (node) =>
              `https://www.sorteco.com.br/ideias-de-presente/${node.slug}`,
          ),
        "https://www.sorteco.com.br/privacidade",
        "https://www.sorteco.com.br/termos",
      ];

      expect(locations.sort()).toEqual(expected.sort());
    });
  });

  describe("GET /llms.txt", () => {
    test("Describes the product for AI assistants", async () => {
      const { response, body } = await fetchPage("/llms.txt");

      expect(response.status).toBe(200);
      expect(body).toContain("# Sorteco");
    });
  });

  describe("Private pages", () => {
    test("Ask not to be indexed, by header and by meta tag", async () => {
      const { createdEvent, participants } =
        await orchestrator.createEventWithParticipants();

      const paths = [
        "/entrar",
        `/e/${createdEvent.access_token}`,
        `/e/${createdEvent.access_token}/${participants[0].id}`,
      ];

      for (const path of paths) {
        const { response, body } = await fetchPage(path);

        expect({ path, header: response.headers.get("x-robots-tag") }).toEqual({
          path,
          header: "noindex",
        });
        expect({
          path,
          meta: body.includes('name="robots" content="noindex"'),
        }).toEqual({
          path,
          meta: true,
        });
      }
    });

    test("The host area sends the header even when it redirects", async () => {
      for (const path of ["/eventos", "/eventos/novo", "/boas-vindas"]) {
        const { response } = await fetchPage(path);

        expect({ path, header: response.headers.get("x-robots-tag") }).toEqual({
          path,
          header: "noindex",
        });
      }
    });

    test("The legal pages stay indexable, with a canonical", async () => {
      for (const path of ["/privacidade", "/termos"]) {
        const { response, body } = await fetchPage(path);

        expect(response.headers.get("x-robots-tag")).toBeNull();
        expect(body).toContain(
          `<link rel="canonical" href="https://www.sorteco.com.br${path}"`,
        );
        expect(body).not.toContain('name="robots"');
      }
    });
  });

  describe("Unknown pages", () => {
    test("Answer 404 with the brand and a way back", async () => {
      const { response, body } = await fetchPage("/essa-pagina-nao-existe");

      expect(response.status).toBe(404);
      expect(body).toContain("sorteco");
      expect(body).toContain("Essa página não existe");
      expect(body).toContain('href="/"');
    });
  });
});
