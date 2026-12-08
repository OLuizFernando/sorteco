import { useId, useMemo, useState } from "react";
import { CaretDown, MagnifyingGlass, Plus, X } from "@phosphor-icons/react";
import Chip from "components/Chip";
import { catalog, type CatalogNode } from "models/catalog";
import catalogIndex from "models/catalogIndex";
import { normalizeName } from "utils/names";
import type { CustomInterest } from "components/participant/types";

export const CUSTOM_MAX_LENGTH = 40;
export const CUSTOMS_PER_PARENT = 5;

type Props = {
  selected: Set<string>;
  customs: CustomInterest[];
  onToggle: (path: string) => void;
  onAddCustom: (parentSlug: string, text: string) => void;
  onRemoveCustom: (custom: CustomInterest) => void;
};

type FlatNode = {
  path: string;
  label: string;
  context: string;
  search: string;
};

function flatten(
  nodes: CatalogNode[],
  parentPath = "",
  parentLabels: string[] = [],
): FlatNode[] {
  return nodes.flatMap((node) => {
    const path = parentPath ? `${parentPath}.${node.slug}` : node.slug;
    const self: FlatNode = {
      path,
      label: node.label,
      context: parentLabels.join(" / "),
      search: normalizeName(node.label),
    };
    return [
      self,
      ...flatten(node.children ?? [], path, [...parentLabels, node.label]),
    ];
  });
}

function countUnder(
  path: string,
  selected: Set<string>,
  customs: CustomInterest[],
) {
  const prefix = `${path}.`;
  let count = 0;
  for (const item of selected)
    if (item === path || item.startsWith(prefix)) count++;
  for (const custom of customs) {
    if (custom.parent_slug === path || custom.parent_slug.startsWith(prefix))
      count++;
  }
  return count;
}

// Nó que saiu do catálogo só aparece para quem já tinha marcado.
function visibleChildren(
  node: CatalogNode,
  parentPath: string,
  selected: Set<string>,
) {
  return (node.children ?? []).filter(
    (child) => !child.deprecated || selected.has(`${parentPath}.${child.slug}`),
  );
}

function CustomAdder({
  parentSlug,
  parentLabel,
  customs,
  onAdd,
  onRemove,
}: {
  parentSlug: string;
  parentLabel: string;
  customs: CustomInterest[];
  onAdd: Props["onAddCustom"];
  onRemove: Props["onRemoveCustom"];
}) {
  const inputId = useId();
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const mine = customs.filter((custom) => custom.parent_slug === parentSlug);
  const full = mine.length >= CUSTOMS_PER_PARENT;

  function submit() {
    const clean = text.replace(/\s+/g, " ").trim();
    if (!clean) return;
    onAdd(parentSlug, clean);
    setText("");
    setOpen(false);
  }

  return (
    <div className="mt-3 flex flex-wrap items-center gap-2">
      {mine.map((custom) => (
        <span
          key={custom.text}
          className="inline-flex min-h-11 items-center gap-1 rounded-pill bg-coral-soft py-1 pr-1 pl-4 text-[15px] font-semibold text-coral-ink ring-2 ring-coral"
        >
          {custom.text}
          <button
            type="button"
            onClick={() => onRemove(custom)}
            className="inline-flex size-9 items-center justify-center rounded-pill hover:bg-white/60"
            aria-label={`Tirar ${custom.text}`}
          >
            <X />
          </button>
        </span>
      ))}

      {open ? (
        <div className="flex w-full flex-wrap items-center gap-2">
          <label htmlFor={inputId} className="sr-only">
            Outro interesse em {parentLabel}
          </label>
          <input
            id={inputId}
            autoFocus
            maxLength={CUSTOM_MAX_LENGTH}
            value={text}
            onChange={(changeEvent) => setText(changeEvent.target.value)}
            onKeyDown={(keyEvent) => {
              if (keyEvent.key === "Enter") {
                keyEvent.preventDefault();
                submit();
              }
            }}
            placeholder="Escreva aqui"
            className="min-h-11 flex-1 rounded-pill bg-white px-4 ring-1 ring-field-line focus:outline-none focus-visible:ring-2 focus-visible:ring-navy"
          />
          <button
            type="button"
            onClick={submit}
            className="min-h-11 rounded-pill bg-navy px-4 font-bold text-white"
          >
            Adicionar
          </button>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="min-h-11 px-2 font-semibold text-navy-muted"
          >
            Cancelar
          </button>
        </div>
      ) : full ? (
        <span className="text-[14px] text-navy-muted">Até 5 aqui.</span>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex min-h-11 items-center gap-1 rounded-pill px-4 text-[15px] font-semibold border-2 border-dashed border-navy-muted text-navy hover:bg-white"
        >
          <Plus />
          Outro
        </button>
      )}
    </div>
  );
}

function Counter({ count }: { count: number }) {
  if (count === 0) return null;
  return (
    <span className="inline-flex h-7 min-w-7 shrink-0 items-center justify-center rounded-pill bg-coral px-2 text-[15px] font-bold text-navy">
      {count}
      <span className="sr-only">{count === 1 ? " marcado" : " marcados"}</span>
    </span>
  );
}

