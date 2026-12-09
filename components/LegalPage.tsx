import Link from "next/link";
import type { ReactNode } from "react";
import Page from "components/Page";
import Logo from "components/Logo";
import LegalLinks from "components/LegalLinks";
import { LEGAL_ENTITY, LEGAL_LAST_UPDATED } from "utils/legalEntity";

// A moldura das duas páginas legais. É texto corrido longo, então o que manda é
// a largura da coluna (a estreita, de 560px, a mesma das telas do
// participante) e o espaço entre linhas. Nada de humor aqui: é instrução.

type LegalPageProps = {
  title: string;
  // O caminho público da página (`/privacidade`), que vira o canonical.
  path: string;
  intro: string;
  children: ReactNode;
};

function formatUpdatedAt(date: string): string {
  return new Intl.DateTimeFormat("pt-BR", {
    timeZone: "UTC",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(`${date}T12:00:00Z`));
}

export default function LegalPage({
  title,
  path,
  intro,
  children,
}: LegalPageProps) {
  return (
    <Page title={title} canonicalPath={path}>
      <div className="pt-6 pb-10">
        <Link
          href="/"
          className="inline-flex min-h-11 items-center"
          aria-label="Início do Sorteco"
        >
          <Logo size="sm" />
        </Link>
      </div>

      <h1 className="text-4xl font-extrabold">{title}</h1>
      <p className="mt-3 text-lg text-navy-muted">{intro}</p>
      <p className="mt-4 text-[15px] text-navy-muted">
        Atualizada em {formatUpdatedAt(LEGAL_LAST_UPDATED)}.
      </p>

      {/* Quem responde pelo serviço vem antes do texto: é o que alguém procura
          primeiro quando quer reclamar ou pedir alguma coisa. */}
      <dl className="mt-8 rounded-card bg-white px-6 py-5 shadow-soft">
        <div className="flex flex-col gap-0.5 sm:flex-row sm:gap-4">
          <dt className="font-bold sm:w-28 sm:shrink-0">Responsável</dt>
          <dd>{LEGAL_ENTITY.name}</dd>
        </div>
        <div className="mt-3 flex flex-col gap-0.5 sm:flex-row sm:gap-4">
          <dt className="font-bold sm:w-28 sm:shrink-0">Contato</dt>
          <dd>
            <SupportLink />
          </dd>
        </div>
      </dl>

      <div className="mt-12 flex flex-col gap-10">{children}</div>

      <LegalLinks className="mt-16 border-t border-line pt-6" />
    </Page>
  );
}

export function SupportLink() {
  return (
    <a
      href={`mailto:${LEGAL_ENTITY.email}`}
      className="font-semibold text-navy underline underline-offset-2"
    >
      {LEGAL_ENTITY.email}
    </a>
  );
}

// Seções numeradas porque o número dá endereço a um trecho: "veja o item 6" é
// o tipo de coisa que se escreve num e-mail de suporte.
export function Section({
  number,
  title,
  children,
}: {
  number: number;
  title: string;
  children: ReactNode;
}) {
  const anchor = `secao-${number}`;

  return (
    <section id={anchor} className="scroll-mt-8">
      <h2 className="text-2xl font-extrabold">
        <a href={`#${anchor}`}>
          {number}. {title}
        </a>
      </h2>
      <div className="mt-3 flex flex-col gap-3 leading-relaxed text-navy-muted [&_strong]:text-navy">
        {children}
      </div>
    </section>
  );
}

// Para o que é naturalmente tabular: dados coletados, prazos, prestadores. No
// celular vira uma pilha de blocos, porque três colunas em 360px não se leem.
export function DataTable({
  columns,
  rows,
}: {
  columns: [string, string, string];
  rows: [string, string, string][];
}) {
  return (
    <div className="mt-1 overflow-hidden rounded-field bg-white shadow-soft">
      <div className="hidden gap-4 border-b border-line px-4 py-3 font-bold text-navy sm:flex">
        {columns.map((column) => (
          <div key={column} className="flex-1">
            {column}
          </div>
        ))}
      </div>
      {rows.map((row, index) => (
        <div
          key={row[0]}
          className={`flex flex-col gap-2 px-4 py-3 sm:flex-row sm:gap-4 ${
            index > 0 ? "border-t border-line" : ""
          }`}
        >
          {row.map((cell, cellIndex) => (
            <div key={columns[cellIndex]} className="sm:flex-1">
              <span className="block text-[15px] font-bold text-navy sm:hidden">
                {columns[cellIndex]}
              </span>
              <span
                className={
                  cellIndex === 0 ? "font-semibold text-navy" : undefined
                }
              >
                {cell}
              </span>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
