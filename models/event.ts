import crypto from "node:crypto";
import postgres from "infra/postgres";
import { NotFoundError, ValidationError } from "infra/errors";
import { cleanName, PARTICIPANT_NAME_MAX_LENGTH } from "utils/names";
import { isArchived, isValidDate, todayInSaoPaulo } from "utils/dates";
import user from "models/user";
import participant from "models/participant";

export type EventRecord = {
  id: string;
  owner_user_id: string;
  name: string;
  exchange_date: string;
  budget_min_cents: number | null;
  budget_max_cents: number | null;
  location: string | null;
  description: string | null;
  access_token: string;
  drawn_at: Date | null;
  created_at: Date;
  updated_at: Date;
};

export type Event = EventRecord & { archived: boolean };

export type EventSummary = Event & { participants_count: number };

type EventInput = {
  name: string;
  exchange_date: string;
  budget_min_cents: number | null;
  budget_max_cents: number | null;
  location: string | null;
  description: string | null;
};

const EDITABLE_FIELDS = [
  "name",
  "exchange_date",
  "budget_min_cents",
  "budget_max_cents",
  "location",
  "description",
] as const;

const ACCESS_TOKEN_SIZE_IN_BYTES = 24;
const UUID_FORMAT =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function generateAccessToken() {
  return crypto.randomBytes(ACCESS_TOKEN_SIZE_IN_BYTES).toString("base64url");
}

function withArchived<T extends EventRecord>(record: T): T & Event {
  return { ...record, archived: isArchived(record.exchange_date) };
}

async function create(
  ownerUserId: string,
  rawInput: Record<string, unknown>,
): Promise<Event> {
  const input = validateInput(pickEditable(rawInput), { isCreation: true });
  const host = await user.findOneById(ownerUserId);

  // O anfitrião entra na lista com o nome da conta; sem nome, não há como.
  if (!host.name) {
    throw new ValidationError({
      message: "Diga como você se chama antes de criar um evento.",
      action: "Preencha seu nome e tente de novo.",
    });
  }

  // O nome da conta pode ser mais longo que o de participante (contas
  // antigas, nome vindo do Google): na lista do evento ele entra encurtado.
  const hostName = cleanName(host.name)
    .slice(0, PARTICIPANT_NAME_MAX_LENGTH)
    .trim();

  return await postgres.withTransaction(async (client) => {
    const results = await client.query<EventRecord>({
      text: `
        INSERT INTO
          events (
            owner_user_id, name, exchange_date, budget_min_cents,
            budget_max_cents, location, description, access_token
          )
        VALUES
          ($1, $2, $3, $4, $5, $6, $7, $8)
        RETURNING
          *
        ;`,
      values: [
        ownerUserId,
        input.name,
        input.exchange_date,
        input.budget_min_cents,
        input.budget_max_cents,
        input.location,
        input.description,
        generateAccessToken(),
      ],
    });

    await participant.insertHost(client, results.rows[0].id, hostName);

    return withArchived(results.rows[0]);
  });
}

async function listByOwner(userId: string): Promise<EventSummary[]> {
  const results = await postgres.query<
    EventRecord & { participants_count: number }
  >({
    text: `
      SELECT
        events.*,
        (
          SELECT COUNT(*)::int FROM participants
          WHERE participants.event_id = events.id
        ) AS participants_count
      FROM
        events
      WHERE
        owner_user_id = $1
      ORDER BY
        exchange_date DESC, created_at DESC
      ;`,
    values: [userId],
  });

  return results.rows.map(withArchived);
}

// Evento de outro dono responde igual a evento inexistente: um 403 aqui diria
// que aquele id existe.
async function findOwnedOrThrow(
  eventId: unknown,
  userId: string,
): Promise<Event> {
  if (typeof eventId !== "string" || !UUID_FORMAT.test(eventId)) {
    throw notFound();
  }

  const results = await postgres.query<EventRecord>({
    text: "SELECT * FROM events WHERE id = $1 AND owner_user_id = $2 LIMIT 1;",
    values: [eventId, userId],
  });

  if (results.rowCount === 0) throw notFound();

  return withArchived(results.rows[0]);
}

async function update(
  eventId: unknown,
  userId: string,
  rawInput: Record<string, unknown>,
): Promise<Event> {
  const current = await findOwnedOrThrow(eventId, userId);

  assertNotArchived(current.exchange_date);

  const changes = pickEditable(rawInput);
  const merged = validateInput(
    {
      ...pickEditable(current as unknown as Record<string, unknown>),
      ...changes,
    },
    { isCreation: false, dateChanged: "exchange_date" in changes },
  );

  const results = await postgres.query<EventRecord>({
    text: `
      UPDATE
        events
      SET
        name = $3,
        exchange_date = $4,
        budget_min_cents = $5,
        budget_max_cents = $6,
        location = $7,
        description = $8,
        updated_at = timezone('utc', now())
      WHERE
        id = $1 AND owner_user_id = $2
      RETURNING
        *
      ;`,
    values: [
      current.id,
      userId,
      merged.name,
      merged.exchange_date,
      merged.budget_min_cents,
      merged.budget_max_cents,
      merged.location,
      merged.description,
    ],
  });

  return withArchived(results.rows[0]);
}

