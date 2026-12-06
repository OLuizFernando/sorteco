import { InternalServerError } from "infra/errors";

// Toda permissão do sistema é declarada aqui. Uma feature desconhecida em
// `can()` ou `filterOutput()` estoura na hora, em vez de liberar acesso por
// engano por causa de um erro de digitação.
const availableFeatures = ["read:status"] as const;

export type Feature = (typeof availableFeatures)[number];

export const ANONYMOUS_FEATURES: Feature[] = ["read:status"];

// Quem faz a requisição: o anônimo injetado pelo controller só tem features.
export type Actor = { features: Feature[] } & Record<string, unknown>;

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
