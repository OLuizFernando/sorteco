import authorization from "models/authorization";
import type { NextApiResponse } from "next";
import { createRouter } from "next-connect";
import controller, {
  type ApiRequest,
  hostWriteRateLimit,
} from "infra/controller";
import event from "models/event";

export default createRouter<ApiRequest, NextApiResponse>()
  .use(controller.injectAnonymousOrAuthenticatedUser)
  .post(
    controller.canRequest("update:event:self"),
    controller.rateLimit(hostWriteRateLimit),
    postHandler,
  )
  .handler(controller.errorHandlers);

async function postHandler(request: ApiRequest, response: NextApiResponse) {
  const host = request.context.user;
  await event.rotateAccessToken(request.query.eventId, host.id as string);
  const updated = await event.findOwnedOrThrow(
    request.query.eventId,
    host.id as string,
  );

  return response
    .status(200)
    .json(authorization.filterOutput(host, "update:event:self", updated));
}
