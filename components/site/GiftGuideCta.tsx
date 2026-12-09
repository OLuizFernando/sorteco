import { ButtonLink } from "components/Button";

type GiftGuideCtaProps = { className?: string };

// A ponte das páginas de ideias para o produto. A lista ajuda a chutar melhor;
// o Sorteco tira o chute, porque a própria pessoa conta do que gosta.
export default function GiftGuideCta({ className }: GiftGuideCtaProps) {
  return (
    <aside
      aria-labelledby="gift-guide-cta"
      className={`mt-16 rounded-card bg-navy px-6 py-10 sm:px-12 sm:py-12 ${className ?? ""}`}
    >
      <h2
        id="gift-guide-cta"
        className="max-w-[22ch] text-3xl font-extrabold text-cream sm:text-4xl"
      >
        Melhor que adivinhar: deixe a pessoa contar.
      </h2>
      <p className="mt-4 max-w-[52ch] text-lg text-cream/85">
        No Sorteco, cada participante marca do que gosta e os próprios tamanhos.
        Quem tirou a pessoa vê o perfil dela em destaque. O sorteio é online,
        grátis para organizar, e a turma entra por um link só.
      </p>
      <ButtonLink
        href="/entrar"
        variant="secondary"
        className="mt-8 px-7 text-lg ring-0"
      >
        Criar meu amigo secreto
      </ButtonLink>
    </aside>
  );
}
