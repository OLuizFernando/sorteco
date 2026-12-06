import type { NextApiResponse } from "next";
import { createRouter } from "next-connect";
import controller, {
  type ApiRequest,
  type RateLimitRule,
} from "infra/controller";
import authorization from "models/authorization";
import publicEvent from "models/publicEvent";

const readRateLimit: RateLimitRule[] = [
  { scope: "p:read:ip", by: "ip", limit: 120, windowInSeconds: 60 },
];

export default createRouter<ApiRequest, NextApiResponse>()
  .use(controller.injectAnonymousOrAuthenticatedUser)
  .get(
    controller.canRequest("read:event:public"),
    controller.rateLimit(readRateLimit),
    getHandler,
  )
  .handler(controller.errorHandlers);

async function getHandler(request: ApiRequest, response: NextApiResponse) {
  const eventView = await publicEvent.view(request.query.accessToken);

  // O link é o segredo: nada disto pode ficar em cache compartilhado.
  response.setHeader("Cache-Control", "no-store");

  return response
    .status(200)
    .json(
      authorization.filterOutput(
        request.context.user,
        "read:event:public",
        eventView,
      ),
    );
}