function Section({
  node,
  path,
  level,
  props,
}: {
  node: CatalogNode;
  path: string;
  level: 1 | 2;
  props: Props;
}) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const children = visibleChildren(node, path, props.selected);
  const leaves = children.filter((child) => !child.children?.length);
  const branches = children.filter((child) => child.children?.length);
  const count = countUnder(path, props.selected, props.customs);

  return (
    <div
      className={
        level === 1
          ? "rounded-card bg-white shadow-soft"
          : "border-t border-line"
      }
    >
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen(!open)}
        className={`flex w-full items-center gap-3 text-left ${
          level === 1 ? "min-h-16 px-5 py-3" : "min-h-12 px-1 py-2"
        }`}
      >
        <span
          className={`flex-1 ${level === 1 ? "font-display text-xl font-bold" : "font-bold"}`}
        >
          {node.label}
        </span>
        <Counter count={count} />
        <span
          className={`text-navy-muted transition-transform duration-200 ${open ? "rotate-180" : ""}`}
        >
          <CaretDown />
        </span>
      </button>

      {open ? (
        <div id={panelId} className={level === 1 ? "px-5 pb-5" : "px-1 pb-4"}>
          <div className="flex flex-wrap gap-2">
            <Chip
              selected={props.selected.has(path)}
              onToggle={() => props.onToggle(path)}
            >
              Qualquer coisa de {node.label.toLowerCase()}
            </Chip>
            {leaves.map((leaf) => {
              const leafPath = `${path}.${leaf.slug}`;
              return (
                <Chip
                  key={leafPath}
                  selected={props.selected.has(leafPath)}
                  onToggle={() => props.onToggle(leafPath)}
                >
                  {leaf.label}
                </Chip>
              );
            })}
          </div>

          <CustomAdder
            parentSlug={path}
            parentLabel={node.label}
            customs={props.customs}
            onAdd={props.onAddCustom}
            onRemove={props.onRemoveCustom}
          />

          {branches.length > 0 ? (
            <div className="mt-4">
              {branches.map((branch) => (
                <Section
                  key={branch.slug}
                  node={branch}
                  path={`${path}.${branch.slug}`}
                  level={2}
                  props={props}
                />
              ))}
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

// Só "curto": não existe "não curto". A busca ignora acento e maiúscula, e o
// que ela não acha vira um interesse escrito na área geral "Outros".
export default function InterestPicker(props: Props) {
  const searchId = useId();
  const [query, setQuery] = useState("");
  const flat = useMemo(() => flatten(catalog), []);
  const normalizedQuery = normalizeName(query);

  const results = useMemo(() => {
    if (normalizedQuery.length < 2) return [];
    return flat
      .filter(
        (node) =>
          node.search.includes(normalizedQuery) &&
          catalogIndex.isSelectable(node.path),
      )
      .slice(0, 40);
  }, [flat, normalizedQuery]);

  const generalCustoms = props.customs.filter(
    (custom) => custom.parent_slug === "outros",
  );
  const generalFull = generalCustoms.length >= CUSTOMS_PER_PARENT;
  const cleanQuery = query
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, CUSTOM_MAX_LENGTH);

  return (
    <div>
      <label htmlFor={searchId} className="block font-bold">
        Procurar
      </label>
      <div className="relative mt-1.5">
        <span className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-navy-muted">
          <MagnifyingGlass />
        </span>
        <input
          id={searchId}
          type="search"
          value={query}
          onChange={(changeEvent) => setQuery(changeEvent.target.value)}
          placeholder="Ex.: café, Grêmio, crochê"
          className="block min-h-12 w-full rounded-pill bg-white pr-4 pl-11 text-[17px] shadow-soft ring-1 ring-field-line focus:outline-none focus-visible:ring-2 focus-visible:ring-navy"
        />
      </div>

      {normalizedQuery.length >= 2 ? (
        <div
          className="mt-4 rounded-card bg-white p-5 shadow-soft"
          aria-live="polite"
        >
          {results.length > 0 ? (
            <ul className="flex flex-wrap gap-2">
              {results.map((node) => (
                <li key={node.path}>
                  <Chip
                    selected={props.selected.has(node.path)}
                    onToggle={() => props.onToggle(node.path)}
                  >
                    {node.label}
                    {node.context ? (
                      <span className="font-normal text-navy-muted">
                        &nbsp;em {node.context}
                      </span>
                    ) : null}
                  </Chip>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-navy-muted">Nada no catálogo com esse nome.</p>
          )}

          {cleanQuery && !generalFull ? (
            <button
              type="button"
              onClick={() => {
                props.onAddCustom("outros", cleanQuery);
                setQuery("");
              }}
              className="mt-4 inline-flex min-h-11 items-center gap-1.5 text-left font-semibold text-navy underline underline-offset-4"
            >
              <Plus />
              Não achou? Adicionar &apos;{cleanQuery}&apos; como outro interesse
            </button>
          ) : null}
        </div>
      ) : null}

      {generalCustoms.length > 0 ? (
        <div className="mt-4">
          <p className="font-bold">Outros interesses</p>
          <CustomAdder
            parentSlug="outros"
            parentLabel="Outros"
            customs={props.customs}
            onAdd={props.onAddCustom}
            onRemove={props.onRemoveCustom}
          />
        </div>
      ) : null}

      <div className="mt-5 space-y-3">
        {catalog
          .filter(
            (node) =>
              !node.deprecated ||
              countUnder(node.slug, props.selected, props.customs) > 0,
          )
          .map((node) => (
            <Section
              key={node.slug}
              node={node}
              path={node.slug}
              level={1}
              props={props}
            />
          ))}
      </div>
    </div>
  );
}
