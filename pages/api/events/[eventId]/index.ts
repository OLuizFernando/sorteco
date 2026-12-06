import type { NextApiResponse } from "next";
import { createRouter } from "next-connect";
import controller, {
  type ApiRequest,
  hostWriteRateLimit,
} from "infra/controller";
import authorization from "models/authorization";
import event from "models/event";

export default createRouter<ApiRequest, NextApiResponse>()
  .use(controller.injectAnonymousOrAuthenticatedUser)
  .get(controller.canRequest("read:event:self"), getHandler)
  .patch(
    controller.canRequest("update:event:self"),
    controller.rateLimit(hostWriteRateLimit),
    patchHandler,
  )
  .delete(
    controller.canRequest("delete:event:self"),
    controller.rateLimit(hostWriteRateLimit),
    deleteHandler,
  )
  .handler(controller.errorHandlers);

async function getHandler(request: ApiRequest, response: NextApiResponse) {
  const host = request.context.user;
  const found = await event.findOwnedOrThrow(
    request.query.eventId,
    host.id as string,
  );

  response.setHeader("Cache-Control", "no-store");

  return response
    .status(200)
    .json(authorization.filterOutput(host, "read:event:self", found));
}

async function patchHandler(request: ApiRequest, response: NextApiResponse) {
  const host = request.context.user;
  const updated = await event.update(
    request.query.eventId,
    host.id as string,
    request.body ?? {},
  );

  return response
    .status(200)
    .json(authorization.filterOutput(host, "update:event:self", updated));
}

async function deleteHandler(request: ApiRequest, response: NextApiResponse) {
  const host = request.context.user;
  await event.remove(request.query.eventId, host.id as string);

  return response.status(200).json({});
}
