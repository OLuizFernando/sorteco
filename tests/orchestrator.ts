import retry from "async-retry";
import { faker } from "@faker-js/faker";

import postgres from "infra/postgres";
import migrator from "models/migrator";
import webserver from "infra/webserver";
import user, { type User } from "models/user";
import session from "models/session";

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

// Cria a conta pelo model, não pela API: os testes que precisam de alguém
// logado não deveriam quebrar por causa de uma mudança na rota de login.
async function createUser(
  userObject: { name?: string | null; email?: string } = {},
): Promise<User> {
  const created = await user.createWithEmail(
    userObject.email ?? faker.internet.email().toLowerCase(),
  );

  const name =
    userObject.name === undefined ? faker.person.fullName() : userObject.name;

  return name === null ? created : await user.updateName(created.id, name);
}

async function createUserWithSession(
  userObject: { name?: string | null; email?: string } = {},
) {
  const createdUser = await createUser(userObject);
  const createdSession = await session.create(createdUser.id);

  return {
    user: createdUser,
    session: createdSession,
    cookie: `session_id=${createdSession.token}`,
  };
}

const orchestrator = {
  createUser,
  createUserWithSession,
  waitForAllServices,
  clearDatabase,
  runPendingMigrations,
  headersFromUniqueIp,
};

export default orchestrator;
