import type { PublicParticipant } from "components/participant/types";
import { groupInterests } from "models/interestGroups";
import { callName } from "utils/names";

const chipClass =
  "rounded-pill bg-coral-soft px-3 py-1 text-[15px] font-semibold text-coral-ink";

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
  const groups = groupInterests(person.interests, person.custom_interests);
  // Um nível abaixo do título do cartão.
  const GroupHeading = underReveal ? "h3" : "h4";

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
          {firstName} ainda não contou do que gosta. Hora de usar a
          criatividade!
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
          {groups.length > 0 ? (
            <div className="mt-4 grid gap-3.5">
              {groups.map((group) => (
                <div key={group.slug}>
                  <GroupHeading className="text-[15px] font-bold text-navy-muted">
                    {group.label}
                  </GroupHeading>
                  <ul className="mt-1.5 flex flex-wrap gap-2">
                    {group.interests.map((interest) => (
                      <li key={interest.path} className={chipClass}>
                        {interest.label}
                      </li>
                    ))}
                    {group.customs.map((custom) => (
                      <li
                        key={`${custom.parent_slug}:${custom.text}`}
                        className={chipClass}
                      >
                        {custom.text}
                        {/* Num "Outro" da própria categoria, o título do
                            grupo já diz de onde ele é. */}
                        {custom.parent_slug.includes(".") ? (
                          <span className="font-normal">
                            {" "}
                            em {custom.parent_label}
                          </span>
                        ) : null}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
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
