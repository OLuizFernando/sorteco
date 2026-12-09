import Head from "next/head";
import Link from "next/link";
import type { GetStaticProps } from "next";
import { CaretDown, Check, X } from "@phosphor-icons/react";
import { ButtonLink } from "components/Button";
import SocialMeta from "components/SocialMeta";
import JsonLd from "components/site/JsonLd";
import SiteHeader from "components/site/SiteHeader";
import SiteFooter from "components/site/SiteFooter";
import RevealDemo from "components/landing/RevealDemo";
import {
  LANDING_COMPARISON,
  LANDING_FAQ,
  LANDING_STEPS,
} from "content/landing";
import webserver from "infra/webserver";
import { catalog, type CatalogNode } from "models/catalog";
import { CANONICAL_ORIGIN, canonicalUrl } from "utils/canonicalUrl";
import { LEGAL_ENTITY } from "utils/legalEntity";

// O termo que a busca resolve vem primeiro, e a marca no fim: quem ainda não
// conhece o Sorteco procura "amigo secreto online", não "Sorteco". O "grátis"
// é verdade para organizar (um plano pago, se vier, é extra) e é metade das
// buscas.
const TITLE = "Amigo secreto online grátis, com dicas de presente | Sorteco";
const DESCRIPTION =
  "Sorteie o amigo secreto pelo celular e mande um link só no grupo. Cada um conta do que gosta, e ninguém espia o resultado. Grátis, sem cadastro para a turma.";
const CANONICAL = canonicalUrl("/");

// `FAQPage`: o Google restringiu o rich result dele a sites de saúde e governo,
// mas os buscadores por IA leem a marcação. `WebApplication` com `Offer` de
// preço zero: é o que o Sorteco cobra hoje para organizar.
const JSON_LD = [
  {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Sorteco",
    url: CANONICAL,
    logo: `${CANONICAL_ORIGIN}/apple-touch-icon.png`,
    email: LEGAL_ENTITY.email,
  },
  {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "Sorteco",
    url: CANONICAL,
    inLanguage: "pt-BR",
  },
  {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "Sorteco",
    url: CANONICAL,
    description: DESCRIPTION,
    applicationCategory: "LifestyleApplication",
    operatingSystem: "Qualquer navegador",
    inLanguage: "pt-BR",
    offers: { "@type": "Offer", price: "0", priceCurrency: "BRL" },
  },
  {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: LANDING_FAQ.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  },
];

type Props = {
  origin: string;
  categories: { slug: string; label: string }[];
  optionCount: number;
};

function countOptions(nodes: CatalogNode[]): number {
  return nodes
    .filter((node) => !node.deprecated)
    .reduce((total, node) => total + 1 + countOptions(node.children ?? []), 0);
}

// O endereço do site sai do servidor, na hora do build: no navegador não dá
// para saber se este é o deploy de produção ou um de preview. O catálogo
// também fica aqui: importado no componente, ele iria inteiro para o bundle.
export const getStaticProps: GetStaticProps<Props> = async () => {
  const active = catalog.filter((category) => !category.deprecated);

  return {
    props: {
      origin: webserver.origin,
      categories: active.map(({ slug, label }) => ({ slug, label })),
      // Arredondado para baixo, na centena: "mais de 1.000" continua
      // verdade quando o catálogo cresce, e não muda a cada item novo.
      optionCount: Math.floor(countOptions(active) / 100) * 100,
    },
  };
};

