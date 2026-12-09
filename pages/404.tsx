import Head from "next/head";
import { ButtonLink } from "components/Button";
import SiteHeader from "components/site/SiteHeader";
import SiteFooter from "components/site/SiteFooter";

// No lugar do 404 padrão do Next, em inglês e sem marca. Quem cai aqui quase
// sempre veio de um link: diz o que aconteceu e oferece o caminho de volta.
// O status 404 já tira a página do índice; o `noindex` repete o pedido.
export default function NotFound() {
  return (
    <>
      <Head>
        <title>Página não encontrada | Sorteco</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="robots" content="noindex" />
      </Head>

      <SiteHeader />

      <main className="mx-auto max-w-[1040px] px-5 pt-16 pb-24">
        <h1 className="max-w-[16ch] text-[40px] font-extrabold tracking-tight sm:text-6xl">
          Essa página não existe.
        </h1>
        <p className="mt-5 max-w-[48ch] text-lg text-navy-muted">
          Confira o endereço. Se você veio pelo link de um amigo secreto, peça o
          link de novo para quem organizou.
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <ButtonLink href="/" className="px-7">
            Ir para o início
          </ButtonLink>
          <ButtonLink href="/ideias-de-presente" variant="secondary">
            Ver ideias de presente
          </ButtonLink>
        </div>
      </main>

      <SiteFooter />
    </>
  );
}
