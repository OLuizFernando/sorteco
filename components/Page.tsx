import Head from "next/head";
import type { ReactNode } from "react";
import { canonicalUrl } from "utils/canonicalUrl";

type PageProps = {
  title?: string;
  // `narrow` (560px) nas telas do participante, feitas para o celular;
  // `wide` (880px) no painel do anfitrião.
  width?: "narrow" | "wide";
  header?: ReactNode;
  // Fica no fim do `main`, depois do conteúdo: hoje, o rodapé com os
  // documentos legais.
  footer?: ReactNode;
  // Só é indexável a página que declara o próprio endereço público (hoje, as
  // páginas legais). O resto, painel, login e tudo do link do evento, sai com
  // `noindex`: é o padrão seguro para uma tela nova que esqueça de decidir.
  // O header `X-Robots-Tag` do `next.config.ts` repete o pedido nas rotas
  // privadas.
  canonicalPath?: string;
  children: ReactNode;
};

export default function Page({
  title,
  width = "narrow",
  header,
  footer,
  canonicalPath,
  children,
}: PageProps) {
  const fullTitle = title ? `${title} | Sorteco` : "Sorteco";

  return (
    <>
      <Head>
        <title>{fullTitle}</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        {canonicalPath ? (
          <link rel="canonical" href={canonicalUrl(canonicalPath)} />
        ) : (
          <meta name="robots" content="noindex" />
        )}
      </Head>
      {header}
      <main
        className={`mx-auto w-full px-5 pt-6 pb-16 ${
          width === "narrow" ? "max-w-[560px]" : "max-w-[880px]"
        }`}
      >
        {children}
        {footer ? (
          <footer className="mt-16 border-t border-line pt-6">{footer}</footer>
        ) : null}
      </main>
    </>
  );
}
