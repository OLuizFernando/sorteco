import catalogIndex, { createCatalogIndex } from "models/catalogIndex";
import type { CatalogNode } from "models/catalog";

const testCatalog: CatalogNode[] = [
  {
    slug: "musica",
    label: "Música",
    children: [
      {
        slug: "rock",
        label: "Rock",
        children: [
          { slug: "vinil", label: "Vinil" },
          { slug: "fita", label: "Fita K7", deprecated: true },
        ],
      },
      {
        slug: "antigo",
        label: "Antigo",
        deprecated: true,
        children: [{ slug: "gramofone", label: "Gramofone" }],
      },
    ],
  },
];

describe("catalogIndex", () => {
  test("Every path in the catalog is unique and well formed", () => {
    const paths = catalogIndex.allPaths();

    expect(paths.length).toBeGreaterThan(0);
    expect(new Set(paths).size).toBe(paths.length);

    for (const path of paths) {
      expect(path).toMatch(/^[a-z0-9-]+(\.[a-z0-9-]+){0,2}$/);
    }
  });

  test("Finds an item with the labels of its ancestors", () => {
    const found = catalogIndex.find("esportes.corrida.tenis-de-corrida");

    expect(found?.node.label).toBe("Tênis de corrida");
    expect(found?.labels).toEqual([
      "Esportes e movimento",
      "Corrida",
      "Tênis de corrida",
    ]);
  });

  test("Unknown path is not found", () => {
    expect(catalogIndex.find("esportes.nao-existe")).toBeNull();
    expect(catalogIndex.isSelectable("esportes.nao-existe")).toBe(false);
  });

  test("Paths deeper than three levels do not exist", () => {
    expect(catalogIndex.find("esportes.corrida.tenis-de-corrida.x")).toBeNull();
  });

  test("Custom interests go into categories, subcategories or 'outros'", () => {
    expect(catalogIndex.isValidCustomParent("outros")).toBe(true);
    expect(catalogIndex.isValidCustomParent("esportes")).toBe(true);
    expect(catalogIndex.isValidCustomParent("esportes.corrida")).toBe(true);
    expect(
      catalogIndex.isValidCustomParent("esportes.corrida.tenis-de-corrida"),
    ).toBe(false);
    expect(catalogIndex.isValidCustomParent("nao-existe")).toBe(false);
  });

  test("Display labels", () => {
    expect(catalogIndex.displayLabel("esportes")).toBe("Esportes e movimento");
    expect(catalogIndex.displayLabel("esportes.corrida")).toBe("Corrida");
    expect(catalogIndex.displayLabel("esportes.corrida.tenis-de-corrida")).toBe(
      "Corrida: Tênis de corrida",
    );
  });

  test("Deprecated nodes and their descendants are not selectable", () => {
    const index = createCatalogIndex(testCatalog);

    expect(index.isSelectable("musica.rock.vinil")).toBe(true);
    expect(index.isSelectable("musica.rock.fita")).toBe(false);
    expect(index.isSelectable("musica.antigo")).toBe(false);
    expect(index.isSelectable("musica.antigo.gramofone")).toBe(false);
    // Continua encontrável, para aparecer em perfis que já o tinham.
    expect(index.find("musica.rock.fita")?.node.label).toBe("Fita K7");
    expect(index.isValidCustomParent("musica.antigo")).toBe(false);
  });

  // Quem já tinha um "Outro" num lugar que saiu do catálogo continua podendo
  // salvar o perfil: o lugar vale para esse texto que já existia.
  test("A deprecated parent stays valid for customs already saved there", () => {
    const index = createCatalogIndex(testCatalog);
    const saved = new Set(["musica.antigo"]);

    expect(index.isValidCustomParent("musica.antigo", saved)).toBe(true);
    expect(index.isValidCustomParent("musica.antigo", new Set())).toBe(false);
    expect(
      index.isValidCustomParent("nao-existe", new Set(["nao-existe"])),
    ).toBe(false);
  });
});
