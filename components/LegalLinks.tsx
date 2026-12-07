import Link from "next/link";
import { LEGAL_ENTITY } from "utils/legalEntity";

type LegalLinksProps = {
  // Na página do evento o participante pode estar no meio do perfil; abrir em
  // outra aba não tira ele de onde estava.
  newTab?: boolean;
  className?: string;
};

// O rodapé discreto com os dois documentos e o contato. Não é enfeite: a
// verificação de marca do Google exige o link da política de privacidade na
// home do domínio verificado.
export default function LegalLinks({ newTab, className }: LegalLinksProps) {
  const target = newTab ? { target: "_blank", rel: "noopener noreferrer" } : {};
  const linkClass =
    "inline-flex min-h-11 items-center underline underline-offset-4 hover:text-navy";

  return (
    <nav
      aria-label="Documentos e contato"
      className={`flex flex-wrap gap-x-6 text-[15px] text-navy-muted ${className ?? ""}`}
    >
      <Link href="/privacidade" className={linkClass} {...target}>
        Política de Privacidade
      </Link>
      <Link href="/termos" className={linkClass} {...target}>
        Termos de Uso
      </Link>
      <a href={`mailto:${LEGAL_ENTITY.email}`} className={linkClass}>
        {LEGAL_ENTITY.email}
      </a>
    </nav>
  );
}
