import { catalog, type CatalogNode } from "models/catalog";

type IndexEntry = {
  node: CatalogNode;
  labels: string[];
  depth: number;
  // Ele mesmo ou algum ancestral saiu do catálogo.
  deprecated: boolean;
};

export const CUSTOM_GENERAL_PARENT = "outros";

// Um `Map` de caminho → nó, montado uma vez por catálogo. O catálogo é uma
// constante de código, então o índice do padrão vive enquanto o processo vive.
export function createCatalogIndex(nodes: CatalogNode[]) {
  const entries = new Map<string, IndexEntry>();

  function visit(
    children: CatalogNode[],
    parentPath: string | null,
    parentLabels: string[],
    parentDeprecated: boolean,
  ) {
    for (const node of children) {
      const path = parentPath ? `${parentPath}.${node.slug}` : node.slug;
      const labels = [...parentLabels, node.label];
      const deprecated = parentDeprecated || node.deprecated === true;

      entries.set(path, { node, labels, depth: labels.length, deprecated });

      if (node.children) visit(node.children, path, labels, deprecated);
    }
  }

  visit(nodes, null, [], false);

  function find(path: string): { node: CatalogNode; labels: string[] } | null {
    const entry = entries.get(path);
    return entry ? { node: entry.node, labels: entry.labels } : null;
  }

  function isSelectable(path: string): boolean {
    const entry = entries.get(path);
    return Boolean(entry && !entry.deprecated);
  }

  // "+ Outro" existe em categorias e subcategorias, e a busca manda o que não
  // achou para a área geral "outros". Item não recebe "Outro".
  // `alreadySaved`: lugares onde a pessoa já tem um "Outro" guardado. Um
  // lugar que saiu do catálogo continua valendo para eles, senão o perfil
  // inteiro deixaria de salvar.
  function isValidCustomParent(
    path: string,
    alreadySaved: Set<string> = new Set(),
  ): boolean {
    if (path === CUSTOM_GENERAL_PARENT) return true;

    const entry = entries.get(path);
    if (!entry || entry.depth > 2) return false;
    return !entry.deprecated || alreadySaved.has(path);
  }

  // O item leva o nome da subcategoria junto ("Corrida: Tênis de corrida"),
  // porque sozinho pode ser ambíguo no perfil de outra pessoa.
  function displayLabel(path: string): string {
    if (path === CUSTOM_GENERAL_PARENT) return "Outros";

    const entry = entries.get(path);
    if (!entry) return path;

    if (entry.depth === 3) return `${entry.labels[1]}: ${entry.labels[2]}`;

    return entry.node.label;
  }

  function allPaths(): string[] {
    return [...entries.keys()];
  }

  // Posição na ordem do catálogo (a mesma do seletor). O que não está no
  // catálogo vai para o fim.
  const positions = new Map([...entries.keys()].map((path, i) => [path, i]));

  function position(path: string): number {
    return positions.get(path) ?? Number.MAX_SAFE_INTEGER;
  }

  return {
    find,
    isSelectable,
    isValidCustomParent,
    displayLabel,
    allPaths,
    position,
  };
}

const catalogIndex = createCatalogIndex(catalog);

export default catalogIndex;
