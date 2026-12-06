import type { NextApiResponse } from "next";
import { createRouter } from "next-connect";
import postgres from "infra/postgres";
import controller, { type ApiRequest } from "infra/controller";
import authorization from "models/authorization";

export default createRouter<ApiRequest, NextApiResponse>()
  .use(controller.injectAnonymousOrAuthenticatedUser)
  .get(controller.canRequest("read:status"), getHandler)
  .handler(controller.errorHandlers);

async function getHandler(request: ApiRequest, response: NextApiResponse) {
  const userTryingToGet = request.context.user;
  const updatedAt = new Date().toISOString();

  const postgresVersion = await postgres.query<{ server_version: string }>(
    "SHOW server_version;",
  );

  const openedConnections = await postgres.query<{
    opened_connections: string;
  }>({
    text: "SELECT COUNT(*) AS opened_connections FROM pg_stat_activity WHERE datname = $1;",
    values: [process.env.POSTGRES_DB],
  });

  const maxConnections = await postgres.query<{ max_connections: string }>(
    "SHOW max_connections;",
  );

  const secureOutputValues = authorization.filterOutput(
    userTryingToGet,
    "read:status",
    {
      updated_at: updatedAt,
      dependencies: {
        postgres: {
          version: postgresVersion.rows[0].server_version,
          opened_connections: parseInt(
            openedConnections.rows[0].opened_connections,
          ),
          max_connections: parseInt(maxConnections.rows[0].max_connections),
        },
      },
    },
  );

  return response.status(200).json(secureOutputValues);
}
