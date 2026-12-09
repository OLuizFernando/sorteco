// O endereço público do site, com `www`: a raiz `sorteco.com.br` só responde
// 308 para ele (ver docs/deploy.md), e canonical apontando para redirect é
// canonical descartado.
//
// Canonical, sitemap e dados estruturados usam sempre este, e nunca
// `webserver.origin`: o canonical de um deploy de preview precisa apontar para
// produção, senão é a URL de preview que acaba indexada no lugar da real.
export const CANONICAL_ORIGIN = "https://www.sorteco.com.br";

export function canonicalUrl(path: string): string {
  return `${CANONICAL_ORIGIN}${path}`;
}
