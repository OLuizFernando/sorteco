import postgres from "infra/postgres";
import { ConflictError, NotFoundError } from "infra/errors";
import type { EventRecord } from "models/event";
import participant, { type Participant } from "models/participant";
import { isArchived, isDecember } from "utils/dates";

// O lado do participante. Não há conta nem senha: quem tem o link do evento
// vê o evento. O `access_token` é o segredo, e trocá-lo ("gerar novo link")
// derruba o link antigo na hora.

export type PublicParticipant = Participant & {
  interests: Array<{ path: string; label: string }>;
  custom_interests: Array<{
    parent_slug: string;
    parent_label: string;
    text: string;
  }>;
};

export type PublicEventView = {
  event: EventRecord & { archived: boolean; december: boolean };
  participants: PublicParticipant[];
};

const UUID_FORMAT =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function findByAccessTokenOrThrow(token: unknown): Promise<EventRecord> {
  if (typeof token !== "string" || !token) throw linkNotFound();

  const results = await postgres.query<EventRecord>({
    text: "SELECT * FROM events WHERE access_token = $1 LIMIT 1;",
    values: [token],
  });

  if (results.rowCount === 0) throw linkNotFound();

  return results.rows[0];
}

async function view(token: unknown): Promise<PublicEventView> {
  const found = await findByAccessTokenOrThrow(token);
  const participants = await participant.listByEvent(found.id);

  return {
    event: {
      ...found,
      archived: isArchived(found.exchange_date),
      december: isDecember(found.exchange_date),
    },
    participants: participants.map((item) => ({
      ...item,
      interests: [],
      custom_interests: [],
    })),
  };
}

// O participante é conferido contra o evento do link: um id de outro evento
// responde como inexistente.
async function findParticipantOrThrow(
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

// Revelar marca `revealed_at` só na primeira vez: é o "já viu" que o
// anfitrião acompanha.
async function reveal(
  token: unknown,
  participantId: unknown,
): Promise<{ receiver: { id: string; name: string } }> {
  const found = await findByAccessTokenOrThrow(token);
  const giver = await findParticipantOrThrow(found.id, participantId);

  if (!found.drawn_at) throw notDrawnYet();

  const results = await postgres.query<{ id: string; name: string }>({
    text: `
      WITH revealed AS (
        UPDATE
          draw_assignments
        SET
          revealed_at = COALESCE(revealed_at, timezone('utc', now()))
        WHERE
          event_id = $1 AND giver_id = $2
        RETURNING
          receiver_id
      )
      SELECT
        participants.id, participants.name
      FROM
        revealed
        JOIN participants ON participants.id = revealed.receiver_id
      ;`,
    values: [found.id, giver.id],
  });

  // Sorteio desfeito entre a leitura do evento e esta consulta.
  if (results.rowCount === 0) throw notDrawnYet();

  return { receiver: results.rows[0] };
}

function linkNotFound() {
  return new NotFoundError({
    message: "Este link não existe mais. Peça o link novo para quem organizou.",
    action: "Confira se o link está completo ou peça um novo.",
  });
}

function participantNotFound() {
  return new NotFoundError({
    message: "Esta pessoa não está na lista deste evento.",
    action: "Volte e escolha seu nome de novo.",
  });
}

function notDrawnYet() {
  return new ConflictError({
    message: "O sorteio ainda não foi feito.",
    action: "Assim que quem organizou sortear, é só voltar aqui.",
  });
}

const publicEvent = {
  findByAccessTokenOrThrow,
  findParticipantOrThrow,
  view,
  reveal,
};

export default publicEvent;
