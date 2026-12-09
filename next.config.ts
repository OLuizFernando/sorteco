import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV !== "production";

// Mesmos headers do Letterna. O Sorteco não tem origem externa nenhuma: as
// fontes são auto-hospedadas pelo next/font, o login do Google é navegação de
// página inteira (não precisa de `connect-src`) e o WhatsApp é um link comum.
const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
  {
    key: "Content-Security-Policy",
    value: [
      "default-src 'self'",
      // Sem `'unsafe-inline'` em produção: o Pages Router só escreve o
      // `__NEXT_DATA__`, que é bloco de dados. `tests/integration/infra/
      // headers.test.ts` confere. Em desenvolvimento o servidor de recarga
      // injeta script inline e o React usa `eval` na pilha de erro.
      `script-src 'self'${isDev ? " 'unsafe-inline' 'unsafe-eval'" : ""}`,
      // `next/font` escreve `<style>` direto no HTML.
      "style-src 'self' 'unsafe-inline'",
      "font-src 'self'",
      "img-src 'self' data:",
      // `ws:`/`wss:` são o socket de recarga do `next dev`.
      `connect-src 'self'${isDev ? " ws: wss:" : ""}`,
      "frame-ancestors 'none'",
      "base-uri 'self'",
      "form-action 'self'",
      "object-src 'none'",
    ].join("; "),
  },
];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // As imagens de prévia do link leem as fontes do disco em runtime
  // (`components/og/theme.ts`); sem isto elas não vão junto para a função.
  outputFileTracingIncludes: {
    "/api/og/site": ["./assets/fonts/*.ttf"],
    "/api/p/[accessToken]/og": ["./assets/fonts/*.ttf"],
  },
  experimental: {
    // Sem isto, importar dois ícones arrasta o catálogo inteiro da Phosphor
    // para o bundle — e a tela do participante é a mais sensível a rede ruim.
    optimizePackageImports: ["@phosphor-icons/react"],
  },
  async headers() {
    return [
      { source: "/(.*)", headers: securityHeaders },
      // As áreas privadas pedem para não ser indexadas. O link `/e/...` corre
      // solto em grupo de WhatsApp, e o painel e o login não respondem a busca
      // nenhuma. Pelo header, e não só pela meta tag do `Page`, porque o header
      // também vale para o redirect e para o que não é HTML. O robots.txt não
      // bloqueia essas rotas de propósito: bloqueadas, o crawler nunca leria
      // este pedido.
      ...["/e/:path*", "/entrar/:path*", "/eventos/:path*", "/boas-vindas"].map(
        (source) => ({
          source,
          headers: [{ key: "X-Robots-Tag", value: "noindex" }],
        }),
      ),
      // Um deploy de preview inteiro fica fora do índice, sem depender do
      // padrão da Vercel (que não cobre domínio próprio de branch). O
      // canonical das páginas públicas já aponta para produção.
      ...(process.env.VERCEL_ENV === "preview"
        ? [
            {
              source: "/:path*",
              headers: [{ key: "X-Robots-Tag", value: "noindex" }],
            },
          ]
        : []),
    ];
  },
};

export default nextConfig;
