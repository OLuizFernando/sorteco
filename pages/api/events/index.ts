import type { NextApiResponse } from "next";
import { createRouter } from "next-connect";
import controller, {
  type ApiRequest,
  type RateLimitRule,
} from "infra/controller";
import authorization from "models/authorization";
import event from "models/event";

const createRateLimit: RateLimitRule[] = [
  { scope: "events:create:user", by: "user", limit: 30, windowInSeconds: 3600 },
];

export default createRouter<ApiRequest, NextApiResponse>()
  .use(controller.injectAnonymousOrAuthenticatedUser)
  .get(controller.canRequest("read:event:self"), getHandler)
  .post(
    controller.canRequest("create:event"),
    controller.rateLimit(createRateLimit),
    postHandler,
  )
  .handler(controller.errorHandlers);

async function getHandler(request: ApiRequest, response: NextApiResponse) {
  const host = request.context.user;
  const events = await event.listByOwner(host.id as string);

  response.setHeader("Cache-Control", "no-store");

  return response
    .status(200)
    .json(authorization.filterOutput(host, "read:event:self", events));
}

async function postHandler(request: ApiRequest, response: NextApiResponse) {
  const host = request.context.user;
  const createdEvent = await event.create(
    host.id as string,
    request.body ?? {},
  );

  return response
    .status(201)
    .json(authorization.filterOutput(host, "create:event", createdEvent));
}
