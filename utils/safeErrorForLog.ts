// O que vai para o log de um 500. Erros do `pg` carregam valores da linha em
// `detail`, `where` e afins (nome de participante, e-mail): só passam os campos
// que identificam o problema sem identificar pessoas.
type LoggedError = {
  name?: string;
  message?: string;
  code?: string;
  constraint?: string;
  table?: string;
  stack?: string;
  cause?: LoggedError;
  type?: string;
};

const MAX_DEPTH = 5;

export function safeErrorForLog(error: unknown, depth = 0): LoggedError {
  if (!(error instanceof Error)) return { type: typeof error };

  const source = error as Error & {
    code?: unknown;
    constraint?: unknown;
    table?: unknown;
  };

  const logged: LoggedError = {
    name: source.name,
    message: source.message,
    stack: source.stack,
  };

  if (typeof source.code === "string") logged.code = source.code;
  if (typeof source.constraint === "string") {
    logged.constraint = source.constraint;
  }
  if (typeof source.table === "string") logged.table = source.table;

  if (source.cause !== undefined && depth < MAX_DEPTH) {
    logged.cause = safeErrorForLog(source.cause, depth + 1);
  }

  return logged;
}
