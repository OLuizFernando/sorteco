import { useState } from "react";
import type { GetServerSideProps } from "next";
import Link from "next/link";
import { useRouter } from "next/router";
import {
  ArrowLeft,
  ArrowSquareOut,
  CalendarBlank,
  Copy,
  Check,
  MapPin,
  PencilSimple,
  Wallet,
} from "@phosphor-icons/react";
import Page from "components/Page";
import LegalLinks from "components/LegalLinks";
import Button, { ButtonLink } from "components/Button";
import ConfirmBox from "components/ConfirmBox";
import HostHeader from "components/host/HostHeader";
import EventForm, { type EventFormValues } from "components/host/EventForm";
import ParticipantList from "components/host/ParticipantList";
import DrawPanel from "components/host/DrawPanel";
import ShareMessages from "components/host/ShareMessages";
import type {
  DrawStatusItem,
  HostEvent,
  HostParticipant,
} from "components/host/types";
import pageSession from "infra/pageSession";
import webserver from "infra/webserver";
import { NotFoundError } from "infra/errors";
import authorization from "models/authorization";
import event from "models/event";
import participant from "models/participant";
import draw from "models/draw";
import { api } from "utils/api";
import { formatBudget, formatExchangeDate } from "utils/formatDate";

type Props = {
  origin: string;
  initialEvent: HostEvent;
  initialParticipants: HostParticipant[];
  initialStatus: DrawStatusItem[];
};

export const getServerSideProps: GetServerSideProps<Props> = async (
  context,
) => {
  const { user, redirect } = await pageSession.requireHost(context);
  if (redirect) return redirect;

  try {
    const found = await event.findOwnedOrThrow(
      context.params?.eventId,
      user.id,
    );
    const participants = await participant.listByEvent(found.id);
    const status = await draw.status(found.id, user.id);

    return {
      props: JSON.parse(
        JSON.stringify({
          origin: webserver.origin,
          initialEvent: authorization.filterOutput(
            user,
            "read:event:self",
            found,
          ),
          initialParticipants: authorization.filterOutput(
            user,
            "manage:participants",
            participants,
          ),
          initialStatus: authorization.filterOutput(
            user,
            "manage:draw",
            status,
          ),
        }),
      ),
    };
  } catch (error) {
    if (error instanceof NotFoundError) return { notFound: true };
    throw error;
  }
};

// O link aparece inteiro, quebrando linha se precisar, e o botão vem
// embaixo: num campo de uma linha só, o link era cortado logo depois do
// domínio e parecia ser só "https://www.sorteco.com".
function LinkBox({ link }: { link: string }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <section
      aria-labelledby="link"
      className="rounded-card bg-white p-5 shadow-soft sm:p-6"
    >
      <h2 id="link" className="text-2xl font-bold">
        Link da turma
      </h2>
      <p className="mt-1 text-navy-muted">
        Quem abrir escolhe o próprio nome na lista. Não precisa de conta.
      </p>
      <p
        aria-label="Link do evento"
        className="mt-4 rounded-field bg-cream px-4 py-3 text-[15px] font-semibold break-all text-navy select-all"
      >
        {link}
      </p>
      <Button variant="secondary" block className="mt-2" onClick={handleCopy}>
        {copied ? <Check /> : <Copy />}
        <span aria-live="polite">{copied ? "Copiado!" : "Copiar link"}</span>
      </Button>
    </section>
  );
}

// O anfitrião também tirou alguém. Em vez de revelar aqui (o painel é a tela
// que ele mostra para os outros), o botão leva ao mesmo link da turma, com o
// nome dele já escolhido: ele entra pela mesma porta que todo mundo.
function MyDrawCard({ href, revealed }: { href: string; revealed: boolean }) {
  return (
    <section
      aria-labelledby="meu-sorteio"
      className="rounded-card bg-white p-5 shadow-soft sm:p-6"
    >
      <h2 id="meu-sorteio" className="text-2xl font-bold">
        Você também está no sorteio
      </h2>
      <p className="mt-1 text-navy-muted">
        {revealed
          ? "Confira o perfil de quem você tirou e conte do que você gosta."
          : "Psiu... descubra quem você tirou. Seu nome já vem escolhido."}
      </p>
      <ButtonLink
        href={href}
        target="_blank"
        rel="noopener"
        block
        className="mt-4"
      >
        {revealed ? "Abrir meu perfil" : "Ver quem eu tirei"}
        <ArrowSquareOut aria-hidden="true" />
        <span className="sr-only">(abre em outra aba)</span>
      </ButtonLink>
    </section>
  );
}