// Evento arquivado é modo leitura. Quem altera algo do evento chama isto com a
// data lida dentro da própria transação (ou logo depois da checagem de posse).
function assertNotArchived(exchangeDate: string): void {
  if (isArchived(exchangeDate)) {
    throw new ValidationError({
      message: "Este evento já aconteceu e não pode mais ser alterado.",
      action: "Crie um novo evento para a próxima troca.",
    });
  }
}

async function remove(eventId: unknown, userId: string): Promise<void> {
  const current = await findOwnedOrThrow(eventId, userId);

  await postgres.query({
    text: "DELETE FROM events WHERE id = $1 AND owner_user_id = $2;",
    values: [current.id, userId],
  });
}

// "Gerar novo link": o link antigo para de funcionar na hora.
async function rotateAccessToken(
  eventId: unknown,
  userId: string,
): Promise<string> {
  const current = await findOwnedOrThrow(eventId, userId);
  assertNotArchived(current.exchange_date);

  const results = await postgres.query<{ access_token: string }>({
    text: `
      UPDATE
        events
      SET
        access_token = $2,
        updated_at = timezone('utc', now())
      WHERE
        id = $1
      RETURNING
        access_token
      ;`,
    values: [current.id, generateAccessToken()],
  });

  return results.rows[0].access_token;
}

// Whitelist: o que não está aqui (drawn_at, access_token, dono) nunca chega ao
// UPDATE, venha o que vier no corpo.
function pickEditable(raw: Record<string, unknown>) {
  const picked: Record<string, unknown> = {};

  for (const field of EDITABLE_FIELDS) {
    if (raw && field in raw) picked[field] = raw[field];
  }

  return picked;
}

function validateInput(
  raw: Record<string, unknown>,
  {
    isCreation,
    dateChanged = true,
  }: { isCreation: boolean; dateChanged?: boolean },
): EventInput {
  const name = requiredText(
    raw.name,
    80,
    "Dê um nome ao evento, com até 80 caracteres.",
  );

  if (!isValidDate(raw.exchange_date)) {
    throw new ValidationError({
      message: "Informe a data da troca de presentes.",
      action: "Escolha um dia no calendário.",
    });
  }

  // Data no passado só é recusada quando ela está sendo escolhida agora: um
  // evento de hoje que vira amanhã continua editável até o fim do dia.
  if ((isCreation || dateChanged) && raw.exchange_date < todayInSaoPaulo()) {
    throw new ValidationError({
      message: "A data da troca não pode estar no passado.",
      action: "Escolha hoje ou um dia mais pra frente.",
    });
  }

  const budgetMin = optionalCents(raw.budget_min_cents);
  const budgetMax = optionalCents(raw.budget_max_cents);

  if (budgetMin !== null && budgetMax !== null && budgetMax < budgetMin) {
    throw new ValidationError({
      message: "O valor máximo não pode ser menor que o mínimo.",
      action: "Ajuste a faixa de valor do presente.",
    });
  }

  return {
    name,
    exchange_date: raw.exchange_date,
    budget_min_cents: budgetMin,
    budget_max_cents: budgetMax,
    location: optionalText(
      raw.location,
      200,
      "O local pode ter até 200 caracteres.",
    ),
    description: optionalText(
      raw.description,
      1000,
      "A descrição pode ter até 1000 caracteres.",
    ),
  };
}

function requiredText(value: unknown, maxLength: number, message: string) {
  const text =
    typeof value === "string" ? value.replace(/\s+/g, " ").trim() : "";

  if (!text || text.length > maxLength) {
    throw new ValidationError({
      message,
      action: "Ajuste o texto e tente de novo.",
    });
  }

  return text;
}

function optionalText(value: unknown, maxLength: number, message: string) {
  if (value === null || value === undefined) return null;

  if (typeof value !== "string") {
    throw new ValidationError({
      message,
      action: "Ajuste o texto e tente de novo.",
    });
  }

  const text = value.trim();
  if (!text) return null;

  if (text.length > maxLength) {
    throw new ValidationError({
      message,
      action: "Ajuste o texto e tente de novo.",
    });
  }

  return text;
}

const MAX_CENTS = 100_000_000; // R$ 1 milhão: limite de sanidade

function optionalCents(value: unknown): number | null {
  if (value === null || value === undefined || value === "") return null;

  if (
    typeof value !== "number" ||
    !Number.isInteger(value) ||
    value < 0 ||
    value > MAX_CENTS
  ) {
    throw new ValidationError({
      message: "O valor do presente precisa ser um número positivo.",
      action: "Informe o valor em reais, sem centavos quebrados.",
    });
  }

  return value;
}

function notFound() {
  return new NotFoundError({
    message: "Evento não encontrado.",
    action: "Confira o link ou volte para a lista de eventos.",
  });
}

const event = {
  create,
  listByOwner,
  findOwnedOrThrow,
  assertNotArchived,
  update,
  remove,
  rotateAccessToken,
};

export default event;
