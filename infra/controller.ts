import type { NextApiRequest, NextApiResponse } from "next";
import * as cookie from "cookie";
import session from "models/session";
import {
  InternalServerError,
  MethodNotAllowedError,
  ValidationError,
  NotFoundError,
  UnauthorizedError,
  ForbiddenError,
  TooManyRequestsError,
  ConflictError,
} from "infra/errors";
import authorization, {
  ANONYMOUS_FEATURES,
  type Actor,
  type Feature,
} from "models/authorization";
import user from "models/user";
import rateLimit, { type RateLimitResult } from "models/rateLimit";
import { ipRateLimitKey } from "utils/ipRateLimitKey";
import { rateLimitTextKey } from "utils/rateLimitTextKey";
import { safeErrorForLog } from "utils/safeErrorForLog";

// Toda rota recebe o autor da requisição em `context.user` — anônimo ou
// autenticado —, então nenhum handler precisa saber de onde ele veio.
export type ApiRequest = NextApiRequest & {
  context: {
    user: Actor;
    // Chegou com cookie de sessão, mas a sessão já não vale. Ver
    // `injectAnonymousOrAuthenticatedUser` e `canRequest`.
    expiredSessionError?: UnauthorizedError;
  };
};

function onNoMatchHandler(_request: NextApiRequest, response: NextApiResponse) {
  const publicErrorObject = new MethodNotAllowedError();
  response.status(publicErrorObject.statusCode).json(publicErrorObject);
}

function onErrorHandler(
  error: unknown,
  _request: NextApiRequest,
  response: NextApiResponse,
) {
  if (
    error instanceof ValidationError ||
    error instanceof NotFoundError ||
    error instanceof ForbiddenError ||
    error instanceof ConflictError ||
    error instanceof TooManyRequestsError
  ) {
    return response.status(error.statusCode).json(error);
  }

  // O 401 sempre vem acompanhado da limpeza do cookie: se a sessão não vale
  // mais, deixá-lo no navegador só faria a próxima requisição falhar igual.
  if (error instanceof UnauthorizedError) {
    clearSessionCookie(response);
    return response.status(error.statusCode).json(error);
  }

  // Qualquer outra coisa vira 500 genérico: a causa vai para o log do servidor,
  // nunca para o corpo da resposta.
  const publicErrorObject = new InternalServerError({ cause: error });

  console.error(safeErrorForLog(publicErrorObject));

  return response.status(publicErrorObject.statusCode).json(publicErrorObject);
}

function setSessionCookie(
  sessionToken: string,
  response: { setHeader(name: string, value: string): unknown },
) {
  const setCookie = cookie.serialize("session_id", sessionToken, {
    path: "/",
    maxAge: session.EXPIRATION_IN_MILLISECONDS / 1000,
    secure: process.env.NODE_ENV === "production",
    httpOnly: true,
    sameSite: "lax",
  });

  response.setHeader("Set-Cookie", setCookie);
}

function clearSessionCookie(response: NextApiResponse) {
  const setCookie = cookie.serialize("session_id", "invalid", {
    path: "/",
    maxAge: -1,
    secure: process.env.NODE_ENV === "production",
    httpOnly: true,
  });

  response.setHeader("Set-Cookie", setCookie);
}

// `setHeader` substitui o que já estava lá, e a volta do Google precisa
// mandar dois cookies na mesma resposta: o de sessão, que acabou de nascer, e
// a limpeza do cookie do handshake. Acrescentar em vez de sobrescrever é o que
// faz o segundo não apagar o primeiro.
function appendCookie(response: NextApiResponse, serializedCookie: string) {
  const current = response.getHeader("Set-Cookie");

  const cookies = Array.isArray(current)
    ? current
    : current
      ? [String(current)]
      : [];

  response.setHeader("Set-Cookie", [...cookies, serializedCookie]);
}

// O cookie que atravessa a ida ao Google. Guarda três coisas, e nenhuma delas
// pode ficar na URL: o `state` (com o que comparar na volta, que é a defesa de
// CSRF do fluxo), o `code_verifier` do PKCE e para onde voltar depois.
//
// `httpOnly` porque nada disso é da conta de um script da página, `SameSite=lax`
// porque a volta do Google é uma navegação de topo vinda de outro site — com
// `strict` o cookie não acompanharia, e todo login falharia na conferência do
// `state`. Dez minutos: é o tempo de escolher a conta e digitar a senha lá, não
// o de uma sessão.
const OAUTH_HANDSHAKE_COOKIE = "google_oauth";
const OAUTH_HANDSHAKE_MAX_AGE_IN_SECONDS = 600;

