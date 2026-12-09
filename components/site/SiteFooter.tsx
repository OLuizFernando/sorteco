import Link from "next/link";
import LegalLinks from "components/LegalLinks";

// O rodapé das páginas públicas. Os documentos legais não são enfeite: a
// verificação de marca do Google exige o link da política de privacidade na
// home do domínio verificado. E o link das ideias de presente é o que impede
// aquelas páginas de ficarem órfãs: conteúdo que só existe no sitemap o
// crawler trata como esquecido.
export default function SiteFooter() {
  return (
    <footer className="mx-auto max-w-[1040px] px-5 pb-10">
      <div className="border-t border-line pt-6">
        <Link
          href="/ideias-de-presente"
          className="inline-flex min-h-11 items-center text-[15px] font-bold text-navy underline underline-offset-4"
        >
          Ideias de presente para amigo secreto
        </Link>
        <LegalLinks />
      </div>
    </footer>
  );
}
