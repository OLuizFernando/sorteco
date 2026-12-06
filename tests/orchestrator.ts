import retry from "async-retry";
import { faker } from "@faker-js/faker";

import postgres from "infra/postgres";
import migrator from "models/migrator";
import webserver from "infra/webserver";
import user, { type User } from "models/user";
import session from "models/session";
import event from "models/event";
import participant from "models/participant";
import draw from "models/draw";
import { todayInSaoPaulo } from "utils/dates";

type MailcatcherMessage = {
  id: number;
  sender: string;
  recipients: string[];
  subject: string;
  text?: string;
  html?: string;
};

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

async function listEmails(): Promise<MailcatcherMessage[]> {
  const emailListResponse = await fetch(`${emailHttpUrl}/messages`);

  return await emailListResponse.json();
}

async function withText(emailItem: MailcatcherMessage) {
  const [emailTextResponse, emailHtmlResponse] = await Promise.all([
    fetch(`${emailHttpUrl}/messages/${emailItem.id}.plain`),
    fetch(`${emailHttpUrl}/messages/${emailItem.id}.html`),
  ]);

  emailItem.text = await emailTextResponse.text();
  emailItem.html = emailHtmlResponse.ok
    ? await emailHtmlResponse.text()
    : undefined;

  return emailItem;
}

// O envio acontece depois da resposta (`waitUntil`), para a rota responder no
// mesmo tempo com e sem conta. Quem espera pelo e-mail espera aqui, e pelo
// destinatário: o e-mail de outro cenário pode chegar fora de ordem.
async function waitForEmailTo(recipient: string): Promise<MailcatcherMessage> {
  return await retry(
    async () => {
      const emailList = await listEmails();
      const found = emailList
        .reverse()
        .find((emailItem) => emailItem.recipients.includes(`<${recipient}>`));

      if (!found) throw new Error(`Nenhum e-mail para ${recipient} ainda.`);

      return await withText(found);
    },
    { retries: 30, minTimeout: 10, maxTimeout: 200 },
  );
}

async function getEmailsTo(recipient: string): Promise<MailcatcherMessage[]> {
  const emailList = await listEmails();

  return emailList.filter((emailItem) =>
    emailItem.recipients.includes(`<${recipient}>`),
  );
}

// Afirmar que nenhum e-mail saiu só vale depois de dar tempo ao envio em
// segundo plano.
async function settleBackgroundEmails(waitInMilliseconds = 500) {
  await new Promise((resolve) => setTimeout(resolve, waitInMilliseconds));
}

// O token do magic link só existe no e-mail: o banco guarda o sha256.
function extractLoginToken(text: string): string | null {
  const match = text.match(/\/entrar\/confirmar\?token=([A-Za-z0-9_-]+)/);
  return match ? match[1] : null;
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

// Uma data N dias depois de hoje (no fuso de São Paulo), no formato do banco.
function dateFromToday(days: number): string {
  const today = new Date(`${todayInSaoPaulo()}T12:00:00Z`);
  today.setUTCDate(today.getUTCDate() + days);
  return today.toISOString().slice(0, 10);
}

async function createEvent(
  ownerUserId: string,
  input: Record<string, unknown> = {},
) {
  return await event.create(ownerUserId, {
    name: faker.lorem.words(2),
    exchange_date: dateFromToday(30),
    ...input,
  });
}

// Eventos passados não podem ser criados pela API; o teste chega lá mudando a
// data direto no banco.
async function moveEventDate(eventId: string, exchangeDate: string) {
  await postgres.query({
    text: "UPDATE events SET exchange_date = $2 WHERE id = $1;",
    values: [eventId, exchangeDate],
  });
}

async function addParticipants(
  eventId: string,
  ownerUserId: string,
  names: string[],
) {
  return await participant.addMany(eventId, ownerUserId, names);
}

// Para as regras de "depois do sorteio" que não dependem dos pares, basta o
// evento marcado como sorteado.
async function markEventAsDrawn(eventId: string) {
  await postgres.query({
    text: "UPDATE events SET drawn_at = now() WHERE id = $1;",
    values: [eventId],
  });
}

// Evento pronto para sortear: anfitrião + os nomes dados.
async function createEventWithParticipants(names: string[] = ["Ana", "Bruno"]) {
  const session = await createUserWithSession({ name: "Anfitriã" });
  const createdEvent = await createEvent(session.user.id);
  await participant.addMany(createdEvent.id, session.user.id, names);
  const participants = await participant.listByEvent(createdEvent.id);

  return { ...session, createdEvent, participants };
}

async function runDraw(eventId: string, ownerUserId: string) {
  return await draw.run(eventId, ownerUserId);
}

async function receiverOf(giverId: string): Promise<string> {
  const results = await postgres.query({
    text: "SELECT receiver_id FROM draw_assignments WHERE giver_id = $1;",
    values: [giverId],
  });
  return results.rows[0].receiver_id;
}

const orchestrator = {
  runDraw,
  receiverOf,
  createEventWithParticipants,
  addParticipants,
  markEventAsDrawn,
  dateFromToday,
  createEvent,
  moveEventDate,
  createUser,
  createUserWithSession,
  waitForAllServices,
  clearDatabase,
  runPendingMigrations,
  headersFromUniqueIp,
  waitForEmailTo,
  getEmailsTo,
  settleBackgroundEmails,
  extractLoginToken,
};

export default orchestrator;
