import Head from "next/head";
import Link from "next/link";
import type { GetStaticProps } from "next";
import { Gift, LinkSimple, Shuffle } from "@phosphor-icons/react";
import Logo from "components/Logo";
import { ButtonLink } from "components/Button";
import LegalLinks from "components/LegalLinks";
import SocialMeta from "components/SocialMeta";
import webserver from "infra/webserver";

const STEPS = [
  {
    icon: LinkSimple,
    title: "Um link para todo mundo",
    text: "Você cadastra os nomes e manda um link só no grupo. Ninguém precisa criar conta.",
  },
  {
    icon: Gift,
    title: "Cada um diz do que gosta",
    text: "Esportes, livros, séries, tamanho de camiseta. Acabou o presente que ninguém usa.",
  },
  {
    icon: Shuffle,
    title: "Você sorteia, ninguém espia",
    text: "Cada pessoa descobre só quem tirou. Nem você vê o resultado dos outros.",
  },
];

const TITLE = "Sorteco | Amigo secreto com dicas de presente";
const DESCRIPTION =
  "Organize o amigo secreto pelo celular: um link para o grupo, perfil de interesses de cada um e sorteio que ninguém espia.";

type Props = { origin: string };

// O endereço do site sai do servidor, na hora do build: no navegador não dá
// para saber se este é o deploy de produção ou um de preview.
export const getStaticProps: GetStaticProps<Props> = async () => ({
  props: { origin: webserver.origin },
});

export default function Home({ origin }: Props) {
  return (
    <>
      <Head>
        <title>{TITLE}</title>
        <meta name="description" content={DESCRIPTION} />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>
      <SocialMeta
        title={TITLE}
        description={DESCRIPTION}
        url={origin}
        image={`${origin}/api/og/site`}
        imageAlt="sorteco! Amigo secreto com dicas de presente."
      />

      <header className="mx-auto flex max-w-[960px] items-center justify-between px-5 pt-6">
        <Logo size="sm" />
        <Link
          href="/entrar"
          className="inline-flex min-h-11 items-center rounded-button px-3 font-bold text-navy hover:bg-coral-soft/60"
        >
          Entrar
        </Link>
      </header>

      <main className="mx-auto max-w-[960px] px-5 pb-20">
        <section className="grid items-center gap-10 pt-12 pb-16 md:grid-cols-[1.15fr_1fr] md:pt-20">
          <div>
            <h1 className="text-[44px] font-extrabold tracking-tight sm:text-6xl">
              Amigo secreto com dicas de presente.
            </h1>
            <p className="mt-5 max-w-[34ch] text-lg text-navy-muted">
              Monte a lista, mande o link no grupo e deixe cada um contar do que
              gosta. O sorteio fica guardado até a hora certa.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <ButtonLink href="/entrar" className="px-7 text-lg">
                Criar meu amigo secreto
              </ButtonLink>
            </div>
          </div>

          {/* O momento da revelação, em miniatura: é o que o Sorteco tem de
              diferente de um sorteio no papel. */}
          <div
            aria-hidden="true"
            className="relative mx-auto w-full max-w-[340px]"
          >
            <div className="absolute -top-5 -right-3 rotate-6 rounded-pill bg-coral px-4 py-1.5 font-display text-xl font-extrabold text-navy shadow-soft">
              Psiu...
            </div>
            <div className="rounded-card bg-white p-6 shadow-lift">
              <p className="font-semibold text-navy-muted">Você tirou</p>
              <p className="mt-1 font-display text-4xl font-extrabold">
                Ana Souza
              </p>
              <div className="mt-5 flex flex-wrap gap-2">
                {["Corrida", "Café", "Livros de suspense", "Plantas"].map(
                  (label) => (
                    <span
                      key={label}
                      className="rounded-pill bg-coral-soft px-3 py-1 text-[15px] font-semibold text-coral-ink"
                    >
                      {label}
                    </span>
                  ),
                )}
              </div>
              <p className="mt-5 border-t border-line pt-4 text-[15px] text-navy-muted">
                Camiseta M, calçado 37
              </p>
            </div>
          </div>
        </section>

        <section aria-labelledby="como-funciona" className="pt-4">
          <h2 id="como-funciona" className="text-3xl font-extrabold">
            Como funciona
          </h2>
          <ol className="mt-6 grid gap-4 md:grid-cols-3">
            {STEPS.map(({ icon: Icon, title, text }) => (
              <li key={title} className="rounded-card bg-white p-6 shadow-soft">
                <span className="inline-flex size-11 items-center justify-center rounded-pill bg-coral-soft text-xl text-coral-ink">
                  <Icon />
                </span>
                <h3 className="mt-4 text-xl font-bold">{title}</h3>
                <p className="mt-1.5 text-navy-muted">{text}</p>
              </li>
            ))}
          </ol>
        </section>
      </main>

      {/* A verificação de marca do Google exige o link da política de
          privacidade na home do domínio verificado. */}
      <footer className="mx-auto max-w-[960px] px-5 pb-10">
        <LegalLinks className="border-t border-line pt-6" />
      </footer>
    </>
  );
}
