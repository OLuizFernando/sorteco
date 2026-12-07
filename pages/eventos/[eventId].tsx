import { useState } from "react";
import type { GetServerSideProps } from "next";
import Link from "next/link";
import { useRouter } from "next/router";
import {
  ArrowLeft,
  CalendarBlank,
  Copy,
  Check,
  MapPin,
  PencilSimple,
  Wallet,
} from "@phosphor-icons/react";
import Page from "components/Page";
import LegalLinks from "components/LegalLinks";
import Button from "components/Button";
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

function LinkBox({
  eventId,
  link,
  archived,
  onRotated,
}: {
  eventId: string;
  link: string;
  archived: boolean;
  onRotated: () => Promise<void>;
}) {
  const [copied, setCopied] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  async function handleRotate() {
    setBusy(true);
    setError(null);
    const result = await api(`/api/events/${eventId}/access-token`, {
      method: "POST",
    });
    setBusy(false);

    // Se falhou, a caixa continua aberta com o motivo: o link antigo ainda
    // vale, e o anfitrião precisa saber disso antes de mandar mensagem.
    if (!result.ok) {
      setError(`${result.error.message} ${result.error.action}`);
      return;
    }

    setConfirming(false);
    await onRotated();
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
      <div className="mt-4 flex flex-col gap-2 sm:flex-row">
        <label htmlFor="link-evento" className="sr-only">
          Link do evento
        </label>
        <input
          id="link-evento"
          readOnly
          value={link}
          onFocus={(focusEvent) => focusEvent.target.select()}
          className="min-h-12 flex-1 rounded-field bg-cream/70 px-4 text-[15px] ring-1 ring-line"
        />
        <Button variant="secondary" onClick={handleCopy}>
          {copied ? <Check /> : <Copy />}
          <span aria-live="polite">{copied ? "Copiado!" : "Copiar link"}</span>
        </Button>
      </div>
      {!archived ? (
        <div className="mt-4">
          {confirming ? (
            <ConfirmBox
              confirmLabel="Gerar novo link"
              busy={busy}
              onConfirm={() => void handleRotate()}
              onCancel={() => {
                setConfirming(false);
                setError(null);
              }}
            >
              <p className="font-semibold">
                O link atual vai parar de funcionar. Use isso se o link caiu em
                mãos erradas, e mande o novo para a turma.
              </p>
              {error ? (
                <p role="alert" className="mt-2 font-semibold text-danger">
                  {error}
                </p>
              ) : null}
            </ConfirmBox>
          ) : (
            <button
              type="button"
              onClick={() => setConfirming(true)}
              className="min-h-11 font-semibold text-navy-muted underline underline-offset-4 hover:text-navy"
            >
              Gerar novo link
            </button>
          )}
        </div>
      ) : null}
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
          <div className="flex flex-wrap items-start justify-between gap-3">
            <h1 className="text-4xl font-extrabold sm:text-5xl">
              {current.name}
            </h1>
            {!current.archived ? (
              <Button variant="ghost" onClick={() => setEditing(true)}>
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

      <div className="mt-8 grid gap-5 lg:grid-cols-[1.1fr_1fr] lg:items-start">
        <div className="space-y-5">
          <DrawPanel
            eventId={current.id}
            participantsCount={participants.length}
            drawn={drawn}
            archived={current.archived}
            status={status}
            onChange={reload}
          />
          <ParticipantList
            eventId={current.id}
            participants={participants}
            drawn={drawn}
            archived={current.archived}
            onChange={reload}
          />
        </div>
        <div className="space-y-5">
          <LinkBox
            eventId={current.id}
            link={link}
            archived={current.archived}
            onRotated={reload}
          />
          {!current.archived ? (
            <ShareMessages
              eventName={current.name}
              link={link}
              drawn={drawn}
              pendingNames={status
                .filter((item) => !item.revealed)
                .map((item) => item.name)}
            />
          ) : null}
        </div>
      </div>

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
