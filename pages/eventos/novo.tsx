import type { GetServerSideProps } from "next";
import Link from "next/link";
import { useRouter } from "next/router";
import { ArrowLeft } from "@phosphor-icons/react";
import Page from "components/Page";
import LegalLinks from "components/LegalLinks";
import HostHeader from "components/host/HostHeader";
import EventForm, { type EventFormValues } from "components/host/EventForm";
import pageSession from "infra/pageSession";
import { api } from "utils/api";

export const getServerSideProps: GetServerSideProps = async (context) => {
  const { redirect } = await pageSession.requireHost(context);
  if (redirect) return redirect;
  return { props: {} };
};

export default function NewEvent() {
  const router = useRouter();

  async function handleCreate(values: EventFormValues) {
    const result = await api<{ id: string }>("/api/events", {
      method: "POST",
      body: values,
    });

    if (!result.ok) return result.error.message;

    await router.push(`/eventos/${result.data.id}`);
    return null;
  }

  return (
    <Page title="Novo evento" header={<HostHeader />} footer={<LegalLinks />}>
      <Link
        href="/eventos"
        className="mt-2 inline-flex min-h-11 items-center gap-1.5 font-semibold text-navy-muted hover:text-navy"
      >
        <ArrowLeft />
        Meus eventos
      </Link>
      <h1 className="mt-3 text-4xl font-extrabold">Novo amigo secreto</h1>
      <p className="mt-2 text-lg text-navy-muted">
        Depois você cadastra a turma e manda o link no grupo.
      </p>
      <div className="mt-8 rounded-card bg-white p-6 shadow-soft">
        <EventForm submitLabel="Criar evento" onSubmit={handleCreate} />
      </div>
    </Page>
  );
}
