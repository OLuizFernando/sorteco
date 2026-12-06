import type { NextApiResponse } from "next";
import { createRouter } from "next-connect";
import controller, {
  type ApiRequest,
  type RateLimitRule,
} from "infra/controller";
import googleOAuth from "infra/google-oauth";
import { safeReturnPath } from "utils/loginRedirect";
import { safeErrorForLog } from "utils/safeErrorForLog";
import {
  GOOGLE_OAUTH_ERROR_PARAM,
  type GoogleOAuthErrorCode,
} from "utils/googleOAuthError";

// A ida: prepara o handshake, guarda o que precisa conferir na volta e manda
// a pessoa para o Google. Nada é gravado no banco aqui, então o teto é só o
// suficiente para o link não virar um gerador de tráfego para o Google no
// nosso nome.
const startRateLimit: RateLimitRule[] = [
  {
    scope: "oauth:google:start:ip",
    by: "ip",
    limit: 30,
    windowInSeconds: 900,
  },
];

export default createRouter<ApiRequest, NextApiResponse>()
  .use(controller.injectAnonymousOrAuthenticatedUser)
  .get(
    controller.canRequest("create:session"),
    controller.rateLimit(startRateLimit),
    getHandler,
  )
  // Esta rota é uma navegação de página, não uma chamada de API: quem estourar
  // o teto ou cair em qualquer outro erro precisa ver uma tela, não um JSON.
  .handler({
    onNoMatch: controller.errorHandlers.onNoMatch,
    onError: (error, _request, response) => {
      console.error(safeErrorForLog(error));
      redirectToLoginWithError(response, "falhou");
    },
  });

async function getHandler(request: ApiRequest, response: NextApiResponse) {
  if (!googleOAuth.isConfigured()) {
    return redirectToLoginWithError(response, "indisponivel");
  }

  const authorizationRequest = googleOAuth.createAuthorizationRequest();

  // O destino pós-login sai daqui já validado, e não é lido de volta da URL na
  // volta do Google: ele viaja dentro do cookie httpOnly. Assim o parâmetro de
  // retorno não fica exposto a quem montar o link do callback.
  controller.setOAuthHandshakeCookie(
    {
      state: authorizationRequest.state,
      codeVerifier: authorizationRequest.codeVerifier,
      returnPath: safeReturnPath(request.query.next),
    },
    response,
  );

  return response.redirect(302, authorizationRequest.url);
}

function redirectToLoginWithError(
  response: NextApiResponse,
  code: GoogleOAuthErrorCode,
) {
  return response.redirect(
    302,
    `/entrar?${GOOGLE_OAUTH_ERROR_PARAM}=${encodeURIComponent(code)}`,
  );
}
