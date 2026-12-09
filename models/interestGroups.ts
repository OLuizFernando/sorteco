import catalogIndex, { CUSTOM_GENERAL_PARENT } from "models/catalogIndex";

type Interest = { path: string; label: string };
type CustomInterest = {
  parent_slug: string;
  parent_label: string;
  text: string;
};

export type InterestGroup = {
  slug: string;
  label: string;
  interests: Interest[];
  customs: CustomInterest[];
};

function categoryOf(path: string) {
  return path.split(".")[0];
}

// A área geral "Outros" fica sempre por último.
function groupPosition(slug: string) {
  return slug === CUSTOM_GENERAL_PARENT
    ? Number.POSITIVE_INFINITY
    : catalogIndex.position(slug);
}

// Agrupa o perfil por categoria para quem lê saber de onde vem cada gosto
// ("Distopias" é de livros, não de filmes). Grupos e chips seguem a ordem do
// catálogo; os "Outro" de um mesmo lugar, a ordem alfabética.
export function groupInterests(
  interests: Interest[],
  customs: CustomInterest[],
): InterestGroup[] {
  const groups = new Map<string, InterestGroup>();

  function groupFor(slug: string) {
    let group = groups.get(slug);
    if (!group) {
      group = {
        slug,
        label: catalogIndex.displayLabel(slug),
        interests: [],
        customs: [],
      };
      groups.set(slug, group);
    }
    return group;
  }

  for (const item of interests)
    groupFor(categoryOf(item.path)).interests.push(item);
  for (const item of customs)
    groupFor(categoryOf(item.parent_slug)).customs.push(item);

  const byText = (a: CustomInterest, b: CustomInterest) =>
    a.text.localeCompare(b.text, "pt-BR", { sensitivity: "base" });

  return [...groups.values()]
    .sort((a, b) => groupPosition(a.slug) - groupPosition(b.slug))
    .map((group) => ({
      ...group,
      interests: [...group.interests].sort(
        (a, b) => catalogIndex.position(a.path) - catalogIndex.position(b.path),
      ),
      customs: [...group.customs].sort(
        (a, b) =>
          catalogIndex.position(a.parent_slug) -
            catalogIndex.position(b.parent_slug) || byText(a, b),
      ),
    }));
}
