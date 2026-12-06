import crypto from "node:crypto";
import postgres from "infra/postgres";

const RETENTION_IN_HOURS = 24;
const CLEANUP_PROBABILITY = 0.01;

export type RateLimitResult = {
  allowed: boolean;
  limit: number;
  remaining: number;
  resetAt: Date;
  degraded: boolean;
};

// Janela fixa em vez de deslizante: cabe em um único UPSERT atômico, sem
// transação e sem disputa entre instâncias serverless. O custo é o burst de
// borda (até 2x o limite na virada da janela), irrelevante para os limites
// folgados que este produto usa.
async function consume({
  key,
  limit,
  windowInSeconds,
}: {
  key: string;
  limit: number;
  windowInSeconds: number;
}): Promise<RateLimitResult> {
  try {
    const results = await postgres.query<{
      hits: number;
      window_start: Date;
    }>({
      text: `
        INSERT INTO
          rate_limits (key, window_start, hits)
        VALUES
          (
            $1,
            to_timestamp(
              floor(extract(epoch from now()) / $2::int) * $2::int
            ),
            1
          )
        ON CONFLICT
          (key, window_start)
        DO UPDATE SET
          hits = rate_limits.hits + 1
        RETURNING
          hits, window_start
        ;`,
      values: [key, windowInSeconds],
    });

    const { hits, window_start } = results.rows[0];

    await maybeDeleteExpired();

    return {
      allowed: hits <= limit,
      limit,
      remaining: Math.max(0, limit - hits),
      resetAt: new Date(window_start.getTime() + windowInSeconds * 1000),
      degraded: false,
    };
  } catch (error) {
    // Fail-open: uma indisponibilidade do banco não pode impedir que gente
    // legítima entre na conta. A chave é um hash, então nada de PII vai parar
    // no log.
    console.error("Rate limit indisponível, liberando requisição", {
      key,
      cause: error instanceof Error ? error.message : error,
    });

    return {
      allowed: true,
      limit,
      remaining: limit,
      resetAt: new Date(Date.now() + windowInSeconds * 1000),
      degraded: true,
    };
  }
}

// Fail-open pelo mesmo motivo de `consume()`: zerar o contador é escrituração
// do rate limit, não parte do login. Se o banco falhar aqui, o pior que
// acontece é o contador seguir de pé até a janela virar.
async function reset(key: string) {
  try {
    await postgres.query({
      text: "DELETE FROM rate_limits WHERE key = $1;",
      values: [key],
    });
  } catch (error) {
    console.error("Rate limit indisponível, contador não foi zerado", {
      key,
      cause: error instanceof Error ? error.message : error,
    });
  }
}

async function deleteExpired() {
  await postgres.query({
    text: `
      DELETE FROM
        rate_limits
      WHERE
        window_start < now() - ($1::int * interval '1 hour')
      ;`,
    values: [RETENTION_IN_HOURS],
  });
}

// Evita depender de um cron só para manter a tabela pequena. Com retenção de
// 24h ela nunca passa de alguns milhares de linhas.
async function maybeDeleteExpired() {
  if (Math.random() >= CLEANUP_PROBABILITY) {
    return;
  }

  try {
    await deleteExpired();
  } catch {
    // A limpeza é oportunista: falhar aqui não pode afetar a requisição.
  }
}

function buildKey(scope: string, identifier: string) {
  const digest = crypto
    .createHash("sha256")
    .update(String(identifier))
    .digest("hex")
    .slice(0, 32);

  return `${scope}:${digest}`;
}

// O identificador de uma regra que conta por mais de uma coisa ao mesmo tempo
// (ex.: e-mail e IP). Fica aqui, e não no controller, porque quem zera um
// balde composto fora do middleware precisa montar exatamente a mesma chave.
function compositeIdentifier(parts: string[]): string {
  return parts.join("|");
}

const rateLimit = {
  consume,
  compositeIdentifier,
  reset,
  deleteExpired,
  buildKey,
};

export default rateLimit;
