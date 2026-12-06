import retry from "async-retry";
import { faker } from "@faker-js/faker";

import postgres from "infra/postgres";
import migrator from "models/migrator";
import webserver from "infra/webserver";

const emailHttpUrl = `http://${process.env.EMAIL_HTTP_HOST}:${process.env.EMAIL_HTTP_PORT}`;

async function waitForAllServices() {
  await waitForWebServer();
  await waitForEmailServer();

  async function waitForWebServer() {
    return retry(
      async () => {
        const response = await fetch(`${webserver.origin}/api/status`);
        if (response.status !== 200) throw new Error();
      },
      { retries: 100 },
    );
  }

  async function waitForEmailServer() {
    return retry(
      async () => {
        const response = await fetch(emailHttpUrl);
        if (response.status !== 200) throw new Error();
      },
      { retries: 100 },
    );
  }
}

async function clearDatabase() {
  await postgres.query("DROP SCHEMA public CASCADE; CREATE SCHEMA public;");
}

async function runPendingMigrations() {
  await migrator.runPendingMigrations();
}

// Os testes batem todos de localhost, ou seja, do mesmo IP. Este helper simula
// clientes distintos, sem precisar zerar a tabela de rate limit entre cenários.
function headersFromUniqueIp(extraHeaders: Record<string, string> = {}) {
  return {
    "x-forwarded-for": faker.internet.ipv4(),
    ...extraHeaders,
  };
}

const orchestrator = {
  waitForAllServices,
  clearDatabase,
  runPendingMigrations,
  headersFromUniqueIp,
};

export default orchestrator;
