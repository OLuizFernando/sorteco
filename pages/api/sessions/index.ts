import type { NextApiResponse } from "next";
import { createRouter } from "next-connect";
import controller, { type ApiRequest } from "infra/controller";
import session from "models/session";

export default createRouter<ApiRequest, NextApiResponse>()
  .use(controller.injectAnonymousOrAuthenticatedUser)
  .delete(controller.canRequest("delete:session"), deleteHandler)
  .handler(controller.errorHandlers);

async function deleteHandler(request: ApiRequest, response: NextApiResponse) {
  const sessionToken = request.cookies.session_id as string;

  const sessionObject = await session.findOneValidByToken(sessionToken);
  await session.expireById(sessionObject.id);

  controller.clearSessionCookie(response);

  return response.status(200).json({});
}
