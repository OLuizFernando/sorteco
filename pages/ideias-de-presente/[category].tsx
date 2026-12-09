import Head from "next/head";
import Link from "next/link";
import type { GetStaticPaths, GetStaticProps } from "next";
import { Lightbulb } from "@phosphor-icons/react";
import SocialMeta from "components/SocialMeta";
import JsonLd from "components/site/JsonLd";
import SiteHeader from "components/site/SiteHeader";
import SiteFooter from "components/site/SiteFooter";
import Breadcrumb from "components/site/Breadcrumb";
import GiftGuideCta from "components/site/GiftGuideCta";
import { findGiftGuide, type GiftGuide } from "content/giftGuides";
import webserver from "infra/webserver";
import { catalog, type CatalogNode } from "models/catalog";
import { canonicalUrl } from "utils/canonicalUrl";

type Group = { label: string; items: string[] };

type Props = {
  origin: string;
  label: string;
  guide: GiftGuide;
  groups: Group[];
  related: { slug: string; label: string }[];
};

function activeChildren(node: CatalogNode): CatalogNode[] {
  return (node.children ?? []).filter((child) => !child.deprecated);
}

// Cada subcategoria com itens vira um grupo com título. As que não têm itens
// (folhas no segundo nível, como "Sapatilhas e rasteirinhas") se juntam num
// grupo só no fim, para não virarem títulos com uma lista vazia embaixo.
function buildGroups(category: CatalogNode): Group[] {
  const subcategories = activeChildren(category);
  const groups = subcategories
    .filter((node) => activeChildren(node).length > 0)
    .map((node) => ({
      label: node.label,
      items: activeChildren(node).map((item) => item.label),
    }));
  const loose = subcategories
    .filter((node) => activeChildren(node).length === 0)
    .map((node) => node.label);

  return loose.length > 0
    ? [...groups, { label: "Também vale", items: loose }]
    : groups;
}

// `fallback: false`: fora das categorias do catálogo, 404. Uma rota que
// responde 200 para qualquer endereço inventado é convite para indexarem lixo.
export const getStaticPaths: GetStaticPaths = async () => ({
  paths: catalog
    .filter((category) => !category.deprecated)
    .map((category) => ({ params: { category: category.slug } })),
  fallback: false,
});

export const getStaticProps: GetStaticProps<Props> = async ({ params }) => {
  const slug = String(params?.category);
  const category = catalog.find((node) => node.slug === slug);
  const guide = findGiftGuide(slug);

  if (!category || category.deprecated || !guide) {
    return { notFound: true };
  }

  return {
    props: {
      origin: webserver.origin,
      label: category.label,
      guide,
      groups: buildGroups(category),
      related: guide.related.map((relatedSlug) => ({
        slug: relatedSlug,
        label:
          catalog.find((node) => node.slug === relatedSlug)?.label ??
          relatedSlug,
      })),
    },
  };
};

export default function GiftIdeasCategory({
  origin,
  label,
  guide,
  groups,
  related,
}: Props) {
  const heading = `Presente de amigo secreto para ${guide.audience}`;
  const title = `${heading} | Sorteco`;
  const path = `/ideias-de-presente/${guide.slug}`;
  const canonical = canonicalUrl(path);
  const trail = [
    { name: "Início", path: "/" },
    { name: "Ideias de presente", path: "/ideias-de-presente" },
    { name: label, path },
  ];

  return (
    <>
      <Head>
        <title>{title}</title>
        <meta name="description" content={guide.description} />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="canonical" href={canonical} />
      </Head>
      <SocialMeta
        title={heading}
        description={guide.description}
        url={canonical}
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

        <div className="grid gap-10 pt-4 md:grid-cols-[1.4fr_1fr] md:items-start">
          <div>
            <h1 className="text-[38px] font-extrabold tracking-tight sm:text-5xl">
              {heading}
            </h1>
            <p className="mt-5 max-w-[58ch] text-lg text-navy-muted sm:text-xl">
              {guide.intro}
            </p>
          </div>

          <aside
            aria-labelledby="antes-de-comprar"
            className="rounded-card bg-white p-6 shadow-soft"
          >
            <h2
              id="antes-de-comprar"
              className="flex items-center gap-2 text-xl font-bold"
            >
              <span className="inline-flex size-9 items-center justify-center rounded-pill bg-coral-soft text-coral-ink">
                <Lightbulb />
              </span>
              Antes de comprar
            </h2>
            <p className="mt-3 text-navy-muted">{guide.tip}</p>
          </aside>
        </div>

        <section aria-labelledby="ideias" className="pt-16">
          <h2 id="ideias" className="text-3xl font-extrabold sm:text-4xl">
            Ideias por estilo
          </h2>
          <div className="mt-8 gap-10 md:columns-2">
            {groups.map((group) => (
              <section
                key={group.label}
                className="mb-8 break-inside-avoid"
                aria-label={group.label}
              >
                <h3 className="text-xl font-bold">{group.label}</h3>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {group.items.map((item) => (
                    <li
                      key={item}
                      className="rounded-pill bg-white px-3.5 py-1.5 text-[15px] font-semibold ring-1 ring-line"
                    >
                      {item}
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </section>

        <GiftGuideCta />

        <section aria-labelledby="veja-tambem" className="pt-16">
          <h2 id="veja-tambem" className="text-2xl font-extrabold">
            Veja também
          </h2>
          <ul className="mt-4 flex flex-wrap gap-2.5">
            {related.map((item) => (
              <li key={item.slug}>
                <Link
                  href={`/ideias-de-presente/${item.slug}`}
                  className="inline-flex min-h-11 items-center rounded-pill bg-white px-4 py-2 text-[15px] font-semibold ring-1 ring-line transition-colors duration-150 hover:bg-coral-soft hover:text-coral-ink hover:ring-coral"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
          <Link
            href="/ideias-de-presente"
            className="mt-5 inline-flex min-h-11 items-center font-bold underline underline-offset-4"
          >
            Todas as ideias de presente
          </Link>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
