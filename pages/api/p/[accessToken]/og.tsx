import type { NextApiResponse } from "next";
import { createRouter } from "next-connect";
import controller, {
  type ApiRequest,
  type RateLimitRule,
} from "infra/controller";
import ogImage from "infra/ogImage";
import authorization from "models/authorization";
import publicEvent from "models/publicEvent";
import InviteCard from "components/og/InviteCard";
import { formatDayMonth } from "utils/formatDate";

// Quem busca esta imagem é o robô do WhatsApp (ou do Telegram, do iMessage...)
// e vários grupos podem sair do mesmo IP dele: o limite é mais folgado que o
// da leitura do evento, num balde só seu.
const previewRateLimit: RateLimitRule[] = [
  { scope: "p:og:ip", by: "ip", limit: 300, windowInSeconds: 60 },
];

export default createRouter<ApiRequest, NextApiResponse>()
  .use(controller.injectAnonymousOrAuthenticatedUser)
  .get(
    controller.canRequest("read:event:public"),
    controller.rateLimit(previewRateLimit),
    getHandler,
  )
  .handler(controller.errorHandlers);

async function getHandler(request: ApiRequest, response: NextApiResponse) {
  const { event } = authorization.filterOutput(
    request.context.user,
    "read:event:public",
    await publicEvent.view(request.query.accessToken),
  ) as { event: { name: string; exchange_date: string } };

  // A URL carrega o segredo do link: nada de cache compartilhado.
  return ogImage.send(
    response,
    <InviteCard
      eventName={event.name}
      exchangeDay={formatDayMonth(event.exchange_date)}
    />,
    "no-store",
  );
}
