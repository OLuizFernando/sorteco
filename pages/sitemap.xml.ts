import type { GetServerSideProps } from "next";
import { catalog } from "models/catalog";
import { canonicalUrl } from "utils/canonicalUrl";
import { LEGAL_LAST_UPDATED } from "utils/legalEntity";
import { GIFT_GUIDES_UPDATED } from "content/giftGuides";

type Route = { path: string; lastmod?: string };

// Só entra aqui o que é público, indexável e canônico. Tudo o que sai com
// `noindex` (o link do evento, o painel, o login) fica de fora: listar uma URL
// que pede para não ser indexada é sinal contraditório.
//
// As páginas de ideias saem do mesmo catálogo do perfil: uma categoria nova
// entra no sitemap sozinha (e o teste de `gift-ideas` cobra o texto dela).
function buildRoutes(): Route[] {
  const guides = catalog
    .filter((category) => !category.deprecated)
    .map((category) => ({
      path: `/ideias-de-presente/${category.slug}`,
      lastmod: GIFT_GUIDES_UPDATED,
    }));

  return [
    { path: "/" },
    { path: "/ideias-de-presente", lastmod: GIFT_GUIDES_UPDATED },
    ...guides,
    { path: "/privacidade", lastmod: LEGAL_LAST_UPDATED },
    { path: "/termos", lastmod: LEGAL_LAST_UPDATED },
  ];
}

function buildSitemap(routes: Route[]): string {
  const urls = routes
    .map(({ path, lastmod }) =>
      [
        "  <url>",
        `    <loc>${canonicalUrl(path)}</loc>`,
        lastmod ? `    <lastmod>${lastmod}</lastmod>` : null,
        "  </url>",
      ]
        .filter(Boolean)
        .join("\n"),
    )
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;
}

// Gerado na hora, e não arquivo em `public/`, para a lista de categorias não
// ter como divergir do catálogo. A CDN guarda por um dia.
export const getServerSideProps: GetServerSideProps = async ({ res }) => {
  res.setHeader("Content-Type", "application/xml; charset=utf-8");
  res.setHeader(
    "Cache-Control",
    "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800",
  );
  res.write(buildSitemap(buildRoutes()));
  res.end();

  return { props: {} };
};

export default function Sitemap() {
  return null;
}
