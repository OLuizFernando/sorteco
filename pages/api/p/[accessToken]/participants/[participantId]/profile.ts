import type { NextApiResponse } from "next";
import { createRouter } from "next-connect";
import controller, {
  type ApiRequest,
  type RateLimitRule,
} from "infra/controller";
import authorization from "models/authorization";
import profile from "models/profile";

const profileRateLimit: RateLimitRule[] = [
  { scope: "p:profile:ip", by: "ip", limit: 60, windowInSeconds: 60 },
];

export default createRouter<ApiRequest, NextApiResponse>()
  .use(controller.injectAnonymousOrAuthenticatedUser)
  .put(
    controller.canRequest("update:participant_profile:public"),
    controller.rateLimit(profileRateLimit),
    putHandler,
  )
  .handler(controller.errorHandlers);

async function putHandler(request: ApiRequest, response: NextApiResponse) {
  const updated = await profile.replace(
    request.query.accessToken,
    request.query.participantId,
    request.body,
  );

  return response
    .status(200)
    .json(
      authorization.filterOutput(
        request.context.user,
        "update:participant_profile:public",
        updated,
      ),
    );
}
