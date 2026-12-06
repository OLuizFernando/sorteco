import Link from "next/link";
import { UserSwitch } from "@phosphor-icons/react";

// Fica sempre no topo: no celular emprestado, é o jeito de o responsável sair
// do próprio nome e entrar no da criança (ou do avô) sem procurar nada.
export default function SwitchPerson({
  accessToken,
  name,
}: {
  accessToken: string;
  name: string;
}) {
  return (
    <div className="sticky top-0 z-20 border-b border-line bg-cream/95 backdrop-blur">
      <div className="mx-auto flex max-w-[560px] items-center gap-3 px-5 py-2">
        <p className="min-w-0 flex-1 leading-tight">
          <span className="block text-[14px] text-navy-muted">
            Você está como
          </span>
          <strong className="block truncate text-[17px]">{name}</strong>
        </p>
        <Link
          href={`/e/${accessToken}?trocar=1`}
          className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-button bg-white px-3 text-[15px] font-bold shadow-soft ring-1 ring-line hover:ring-navy-muted"
        >
          <UserSwitch />
          Trocar de pessoa
        </Link>
      </div>
    </div>
  );
}
