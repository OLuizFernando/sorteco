import type { NextApiRequest, NextApiResponse } from "next";
import {
  ConflictError,
  ForbiddenError,
  InternalServerError,
  MethodNotAllowedError,
  NotFoundError,
  TooManyRequestsError,
  UnauthorizedError,
  ValidationError,
} from "infra/errors";
import authorization, {
  ANONYMOUS_FEATURES,
  type Actor,
  type Feature,
} from "models/authorization";

// Toda rota recebe o autor da requisição em `context.user` — anônimo ou
// autenticado —, então nenhum handler precisa saber de onde ele veio.
export type ApiRequest = NextApiRequest & {
  context: {
    user: Actor;
  };
};

function onNoMatchHandler(_request: NextApiRequest, response: NextApiResponse) {
  const publicErrorObject = new MethodNotAllowedError();
  response.status(publicErrorObject.statusCode).json(publicErrorObject);
}

function onErrorHandler(
  error: unknown,
  _request: NextApiRequest,
  response: NextApiResponse,
) {
  if (
    error instanceof ValidationError ||
    error instanceof NotFoundError ||
    error instanceof ForbiddenError ||
    error instanceof ConflictError ||
    error instanceof TooManyRequestsError ||
    error instanceof UnauthorizedError
  ) {
    return response.status(error.statusCode).json(error);
  }

  // Qualquer outra coisa vira 500 genérico: a causa vai para o log do servidor,
  // nunca para o corpo da resposta.
  const publicErrorObject = new InternalServerError({ cause: error });

  console.error(publicErrorObject);

  return response.status(publicErrorObject.statusCode).json(publicErrorObject);
}

async function injectAnonymousOrAuthenticatedUser(
  request: ApiRequest,
  _response: NextApiResponse,
  next: () => Promise<void>,
) {
  request.context = {
    ...request.context,
    user: { features: ANONYMOUS_FEATURES },
  };
  return next();
}

function canRequest(feature: Feature) {
  return async function canRequestMiddleware(
    request: ApiRequest,
    _response: NextApiResponse,
    next: () => Promise<void>,
  ) {
    if (!authorization.can(request.context.user, feature)) {
      throw new ForbiddenError({
        message: "Você não possui permissão para executar esta ação.",
        action: `Verifique se o seu usuário possui a feature "${feature}".`,
      });
    }

    return next();
  };
}

const controller = {
  errorHandlers: {
    onNoMatch: onNoMatchHandler,
    onError: onErrorHandler,
  },
  injectAnonymousOrAuthenticatedUser,
  canRequest,
};

export default controller;
