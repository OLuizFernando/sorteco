import authorization from "models/authorization";
import type { NextApiResponse } from "next";
import { createRouter } from "next-connect";
import controller, {
  type ApiRequest,
  hostWriteRateLimit,
} from "infra/controller";
import draw from "models/draw";

export default createRouter<ApiRequest, NextApiResponse>()
  .use(controller.injectAnonymousOrAuthenticatedUser)
  .get(controller.canRequest("manage:draw"), getHandler)
  .post(
    controller.canRequest("manage:draw"),
    controller.rateLimit(hostWriteRateLimit),
    postHandler,
  )
  .delete(
    controller.canRequest("manage:draw"),
    controller.rateLimit(hostWriteRateLimit),
    deleteHandler,
  )
  .handler(controller.errorHandlers);

async function getHandler(request: ApiRequest, response: NextApiResponse) {
  const host = request.context.user;
  const drawStatus = await draw.status(
    request.query.eventId,
    host.id as string,
  );

  response.setHeader("Cache-Control", "no-store");

  return response
    .status(200)
    .json(authorization.filterOutput(host, "manage:draw", drawStatus));
}

async function postHandler(request: ApiRequest, response: NextApiResponse) {
  const host = request.context.user;
  const drawnAt = await draw.run(request.query.eventId, host.id as string);

  return response
    .status(201)
    .json(
      authorization.filterOutput(host, "manage:draw", { drawn_at: drawnAt }),
    );
}

async function deleteHandler(request: ApiRequest, response: NextApiResponse) {
  const host = request.context.user;
  await draw.reset(request.query.eventId, host.id as string);

  return response.status(200).json({});
}
