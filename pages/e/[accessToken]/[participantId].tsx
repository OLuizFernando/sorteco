import { useEffect, useState } from "react";
import type { GetServerSideProps } from "next";
import { useRouter } from "next/router";
import {
  CalendarBlank,
  MapPin,
  UserCircle,
  Wallet,
} from "@phosphor-icons/react";
import Page from "components/Page";
import LegalLinks from "components/LegalLinks";
import LinkMissing from "components/participant/LinkMissing";
import Logo from "components/Logo";
import Button from "components/Button";
import Reveal from "components/participant/Reveal";
import ProfileForm from "components/participant/ProfileForm";
import PeopleProfiles, {
  isProfileEmpty,
  ProfileCard,
} from "components/participant/PeopleProfiles";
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
  const receiverProfile = receiver
    ? people.find((person) => person.id === receiver.id)
    : undefined;
  const myProfileEmpty = isProfileEmpty(me);

  function openMyProfile() {
    setTab("perfil");
    document
      .getElementById("secoes")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  }
  const budget = formatBudget(
    view.event.budget_min_cents,
    view.event.budget_max_cents,
  );

  return (
    <Page title={view.event.name} footer={<LegalLinks newTab />}>
      {/* Sem "Trocar de pessoa": o botão convidava a espiar o sorteio dos
          outros. Para entrar como outra pessoa (o filho pequeno, o avô), é
          abrir o link de novo, que sempre começa no "quem é você?". */}
      <div className="flex items-center justify-between gap-3">
        <Logo size="sm" />
        <p className="inline-flex min-w-0 items-center gap-1.5 rounded-pill bg-white px-3 py-1.5 text-[15px] font-semibold shadow-soft">
          <UserCircle size={20} className="shrink-0 text-navy-muted" />
          <span className="sr-only">Você entrou como </span>
          <span className="truncate">{me.name}</span>
        </p>
      </div>

      <header className="mt-8">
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
              onRevealed={setReceiver}
            />
          </div>

          {/* Depois de revelar, o perfil de quem saiu vem logo embaixo, sem
              trocar de aba: assim "Meu perfil" continua à vista, e o convite
              para preenchê-lo vem em seguida. */}
          {receiverProfile ? (
            <div className="mt-4">
              <ProfileCard
                person={receiverProfile}
                highlight
                underReveal
                as="section"
              />
            </div>
          ) : null}

          {receiver && myProfileEmpty && !view.event.archived ? (
            <section
              aria-labelledby="sua-vez"
              className="mt-6 rounded-card bg-coral-soft p-6 shadow-soft"
            >
              <h2 id="sua-vez" className="text-3xl font-extrabold">
                Agora é sua vez!
              </h2>
              <p className="mt-2 text-lg text-coral-ink">
                Quem tirou você ainda não sabe do que você gosta. Leva só um
                minutinho para marcar seus interesses.
              </p>
              <Button block className="mt-5" onClick={openMyProfile}>
                Contar do que eu gosto
              </Button>
            </section>
          ) : null}

          <div
            id="secoes"
            role="tablist"
            aria-label="Seções"
            className="mt-8 grid scroll-mt-4 grid-cols-2 gap-1 rounded-pill bg-white p-1 shadow-soft"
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
                className={`inline-flex min-h-12 items-center justify-center gap-1.5 rounded-pill px-2 font-bold whitespace-nowrap transition-colors ${
                  tab === id
                    ? "bg-navy text-white"
                    : "text-navy hover:bg-coral-soft/60"
                }`}
              >
                {label}
                {id === "perfil" && myProfileEmpty ? (
                  <span className="rounded-pill bg-coral px-2 py-0.5 text-[13px] leading-tight font-bold text-navy">
                    vazio
                  </span>
                ) : null}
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
