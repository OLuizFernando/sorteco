import { timingSafeEqual } from "node:crypto";
import type { NextApiResponse } from "next";
import { createRouter } from "next-connect";
import controller, {
  type ApiRequest,
  type OAuthHandshake,
  type RateLimitRule,
} from "infra/controller";
import googleOAuth from "infra/google-oauth";
import googleSignIn from "models/googleSignIn";
import session from "models/session";
import { ForbiddenError } from "infra/errors";
import { safeErrorForLog } from "utils/safeErrorForLog";
import {
  GOOGLE_OAUTH_ERROR_PARAM,
  type GoogleOAuthErrorCode,
} from "utils/googleOAuthError";

// A volta: é aqui que uma sessão nasce, então o teto é o mesmo espírito do
// login por senha. Só por IP, porque não há e-mail no caminho antes de o
// Google responder — e um endereço só chega até aqui com um `code` que o
// Google emitiu.
const callbackRateLimit: RateLimitRule[] = [
  {
    scope: "oauth:google:callback:ip",
    by: "ip",
    limit: 30,
    windowInSeconds: 900,
  },
];

export default createRouter<ApiRequest, NextApiResponse>()
  .use(controller.injectAnonymousOrAuthenticatedUser)
  .get(
    controller.canRequest("create:session"),
    controller.rateLimit(callbackRateLimit),
    getHandler,
  )
  .handler({
    onNoMatch: controller.errorHandlers.onNoMatch,
    // Navegação de página: erro vira tela de login com recado, não JSON. A
    // causa fica no log do servidor, como em qualquer 500 do projeto.
    onError: (error, _request, response) => {
      console.error(safeErrorForLog(error));
      finishWithError(response, "falhou");
    },
  });

async function getHandler(request: ApiRequest, response: NextApiResponse) {
  const handshake = controller.readOAuthHandshakeCookie(request);

  // O Google avisa a desistência pela query string (`error=access_denied`
  // quando a pessoa fecha a tela ou recusa). Isso não é defeito nosso, e a
  // mensagem é outra.
  if (request.query.error) {
    return finishWithError(response, "recusado");
  }

  const code = request.query.code;

  if (!handshake || typeof code !== "string" || !code) {
    return finishWithError(response, "expirado");
  }

  // O `state` da URL contra o do cookie. É o que impede alguém de fazer o
  // navegador de outra pessoa terminar um fluxo que ela não começou — e, com
  // isso, deixá-la logada numa conta do atacante sem perceber.
  if (!statesMatch(request.query.state, handshake)) {
    return finishWithError(response, "expirado");
  }

  const profile = await googleOAuth.exchangeCodeForProfile({
    code,
    codeVerifier: handshake.codeVerifier,
  });

  let authenticatedUser;

  try {
    authenticatedUser = await googleSignIn.signIn(profile);
  } catch (error) {
    // O único erro de negócio com recado próprio: o e-mail que o Google
    // mandou não é confirmado por ele. O resto sobe para o `onError`.
    if (error instanceof ForbiddenError) {
      return finishWithError(response, "email_nao_verificado");
    }

    throw error;
  }

  const newSession = await session.create(authenticatedUser.id);

  // Nesta ordem: o cookie de sessão usa `setHeader` e apagaria o que viesse
  // antes; a limpeza do handshake acrescenta.
  controller.setSessionCookie(newSession.token, response);
  controller.clearOAuthHandshakeCookie(response);

  // O destino sai do cookie, não da URL, e já foi validado como caminho do
  // próprio site na ida. Conta sem nome passa antes pelo "como você se
  // chama?", que depois segue para o mesmo destino.
  if (authenticatedUser.name === null) {
    return response.redirect(
      302,
      `/boas-vindas?next=${encodeURIComponent(handshake.returnPath)}`,
    );
  }

  return response.redirect(302, handshake.returnPath);
}

function statesMatch(
  stateFromUrl: unknown,
  handshake: OAuthHandshake,
): boolean {
  if (typeof stateFromUrl !== "string") return false;

  const received = Buffer.from(stateFromUrl);
  const expected = Buffer.from(handshake.state);

  // O tamanho vem antes porque `timingSafeEqual` lança com buffers de
  // tamanhos diferentes, e o erro viraria um 500 em vez de um recado.
  return (
    received.length === expected.length && timingSafeEqual(received, expected)
  );
}

// Handshake queimado em qualquer saída, inclusive nas de erro: ele vale para
// uma tentativa só, e deixá-lo no navegador manteria um `code_verifier`
// utilizável guardado à toa.
function finishWithError(
  response: NextApiResponse,
  code: GoogleOAuthErrorCode,
) {
  controller.clearOAuthHandshakeCookie(response);

  return response.redirect(
    302,
    `/entrar?${GOOGLE_OAUTH_ERROR_PARAM}=${encodeURIComponent(code)}`,
  );
}
