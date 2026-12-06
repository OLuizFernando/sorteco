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
  .get(controller.canRequest("manage:participants"), getHandler)
  .post(
    controller.canRequest("manage:participants"),
    controller.rateLimit(hostWriteRateLimit),
    postHandler,
  )
  .handler(controller.errorHandlers);

async function getHandler(request: ApiRequest, response: NextApiResponse) {
  const host = request.context.user;
  const participants = await participant.listByOwnedEvent(
    request.query.eventId,
    host.id as string,
  );

  response.setHeader("Cache-Control", "no-store");

  return response
    .status(200)
    .json(
      authorization.filterOutput(host, "manage:participants", participants),
    );
}

async function postHandler(request: ApiRequest, response: NextApiResponse) {
  const host = request.context.user;
  const added = await participant.addMany(
    request.query.eventId,
    host.id as string,
    request.body?.names,
  );

  return response
    .status(201)
    .json(authorization.filterOutput(host, "manage:participants", added));
}
