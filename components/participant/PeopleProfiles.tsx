import type { PublicParticipant } from "components/participant/types";
import { callName } from "utils/names";

// "PP, P ou M": vários tamanhos lidos como alternativa.
function orList(items: string[]) {
  if (items.length <= 1) return items.join("");
  return `${items.slice(0, -1).join(", ")} ou ${items[items.length - 1]}`;
}

function sizes(person: PublicParticipant) {
  return [
    person.shirt_sizes.length > 0
      ? `Camiseta ${orList(person.shirt_sizes)}`
      : null,
    person.pants_size ? `Calça ${person.pants_size}` : null,
    person.shoe_size ? `Calçado ${person.shoe_size}` : null,
  ].filter(Boolean);
}

export function isProfileEmpty(person: PublicParticipant) {
  return (
    person.interests.length === 0 &&
    person.custom_interests.length === 0 &&
    sizes(person).length === 0 &&
    !person.notes
  );
}

export function ProfileCard({
  person,
  highlight,
  as: Tag = "li",
  underReveal = false,
}: {
  person: PublicParticipant;
  highlight: boolean;
  as?: "li" | "section";
  // Logo abaixo do "Você tirou Fulano": o nome já está em letras grandes
  // ali em cima, então o cartão não repete.
  underReveal?: boolean;
}) {
  const firstName = callName(person.name);
  const sizeList = sizes(person);
  const empty = isProfileEmpty(person);

  return (
    <Tag
      id={highlight ? "quem-voce-tirou" : undefined}
      className={`rounded-card bg-white p-5 shadow-soft ${highlight ? "ring-4 ring-coral" : ""}`}
    >
      {underReveal ? (
        <h2 className="font-display text-2xl font-bold">
          Do que {firstName} gosta
        </h2>
      ) : (
        <>
          {highlight ? (
            <p className="mb-2 inline-block rounded-pill bg-coral px-3 py-0.5 text-[14px] font-bold text-navy">
              Quem você tirou
            </p>
          ) : null}
          <h3 className="font-display text-2xl font-bold">{person.name}</h3>
        </>
      )}

      {empty ? (
        <p className="mt-2 text-navy-muted">
          {firstName} ainda não contou nada. Volte daqui a pouco para ver as
          novidades deste perfil.
        </p>
      ) : (
        <>
          {sizeList.length > 0 ? (
            <p className="mt-1 text-[15px] text-navy-muted">
              {sizeList.join(", ")}
            </p>
          ) : null}
          {person.notes ? (
            <p className="mt-2 whitespace-pre-line">{person.notes}</p>
          ) : null}
          {person.interests.length + person.custom_interests.length > 0 ? (
            <ul className="mt-3 flex flex-wrap gap-2">
              {person.interests.map((interest) => (
                <li
                  key={interest.path}
                  className="rounded-pill bg-coral-soft px-3 py-1 text-[15px] font-semibold text-coral-ink"
                >
                  {interest.label}
                </li>
              ))}
              {person.custom_interests.map((custom) => (
                <li
                  key={`${custom.parent_slug}:${custom.text}`}
                  className="rounded-pill bg-coral-soft px-3 py-1 text-[15px] font-semibold text-coral-ink"
                >
                  {custom.text}
                  {custom.parent_slug !== "outros" ? (
                    <span className="font-normal">
                      {" "}
                      em {custom.parent_label}
                    </span>
                  ) : null}
                </li>
              ))}
            </ul>
          ) : null}
        </>
      )}
    </Tag>
  );
}

// Todo mundo vê o perfil de todo mundo; o de quem você tirou vem primeiro e
// em destaque.
export default function PeopleProfiles({
  people,
  meId,
  receiverId,
}: {
  people: PublicParticipant[];
  meId: string;
  receiverId: string | null;
}) {
  const others = people.filter((person) => person.id !== meId);
  const ordered = receiverId
    ? [
        ...others.filter((person) => person.id === receiverId),
        ...others.filter((person) => person.id !== receiverId),
      ]
    : others;

  return (
    <ul className="space-y-4">
      {ordered.map((person) => (
        <ProfileCard
          key={person.id}
          person={person}
          highlight={person.id === receiverId}
        />
      ))}
    </ul>
  );
}
