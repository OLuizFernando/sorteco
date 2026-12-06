import crypto from "node:crypto";
import postgres from "infra/postgres";
import { UnauthorizedError } from "infra/errors";

const EXPIRATION_IN_MILLISECONDS = 60 * 60 * 24 * 30 * 1000; // 30 dias

// 48 bytes de `randomBytes` — o mínimo exigido pelo CLAUDE.md — viram 96
// caracteres hexadecimais no cookie.
const TOKEN_SIZE_IN_BYTES = 48;

export type Session = {
  id: string;
  token_hash: string;
  user_id: string;
  expires_at: Date;
  created_at: Date;
  updated_at: Date;
};

// O token cru só existe no retorno de `create`, no caminho até o cookie. Depois
// disso ele não está guardado em lugar nenhum do nosso lado.
export type CreatedSession = Session & { token: string };

// O banco guarda o sha256, não o token. Assim um vazamento de leitura entrega
// hashes, e hash não serve de cookie: para entrar numa conta seria preciso achar
// uma pré-imagem de 384 bits aleatórios.
//
// Sha256 e não bcrypt de propósito: bcrypt existe para ser lento contra senha
// curta escolhida por gente. Um token deste tamanho não se adivinha, e o hash
// aqui é conferido em toda requisição autenticada.
function hashToken(sessionToken: string) {
  return crypto.createHash("sha256").update(sessionToken).digest("hex");
}

async function create(userId: string): Promise<CreatedSession> {
  const token = crypto.randomBytes(TOKEN_SIZE_IN_BYTES).toString("hex");
  const expiresAt = new Date(Date.now() + EXPIRATION_IN_MILLISECONDS);

  const results = await postgres.query<Session>({
    text: `
      INSERT INTO
        sessions (token_hash, user_id, expires_at)
      VALUES
        ($1, $2, $3)
      RETURNING
        *
      ;`,
    values: [hashToken(token), userId, expiresAt],
  });

  return { ...results.rows[0], token };
}

async function findOneValidByToken(sessionToken: string): Promise<Session> {
  const results = await postgres.query<Session>({
    text: `
      SELECT
        *
      FROM
        sessions
      WHERE
        token_hash = $1
        AND expires_at > NOW()
      LIMIT
        1
      ;`,
    values: [hashToken(sessionToken)],
  });

  if (results.rowCount === 0) {
    throw new UnauthorizedError({
      message: "Usuário não possui sessão ativa.",
      action: "Verifique se este usuário está logado e tente novamente.",
    });
  }

  return results.rows[0];
}

// A cada requisição autenticada a validade volta para 30 dias cheios: quem usa
// o painel com frequência nunca é deslogado no meio do caminho, e quem some
// perde a sessão sozinho.
//
// Pelo id, e não pelo token: quem chama já achou a linha, e o token cru não
// precisa circular mais do que o necessário.
async function renewById(sessionId: string): Promise<Session> {
  const expiresAt = new Date(Date.now() + EXPIRATION_IN_MILLISECONDS);

  const results = await postgres.query<Session>({
    text: `
      UPDATE
        sessions
      SET
        expires_at = $1,
        updated_at = timezone('utc', now())
      WHERE
        id = $2
      RETURNING
        *
      ;`,
    values: [expiresAt, sessionId],
  });

  return results.rows[0];
}

// Encerra a sessão empurrando `expires_at` para o passado, em vez de apagar a
// linha: um `DELETE` perderia o rastro de quando aquela sessão existiu.
async function expireById(sessionId: string): Promise<Session> {
  const results = await postgres.query<Session>({
    text: `
      UPDATE
        sessions
      SET
        expires_at = expires_at - interval '1 year',
        updated_at = timezone('utc', now())
      WHERE
        id = $1
      RETURNING
        *
      ;`,
    values: [sessionId],
  });

  return results.rows[0];
}

// Usada quando a senha muda: qualquer sessão aberta antes da troca pode ser de
// quem não deveria mais ter acesso, então todas caem juntas.
async function expireAllByUserId(userId: string) {
  await postgres.query({
    text: `
      UPDATE
        sessions
      SET
        expires_at = expires_at - interval '1 year',
        updated_at = timezone('utc', now())
      WHERE
        user_id = $1
        AND expires_at > NOW()
      ;`,
    values: [userId],
  });
}

const session = {
  EXPIRATION_IN_MILLISECONDS,
  create,
  findOneValidByToken,
  renewById,
  expireById,
  expireAllByUserId,
};

export default session;
