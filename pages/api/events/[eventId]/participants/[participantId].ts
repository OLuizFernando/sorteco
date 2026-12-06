import type { NextApiResponse } from "next";
import { createRouter } from "next-connect";
import controller, {
  type ApiRequest,
  hostWriteRateLimit,
} from "infra/controller";
import authorization from "models/authorization";
import participant from "models/participant";

export default createRouter<ApiRequest, NextApiResponse>()
  .use(controller.injectAnonymousOrAuthenticatedUser)
  .patch(
    controller.canRequest("manage:participants"),
    controller.rateLimit(hostWriteRateLimit),
    patchHandler,
  )
  .delete(
    controller.canRequest("manage:participants"),
    controller.rateLimit(hostWriteRateLimit),
    deleteHandler,
  )
  .handler(controller.errorHandlers);

async function patchHandler(request: ApiRequest, response: NextApiResponse) {
  const host = request.context.user;
  const renamed = await participant.rename(
    request.query.eventId,
    host.id as string,
    request.query.participantId,
    request.body?.name,
  );

  return response
    .status(200)
    .json(authorization.filterOutput(host, "manage:participants", renamed));
}

async function deleteHandler(request: ApiRequest, response: NextApiResponse) {
  const host = request.context.user;
  await participant.remove(
    request.query.eventId,
    host.id as string,
    request.query.participantId,
  );

  return response.status(200).json({});
}
