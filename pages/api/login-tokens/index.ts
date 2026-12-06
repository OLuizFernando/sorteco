import type { NextApiResponse } from "next";
import { createRouter } from "next-connect";
import { waitUntil } from "@vercel/functions";
import controller, {
  type ApiRequest,
  type RateLimitRule,
} from "infra/controller";
import loginToken from "models/loginToken";
import user from "models/user";
import { safeErrorForLog } from "utils/safeErrorForLog";

const loginTokenRateLimit: RateLimitRule[] = [
  { scope: "login-tokens:ip", by: "ip", limit: 10, windowInSeconds: 900 },
  {
    scope: "login-tokens:email",
    by: "body:email",
    limit: 3,
    windowInSeconds: 900,
  },
];

export default createRouter<ApiRequest, NextApiResponse>()
  .use(controller.injectAnonymousOrAuthenticatedUser)
  .post(
    controller.canRequest("create:login_token"),
    controller.rateLimit(loginTokenRateLimit),
    postHandler,
  )
  .handler(controller.errorHandlers);

async function postHandler(request: ApiRequest, response: NextApiResponse) {
  const emailAddress = user.validateEmail(request.body?.email);

  // A resposta não espera o envio e é igual para quem tem e quem não tem
  // conta: o formulário de login não pode virar consulta de quem usa o Sorteco.
  waitUntil(
    loginToken
      .createAndSend(emailAddress, request.body?.next)
      .catch((error) => {
        // A mensagem de erro do SMTP pode repetir o destinatário: só o tipo
        // e o código vão para o log.
        const { name, code } = safeErrorForLog(error);
        console.error("Falha ao enviar o magic link", { name, code });
      }),
  );

  return response.status(202).json({});
}