export default function Home({ origin, categories, optionCount }: Props) {
  return (
    <>
      <Head>
        <title>{TITLE}</title>
        <meta name="description" content={DESCRIPTION} />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="canonical" href={CANONICAL} />
      </Head>
      <SocialMeta
        title={TITLE}
        description={DESCRIPTION}
        url={CANONICAL}
        image={`${origin}/api/og/site`}
        imageAlt="sorteco! Amigo secreto com dicas de presente."
      />
      <JsonLd blocks={JSON_LD} />

      <SiteHeader />

      <main className="mx-auto max-w-[1040px] px-5">
        <section className="grid items-center gap-12 pt-10 pb-20 md:grid-cols-[1.2fr_1fr] md:pt-20 md:pb-28">
          <div>
            <h1 className="text-[42px] font-extrabold tracking-tight sm:text-6xl">
              Amigo secreto online, com dicas de presente.
            </h1>
            <p className="mt-5 max-w-[40ch] text-lg text-navy-muted sm:text-xl">
              Cadastre a turma, sorteie e mande um link só no grupo do WhatsApp.
              Cada um descobre quem tirou e conta do que gosta. Nem você vê o
              sorteio dos outros.
            </p>
            <div className="mt-8">
              <ButtonLink href="/entrar" className="px-7 text-lg">
                Criar meu amigo secreto
              </ButtonLink>
              <p className="mt-3 text-[15px] text-navy-muted">
                Grátis para organizar. Quem participa não precisa criar conta.
              </p>
            </div>
          </div>

          <RevealDemo />
        </section>

        <section aria-labelledby="como-funciona" className="pb-24">
          <h2
            id="como-funciona"
            className="text-3xl font-extrabold sm:text-4xl"
          >
            Como funciona o sorteio
          </h2>
          {/* É uma sequência de verdade, então leva número. O tracejado que
              liga os passos é o picote do bilhete do convite (a prévia do
              link do evento). */}
          <ol className="relative mt-10 grid gap-8 md:grid-cols-4 md:gap-6">
            <span
              aria-hidden="true"
              className="absolute top-0 bottom-0 left-[21px] border-l-2 border-dashed border-coral md:top-[21px] md:right-[12%] md:bottom-auto md:left-[12%] md:border-t-2 md:border-l-0"
            />
            {LANDING_STEPS.map((step, index) => (
              <li
                key={step.title}
                className="relative grid grid-cols-[44px_1fr] gap-x-4 md:block"
              >
                <span
                  aria-hidden="true"
                  className="relative inline-flex size-11 items-center justify-center rounded-pill bg-coral font-display text-2xl font-extrabold text-navy ring-4 ring-cream md:mx-auto md:flex"
                >
                  {index + 1}
                </span>
                <div className="md:mt-4 md:text-center">
                  <h3 className="text-xl font-bold">{step.title}</h3>
                  <p className="mt-1.5 text-navy-muted">{step.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="papelzinho" className="pb-24">
          <h2 id="papelzinho" className="text-3xl font-extrabold sm:text-4xl">
            Melhor que o papelzinho
          </h2>
          <p className="mt-3 max-w-[52ch] text-lg text-navy-muted">
            A brincadeira é a mesma de sempre. Só sai do papel tudo o que dava
            errado.
          </p>
          {/* Tabela a partir do `sm`. No celular, duas colunas não cabem: cada
              linha empilha o papelzinho sobre o Sorteco, e o rótulo da coluna,
              que some junto com o cabeçalho, vai para o leitor de tela. */}
          <div className="mt-8 overflow-hidden rounded-card bg-white shadow-soft">
            <table className="block w-full border-collapse text-left sm:table sm:table-fixed">
              <thead className="sr-only sm:not-sr-only sm:table-header-group">
                <tr className="border-b border-line">
                  <th
                    scope="col"
                    className="px-6 py-4 text-[15px] font-bold text-navy-muted"
                  >
                    No papelzinho
                  </th>
                  <th
                    scope="col"
                    className="bg-coral-soft/50 px-6 py-4 font-display text-xl font-extrabold"
                  >
                    No sorteco<span className="text-coral-strong">!</span>
                  </th>
                </tr>
              </thead>
              <tbody className="block sm:table-row-group">
                {LANDING_COMPARISON.map((row) => (
                  <tr
                    key={row.paper}
                    className="block border-b border-line last:border-b-0 sm:table-row"
                  >
                    <td className="block px-5 pt-4 pb-2 align-top text-[15px] text-navy-muted sm:table-cell sm:px-6 sm:py-4 sm:text-base">
                      <span className="flex gap-2">
                        <X className="mt-1 shrink-0" />
                        <span>
                          <span className="sr-only sm:hidden">
                            No papelzinho:{" "}
                          </span>
                          {row.paper}
                        </span>
                      </span>
                    </td>
                    <td className="block px-5 pt-2 pb-4 align-top font-semibold sm:table-cell sm:bg-coral-soft/50 sm:px-6 sm:py-4">
                      <span className="flex gap-2">
                        <Check className="mt-1 shrink-0 text-coral-ink" />
                        <span>
                          <span className="sr-only sm:hidden">
                            No Sorteco:{" "}
                          </span>
                          {row.sorteco}
                        </span>
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section aria-labelledby="ideias" className="pb-24">
          <h2 id="ideias" className="text-3xl font-extrabold sm:text-4xl">
            Sem ideia do que dar?
          </h2>
          <p className="mt-3 max-w-[56ch] text-lg text-navy-muted">
            O perfil de interesses tem mais de{" "}
            {optionCount.toLocaleString("pt-BR")} opções para cada um marcar do
            que gosta. Enquanto a sua turma não preenche, veja ideias de
            presente por gosto:
          </p>
          <ul className="mt-6 flex flex-wrap gap-2.5">
            {categories.map((category) => (
              <li key={category.slug}>
                <Link
                  href={`/ideias-de-presente/${category.slug}`}
                  className="inline-flex min-h-11 items-center rounded-pill bg-white px-4 py-2 text-[15px] font-semibold text-navy ring-1 ring-line transition-colors duration-150 hover:bg-coral-soft hover:text-coral-ink hover:ring-coral"
                >
                  {category.label}
                </Link>
              </li>
            ))}
          </ul>
          <Link
            href="/ideias-de-presente"
            className="mt-6 inline-flex min-h-11 items-center font-bold underline underline-offset-4"
          >
            Ver todas as ideias de presente
          </Link>
        </section>

        <section aria-labelledby="perguntas" className="pb-24">
          <h2 id="perguntas" className="text-3xl font-extrabold sm:text-4xl">
            Perguntas frequentes
          </h2>
          <div className="mt-8 divide-y divide-line rounded-card bg-white px-5 shadow-soft sm:px-8">
            {LANDING_FAQ.map((item) => (
              <details key={item.question} className="group">
                <summary className="flex min-h-14 list-none items-center justify-between gap-4 py-4 text-lg font-bold [&::-webkit-details-marker]:hidden">
                  {item.question}
                  <CaretDown className="shrink-0 text-navy-muted transition-transform duration-200 group-open:rotate-180" />
                </summary>
                <p className="max-w-[65ch] pb-5 text-navy-muted">
                  {item.answer}
                </p>
              </details>
            ))}
          </div>
        </section>

        <section
          aria-labelledby="comecar"
          className="mb-16 rounded-card bg-navy px-6 py-12 text-center sm:px-12 sm:py-16"
        >
          <h2
            id="comecar"
            className="mx-auto max-w-[18ch] text-3xl font-extrabold text-cream sm:text-5xl"
          >
            Psiu... a turma está esperando o sorteio.
          </h2>
          <div className="mt-8">
            <ButtonLink
              href="/entrar"
              variant="secondary"
              className="px-7 text-lg ring-0"
            >
              Criar meu amigo secreto
            </ButtonLink>
          </div>
          <p className="mt-4 text-[15px] text-cream/80">
            Grátis para organizar, sem cadastro para a turma.
          </p>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
