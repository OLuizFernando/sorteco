import type { GetServerSidePropsContext } from "next";
import { NotFoundError } from "infra/errors";
import authorization, { ANONYMOUS_FEATURES } from "models/authorization";
import publicEvent from "models/publicEvent";
import type { PublicEventView } from "components/participant/types";

// O `getServerSideProps` das telas do participante: o mesmo conteúdo do
// `GET /api/p/[accessToken]`, pelo mesmo filtro de saída.
export async function loadPublicEvent(
  context: GetServerSidePropsContext,
): Promise<{ view: PublicEventView } | { missing: string }> {
  try {
    const view = await publicEvent.view(context.params?.accessToken);
    const filtered = authorization.filterOutput(
      { features: ANONYMOUS_FEATURES },
      "read:event:public",
      view,
    );

    context.res.setHeader("Cache-Control", "no-store");
    return { view: JSON.parse(JSON.stringify(filtered)) };
  } catch (error) {
    if (error instanceof NotFoundError) {
      context.res.statusCode = 404;
      return { missing: error.message };
    }
    throw error;
  }
}