export type OAuthHandshake = {
  state: string;
  codeVerifier: string;
  returnPath: string;
};

function setOAuthHandshakeCookie(
  handshake: OAuthHandshake,
  response: NextApiResponse,
) {
  const value = Buffer.from(JSON.stringify(handshake)).toString("base64url");

  appendCookie(
    response,
    cookie.serialize(OAUTH_HANDSHAKE_COOKIE, value, {
      path: "/",
      maxAge: OAUTH_HANDSHAKE_MAX_AGE_IN_SECONDS,
      secure: process.env.NODE_ENV === "production",
      httpOnly: true,
      sameSite: "lax",
    }),
  );
}

function readOAuthHandshakeCookie(request: ApiRequest): OAuthHandshake | null {
  const value = request.cookies?.[OAUTH_HANDSHAKE_COOKIE];

  if (!value) return null;

  try {
    const parsed = JSON.parse(
      Buffer.from(value, "base64url").toString("utf8"),
    ) as Partial<OAuthHandshake>;

    if (
      typeof parsed.state !== "string" ||
      typeof parsed.codeVerifier !== "string" ||
      typeof parsed.returnPath !== "string"
    ) {
      return null;
    }

    return parsed as OAuthHandshake;
  } catch {
    // Cookie corrompido ou de uma versão anterior do formato: é como não ter
    // cookie nenhum, e quem chamou trata isso como handshake que não confere.
    return null;
  }
}

// Sempre, dê no que der: o cookie vale para uma ida só, e deixá-lo no
// navegador depois da volta manteria um `code_verifier` usável guardado sem
// necessidade.
function clearOAuthHandshakeCookie(response: NextApiResponse) {
  appendCookie(
    response,
    cookie.serialize(OAUTH_HANDSHAKE_COOKIE, "", {
      path: "/",
      maxAge: -1,
      secure: process.env.NODE_ENV === "production",
      httpOnly: true,
      sameSite: "lax",
    }),
  );
}

const SAFE_METHODS = ["GET", "HEAD", "OPTIONS"];

// Defesa de CSRF para o que não tem cookie a proteger. O `SameSite=lax` só
// segura requisição que precisa de uma sessão que já existe; entrar, criar
// conta e pedir redefinição de senha não precisam. E o `bodyParser` do Next lê
// formulário (`x-www-form-urlencoded`) além de JSON, então um `<form>` de outro
// site chegaria aqui inteiro. No login, isso guardaria no navegador da vítima o
// cookie da conta de quem montou a página.
//
// O navegador sempre manda `Origin` numa escrita de outro site, e nenhum script
// consegue trocá-lo. Sem `Origin` é chamada de servidor (o webhook do gateway,
// o agendador, os testes), que não carrega cookie de ninguém.
//
// Compara com o `Host` da própria requisição, e não com `webserver.origin`:
// assim vale igual no domínio principal, num alias e num deploy de preview.
function rejectCrossSiteWrite(request: ApiRequest) {
  if (SAFE_METHODS.includes(request.method ?? "GET")) return;

  const origin = request.headers.origin;

  if (!origin) return;

  let originHost: string | null;

  try {
    originHost = new URL(origin).host;
  } catch {
    // `Origin: null` (iframe isolado, redirecionamento entre sites) também cai
    // aqui: não dá para dizer de onde veio.
    originHost = null;
  }

  if (originHost && originHost === request.headers.host) return;

  throw new ForbiddenError({
    message: "Esta ação só pode ser feita a partir do site do Sorteco.",
    action: "Abra o Sorteco diretamente no navegador e tente de novo.",
  });
}

