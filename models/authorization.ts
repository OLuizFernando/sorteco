import { InternalServerError } from "infra/errors";
import type { User } from "models/user";
import type { Event, EventSummary } from "models/event";
import type { Participant } from "models/participant";
import type { DrawStatusItem } from "models/draw";
import type { PublicEventView, PublicParticipant } from "models/publicEvent";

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

  // Só o dono chega aqui (as rotas do anfitrião conferem a posse), então o
  // `access_token` do link vai junto: é ele que o painel compartilha.
  if (
    feature === "create:event" ||
    feature === "read:event:self" ||
    feature === "update:event:self"
  ) {
    if (Array.isArray(resource)) {
      return (resource as EventSummary[]).map((item) => ({
        ...ownerEventOutput(item),
        participants_count: Number(item.participants_count),
      }));
    }

    return ownerEventOutput(resource as Event);
  }

  // O painel do anfitrião vê a lista de nomes. Tamanhos, observações e
  // interesses são do próprio participante e não passam por aqui.
  if (feature === "manage:participants") {
    if (Array.isArray(resource)) {
      return (resource as Participant[]).map(hostParticipantOutput);
    }

    return hostParticipantOutput(resource as Participant);
  }

  // O anfitrião vê quem já revelou, nunca o par. O sorteio feito volta só
  // com a data.
  if (feature === "manage:draw") {
    if (Array.isArray(resource)) {
      return (resource as DrawStatusItem[]).map((item) => ({
        participant_id: item.participant_id,
        name: item.name,
        revealed: item.revealed,
      }));
    }

    return { drawn_at: (resource as { drawn_at: Date }).drawn_at };
  }

  // Quem tem o link vê o evento e os perfis de todos. Nunca sai daqui o
  // segredo do link, o dono, nem nada do sorteio além de "já foi feito".
  if (feature === "read:event:public") {
    const { event: eventResource, participants } = resource as PublicEventView;

    return {
      event: {
        id: eventResource.id,
        name: eventResource.name,
        exchange_date: eventResource.exchange_date,
        budget_min_cents: eventResource.budget_min_cents,
        budget_max_cents: eventResource.budget_max_cents,
        location: eventResource.location,
        description: eventResource.description,
        drawn: eventResource.drawn_at !== null,
        archived: eventResource.archived,
        december: eventResource.december,
      },
      participants: participants.map(publicParticipantOutput),
    };
  }

  if (feature === "update:participant_profile:public") {
    return publicParticipantOutput(resource as PublicParticipant);
  }

  if (feature === "create:reveal:public") {
    const { receiver } = resource as { receiver: { id: string; name: string } };
    return { receiver: { id: receiver.id, name: receiver.name } };
  }

  throw new InternalServerError({
    cause: `Nenhuma saída definida para a feature "${feature}".`,
  });
}

function ownerEventOutput(eventResource: Event) {
  return {
    id: eventResource.id,
    name: eventResource.name,
    exchange_date: eventResource.exchange_date,
    budget_min_cents: eventResource.budget_min_cents,
    budget_max_cents: eventResource.budget_max_cents,
    location: eventResource.location,
    description: eventResource.description,
    access_token: eventResource.access_token,
    drawn_at: eventResource.drawn_at,
    archived: eventResource.archived,
    created_at: eventResource.created_at,
    updated_at: eventResource.updated_at,
  };
}

function publicParticipantOutput(item: PublicParticipant) {
  return {
    id: item.id,
    name: item.name,
    is_host: item.is_host,
    shirt_sizes: item.shirt_sizes,
    pants_size: item.pants_size,
    shoe_size: item.shoe_size,
    notes: item.notes,
    interests: item.interests.map((interest) => ({
      path: interest.path,
      label: interest.label,
    })),
    custom_interests: item.custom_interests.map((custom) => ({
      parent_slug: custom.parent_slug,
      parent_label: custom.parent_label,
      text: custom.text,
    })),
  };
}

function hostParticipantOutput(participantResource: Participant) {
  return {
    id: participantResource.id,
    name: participantResource.name,
    is_host: participantResource.is_host,
    created_at: participantResource.created_at,
    updated_at: participantResource.updated_at,
  };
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
