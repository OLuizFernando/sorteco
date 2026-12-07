import { useEffect, useState } from "react";
import type { GetServerSideProps } from "next";
import { useRouter } from "next/router";
import { CaretRight } from "@phosphor-icons/react";
import Page from "components/Page";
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

type Props = { view: PublicEventView } | { missing: string };

export const getServerSideProps: GetServerSideProps<Props> = async (
  context,
) => ({
  props: await loadPublicEvent(context),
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

// "Quem é você?": a lista de nomes. Quem já entrou neste aparelho volta
// direto para a própria página; "Trocar de pessoa" chega aqui com ?trocar=1.
export default function ChoosePerson(props: Props) {
  const router = useRouter();
  const view = "view" in props ? props.view : null;
  const switching = router.query.trocar === "1";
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
  const goStraightIn =
    !switching &&
    !preselected &&
    rememberedIds !== null &&
    rememberedIds.length > 0;
  const firstRemembered = rememberedIds?.[0];

  // Quem já entrou neste aparelho volta direto para a última pessoa usada.
  useEffect(() => {
    if (goStraightIn && firstRemembered) {
      void router.replace(`/e/${accessToken}/${firstRemembered}`);
    }
  }, [goStraightIn, firstRemembered, router, accessToken]);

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
          <p className="mt-2 text-lg">Toque no seu nome para entrar.</p>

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
