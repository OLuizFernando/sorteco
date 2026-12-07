import { useEffect, useState } from "react";
import type { GetServerSideProps } from "next";
import { useRouter } from "next/router";
import { CalendarBlank, MapPin, Wallet } from "@phosphor-icons/react";
import Page from "components/Page";
import LegalLinks from "components/LegalLinks";
import LinkMissing from "components/participant/LinkMissing";
import SwitchPerson from "components/participant/SwitchPerson";
import Reveal from "components/participant/Reveal";
import ProfileForm from "components/participant/ProfileForm";
import PeopleProfiles from "components/participant/PeopleProfiles";
import { loadPublicEvent } from "components/participant/eventProps";
import type {
  PublicEventView,
  PublicParticipant,
} from "components/participant/types";
import deviceParticipants from "utils/deviceParticipants";
import { useDeviceCookie } from "components/participant/useDeviceCookie";
import { formatBudget, formatExchangeDate } from "utils/formatDate";

type Props = { view: PublicEventView; meId: string } | { missing: string };

export const getServerSideProps: GetServerSideProps<Props> = async (
  context,
) => {
  const loaded = await loadPublicEvent(context);
  if ("missing" in loaded) return { props: loaded };

  const meId = context.params?.participantId as string;

  if (!loaded.view.participants.some((item) => item.id === meId)) {
    context.res.statusCode = 404;
    return {
      props: {
        missing:
          "Esta pessoa não está na lista deste evento. Volte e escolha seu nome de novo.",
      },
    };
  }

  return { props: { view: loaded.view, meId } };
};

export default function ParticipantHome(props: Props) {
  const router = useRouter();
  const view = "view" in props ? props.view : null;
  const meId = "meId" in props ? props.meId : "";
  const accessToken = router.query.accessToken as string;

  const [people, setPeople] = useState<PublicParticipant[]>(
    view?.participants ?? [],
  );
  const [receiver, setReceiver] = useState<{ id: string; name: string } | null>(
    null,
  );
  const [tab, setTab] = useState<"perfil" | "turma">("perfil");
  const cookie = useDeviceCookie();
  const allowed =
    view !== null &&
    cookie !== null &&
    deviceParticipants.read(cookie, view.event.id).includes(meId);

  // Quem chega por um link direto sem ter passado pela escolha do nome neste
  // aparelho volta para lá, e passa pelo checkbox.
  useEffect(() => {
    if (view && cookie !== null && !allowed) {
      void router.replace(`/e/${accessToken}?pessoa=${meId}`);
    }
  }, [view, cookie, allowed, router, accessToken, meId]);

  if (!view)
    return <LinkMissing message={(props as { missing: string }).missing} />;

  const me = people.find((person) => person.id === meId)!;
  const budget = formatBudget(
    view.event.budget_min_cents,
    view.event.budget_max_cents,
  );

  return (
    <Page
      title={view.event.name}
      header={<SwitchPerson accessToken={accessToken} name={me.name} />}
      footer={<LegalLinks newTab />}
    >
      <header>
        <h1 className="text-4xl font-extrabold">{view.event.name}</h1>
        <ul className="mt-2 space-y-1 text-navy-muted">
          <li className="flex items-center gap-2">
            <CalendarBlank />
            {formatExchangeDate(view.event.exchange_date)}
          </li>
          {budget ? (
            <li className="flex items-center gap-2">
              <Wallet />
              Presente {budget}
            </li>
          ) : null}
          {view.event.location ? (
            <li className="flex items-center gap-2">
              <MapPin />
              {view.event.location}
            </li>
          ) : null}
        </ul>
        {view.event.description ? (
          <p className="mt-3 whitespace-pre-line">{view.event.description}</p>
        ) : null}
      </header>

      {allowed ? (
        <>
          <div className="mt-6">
            <Reveal
              accessToken={accessToken}
              participantId={meId}
              drawn={view.event.drawn}
              receiver={receiver}
              onRevealed={(revealed) => {
                setReceiver(revealed);
                setTab("turma");
              }}
            />
          </div>

          <div
            role="tablist"
            aria-label="Seções"
            className="mt-8 grid grid-cols-2 gap-1 rounded-pill bg-white p-1 shadow-soft"
          >
            {(
              [
                ["perfil", "Meu perfil"],
                ["turma", "Perfis da turma"],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={tab === id}
                onClick={() => setTab(id)}
                className={`min-h-12 rounded-pill font-bold transition-colors ${
                  tab === id
                    ? "bg-navy text-white"
                    : "text-navy hover:bg-coral-soft/60"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="mt-6" role="tabpanel">
            {tab === "perfil" ? (
              <ProfileForm
                accessToken={accessToken}
                me={me}
                readOnly={view.event.archived}
                onSaved={(updated) =>
                  setPeople((current) =>
                    current.map((person) =>
                      person.id === updated.id ? updated : person,
                    ),
                  )
                }
              />
            ) : (
              <PeopleProfiles
                people={people}
                meId={meId}
                receiverId={receiver?.id ?? null}
              />
            )}
          </div>
        </>
      ) : null}
    </Page>
  );
}
