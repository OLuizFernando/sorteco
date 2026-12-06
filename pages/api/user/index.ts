import type { NextApiResponse } from "next";
import { createRouter } from "next-connect";
import controller, { type ApiRequest } from "infra/controller";
import authorization from "models/authorization";
import session from "models/session";
import user from "models/user";

export default createRouter<ApiRequest, NextApiResponse>()
  .use(controller.injectAnonymousOrAuthenticatedUser)
  .get(controller.canRequest("read:user:self"), getHandler)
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
