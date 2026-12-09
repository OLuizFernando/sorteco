import Head from "next/head";
import Link from "next/link";
import type { GetStaticProps } from "next";
import SocialMeta from "components/SocialMeta";
import JsonLd from "components/site/JsonLd";
import SiteHeader from "components/site/SiteHeader";
import SiteFooter from "components/site/SiteFooter";
import Breadcrumb from "components/site/Breadcrumb";
import GiftGuideCta from "components/site/GiftGuideCta";
import { GIFT_GUIDES } from "content/giftGuides";
import webserver from "infra/webserver";
import { catalog } from "models/catalog";
import { canonicalUrl } from "utils/canonicalUrl";

const TITLE = "Ideias de presente para amigo secreto, por gosto | Sorteco";
const DESCRIPTION =
  "Tirou alguém e travou? Veja ideias de presente de amigo secreto para 25 gostos diferentes, de esporte a leitura, café, plantas, games e crianças.";
const CANONICAL = canonicalUrl("/ideias-de-presente");

type Category = {
  slug: string;
  label: string;
  audience: string;
  examples: string[];
};

type Props = { origin: string; categories: Category[] };

// A ordem é a do catálogo, a mesma do seletor de interesses do perfil.
export const getStaticProps: GetStaticProps<Props> = async () => ({
  props: {
    origin: webserver.origin,
    categories: catalog
      .filter((category) => !category.deprecated)
      .map((category) => {
        const guide = GIFT_GUIDES.find((item) => item.slug === category.slug);
        if (!guide) {
          throw new Error(`Categoria sem guia: ${category.slug}`);
        }

        return {
          slug: category.slug,
          label: category.label,
          audience: guide.audience,
          examples: (category.children ?? [])
            .filter((node) => !node.deprecated)
            .slice(0, 4)
            .map((node) => node.label),
        };
      }),
  },
});

export default function GiftIdeas({ origin, categories }: Props) {
  const trail = [
    { name: "Início", path: "/" },
    { name: "Ideias de presente", path: "/ideias-de-presente" },
  ];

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
      <JsonLd
        blocks={[
          {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: trail.map((item, index) => ({
              "@type": "ListItem",
              position: index + 1,
              name: item.name,
              item: canonicalUrl(item.path),
            })),
          },
        ]}
      />

      <SiteHeader />

      <main className="mx-auto max-w-[1040px] px-5 pb-16">
        <Breadcrumb trail={trail} />

        <h1 className="mt-4 max-w-[20ch] text-[40px] font-extrabold tracking-tight sm:text-6xl">
          Ideias de presente para amigo secreto
        </h1>
        <p className="mt-5 max-w-[56ch] text-lg text-navy-muted sm:text-xl">
          Tirou alguém e travou? Escolha o gosto da pessoa e veja ideias
          separadas por estilo. São as mesmas listas que a turma usa para montar
          o perfil de interesses no Sorteco.
        </p>

        <ul className="mt-12 grid gap-x-10 border-t border-line sm:grid-cols-2">
          {categories.map((category) => (
            <li key={category.slug} className="border-b border-line">
              <Link
                href={`/ideias-de-presente/${category.slug}`}
                className="group block py-5"
              >
                <span className="font-display text-2xl font-extrabold group-hover:text-coral-strong">
                  {category.label}
                </span>
                <span className="mt-1 block text-[15px] text-navy-muted">
                  Para {category.audience}: {category.examples.join(", ")} e
                  mais.
                </span>
              </Link>
            </li>
          ))}
        </ul>

        <GiftGuideCta />
      </main>

      <SiteFooter />
    </>
  );
}
