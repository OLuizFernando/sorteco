import type { NextApiResponse } from "next";
import { createRouter } from "next-connect";
import controller, { type ApiRequest } from "infra/controller";
import event from "models/event";

export default createRouter<ApiRequest, NextApiResponse>()
  .use(controller.injectAnonymousOrAuthenticatedUser)
  .post(controller.canRequest("update:event:self"), postHandler)
  .handler(controller.errorHandlers);

async function postHandler(request: ApiRequest, response: NextApiResponse) {
  const host = request.context.user;
  const accessToken = await event.rotateAccessToken(
    request.query.eventId,
    host.id as string,
  );

  return response.status(200).json({ access_token: accessToken });
}