// Toda rota passa por aqui primeiro, então é aqui que mora a recusa de escrita
// vinda de outro site: uma rota nova não tem como esquecê-la.
async function injectAnonymousOrAuthenticatedUser(
  request: ApiRequest,
  response: NextApiResponse,
  next: () => void,
) {
  rejectCrossSiteWrite(request);

  if (request.cookies?.session_id) {
    await injectAuthenticatedUser(request, response);
  } else {
    injectAnonymousUser(request);
  }

  return next();

  // Um cookie cuja sessão não vale mais (expirou, foi encerrada no logout ou
  // na troca de senha) é limpo do navegador e a requisição segue como anônima,
  // levando o erro junto. Em rota protegida, `canRequest` devolve esse erro
  // (401, sessão inativa) em vez de um 403 genérico. Em rota que qualquer
  // anônimo pode usar — entrar, criar conta, recuperar a senha — o cookie
  // morto não atrapalha: é justamente por essas rotas que se sai dele.
  async function injectAuthenticatedUser(
    request: ApiRequest,
    response: NextApiResponse,
  ) {
    let sessionObject;

    try {
      sessionObject = await session.findOneValidByToken(
        request.cookies.session_id as string,
      );
    } catch (error) {
      if (!(error instanceof UnauthorizedError)) {
        throw error;
      }

      clearSessionCookie(response);
      injectAnonymousUser(request);
      request.context.expiredSessionError = error;
      return;
    }

    const userObject = await user.findOneById(sessionObject.user_id);

    request.context = {
      ...request.context,
      user: userObject,
    };
  }

  function injectAnonymousUser(request: ApiRequest) {
    request.context = {
      ...request.context,
      user: { features: [...ANONYMOUS_FEATURES] },
    };
  }
}

function canRequest(requiredFeature: Feature) {
  return (
    request: ApiRequest,
    _response: NextApiResponse,
    next: () => void,
  ) => {
    const userTryingToRequest = request.context.user;

    if (authorization.can(userTryingToRequest, requiredFeature)) {
      return next();
    }

    if (request.context.expiredSessionError) {
      throw request.context.expiredSessionError;
    }

    throw new ForbiddenError({
      message: "Você não possui permissão para realizar esta ação.",
      action: `Verifique se o seu usuário possui a feature "${requiredFeature}".`,
    });
  };
}

// Uma lista de regras porque as rotas de autenticação precisam contar por duas
// dimensões ao mesmo tempo: por IP (impede um IP tentar muitas contas) e por
// identificador (impede um ataque distribuído contra uma única conta).
//
// `query:` existe para as rotas do participante, que podem ser chamadas pelo
// SSR da página do evento: ali todo acesso legítimo chega pelo mesmo IP de
// saída da função, e o balde que faz sentido é o do token do link.
type RateLimitSource = "ip" | "user" | `body:${string}` | `query:${string}`;

export type RateLimitRule = {
  scope: string;
  // Uma lista conta pela combinação: `["body:email", "ip"]` é um balde para
  // cada par de e-mail e IP, e não um balde por e-mail somado a um por IP.
  by: RateLimitSource | RateLimitSource[];
  limit: number;
  windowInSeconds: number;
};

// Um balde por conta para todas as rotas de escrita do anfitrião (evento,
// lista, sorteio, link, nome da conta). Colar a lista inteira é um pedido só,
// então 120 por hora sobra para uso de verdade.
export const hostWriteRateLimit: RateLimitRule[] = [
  { scope: "host:write:user", by: "user", limit: 120, windowInSeconds: 3600 },
];

// O mínimo que uma requisição precisa ter para ser contada. Fica estrutural, e
// não amarrado ao `ApiRequest`, porque `getServerSideProps` conta pelo mesmo
// balde e recebe um `IncomingMessage` cru.
type CountableRequest = {
  headers: NextApiRequest["headers"];
  socket?: { remoteAddress?: string };
  context?: { user?: Actor };
  body?: Record<string, unknown>;
  query?: Partial<Record<string, string | string[]>>;
};

type CountableResponse = {
  setHeader: (name: string, value: string | number) => void;
};

type RateLimitVerdict = {
  allowed: boolean;
  retryAfterInSeconds: number;
};

