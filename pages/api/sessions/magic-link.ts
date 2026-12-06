import type { NextApiResponse } from "next";
import { createRouter } from "next-connect";
import controller, {
  type ApiRequest,
  type RateLimitRule,
} from "infra/controller";
import postgres from "infra/postgres";
import loginToken from "models/loginToken";
import session from "models/session";
import user from "models/user";

const magicLinkRateLimit: RateLimitRule[] = [
  { scope: "magic-link:ip", by: "ip", limit: 20, windowInSeconds: 900 },
];

export default createRouter<ApiRequest, NextApiResponse>()
  .use(controller.injectAnonymousOrAuthenticatedUser)
  .post(
    controller.canRequest("create:session"),
    controller.rateLimit(magicLinkRateLimit),
    postHandler,
  )
  .handler(controller.errorHandlers);

async function postHandler(request: ApiRequest, response: NextApiResponse) {
  const { email: emailAddress } = await loginToken.consume(request.body?.token);

  const accountUser = await findOrCreateUser(emailAddress);
  const newSession = await session.create(accountUser.id);

  controller.setSessionCookie(newSession.token, response);

  return response.status(201).json({ needs_name: accountUser.name === null });
}

// O primeiro login é o cadastro. Dois primeiros logins simultâneos do mesmo
// e-mail (dois links pedidos, dois cliques) batem na unicidade do e-mail; o
// segundo só encontra a conta que o primeiro criou.
async function findOrCreateUser(emailAddress: string) {
  const existing = await user.findOneByEmailOrNull(emailAddress);
  if (existing) return existing;

  try {
    return await user.createWithEmail(emailAddress);
  } catch (error) {
    if (!postgres.isUniqueViolation(error)) throw error;

    const created = await user.findOneByEmailOrNull(emailAddress);
    if (!created) throw error;
    return created;
  }
}
