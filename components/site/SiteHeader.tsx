import Link from "next/link";
import Logo from "components/Logo";

// O topo das páginas públicas (home, ideias de presente, 404). O link das
// ideias some no celular, onde não cabe ao lado do logo: lá a home tem a
// própria seção com todas as categorias.
export default function SiteHeader() {
  const linkClass =
    "min-h-11 items-center rounded-button px-3 font-bold text-navy hover:bg-coral-soft/60";

  return (
    <header className="mx-auto flex max-w-[1040px] items-center justify-between gap-3 px-5 pt-6">
      <Link
        href="/"
        className="inline-flex min-h-11 items-center"
        aria-label="Início do Sorteco"
      >
        <Logo size="sm" />
      </Link>
      <nav aria-label="Principal" className="flex items-center gap-1">
        <Link
          href="/ideias-de-presente"
          className={`${linkClass} hidden sm:inline-flex`}
        >
          Ideias de presente
        </Link>
        <Link href="/entrar" className={`${linkClass} inline-flex`}>
          Entrar
        </Link>
      </nav>
    </header>
  );
}
