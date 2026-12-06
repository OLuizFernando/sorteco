import type { PublicParticipant } from "components/participant/types";

function sizes(person: PublicParticipant) {
  return [
    person.shirt_size ? `Camiseta ${person.shirt_size}` : null,
    person.pants_size ? `Calça ${person.pants_size}` : null,
    person.shoe_size ? `Calçado ${person.shoe_size}` : null,
  ].filter(Boolean);
}

function ProfileCard({
  person,
  highlight,
}: {
  person: PublicParticipant;
  highlight: boolean;
}) {
  const firstName = person.name.split(" ")[0];
  const sizeList = sizes(person);
  const empty =
    person.interests.length === 0 &&
    person.custom_interests.length === 0 &&
    sizeList.length === 0 &&
    !person.notes;

  return (
    <li
      id={highlight ? "quem-voce-tirou" : undefined}
      className={`rounded-card bg-white p-5 shadow-soft ${highlight ? "ring-4 ring-coral" : ""}`}
    >
      {highlight ? (
        <p className="mb-1 inline-block rounded-pill bg-coral px-3 py-0.5 text-[14px] font-bold text-navy">
          Quem você tirou
        </p>
      ) : null}
      <h3 className="font-display text-2xl font-bold">{person.name}</h3>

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
    </li>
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
