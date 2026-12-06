import { InternalServerError } from "infra/errors";
import type { User } from "models/user";

// Toda permissão do sistema é declarada aqui. Uma feature desconhecida em
// `can()` ou `filterOutput()` estoura na hora, em vez de liberar acesso por
// engano por causa de um erro de digitação.
const availableFeatures = [
  "read:status",
  "create:login_token",
  "create:session",
  "read:event:public",
  "update:participant_profile:public",
  "create:reveal:public",
  "read:user:self",
  "update:user:self",
  "delete:session",
  "create:event",
  "read:event:self",
  "update:event:self",
  "delete:event:self",
  "manage:participants",
  "manage:draw",
] as const;

export type Feature = (typeof availableFeatures)[number];

// Quem chega sem sessão: pedir o link de login, entrar e — como participante,
// que nunca tem conta — usar a página do evento. Quem prova o acesso do
// participante é o token do link, conferido no model.
export const ANONYMOUS_FEATURES: Feature[] = [
  "read:status",
  "create:login_token",
  "create:session",
  "read:event:public",
  "update:participant_profile:public",
  "create:reveal:public",
];

// Toda conta é de anfitrião: não há outro papel no MVP.
export const DEFAULT_USER_FEATURES: Feature[] = [
  ...ANONYMOUS_FEATURES,
  "read:user:self",
  "update:user:self",
  "delete:session",
  "create:event",
  "read:event:self",
  "update:event:self",
  "delete:event:self",
  "manage:participants",
  "manage:draw",
];

// Quem faz a requisição pode ser um usuário do banco ou o anônimo injetado pelo
// controller, que só tem features.
export type Actor = Pick<User, "features"> & Partial<User>;

function can(actor: Actor, feature: Feature): boolean {
  validateActor(actor);
  validateFeature(feature);

  return actor.features.includes(feature);
}

function filterOutput(
  actor: Actor,
  feature: Feature,
  resource: unknown,
): unknown {
  validateActor(actor);
  validateFeature(feature);
  validateResource(resource);

  if (feature === "read:status") {
    const status = resource as {
      updated_at: string;
      dependencies: {
        postgres: {
          version: string;
          opened_connections: number;
          max_connections: number;
        };
      };
    };

    return {
      updated_at: status.updated_at,
      dependencies: {
        postgres: {
          opened_connections: status.dependencies.postgres.opened_connections,
          max_connections: status.dependencies.postgres.max_connections,
        },
      },
    };
  }

  // Sem `features` nem `google_sub`: a tela nunca precisa deles.
  if (feature === "read:user:self" || feature === "update:user:self") {
    const userResource = resource as User;

    return {
      id: userResource.id,
      email: userResource.email,
      name: userResource.name,
      created_at: userResource.created_at,
      updated_at: userResource.updated_at,
    };
  }

  throw new InternalServerError({
    cause: `Nenhuma saída definida para a feature "${feature}".`,
  });
}

function validateActor(actor: Actor) {
  if (!actor?.features) {
    throw new InternalServerError({
      cause: "É necessário fornecer `actor` no model `authorization`.",
    });
  }
}

function validateFeature(feature: Feature) {
  if (!feature || !availableFeatures.includes(feature)) {
    throw new InternalServerError({
      cause:
        "É necessário fornecer uma `feature` conhecida no model `authorization`.",
    });
  }
}

function validateResource(resource: unknown) {
  if (!resource) {
    throw new InternalServerError({
      cause:
        "É necessário fornecer um `resource` em `authorization.filterOutput()`.",
    });
  }
}

const authorization = {
  can,
  filterOutput,
};

export default authorization;
