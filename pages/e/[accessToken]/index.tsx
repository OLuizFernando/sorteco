import { useState } from "react";
import type { GetServerSideProps } from "next";
import { useRouter } from "next/router";
import { CaretRight } from "@phosphor-icons/react";
import Page from "components/Page";
import SocialMeta from "components/SocialMeta";
import webserver from "infra/webserver";
import Logo from "components/Logo";
import LegalLinks from "components/LegalLinks";
import ConfirmIdentity from "components/participant/ConfirmIdentity";
import LinkMissing from "components/participant/LinkMissing";
import { loadPublicEvent } from "components/participant/eventProps";
import type { PublicEventView } from "components/participant/types";
import deviceParticipants from "utils/deviceParticipants";
import {
  rememberOnDevice,
  useDeviceCookie,
} from "components/participant/useDeviceCookie";
import { formatExchangeDate } from "utils/formatDate";

type Props = ({ view: PublicEventView } | { missing: string }) & {
  origin: string;
};

export const getServerSideProps: GetServerSideProps<Props> = async (
  context,
) => ({
  props: { ...(await loadPublicEvent(context)), origin: webserver.origin },
});

function PersonButton({
  name,
  isHost,
  onClick,
}: {
  name: string;
  isHost: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex min-h-14 w-full items-center gap-3 rounded-field bg-white px-4 py-3 text-left text-lg font-semibold shadow-soft ring-1 ring-transparent hover:ring-navy-muted focus-visible:ring-navy"
    >
      <span className="flex-1">{name}</span>
      {isHost ? (
        <span className="text-[14px] font-semibold text-navy-muted">
          quem organiza
        </span>
      ) : null}
      <CaretRight />
    </button>
  );
}

// "Quem é você?": a lista de nomes. Abrir o link sempre começa aqui, mesmo
// para quem já entrou neste aparelho: é o jeito de o responsável entrar como
// o filho (ou o avô) sem um botão de "trocar" que convide a espiar. Quem já
// entrou aparece primeiro e só confirma, sem o checkbox de novo.
export default function ChoosePerson(props: Props) {
  const router = useRouter();
  const view = "view" in props ? props.view : null;
  const accessToken = router.query.accessToken as string;
  const preselected =
    typeof router.query.pessoa === "string" ? router.query.pessoa : null;
  const [choosing, setChoosing] = useState<string | null>(preselected);

  const cookie = useDeviceCookie();
  const rememberedIds =
    view && cookie !== null
      ? deviceParticipants
          .read(cookie, view.event.id)
          .filter((id) => view.participants.some((item) => item.id === id))
      : null;
  if (!view)
    return <LinkMissing message={(props as { missing: string }).missing} />;

  function enterAs(participantId: string) {
    rememberOnDevice(
      view!.event.id,
      participantId,
      deviceParticipants.read,
      deviceParticipants.add,
      deviceParticipants.serialize,
    );
    void router.push(`/e/${accessToken}/${participantId}`);
  }

  const chosen = view.participants.find((item) => item.id === choosing);
  const remembered = (rememberedIds ?? [])
    .map((id) => view.participants.find((item) => item.id === id))
    .filter((item): item is NonNullable<typeof item> => Boolean(item));
  const others = view.participants.filter(
    (item) => !rememberedIds?.includes(item.id),
  );

  return (
    <Page title={view.event.name}>
      {/* A prévia do link no grupo: só nome e data do evento, nada de quem
          participa (ver `components/og/InviteCard.tsx`). */}
      <SocialMeta
        title="Psiu... tenho um convite pra você"
        description={`${view.event.name}: toque no seu nome, conte do que gosta e descubra quem você tirou.`}
        url={`${props.origin}/e/${accessToken}`}
        image={`${props.origin}/api/p/${accessToken}/og`}
        imageAlt={`Convite: ${view.event.name}`}
      />
      <div className="pt-4">
        <Logo size="sm" />
      </div>
      <p className="mt-8 font-semibold text-navy-muted">{view.event.name}</p>
      <p className="text-[15px] text-navy-muted">
        {formatExchangeDate(view.event.exchange_date)}
      </p>

      {chosen ? (
        <div className="mt-6">
          <ConfirmIdentity
            name={chosen.name}
            exchangeDate={view.event.exchange_date}
            remembered={rememberedIds?.includes(chosen.id) ?? false}
            onConfirm={() => enterAs(chosen.id)}
            onCancel={() => setChoosing(null)}
          />
        </div>
      ) : (
        <>
          <h1 className="mt-4 text-4xl font-extrabold">Psiu... quem é você?</h1>
          <p className="mt-2 text-lg">Escolha seu nome para entrar.</p>

          {remembered.length > 0 ? (
            <section className="mt-8" aria-labelledby="ja-entraram">
              <h2 id="ja-entraram" className="text-xl font-bold">
                Já entraram neste aparelho
              </h2>
              <ul className="mt-3 space-y-2">
                {remembered.map((item) => (
                  <li key={item.id}>
                    <PersonButton
                      name={item.name}
                      isHost={item.is_host}
                      onClick={() => setChoosing(item.id)}
                    />
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          <section className="mt-8" aria-labelledby="outra-pessoa">
            {remembered.length > 0 ? (
              <h2 id="outra-pessoa" className="text-xl font-bold">
                Outra pessoa
              </h2>
            ) : (
              <h2 id="outra-pessoa" className="sr-only">
                Participantes
              </h2>
            )}
            <ul className="mt-3 space-y-2">
              {others.map((item) => (
                <li key={item.id}>
                  <PersonButton
                    name={item.name}
                    isHost={item.is_host}
                    onClick={() => setChoosing(item.id)}
                  />
                </li>
              ))}
            </ul>
          </section>
        </>
      )}

      <LegalLinks newTab className="mt-12 border-t border-line pt-6" />
    </Page>
  );
}
