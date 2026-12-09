// O que o Vercel Analytics e o Speed Insights recebem é a URL cheia da barra
// de endereços, e no Sorteco o próprio caminho do link do evento é o segredo:
// quem tem `/e/{accessToken}` entra no amigo secreto e escolhe um nome. Mandar
// isso para um painel de métricas seria entregar a chave de todos os eventos.
//
// Então nada sai como veio: o caminho é reduzido ao formato da rota, e a query
// string é descartada inteira (é por ela que passam o `?pessoa=` e o token do
// link de entrada do anfitrião).

// As rotas dinâmicas do projeto, com o nome que o Next dá ao arquivo. Uma rota
// nova entra aqui; se esquecerem, o corte por formato abaixo ainda segura o que
// tiver cara de segredo.
const DYNAMIC_ROUTES: { pattern: RegExp; route: string }[] = [
  { pattern: /^\/e\/[^/]+$/, route: "/e/[accessToken]" },
  {
    pattern: /^\/e\/[^/]+\/[^/]+$/,
    route: "/e/[accessToken]/[participantId]",
  },
  { pattern: /^\/eventos\/(?!novo$)[^/]+$/, route: "/eventos/[eventId]" },
];

// A rede de segurança: um UUID (ids de evento e de participante) ou uma
// sequência longa em base64url com letra maiúscula, dígito ou `_` (o token do
// link) é, por aqui, sempre segredo. A exigência do caractere misto é o que
// deixa passar slugs públicos como `ideias-de-presente`.
const UUID_SEGMENT =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const TOKEN_SEGMENT = /^(?=.*[A-Z0-9_])[A-Za-z0-9_-]{20,}$/;

function isSecretShaped(segment: string): boolean {
  return UUID_SEGMENT.test(segment) || TOKEN_SEGMENT.test(segment);
}

export function maskAnalyticsUrl(rawUrl: string): string {
  let url: URL;

  try {
    url = new URL(rawUrl);
  } catch {
    // URL que não dá para interpretar não vira métrica: o risco de deixar
    // passar um segredo é maior que o valor de mais um ponto no gráfico.
    return "/";
  }

  return `${url.origin}${maskAnalyticsPathname(url.pathname)}`;
}

export function maskAnalyticsPathname(pathname: string): string {
  const knownRoute = DYNAMIC_ROUTES.find(({ pattern }) =>
    pattern.test(pathname),
  );

  if (knownRoute) {
    return knownRoute.route;
  }

  return pathname
    .split("/")
    .map((segment) => (isSecretShaped(segment) ? "[redigido]" : segment))
    .join("/");
}
