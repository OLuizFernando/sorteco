import type { Client } from "pg";
import postgres from "infra/postgres";
import { ConflictError, NotFoundError, ValidationError } from "infra/errors";
import event, { type EventRecord } from "models/event";
import {
  PARTICIPANT_NAME_MAX_LENGTH,
  cleanName,
  normalizeName,
} from "utils/names";

export type Participant = {
  id: string;
  event_id: string;
  name: string;
  name_key: string;
  is_host: boolean;
  shirt_size: string | null;
  pants_size: string | null;
  shoe_size: string | null;
  notes: string | null;
  created_at: Date;
  updated_at: Date;
};

const UUID_FORMAT =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// O anfitrião entra na mesma transação que cria o evento (ver `event.create`).
async function insertHost(client: Client, eventId: string, name: string) {
  const cleaned = validateName(name);

  await client.query({
    text: `
      INSERT INTO
        participants (event_id, name, name_key, is_host)
      VALUES
        ($1, $2, $3, true)
      ;`,
    values: [eventId, cleaned, normalizeName(cleaned)],
  });
}

// Tudo ou nada: uma lista colada com um nome repetido não grava metade.
async function addMany(
  eventId: unknown,
  ownerUserId: string,
  rawNames: unknown,
): Promise<Participant[]> {
  const names = validateNameList(rawNames);
  await event.findOwnedOrThrow(eventId, ownerUserId);

  return await postgres.withTransaction(async (client) => {
    // `FOR UPDATE` no evento: um sorteio no mesmo instante espera esta
    // transação, e não sorteia sem a pessoa que está entrando.
    const lockedEvent = await lockEvent(client, eventId as string);
    event.assertNotArchived(lockedEvent.exchange_date);

    if (lockedEvent.drawn_at) {
      throw new ConflictError({
        message: "Para adicionar alguém depois do sorteio, refaça o sorteio.",
        action: "Desfaça o sorteio, adicione a pessoa e sorteie de novo.",
      });
    }

    const existing = await client.query<{ name: string; name_key: string }>({
      text: "SELECT name, name_key FROM participants WHERE event_id = $1 ORDER BY created_at;",
      values: [lockedEvent.id],
    });

    const duplicates = findDuplicateGroups(existing.rows, names);

    if (duplicates.length > 0) {
      throw duplicateError(duplicates);
    }

    // Um nome igual entrando por outra requisição no mesmo instante ainda
    // esbarra na unicidade do banco.
    const inserted = await client
      .query<Participant>({
        text: `
        INSERT INTO
          participants (event_id, name, name_key)
        SELECT
          $1, name, name_key
        FROM
          unnest($2::text[], $3::text[]) AS input(name, name_key)
        RETURNING
          *
        ;`,
        values: [lockedEvent.id, names, names.map(normalizeName)],
      })
      .catch((error) => {
        if (postgres.isUniqueViolation(error)) throw concurrentDuplicateError();
        throw error;
      });

    // `unnest` + INSERT preserva a ordem do envio na prática, mas não por
    // contrato: a resposta segue a ordem em que os nomes vieram.
    const byKey = new Map(inserted.rows.map((row) => [row.name_key, row]));
    return names.map((name) => byKey.get(normalizeName(name))!);
  });
}

// Corrigir nome é livre, até depois do sorteio: o par sorteado é pelo id.
async function rename(
  eventId: unknown,
  ownerUserId: string,
  participantId: unknown,
  rawName: unknown,
): Promise<Participant> {
  const ownedEvent = await event.findOwnedOrThrow(eventId, ownerUserId);
  event.assertNotArchived(ownedEvent.exchange_date);
  const current = await findInEventOrThrow(ownedEvent.id, participantId);
  const name = validateName(rawName);

  try {
    const results = await postgres.query<Participant>({
      text: `
        UPDATE
          participants
        SET
          name = $3,
          name_key = $4,
          updated_at = timezone('utc', now())
        WHERE
          id = $1 AND event_id = $2
        RETURNING
          *
        ;`,
      values: [current.id, ownedEvent.id, name, normalizeName(name)],
    });

    return results.rows[0];
  } catch (error) {
    if (postgres.isUniqueViolation(error)) {
      throw new ValidationError({
        message: `Já tem alguém chamado "${name}" na lista.`,
        action: "Use um sobrenome ou apelido para diferenciar.",
      });
    }
    throw error;
  }
}