export default function EventPanel({
  origin,
  initialEvent,
  initialParticipants,
  initialStatus,
}: Props) {
  const router = useRouter();
  const [current, setCurrent] = useState(initialEvent);
  const [participants, setParticipants] = useState(initialParticipants);
  const [status, setStatus] = useState(initialStatus);
  const [editing, setEditing] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const link = `${origin}/e/${current.access_token}`;
  const drawn = current.drawn_at !== null;
  const hostId = participants.find((person) => person.is_host)?.id;
  const hostRevealed = status.some(
    (item) => item.participant_id === hostId && item.revealed,
  );
  const budget = formatBudget(
    current.budget_min_cents,
    current.budget_max_cents,
  );

  async function reload() {
    const [eventResult, participantsResult, statusResult] = await Promise.all([
      api<HostEvent>(`/api/events/${current.id}`),
      api<HostParticipant[]>(`/api/events/${current.id}/participants`),
      api<DrawStatusItem[]>(`/api/events/${current.id}/draw`),
    ]);

    if (eventResult.ok) setCurrent(eventResult.data);
    if (participantsResult.ok) setParticipants(participantsResult.data);
    if (statusResult.ok) setStatus(statusResult.data);
  }

  async function handleUpdate(values: EventFormValues) {
    const result = await api<HostEvent>(`/api/events/${current.id}`, {
      method: "PATCH",
      body: values,
    });

    if (!result.ok) return result.error.message;

    setCurrent(result.data);
    setEditing(false);
    return null;
  }

  async function handleDelete() {
    setDeleting(true);
    const result = await api(`/api/events/${current.id}`, { method: "DELETE" });

    if (result.ok) {
      await router.replace("/eventos");
      return;
    }

    setDeleting(false);
  }

  return (
    <Page
      title={current.name}
      width="wide"
      header={<HostHeader />}
      footer={<LegalLinks />}
    >
      <Link
        href="/eventos"
        className="mt-2 inline-flex min-h-11 items-center gap-1.5 font-semibold text-navy-muted hover:text-navy"
      >
        <ArrowLeft />
        Meus eventos
      </Link>

      {current.archived ? (
        <p className="mt-3 rounded-field bg-coral-soft px-4 py-3 font-semibold text-coral-ink">
          Este evento já aconteceu. Ficou aqui só para consulta.
        </p>
      ) : null}

      {editing ? (
        <div className="mt-4 rounded-card bg-white p-6 shadow-soft">
          <h1 className="mb-6 text-3xl font-extrabold">Editar evento</h1>
          <EventForm
            initial={current}
            submitLabel="Salvar"
            onSubmit={handleUpdate}
            onCancel={() => setEditing(false)}
          />
        </div>
      ) : (
        <div className="mt-3">
          <div className="flex flex-col items-start gap-1 sm:flex-row sm:justify-between sm:gap-3">
            <h1 className="text-4xl font-extrabold sm:text-5xl">
              {current.name}
            </h1>
            {!current.archived ? (
              <Button
                variant="ghost"
                className="-ml-5 sm:ml-0 sm:shrink-0"
                onClick={() => setEditing(true)}
              >
                <PencilSimple />
                Editar
              </Button>
            ) : null}
          </div>
          <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-navy-muted">
            <li className="inline-flex items-center gap-1.5">
              <CalendarBlank />
              {formatExchangeDate(current.exchange_date)}
            </li>
            {budget ? (
              <li className="inline-flex items-center gap-1.5">
                <Wallet />
                {budget}
              </li>
            ) : null}
            {current.location ? (
              <li className="inline-flex items-center gap-1.5">
                <MapPin />
                {current.location}
              </li>
            ) : null}
          </ul>
          {current.description ? (
            <p className="mt-3 max-w-[60ch] whitespace-pre-line">
              {current.description}
            </p>
          ) : null}
        </div>
      )}

      {/* Antes do sorteio, só o que leva até ele: a lista e o botão. Depois,
          o acompanhamento ganha a largura toda e o link e as mensagens
          aparecem. `min-w-0` nas colunas: sem ele, a coluna estica até o
          tamanho do conteúdo e a página vaza para o lado no celular. */}
      {drawn ? (
        <div className="mt-8 space-y-5">
          <DrawPanel
            eventId={current.id}
            participantsCount={participants.length}
            drawn={drawn}
            archived={current.archived}
            status={status}
            onChange={reload}
          />
          <div className="grid gap-5 lg:grid-cols-2 lg:items-start">
            <div className="min-w-0 space-y-5">
              {hostId ? (
                <MyDrawCard
                  href={`/e/${current.access_token}?pessoa=${hostId}`}
                  revealed={hostRevealed}
                />
              ) : null}
              <LinkBox link={link} />
              {!current.archived ? (
                <ShareMessages
                  eventName={current.name}
                  link={link}
                  pendingNames={status
                    .filter(
                      (item) =>
                        !item.revealed &&
                        // A cobrança é o anfitrião que manda: o nome dele
                        // não entra nela.
                        !participants.some(
                          (person) =>
                            person.id === item.participant_id && person.is_host,
                        ),
                    )
                    .map((item) => item.name)}
                />
              ) : null}
            </div>
            <div className="min-w-0">
              <ParticipantList
                eventId={current.id}
                participants={participants}
                drawn={drawn}
                archived={current.archived}
                onChange={reload}
              />
            </div>
          </div>
        </div>
      ) : (
        <div className="mt-8 grid gap-5 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:items-start">
          <div className="min-w-0">
            <ParticipantList
              eventId={current.id}
              participants={participants}
              drawn={drawn}
              archived={current.archived}
              onChange={reload}
            />
          </div>
          <div className="min-w-0 lg:sticky lg:top-6">
            <DrawPanel
              eventId={current.id}
              participantsCount={participants.length}
              drawn={drawn}
              archived={current.archived}
              status={status}
              onChange={reload}
            />
          </div>
        </div>
      )}

      <div className="mt-12 border-t border-line pt-6">
        {confirmingDelete ? (
          <ConfirmBox
            tone="danger"
            confirmLabel="Excluir evento"
            busy={deleting}
            onConfirm={() => void handleDelete()}
            onCancel={() => setConfirmingDelete(false)}
          >
            <p className="font-semibold">
              O evento, a lista, os perfis e o sorteio somem para sempre. O link
              para de funcionar.
            </p>
          </ConfirmBox>
        ) : (
          <Button variant="danger" onClick={() => setConfirmingDelete(true)}>
            Excluir evento
          </Button>
        )}
      </div>
    </Page>
  );
}
