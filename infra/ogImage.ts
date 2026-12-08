import type { ReactElement } from "react";
import type { NextApiResponse } from "next";
import { ImageResponse } from "next/og";
import { OG_FONTS, OG_SIZE } from "components/og/theme";

// O `ImageResponse` devolve uma `Response` da Web, e as rotas do Pages Router
// respondem pelo `res` do Node: aqui o PNG é desenhado e copiado de uma para
// o outro. `cacheControl` é de quem chama: a prévia do site pode ir para o
// cache da CDN, a do convite (URL com o segredo do link) não.
async function send(
  response: NextApiResponse,
  element: ReactElement,
  cacheControl: string,
) {
  const image = new ImageResponse(element, { ...OG_SIZE, fonts: OG_FONTS });
  const png = Buffer.from(await image.arrayBuffer());

  response.setHeader("Content-Type", "image/png");
  response.setHeader("Cache-Control", cacheControl);
  return response.status(200).send(png);
}

const ogImage = { send };

export default ogImage;