async function remove(
  eventId: unknown,
  ownerUserId: string,
  participantId: unknown,
): Promise<void> {
  const ownedEvent = await event.findOwnedOrThrow(eventId, ownerUserId);
  const current = await findInEventOrThrow(ownedEvent.id, participantId);

  if (current.is_host) {
    throw new ValidationError({
      message: "O anfitrião sempre participa.",
      action: "Para sair do amigo secreto, exclua o evento.",
    });
  }

  await postgres.withTransaction(async (client) => {
    const lockedEvent = await lockEvent(client, ownedEvent.id);
    event.assertNotArchived(lockedEvent.exchange_date);

    if (lockedEvent.drawn_at) {
      throw new ConflictError({
        message: "Para remover alguém depois do sorteio, refaça o sorteio.",
        action: "Desfaça o sorteio, remova a pessoa e sorteie de novo.",
      });
    }

    await client.query({
      text: "DELETE FROM participants WHERE id = $1 AND event_id = $2;",
      values: [current.id, lockedEvent.id],
    });
  });
}

async function listByEvent(eventId: string): Promise<Participant[]> {
  const results = await postgres.query<Participant>({
    text: `
      SELECT
        *
      FROM
        participants
      WHERE
        event_id = $1
      ORDER BY
        is_host DESC, name_key ASC
      ;`,
    values: [eventId],
  });

  return results.rows;
}

async function listByOwnedEvent(
  eventId: unknown,
  ownerUserId: string,
): Promise<Participant[]> {
  const ownedEvent = await event.findOwnedOrThrow(eventId, ownerUserId);
  return await listByEvent(ownedEvent.id);
}

async function findInEventOrThrow(
  eventId: string,
  participantId: unknown,
): Promise<Participant> {
  if (typeof participantId !== "string" || !UUID_FORMAT.test(participantId)) {
    throw participantNotFound();
  }

  const results = await postgres.query<Participant>({
    text: "SELECT * FROM participants WHERE id = $1 AND event_id = $2 LIMIT 1;",
    values: [participantId, eventId],
  });

  if (results.rowCount === 0) throw participantNotFound();

  return results.rows[0];
}

async function lockEvent(client: Client, eventId: string) {
  const results = await client.query<EventRecord>({
    text: "SELECT * FROM events WHERE id = $1 FOR UPDATE;",
    values: [eventId],
  });

  if (results.rowCount === 0) {
    throw new NotFoundError({
      message: "Evento não encontrado.",
      action: "Confira o link ou volte para a lista de eventos.",
    });
  }

  return results.rows[0];
}

function validateName(raw: unknown): string {
  const name = typeof raw === "string" ? cleanName(raw) : "";

  if (!name || name.length > PARTICIPANT_NAME_MAX_LENGTH) {
    throw new ValidationError({
      message: `Cada nome precisa ter de 1 a ${PARTICIPANT_NAME_MAX_LENGTH} caracteres.`,
      action: "Confira os nomes e tente de novo.",
    });
  }

  return name;
}

const MAX_NAMES_PER_REQUEST = 200;

function validateNameList(raw: unknown): string[] {
  if (
    !Array.isArray(raw) ||
    raw.length === 0 ||
    raw.length > MAX_NAMES_PER_REQUEST
  ) {
    throw new ValidationError({
      message: "Envie de 1 a 200 nomes.",
      action: "Digite ou cole os nomes, um por linha.",
    });
  }

  return raw.map(validateName);
}

// Cada grupo junta as grafias que viram o mesmo nome na lista: a que já
// estava lá (se houver) e as que chegaram agora, na ordem em que vieram.
function findDuplicateGroups(
  existing: Array<{ name: string; name_key: string }>,
  incoming: string[],
): string[][] {
  const groups = new Map<string, string[]>();

  for (const row of existing) groups.set(row.name_key, [row.name]);

  for (const name of incoming) {
    const key = normalizeName(name);
    groups.set(key, [...(groups.get(key) ?? []), name]);
  }

  return [...groups.values()].filter((group) => group.length > 1);
}

function joinNames(names: string[]) {
  return names.length === 1
    ? names[0]
    : `${names.slice(0, -1).join(", ")} e ${names[names.length - 1]}`;
}

function duplicateError(duplicates: string[][]) {
  return new ValidationError({
    message: `Estes nomes ficariam repetidos na lista: ${duplicates.map(joinNames).join("; ")}.`,
    action: "Use um sobrenome ou apelido para diferenciar.",
    details: { duplicates },
  });
}

// Outra requisição adicionou um desses nomes no mesmo instante.
function concurrentDuplicateError() {
  return new ConflictError({
    message: "Alguém acabou de adicionar um desses nomes à lista.",
    action: "Confira a lista e tente de novo.",
  });
}

function participantNotFound() {
  return new NotFoundError({
    message: "Participante não encontrado.",
    action: "Atualize a página e tente de novo.",
  });
}

const participant = {
  insertHost,
  addMany,
  rename,
  remove,
  listByEvent,
  listByOwnedEvent,
};

export default participant;
