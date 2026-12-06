import crypto from "node:crypto";
import postgres from "infra/postgres";
import email from "infra/email";
import webserver from "infra/webserver";
import { UnauthorizedError } from "infra/errors";
import { safeReturnPath } from "utils/loginRedirect";

const EXPIRATION_IN_MILLISECONDS = 15 * 60 * 1000; // 15 minutos
const TOKEN_SIZE_IN_BYTES = 32;

// Mesmo raciocínio da sessão: o banco guarda o sha256, e o token cru só existe
// no link do e-mail.
function hashToken(token: string) {
  return crypto.createHash("sha256").update(token).digest("hex");
}

async function create(emailAddress: string): Promise<{ token: string }> {
  const token = crypto.randomBytes(TOKEN_SIZE_IN_BYTES).toString("base64url");
  const expiresAt = new Date(Date.now() + EXPIRATION_IN_MILLISECONDS);

  await postgres.query({
    text: `
      INSERT INTO
        login_tokens (email, token_hash, expires_at)
      VALUES
        ($1, $2, $3)
      ;`,
    values: [emailAddress.trim().toLowerCase(), hashToken(token), expiresAt],
  });

  return { token };
}

// Um único UPDATE condicional: dois cliques simultâneos no mesmo link não
// passam os dois, porque só um encontra `used_at IS NULL`.
async function consume(token: unknown): Promise<{ email: string }> {
  const results = await postgres.query<{ email: string }>({
    text: `
      UPDATE
        login_tokens
      SET
        used_at = timezone('utc', now())
      WHERE
        token_hash = $1
        AND used_at IS NULL
        AND expires_at > now()
      RETURNING
        email
      ;`,
    values: [hashToken(typeof token === "string" ? token : "")],
  });

  if (results.rowCount === 0) {
    throw new UnauthorizedError({
      message: "Este link expirou ou já foi usado.",
      action: "Peça um novo link de entrada e use-o em até 15 minutos.",
    });
  }

  return results.rows[0];
}

// O caminho de volta vai junto no link só se for do próprio site e diferente
// do padrão; qualquer outra coisa some, e a confirmação cai em /eventos.
function buildLink(token: string, next?: unknown) {
  const link = `${webserver.origin}/entrar/confirmar?token=${token}`;
  const returnPath = safeReturnPath(next);

  return returnPath === "/eventos" || returnPath !== next
    ? link
    : `${link}&next=${encodeURIComponent(returnPath)}`;
}

// Roda depois da resposta (`waitUntil` na rota): a resposta é a mesma para
// e-mail com e sem conta, e o tempo dela também.
async function createAndSend(emailAddress: string, next?: unknown) {
  const { token } = await create(emailAddress);
  const link = buildLink(token, next);

  await email.send({
    to: emailAddress,
    subject: "Seu link para entrar no Sorteco",
    text: `Psiu! Aqui está o seu link para entrar no Sorteco:\n\n${link}\n\nEle vale por 15 minutos e só funciona uma vez. Se não foi você que pediu, é só ignorar este e-mail.`,
    html: `<!DOCTYPE html>
<html lang="pt-BR">
  <body style="margin:0;padding:32px 16px;background:#FFF4EE;font-family:'Nunito Sans',Arial,sans-serif;color:#1E1B4B;">
    <div style="max-width:480px;margin:0 auto;background:#FFFFFF;border-radius:24px;padding:32px;">
      <p style="margin:0 0 24px;">${email.wordmarkHtml()}</p>
      <p style="margin:0 0 24px;font-size:17px;line-height:1.5;">Psiu! Aqui está o seu link para entrar no Sorteco:</p>
      <p style="margin:0 0 24px;"><a href="${link}" style="display:inline-block;background:#1E1B4B;color:#FFFFFF;text-decoration:none;font-weight:700;font-size:16px;padding:14px 28px;border-radius:999px;">Entrar no Sorteco</a></p>
      <p style="margin:0;font-size:14px;line-height:1.5;color:#55527A;">Ele vale por 15 minutos e só funciona uma vez. Se não foi você que pediu, é só ignorar este e-mail.</p>
    </div>
  </body>
</html>`,
  });
}

const loginToken = {
  EXPIRATION_IN_MILLISECONDS,
  create,
  consume,
  createAndSend,
};

export default loginToken;
