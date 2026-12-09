import Link from "next/link";
import { CaretRight } from "@phosphor-icons/react";

type BreadcrumbProps = {
  // Do início até a página atual, que é o último item e não vira link. A
  // página monta o `BreadcrumbList` do JSON-LD com a mesma lista: marcar um
  // nível que o leitor não vê é marcação enganosa para o Google.
  trail: { name: string; path: string }[];
};

export default function Breadcrumb({ trail }: BreadcrumbProps) {
  return (
    <nav aria-label="Trilha" className="pt-8">
      <ol className="flex flex-wrap items-center gap-x-1 text-[15px] text-navy-muted">
        {trail.map((item, index) => {
          const isCurrent = index === trail.length - 1;

          return (
            <li key={item.path} className="inline-flex items-center gap-1">
              {index > 0 ? <CaretRight className="text-navy-muted" /> : null}
              {isCurrent ? (
                <span aria-current="page" className="font-semibold text-navy">
                  {item.name}
                </span>
              ) : (
                <Link
                  href={item.path}
                  className="inline-flex min-h-11 items-center underline underline-offset-4 hover:text-navy"
                >
                  {item.name}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
