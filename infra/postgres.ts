import {
  Client,
  types,
  type QueryConfig,
  type QueryResult,
  type QueryResultRow,
} from "pg";
import {
  ConflictError,
  NotFoundError,
  ServiceError,
  ValidationError,
} from "infra/errors";

// Por padrão o driver converte `date` em um Date do JavaScript à meia-noite do
// fuso local, e serializar isso de volta para JSON pode andar um dia para trás
// ou para frente. A data do casamento é um dia de calendário, não um instante:
// mantê-la como a string "YYYY-MM-DD" que o Postgres devolve tira a classe
// inteira de bug de fuso do caminho.
types.setTypeParser(types.builtins.DATE, (value) => value);

type QueryInput = string | QueryConfig;

async function query<T extends QueryResultRow = QueryResultRow>(
  queryObject: QueryInput,
): Promise<QueryResult<T>> {
  let client: Client | undefined;

  try {
    client = await getDb();
    const result = await client.query<T>(queryObject);
    return result;
  } catch (error) {
    throw new ServiceError({
      message: "Erro na conexão com Banco ou na Query.",
      cause: error,
    });
  } finally {
    await client?.end();
  }
}

// Uma transação inteira num único client: BEGIN, o trabalho, COMMIT. Qualquer
// erro desfaz tudo. Os erros de domínio (validação, não encontrado, conflito)
// saem intactos, para a rota responder 400/404/409 em vez de 503; o resto é
// falha de banco e vira ServiceError, como no `query`.
async function withTransaction<T>(
  work: (client: Client) => Promise<T>,
): Promise<T> {
  const client = await getDb();

  try {
    await client.query("BEGIN");
    const result = await work(client);
    await client.query("COMMIT");
    return result;
  } catch (error) {
    await client.query("ROLLBACK").catch(() => {});

    if (
      error instanceof ValidationError ||
      error instanceof NotFoundError ||
      error instanceof ConflictError
    ) {
      throw error;
    }

    throw new ServiceError({
      message: "Erro na conexão com Banco ou na Query.",
      cause: error,
    });
  } finally {
    await client.end();
  }
}

// O Neon expõe dois endpoints: o pooled (PgBouncer em transaction mode), que
// absorve a alta rotatividade de conexões de funções serverless, e o direto.
// Migrations precisam do direto porque os advisory locks do node-pg-migrate são
// session-scoped e não sobrevivem ao pooler.
async function getDb({ pooled = true }: { pooled?: boolean } = {}) {
  const host = pooled
    ? requireEnv("POSTGRES_HOST")
    : requireEnv("POSTGRES_HOST_UNPOOLED");

  const client = new Client({
    host,
    port: Number(process.env.POSTGRES_PORT),
    user: process.env.POSTGRES_USER,
    database: process.env.POSTGRES_DB,
    password: process.env.POSTGRES_PASSWORD,
    ssl: process.env.NODE_ENV === "production",
  });

  await client.connect();
  return client;
}

// Sem esta checagem, um host ausente não gera erro: o driver `pg` cai no default
// dele (`PGHOST` ou localhost) e a falha aparece depois, sem relação óbvia com a
// variável que faltou.
function requireEnv(name: string): string {
  const value = process.env[name];

  if (!value) {
    throw new ServiceError({
      message: `A variável de ambiente ${name} não está definida.`,
      action: `Defina ${name} no ambiente antes de iniciar a aplicação.`,
    });
  }

  return value;
}

// A violação de constraint única (23505) é a única falha do banco que um model
// trata como caminho normal: é o que acontece quando duas requisições
// simultâneas passam as duas pela consulta de "já existe?" e a constraint
// derruba a segunda.
//
// Precisa morar aqui porque quem esconde o código é este arquivo: o `query`
// embrulha tudo em `ServiceError`, então o `code` do driver desce um nível e
// vira `error.cause.code`. Um model que procurasse `error.code` nunca acharia,
// e a corrida sairia como 503 em vez do caminho previsto.
function isUniqueViolation(error: unknown): boolean {
  const candidate = error as {
    code?: string;
    cause?: { code?: string };
  };

  return (candidate?.code ?? candidate?.cause?.code) === UNIQUE_VIOLATION;
}

const UNIQUE_VIOLATION = "23505";

const postgres = {
  query,
  withTransaction,
  getDb,
  isUniqueViolation,
};

export default postgres;
