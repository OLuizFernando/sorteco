import orchestrator from "tests/orchestrator";
import webserver from "infra/webserver";
import { catalog } from "models/catalog";
import { GIFT_GUIDES } from "content/giftGuides";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
});

async function fetchPage(path: string) {
  const response = await fetch(`${webserver.origin}${path}`, {
    headers: orchestrator.headersFromUniqueIp(),
  });

  return { status: response.status, html: await response.text() };
}

const categories = catalog.filter((node) => !node.deprecated);

describe("Ideias de presente", () => {
  test("Every category of the catalog has a guide, and nothing else does", () => {
    // Uma categoria nova sem texto próprio ficaria sem página; um guia sem
    // categoria seria uma página que o perfil não sabe preencher.
    expect(GIFT_GUIDES.map((guide) => guide.slug).sort()).toEqual(
      categories.map((category) => category.slug).sort(),
    );
  });

  test("Every guide's related links point to guides that exist", () => {
    const slugs = new Set(GIFT_GUIDES.map((guide) => guide.slug));

    for (const guide of GIFT_GUIDES) {
      expect(guide.related.length).toBeGreaterThan(0);
      for (const related of guide.related) {
        expect({
          guide: guide.slug,
          related,
          exists: slugs.has(related),
        }).toEqual({ guide: guide.slug, related, exists: true });
      }
    }
  });

  describe("GET /ideias-de-presente", () => {
    test("Lists every category with its own link", async () => {
      const { status, html } = await fetchPage("/ideias-de-presente");

      expect(status).toBe(200);
      expect(html).toMatch(/<h1[^>]*>Ideias de presente para amigo secreto/);
      expect(html).toContain(
        '<link rel="canonical" href="https://www.sorteco.com.br/ideias-de-presente"',
      );

      for (const category of categories) {
        expect(html).toContain(`href="/ideias-de-presente/${category.slug}"`);
      }
    });
  });

  describe("GET /ideias-de-presente/[category]", () => {
    test("Shows the guide, the catalog items and the way to create an event", async () => {
      const { status, html } = await fetchPage("/ideias-de-presente/leitura");

      expect(status).toBe(200);
      expect(html).toMatch(
        /<title[^>]*>Presente de amigo secreto para quem gosta de ler \| Sorteco<\/title>/,
      );
      expect(html).toMatch(
        /<h1[^>]*>Presente de amigo secreto para quem gosta de ler/,
      );
      expect(html).toContain(
        '<link rel="canonical" href="https://www.sorteco.com.br/ideias-de-presente/leitura"',
      );

      // Subcategoria e item saem do mesmo catálogo do perfil.
      expect(html).toContain("Ficção científica");
      expect(html).toContain("Fantasia épica");
      expect(html).toContain('href="/entrar"');
    });

    test("Has a breadcrumb that matches its markup", async () => {
      const { html } = await fetchPage("/ideias-de-presente/leitura");

      expect(html).toContain('"@type":"BreadcrumbList"');
      expect(html).toContain('aria-label="Trilha"');
    });

    test("Every guide has its own title and description", async () => {
      const titles = new Set<string>();
      const descriptions = new Set<string>();

      for (const category of categories) {
        const { status, html } = await fetchPage(
          `/ideias-de-presente/${category.slug}`,
        );

        expect({ slug: category.slug, status }).toEqual({
          slug: category.slug,
          status: 200,
        });

        titles.add(html.match(/<title[^>]*>([^<]*)<\/title>/)?.[1] ?? "");
        descriptions.add(
          html.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? "",
        );
      }

      expect(titles.size).toBe(categories.length);
      expect(descriptions.size).toBe(categories.length);
    });

    test("An unknown category is a 404", async () => {
      const { status } = await fetchPage("/ideias-de-presente/nao-existe");

      expect(status).toBe(404);
    });
  });
});
