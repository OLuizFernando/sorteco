import type { NextApiResponse } from "next";
import { createRouter } from "next-connect";
import controller, {
  type ApiRequest,
  hostWriteRateLimit,
} from "infra/controller";
import authorization from "models/authorization";
import session from "models/session";
import user from "models/user";

export default createRouter<ApiRequest, NextApiResponse>()
  .use(controller.injectAnonymousOrAuthenticatedUser)
  .get(controller.canRequest("read:user:self"), getHandler)
  .patch(
    controller.canRequest("update:user:self"),
    controller.rateLimit(hostWriteRateLimit),
    patchHandler,
  )
  .handler(controller.errorHandlers);

async function getHandler(request: ApiRequest, response: NextApiResponse) {
  const userTryingToGet = request.context.user;
  const sessionToken = request.cookies.session_id as string;

  const sessionObject = await session.findOneValidByToken(sessionToken);

  // O cookie volta com o mesmo valor e validade nova. O token que vai nele é o
  // que chegou na requisição: o banco só tem o hash dele.
  await session.renewById(sessionObject.id);
  controller.setSessionCookie(sessionToken, response);

  const userFound = await user.findOneById(sessionObject.user_id);

  // Dados de conta não podem ficar em cache de navegador ou de CDN.
  response.setHeader(
    "Cache-Control",
    "no-store, no-cache, max-age=0, must-revalidate",
  );

  return response
    .status(200)
    .json(
      authorization.filterOutput(userTryingToGet, "read:user:self", userFound),
    );
}

// Só o nome muda por aqui: o resto do corpo é ignorado, e não recusado, para o
// e-mail e as permissões nunca dependerem de uma checagem que alguém esqueça.
async function patchHandler(request: ApiRequest, response: NextApiResponse) {
  const userTryingToPatch = request.context.user;

  const updatedUser = await user.updateName(
    userTryingToPatch.id as string,
    request.body?.name,
  );

  return response
    .status(200)
    .json(
      authorization.filterOutput(
        userTryingToPatch,
        "update:user:self",
        updatedUser,
      ),
    );
}
