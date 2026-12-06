import { PARTICIPANT_NAME_MAX_LENGTH } from "utils/names";
import postgres from "infra/postgres";
import { NotFoundError, ValidationError } from "infra/errors";
import { DEFAULT_USER_FEATURES, type Feature } from "models/authorization";
import { EMAIL_FORMAT, EMAIL_MAX_LENGTH } from "utils/emailFormat";

export type User = {
  id: string;
  email: string;
  // Nulo enquanto a pessoa não disse como se chama (primeiro acesso pelo
  // magic link).
  name: string | null;
  google_sub: string | null;
  features: Feature[];
  created_at: Date;
  updated_at: Date;
};

// O nome da conta é o nome do anfitrião na lista de cada evento.
const NAME_MAX_LENGTH = PARTICIPANT_NAME_MAX_LENGTH;

// O anfitrião não tem cadastro com senha: a conta nasce no primeiro login, pelo
// magic link ou pelo Google, já com as permissões de quem organiza eventos.
async function createWithEmail(email: string): Promise<User> {
  const normalizedEmail = validateEmail(email);

  const results = await postgres.query<User>({
    text: `
      INSERT INTO
        users (email, features)
      VALUES
        ($1, $2)
      RETURNING
        *
      ;`,
    values: [normalizedEmail, DEFAULT_USER_FEATURES],
  });

  return results.rows[0];
}

async function findOneById(id: string): Promise<User> {
  const results = await postgres.query<User>({
    text: "SELECT * FROM users WHERE id = $1 LIMIT 1;",
    values: [id],
  });

  if (results.rowCount === 0) {
    throw new NotFoundError({
      message: "O usuário informado não foi encontrado no sistema.",
      action: "Verifique se o id está correto.",
    });
  }

  return results.rows[0];
}

async function findOneByEmailOrNull(email: string): Promise<User | null> {
  const results = await postgres.query<User>({
    text: "SELECT * FROM users WHERE LOWER(email) = LOWER($1) LIMIT 1;",
    values: [email.trim()],
  });

  return results.rows[0] ?? null;
}

async function findOneByGoogleSub(sub: string): Promise<User | null> {
  const results = await postgres.query<User>({
    text: "SELECT * FROM users WHERE google_sub = $1 LIMIT 1;",
    values: [sub],
  });

  return results.rows[0] ?? null;
}

async function linkGoogleSub(id: string, sub: string): Promise<User> {
  const results = await postgres.query<User>({
    text: `
      UPDATE
        users
      SET
        google_sub = $2,
        updated_at = timezone('utc', now())
      WHERE
        id = $1
      RETURNING
        *
      ;`,
    values: [id, sub],
  });

  return results.rows[0];
}

async function updateName(id: string, name: unknown): Promise<User> {
  const cleanName = validateName(name);

  const results = await postgres.query<User>({
    text: `
      UPDATE
        users
      SET
        name = $2,
        updated_at = timezone('utc', now())
      WHERE
        id = $1
      RETURNING
        *
      ;`,
    values: [id, cleanName],
  });

  if (results.rowCount === 0) {
    throw new NotFoundError({
      message: "O usuário informado não foi encontrado no sistema.",
      action: "Verifique se o id está correto.",
    });
  }

  return results.rows[0];
}

function validateEmail(email: unknown): string {
  const normalized =
    typeof email === "string" ? email.trim().toLowerCase() : "";

  if (
    !normalized ||
    normalized.length > EMAIL_MAX_LENGTH ||
    !EMAIL_FORMAT.test(normalized)
  ) {
    throw new ValidationError({
      message: "Informe um e-mail válido.",
      action: "Confira o endereço digitado e tente de novo.",
    });
  }

  return normalized;
}

function validateName(name: unknown): string {
  const cleanName =
    typeof name === "string" ? name.replace(/\s+/g, " ").trim() : "";

  if (!cleanName || cleanName.length > NAME_MAX_LENGTH) {
    throw new ValidationError({
      message: `Informe seu nome, com até ${NAME_MAX_LENGTH} caracteres.`,
      action: "Digite como você quer ser chamado no Sorteco.",
    });
  }

  return cleanName;
}

const user = {
  createWithEmail,
  findOneById,
  findOneByEmailOrNull,
  findOneByGoogleSub,
  linkGoogleSub,
  updateName,
  validateEmail,
};

export default user;