async function consumeRules(
  request: CountableRequest,
  response: CountableResponse,
  rules: RateLimitRule[],
): Promise<RateLimitVerdict> {
  let strictestResult: RateLimitResult | undefined;

  for (const rule of rules) {
    const identifier = resolveIdentifier(request, rule.by);

    // Regra sem identificador disponível (ex.: corpo sem e-mail) é ignorada —
    // quem recusa a requisição é a validação do handler.
    if (!identifier) {
      continue;
    }

    const result = await rateLimit.consume({
      key: rateLimit.buildKey(rule.scope, identifier),
      limit: rule.limit,
      windowInSeconds: rule.windowInSeconds,
    });

    if (!strictestResult || result.remaining < strictestResult.remaining) {
      strictestResult = result;
    }

    if (!result.allowed) {
      const retryAfterInSeconds = Math.max(
        1,
        Math.ceil((result.resetAt.getTime() - Date.now()) / 1000),
      );

      setRateLimitHeaders(response, result);
      response.setHeader("Retry-After", retryAfterInSeconds);

      return { allowed: false, retryAfterInSeconds };
    }
  }

  if (strictestResult) {
    setRateLimitHeaders(response, strictestResult);
  }

  return { allowed: true, retryAfterInSeconds: 0 };

  function resolveIdentifier(
    request: CountableRequest,
    by: RateLimitRule["by"],
  ): string | undefined {
    if (!Array.isArray(by)) {
      return resolveSource(request, by);
    }

    const parts = by.map((source) => resolveSource(request, source));

    // Faltando uma parte, a regra inteira é ignorada, como a de parte única.
    if (parts.some((part) => !part)) {
      return undefined;
    }

    return rateLimit.compositeIdentifier(parts as string[]);
  }

  function resolveSource(request: CountableRequest, by: RateLimitSource) {
    if (by === "ip") {
      const clientIp = getClientIp(request);
      return clientIp ? ipRateLimitKey(clientIp) : undefined;
    }

    if (by === "user") {
      return request.context?.user?.id;
    }

    if (by.startsWith("body:")) {
      const field = by.slice("body:".length);
      const value = request.body?.[field];
      return typeof value === "string" ? rateLimitTextKey(value) : undefined;
    }

    if (by.startsWith("query:")) {
      const field = by.slice("query:".length);
      const value = request.query?.[field];
      return typeof value === "string" ? rateLimitTextKey(value) : undefined;
    }

    return undefined;
  }

  function setRateLimitHeaders(
    response: CountableResponse,
    result: RateLimitResult,
  ) {
    response.setHeader("X-RateLimit-Limit", result.limit);
    response.setHeader("X-RateLimit-Remaining", result.remaining);
    response.setHeader(
      "X-RateLimit-Reset",
      Math.ceil(result.resetAt.getTime() / 1000),
    );
  }
}

function rateLimitMiddleware(rules: RateLimitRule[]) {
  return async (
    request: ApiRequest,
    response: NextApiResponse,
    next: () => void,
  ) => {
    const verdict = await consumeRules(request, response, rules);

    if (!verdict.allowed) {
      throw new TooManyRequestsError();
    }

    return next();
  };
}

// A página do convidado é o endereço impresso no QR code e renderiza no
// servidor, longe do `next-connect`: ela conta pelo mesmo balde chamando esta
// função dentro do `getServerSideProps`. Devolve se a requisição passa, em vez
// de lançar, porque uma página precisa de algo para desenhar. O fail-open é o
// do `models/rateLimit`.
async function rateLimitServerSideProps(
  request: CountableRequest,
  response: CountableResponse,
  rules: RateLimitRule[],
): Promise<boolean> {
  const verdict = await consumeRules(request, response, rules);

  return verdict.allowed;
}

// Na Vercel o `x-forwarded-for` é reescrito na edge a cada requisição, então o
// primeiro endereço é confiável. Fora dela o header é forjável — por isso os
// limites por identificador existem em paralelo aos limites por IP.
function getClientIp(request: CountableRequest) {
  const forwardedFor = request.headers["x-forwarded-for"];

  if (typeof forwardedFor === "string" && forwardedFor.length > 0) {
    return forwardedFor.split(",")[0].trim();
  }

  return (
    (request.headers["x-real-ip"] as string | undefined) ??
    request.socket?.remoteAddress
  );
}

const controller = {
  errorHandlers: {
    onNoMatch: onNoMatchHandler,
    onError: onErrorHandler,
  },
  setSessionCookie,
  clearSessionCookie,
  setOAuthHandshakeCookie,
  readOAuthHandshakeCookie,
  clearOAuthHandshakeCookie,
  injectAnonymousOrAuthenticatedUser,
  canRequest,
  rateLimit: rateLimitMiddleware,
  getClientIp,
  rateLimitServerSideProps,
};

export default controller;
