import type { GetServerSideProps } from "next";
import Link from "next/link";
import { CalendarBlank, Plus, UsersThree } from "@phosphor-icons/react";
import Page from "components/Page";
import LegalLinks from "components/LegalLinks";
import { ButtonLink } from "components/Button";
import HostHeader from "components/host/HostHeader";
import pageSession from "infra/pageSession";
import authorization from "models/authorization";
import event from "models/event";
import { formatShortDate } from "utils/formatDate";

type EventItem = {
  id: string;
  name: string;
  exchange_date: string;
  archived: boolean;
  drawn_at: string | null;
  participants_count: number;
};

type Props = { firstName: string; events: EventItem[] };

export const getServerSideProps: GetServerSideProps<Props> = async (
  context,
) => {
  const { user, redirect } = await pageSession.requireHost(context);
  if (redirect) return redirect;

  const events = authorization.filterOutput(
    user,
    "read:event:self",
    await event.listByOwner(user.id),
  );

  return {
    props: {
      firstName: (user.name ?? "").split(" ")[0],
      events: JSON.parse(JSON.stringify(events)),
    },
  };
};

function EventCard({ item }: { item: EventItem }) {
  return (
    <li>
      <Link
        href={`/eventos/${item.id}`}
        className="block rounded-card bg-white p-5 shadow-soft ring-1 ring-transparent transition-shadow hover:shadow-lift focus-visible:ring-navy"
      >
        <span className="font-display text-2xl font-bold">{item.name}</span>
        <span className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-[15px] text-navy-muted">
          <span className="inline-flex items-center gap-1.5">
            <CalendarBlank />
            {formatShortDate(item.exchange_date)}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <UsersThree />
            {item.participants_count}{" "}
            {item.participants_count === 1 ? "pessoa" : "pessoas"}
          </span>
          {item.drawn_at ? (
            <span className="font-semibold text-success">Sorteio feito</span>
          ) : null}
        </span>
      </Link>
    </li>
  );
}

export default function Events({ firstName, events }: Props) {
  const upcoming = events.filter((item) => !item.archived);
  const past = events.filter((item) => item.archived);

  return (
    <Page
      title="Meus eventos"
      width="wide"
      header={<HostHeader />}
      footer={<LegalLinks />}
    >
      <div className="flex flex-wrap items-end justify-between gap-4 pt-6">
        <div>
          <p className="text-lg text-navy-muted">Oi, {firstName}!</p>
          <h1 className="text-4xl font-extrabold">Meus eventos</h1>
        </div>
        <ButtonLink href="/eventos/novo">
          <Plus />
          Novo evento
        </ButtonLink>
      </div>

      {upcoming.length === 0 ? (
        <div className="mt-8 rounded-card border-2 border-dashed border-line p-8 text-center">
          <p className="font-display text-2xl font-bold">
            Nenhum amigo secreto por aqui ainda.
          </p>
          <p className="mt-2 text-navy-muted">
            Crie o primeiro, cadastre a turma e mande o link no grupo.
          </p>
          <ButtonLink href="/eventos/novo" className="mt-6">
            Criar meu amigo secreto
          </ButtonLink>
        </div>
      ) : (
        <ul className="mt-8 grid gap-4 sm:grid-cols-2">
          {upcoming.map((item) => (
            <EventCard key={item.id} item={item} />
          ))}
        </ul>
      )}

      {past.length > 0 ? (
        <section className="mt-14" aria-labelledby="passados">
          <h2 id="passados" className="text-2xl font-bold">
            Eventos passados
          </h2>
          <p className="mt-1 text-navy-muted">Ficam aqui só para consulta.</p>
          <ul className="mt-5 grid gap-4 opacity-85 sm:grid-cols-2">
            {past.map((item) => (
              <EventCard key={item.id} item={item} />
            ))}
          </ul>
        </section>
      ) : null}
    </Page>
  );
}
