import type { NextApiRequest, NextApiResponse } from "next";
import { createRouter } from "next-connect";
import controller from "infra/controller";
import ogImage from "infra/ogImage";
import SiteCard from "components/og/SiteCard";

// A imagem que aparece quando alguém manda o link do site. É a mesma para
// todo mundo e não lê nada do banco: sem usuário, sem rate limit, e a CDN
// guarda por um dia (o `stale-while-revalidate` cobre a troca de arte sem
// deixar ninguém esperando).
export default createRouter<NextApiRequest, NextApiResponse>()
  .get(getHandler)
  .handler(controller.errorHandlers);

async function getHandler(_request: NextApiRequest, response: NextApiResponse) {
  return ogImage.send(
    response,
    <SiteCard />,
    "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800",
  );
}
