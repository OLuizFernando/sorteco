export type ErrorJson = {
  name: string;
  message: string;
  action: string;
  status_code: number;
  context?: unknown;
  details?: Record<string, unknown>;
};

type ErrorInput = {
  cause?: unknown;
  message?: string;
  action?: string;
  // Dados estruturados que o cliente usa para montar a mensagem, como a lista
  // de nomes duplicados numa colagem. Vão para o JSON da resposta.
  details?: Record<string, unknown>;
};

// Toda resposta de erro da API sai daqui. O `toJSON` compartilhado garante que
// o cliente receba sempre o mesmo formato — nome, mensagem, ação sugerida e
// status —, independente de qual camada lançou o erro.
abstract class BaseError extends Error {
  public readonly action: string;
  public readonly statusCode: number;
  public details?: Record<string, unknown>;

  constructor(
    name: string,
    message: string,
    action: string,
    statusCode: number,
    cause?: unknown,
  ) {
    super(message, { cause });
    this.name = name;
    this.action = action;
    this.statusCode = statusCode;
  }

  toJSON(): ErrorJson {
    return {
      name: this.name,
      message: this.message,
      action: this.action,
      status_code: this.statusCode,
      ...(this.details ? { details: this.details } : {}),
    };
  }
}

export class InternalServerError extends BaseError {
  constructor({
    cause,
    statusCode,
  }: { cause?: unknown; statusCode?: number } = {}) {
    super(
      "InternalServerError",
      "Um erro interno não esperado aconteceu.",
      "Entre em contato com o suporte.",
      statusCode || 500,
      cause,
    );
  }
}

export class ServiceError extends BaseError {
  public readonly context?: unknown;

  constructor({
    cause,
    message,
    action,
    context,
  }: ErrorInput & { context?: unknown } = {}) {
    super(
      "ServiceError",
      message || "Serviço indisponível no momento.",
      action || "Verifique se o serviço está disponível.",
      503,
      cause,
    );
    this.context = context;
  }

  toJSON(): ErrorJson {
    return { ...super.toJSON(), context: this.context };
  }
}

export class ValidationError extends BaseError {
  constructor({ cause, message, action, details }: ErrorInput = {}) {
    super(
      "ValidationError",
      message || "Um erro de validação ocorreu.",
      action || "Ajuste os dados enviados e tente novamente.",
      400,
      cause,
    );
    this.details = details;
  }
}

// O pedido é válido, mas o estado atual não permite: sortear um evento já
// sorteado, adicionar alguém depois do sorteio.
export class ConflictError extends BaseError {
  constructor({ cause, message, action }: ErrorInput = {}) {
    super(
      "ConflictError",
      message || "Esta ação não é possível no estado atual.",
      action || "Atualize a página e tente novamente.",
      409,
      cause,
    );
  }
}

export class NotFoundError extends BaseError {
  constructor({ cause, message, action }: ErrorInput = {}) {
    super(
      "NotFoundError",
      message || "Não foi possível encontrar esse recurso no sistema.",
      action || "Verifique se os parâmetros enviados na consulta estão certos.",
      404,
      cause,
    );
  }
}

export class UnauthorizedError extends BaseError {
  constructor({ cause, message, action }: ErrorInput = {}) {
    super(
      "UnauthorizedError",
      message || "Usuário não autenticado.",
      action || "Faça o login novamente para continuar.",
      401,
      cause,
    );
  }
}

export class ForbiddenError extends BaseError {
  constructor({ cause, message, action }: ErrorInput = {}) {
    super(
      "ForbiddenError",
      message || "Acesso negado.",
      action || "Verifique as features necessárias antes de continuar.",
      403,
      cause,
    );
  }
}

export class TooManyRequestsError extends BaseError {
  constructor({ cause, message, action }: ErrorInput = {}) {
    super(
      "TooManyRequestsError",
      message || "Muitas requisições em um curto período de tempo.",
      action || "Aguarde alguns instantes e tente novamente.",
      429,
      cause,
    );
  }
}

export class MethodNotAllowedError extends BaseError {
  constructor() {
    super(
      "MethodNotAllowedError",
      "Método não permitido para este endpoint.",
      "Verifique se o método HTTP enviado é válido para este endpoint.",
      405,
    );
  }
}
