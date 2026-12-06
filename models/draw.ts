import type { Client } from "pg";
import postgres from "infra/postgres";
import { ConflictError, NotFoundError, ValidationError } from "infra/errors";
import event, { type EventRecord } from "models/event";
import participant from "models/participant";
import { isArchived } from "utils/dates";
import { buildCycle } from "utils/drawCycle";

export const MIN_PARTICIPANTS = 3;

export type DrawStatusItem = {
  participant_id: string;
  name: string;
  revealed: boolean;
};

// Tudo numa transação com o evento travado (`FOR UPDATE`): dois cliques em
// "Sortear" ao mesmo tempo, ou um sorteio enquanto alguém é adicionado, se
// enfileiram, e o segundo encontra o evento já sorteado.
async function run(eventId: unknown, ownerUserId: string): Promise<Date> {
  const ownedEvent = await event.findOwnedOrThrow(eventId, ownerUserId);

  return await postgres.withTransaction(async (client) => {
    const lockedEvent = await lockEvent(client, ownedEvent.id);

    if (lockedEvent.drawn_at) {
      throw new ConflictError({
        message: "O sorteio já foi feito.",
        action: "Para sortear de novo, refaça o sorteio.",
      });
    }

    if (isArchived(lockedEvent.exchange_date)) {
      throw new ValidationError({
        message: "Este evento já aconteceu e não pode mais ser sorteado.",
        action: "Crie um novo evento para a próxima troca.",
      });
    }

    const participants = await client.query<{ id: string }>({
      text: "SELECT id FROM participants WHERE event_id = $1;",
      values: [lockedEvent.id],
    });

    if (participants.rows.length < MIN_PARTICIPANTS) {
      throw new ValidationError({
        message:
          "Para sortear, o evento precisa de pelo menos 3 participantes.",
        action: "Adicione mais pessoas e tente de novo.",
      });
    }

    const pairs = buildCycle(participants.rows.map((row) => row.id));

    await client.query({
      text: `
        INSERT INTO
          draw_assignments (event_id, giver_id, receiver_id)
        SELECT
          $1, giver_id, receiver_id
        FROM
          unnest($2::uuid[], $3::uuid[]) AS pair(giver_id, receiver_id)
        ;`,
      values: [
        lockedEvent.id,
        pairs.map((pair) => pair.giverId),
        pairs.map((pair) => pair.receiverId),
      ],
    });

    const updated = await client.query<{ drawn_at: Date }>({
      text: `
        UPDATE
          events
        SET
          drawn_at = timezone('utc', now()),
          updated_at = timezone('utc', now())
        WHERE
          id = $1
        RETURNING
          drawn_at
        ;`,
      values: [lockedEvent.id],
    });

    return updated.rows[0].drawn_at;
  });
}

// "Refazer o sorteio": os pares e as revelações somem juntos. Quem já tinha
// revelado vai ver o novo resultado ao revelar de novo.
async function reset(eventId: unknown, ownerUserId: string): Promise<void> {
  const ownedEvent = await event.findOwnedOrThrow(eventId, ownerUserId);

  await postgres.withTransaction(async (client) => {
    const lockedEvent = await lockEvent(client, ownedEvent.id);
    event.assertNotArchived(lockedEvent.exchange_date);

    await client.query({
      text: "DELETE FROM draw_assignments WHERE event_id = $1;",
      values: [lockedEvent.id],
    });

    await client.query({
      text: `
        UPDATE
          events
        SET
          drawn_at = NULL,
          updated_at = timezone('utc', now())
        WHERE
          id = $1
        ;`,
      values: [lockedEvent.id],
    });
  });
}

// Só quem já revelou. O par nunca sai daqui: nem o anfitrião vê o resultado.
async function status(
  eventId: unknown,
  ownerUserId: string,
): Promise<DrawStatusItem[]> {
  const ownedEvent = await event.findOwnedOrThrow(eventId, ownerUserId);
  const participants = await participant.listByEvent(ownedEvent.id);

  const revealed = await postgres.query<{ giver_id: string }>({
    text: `
      SELECT
        giver_id
      FROM
        draw_assignments
      WHERE
        event_id = $1 AND revealed_at IS NOT NULL
      ;`,
    values: [ownedEvent.id],
  });

  const revealedIds = new Set(revealed.rows.map((row) => row.giver_id));

  return participants.map((item) => ({
    participant_id: item.id,
    name: item.name,
    revealed: revealedIds.has(item.id),
  }));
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

const draw = {
  run,
  reset,
  status,
};

export default draw;
