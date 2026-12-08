import type { Client } from "pg";
import postgres from "infra/postgres";
import { ValidationError } from "infra/errors";
import catalogIndex from "models/catalogIndex";
import publicEvent, { type PublicParticipant } from "models/publicEvent";
import type { Participant } from "models/participant";
import { isArchived } from "utils/dates";

export const SHIRT_SIZES = ["PP", "P", "M", "G", "GG", "XGG"] as const;
export const CUSTOM_TEXT_MAX_LENGTH = 40;
export const CUSTOMS_PER_PARENT = 5;
export const NOTES_MAX_LENGTH = 500;
const SIZE_MAX_LENGTH = 5;
const MAX_INTERESTS = 1000;

type ProfileInput = {
  shirt_sizes: string[];
  pants_size: string | null;
  shoe_size: string | null;
  notes: string | null;
  interests: string[];
  custom_interests: Array<{ parent_slug: string; text: string }>;
};

// O perfil inteiro é substituído de uma vez: a tela manda o estado completo, e
// o banco nunca fica com metade de um salvamento.
async function replace(
  accessToken: unknown,
  participantId: unknown,
  rawInput: unknown,
): Promise<PublicParticipant> {
  const found = await publicEvent.findByAccessTokenOrThrow(accessToken);
  const owner = await publicEvent.findParticipantOrThrow(
    found.id,
    participantId,
  );

  if (isArchived(found.exchange_date)) {
    throw new ValidationError({
      message: "Este evento já passou e está só para consulta.",
      action: "Os interesses ficam guardados como estavam.",
    });
  }

  const alreadySaved = new Set(
    (await listInterestSlugs([owner.id])).map((row) => row.slug),
  );
  const customParentsSaved = await listCustomParents(owner.id);
  const input = validateInput(rawInput, alreadySaved, customParentsSaved);

  await postgres.withTransaction(async (client) => {
    await client.query({
      text: `
        UPDATE
          participants
        SET
          shirt_sizes = $2,
          pants_size = $3,
          shoe_size = $4,
          notes = $5,
          updated_at = timezone('utc', now())
        WHERE
          id = $1
        ;`,
      values: [
        owner.id,
        input.shirt_sizes,
        input.pants_size,
        input.shoe_size,
        input.notes,
      ],
    });

    await replaceInterests(client, owner.id, input);
  });

  const [updated] = await attachInterests(
    await publicEvent
      .findParticipantOrThrow(found.id, owner.id)
      .then((row) => [row]),
  );

  return updated;
}

async function replaceInterests(
  client: Client,
  participantId: string,
  input: ProfileInput,
) {
  await client.query({
    text: "DELETE FROM participant_interests WHERE participant_id = $1;",
    values: [participantId],
  });

  await client.query({
    text: "DELETE FROM participant_custom_interests WHERE participant_id = $1;",
    values: [participantId],
  });

  if (input.interests.length > 0) {
    await client.query({
      text: `
        INSERT INTO
          participant_interests (participant_id, slug)
        SELECT
          $1, slug
        FROM
          unnest($2::text[]) AS input(slug)
        ;`,
      values: [participantId, input.interests],
    });
  }

  if (input.custom_interests.length > 0) {
    await client.query({
      text: `
        INSERT INTO
          participant_custom_interests (participant_id, parent_slug, text)
        SELECT
          $1, parent_slug, text
        FROM
          unnest($2::text[], $3::text[]) AS input(parent_slug, text)
        ;`,
      values: [
        participantId,
        input.custom_interests.map((item) => item.parent_slug),
        input.custom_interests.map((item) => item.text),
      ],
    });
  }
}

async function listInterestSlugs(participantIds: string[]) {
  const results = await postgres.query<{
    participant_id: string;
    slug: string;
  }>({
    text: `
      SELECT
        participant_id, slug
      FROM
        participant_interests
      WHERE
        participant_id = ANY($1::uuid[])
      ORDER BY
        slug
      ;`,
    values: [participantIds],
  });

  return results.rows;
}

// Junta interesses e "outros" aos participantes, com os rótulos do catálogo.
// Duas consultas para a lista inteira, e não duas por pessoa.
async function listCustomParents(participantId: string): Promise<Set<string>> {
  const results = await postgres.query<{ parent_slug: string }>({
    text: "SELECT DISTINCT parent_slug FROM participant_custom_interests WHERE participant_id = $1;",
    values: [participantId],
  });
  return new Set(results.rows.map((row) => row.parent_slug));
}

async function attachInterests(
  participants: Participant[],
): Promise<PublicParticipant[]> {
  const ids = participants.map((item) => item.id);
  if (ids.length === 0) return [];

  const interests = await listInterestSlugs(ids);

  const customs = await postgres.query<{
    participant_id: string;
    parent_slug: string;
    text: string;
  }>({
    text: `
      SELECT
        participant_id, parent_slug, text
      FROM
        participant_custom_interests
      WHERE
        participant_id = ANY($1::uuid[])
      ORDER BY
        parent_slug, lower(text)
      ;`,
    values: [ids],
  });

  return participants.map((item) => ({
    ...item,
    interests: interests
      .filter((row) => row.participant_id === item.id)
      // Um slug que saiu do catálogo sem `deprecated` (não deveria acontecer)
      // não derruba a página: só não aparece.
      .filter((row) => catalogIndex.find(row.slug) !== null)
      .map((row) => ({
        path: row.slug,
        label: catalogIndex.displayLabel(row.slug),
      })),
    custom_interests: customs.rows
      .filter((row) => row.participant_id === item.id)
      .map((row) => ({
        parent_slug: row.parent_slug,
        parent_label: catalogIndex.displayLabel(row.parent_slug),
        text: row.text,
      })),
  }));
}

