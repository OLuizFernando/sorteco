import type { NextApiResponse } from "next";
import { createRouter } from "next-connect";
import controller, {
  type ApiRequest,
  type RateLimitRule,
} from "infra/controller";
import authorization from "models/authorization";
import publicEvent from "models/publicEvent";

const revealRateLimit: RateLimitRule[] = [
  { scope: "p:reveal:ip", by: "ip", limit: 60, windowInSeconds: 60 },
];

export default createRouter<ApiRequest, NextApiResponse>()
  .use(controller.injectAnonymousOrAuthenticatedUser)
  .post(
    controller.canRequest("create:reveal:public"),
    controller.rateLimit(revealRateLimit),
    postHandler,
  )
  .handler(controller.errorHandlers);

async function postHandler(request: ApiRequest, response: NextApiResponse) {
  const revealed = await publicEvent.reveal(
    request.query.accessToken,
    request.query.participantId,
  );

  response.setHeader("Cache-Control", "no-store");

  return response
    .status(200)
    .json(
      authorization.filterOutput(
        request.context.user,
        "create:reveal:public",
        revealed,
      ),
    );
}
