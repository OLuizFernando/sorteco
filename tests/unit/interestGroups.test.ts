import { groupInterests } from "models/interestGroups";

function interest(path: string, label: string) {
  return { path, label };
}

function custom(parent_slug: string, parent_label: string, text: string) {
  return { parent_slug, parent_label, text };
}

describe("groupInterests", () => {
  test("Nothing marked means no groups", () => {
    expect(groupInterests([], [])).toEqual([]);
  });

  test("Groups by category, in catalog order, with 'Outros' last", () => {
    const groups = groupInterests(
      [
        interest(
          "leitura.ficcao-cientifica.distopias",
          "Ficção científica: Distopias",
        ),
        interest("esportes", "Esportes e movimento"),
        interest("leitura.fantasia", "Fantasia"),
      ],
      [
        custom("outros", "Outros", "Xadrez gigante"),
        custom("leitura.fantasia", "Fantasia", "Brandon Sanderson"),
      ],
    );

    expect(groups).toEqual([
      {
        slug: "esportes",
        label: "Esportes e movimento",
        interests: [interest("esportes", "Esportes e movimento")],
        customs: [],
      },
      {
        slug: "leitura",
        label: "Livros e leitura",
        // Fantasia vem antes de Ficção científica no catálogo.
        interests: [
          interest("leitura.fantasia", "Fantasia"),
          interest(
            "leitura.ficcao-cientifica.distopias",
            "Ficção científica: Distopias",
          ),
        ],
        customs: [custom("leitura.fantasia", "Fantasia", "Brandon Sanderson")],
      },
      {
        slug: "outros",
        label: "Outros",
        interests: [],
        customs: [custom("outros", "Outros", "Xadrez gigante")],
      },
    ]);
  });

  test("A category with only custom interests still gets its place", () => {
    const groups = groupInterests(
      [interest("leitura.fantasia", "Fantasia")],
      [custom("esportes", "Esportes e movimento", "Peteca")],
    );

    expect(groups.map((group) => group.slug)).toEqual(["esportes", "leitura"]);
  });

  test("Custom interests in the same place are sorted by text", () => {
    const [group] = groupInterests(
      [],
      [
        custom("leitura.fantasia", "Fantasia", "tolkien"),
        custom("leitura", "Livros e leitura", "Zines"),
        custom("leitura.fantasia", "Fantasia", "Brandon Sanderson"),
      ],
    );

    expect(group.customs.map((item) => item.text)).toEqual([
      "Zines",
      "Brandon Sanderson",
      "tolkien",
    ]);
  });

  test("A category that left the catalog is shown, after the current ones", () => {
    const groups = groupInterests(
      [
        interest("nao-existe.algo", "nao-existe.algo"),
        interest("esportes", "Esportes e movimento"),
      ],
      [],
    );

    expect(groups.map((group) => group.slug)).toEqual([
      "esportes",
      "nao-existe",
    ]);
  });
});