function validateInput(
  raw: unknown,
  alreadySaved: Set<string>,
  customParentsSaved: Set<string>,
): ProfileInput {
  const body = (raw ?? {}) as Record<string, unknown>;

  if (!Array.isArray(body.interests) || !Array.isArray(body.custom_interests)) {
    throw invalid("Envie a lista de interesses.");
  }

  if (body.interests.length > MAX_INTERESTS) {
    throw invalid("Interesses demais em um perfil só.");
  }

  const interests = [...new Set(body.interests)].map((slug) => {
    // Um interesse que saiu do catálogo continua no perfil de quem já tinha.
    if (
      typeof slug !== "string" ||
      !(catalogIndex.isSelectable(slug) || alreadySaved.has(slug))
    ) {
      throw invalid("Um dos interesses marcados não existe mais no catálogo.");
    }
    return slug;
  });

  const perParent = new Map<string, Set<string>>();
  const customInterests: ProfileInput["custom_interests"] = [];

  for (const item of body.custom_interests as unknown[]) {
    const { parent_slug: parentSlug, text: rawText } = (item ?? {}) as Record<
      string,
      unknown
    >;

    if (
      typeof parentSlug !== "string" ||
      !catalogIndex.isValidCustomParent(parentSlug, customParentsSaved)
    ) {
      throw invalid("Este lugar não aceita um interesse escrito à mão.");
    }

    const text =
      typeof rawText === "string" ? rawText.replace(/\s+/g, " ").trim() : "";

    if (!text || text.length > CUSTOM_TEXT_MAX_LENGTH) {
      throw invalid(
        `Cada interesse escrito pode ter até ${CUSTOM_TEXT_MAX_LENGTH} caracteres.`,
      );
    }

    const texts = perParent.get(parentSlug) ?? new Set<string>();
    const key = text.toLowerCase();

    // O mesmo texto duas vezes no mesmo lugar vira um só.
    if (texts.has(key)) continue;

    if (texts.size >= CUSTOMS_PER_PARENT) {
      throw invalid(
        `Dá para escrever até ${CUSTOMS_PER_PARENT} interesses em cada lugar.`,
      );
    }

    texts.add(key);
    perParent.set(parentSlug, texts);
    customInterests.push({ parent_slug: parentSlug, text });
  }

  return {
    shirt_sizes: validateShirtSizes(body.shirt_sizes),
    pants_size: optionalSize(
      body.pants_size,
      SIZE_MAX_LENGTH,
      "O tamanho da calça pode ter até 5 caracteres.",
    ),
    shoe_size: optionalSize(
      body.shoe_size,
      SIZE_MAX_LENGTH,
      "O número do calçado pode ter até 5 caracteres.",
    ),
    notes: optionalText(
      body.notes,
      NOTES_MAX_LENGTH,
      `As observações podem ter até ${NOTES_MAX_LENGTH} caracteres.`,
    ),
    interests,
    custom_interests: customInterests,
  };
}

// Mais de um tamanho vale ("M ou G, depende da peça"). Volta na ordem da
// tabela, sem repetir, para o perfil ler sempre do menor para o maior.
function validateShirtSizes(value: unknown): string[] {
  if (value === null || value === undefined) return [];
  if (!Array.isArray(value)) {
    throw invalid("Envie os tamanhos de camiseta como uma lista.");
  }

  const chosen = new Set<string>();
  for (const size of value) {
    if (!(SHIRT_SIZES as readonly unknown[]).includes(size)) {
      throw invalid("Escolha tamanhos de camiseta da lista.");
    }
    chosen.add(size as string);
  }

  return SHIRT_SIZES.filter((size) => chosen.has(size));
}

// Calça e calçado aceitam numeração dupla, como a de chinelo ("39/40"): os
// espaços em volta da barra saem antes de contar o tamanho.
function optionalSize(value: unknown, maxLength: number, message: string) {
  if (typeof value !== "string") return optionalText(value, maxLength, message);
  return optionalText(value.replace(/\s*\/\s*/g, "/"), maxLength, message);
}

function optionalText(value: unknown, maxLength: number, message: string) {
  if (value === null || value === undefined) return null;
  if (typeof value !== "string") throw invalid(message);

  const text = value.trim();
  if (!text) return null;
  if (text.length > maxLength) throw invalid(message);

  return text;
}

function invalid(message: string) {
  return new ValidationError({
    message,
    action: "Ajuste o perfil e salve de novo.",
  });
}

const profile = {
  replace,
  attachInterests,
};

export default profile;
