import { useRef, useState } from "react";
import { Eye, EyeSlash } from "@phosphor-icons/react";

const INTERESTS = ["Corrida", "Café especial", "Livros de suspense", "Plantas"];

// O momento da revelação, em miniatura e de verdade: o nome fica escondido
// atrás do mesmo botão da tela do participante. É o que o Sorteco tem de
// diferente de um sorteio no papel, então é a primeira coisa que dá para
// tocar na home.
//
// As duas faces ficam sempre no HTML, na mesma célula do grid: o cartão já
// nasce com a altura da maior e a página não pula quando o nome aparece. A
// face escondida usa `invisible`, que também a tira do leitor de tela.
export default function RevealDemo() {
  const [revealed, setRevealed] = useState(false);
  const revealButton = useRef<HTMLButtonElement>(null);
  const hideButton = useRef<HTMLButtonElement>(null);

  // O botão tocado some junto com a face dele; o foco vai para o botão da
  // outra face, para quem navega pelo teclado não cair no começo da página.
  function show() {
    setRevealed(true);
    requestAnimationFrame(() => hideButton.current?.focus());
  }

  function hide() {
    setRevealed(false);
    requestAnimationFrame(() => revealButton.current?.focus());
  }

  return (
    <figure className="relative mx-auto w-full max-w-[360px]">
      <div
        aria-hidden="true"
        className="absolute -top-5 -right-3 z-10 rotate-6 rounded-pill bg-coral px-4 py-1.5 font-display text-xl font-extrabold text-navy shadow-soft"
      >
        Psiu...
      </div>

      <div className="rounded-card bg-white p-6 shadow-lift">
        <p className="font-semibold text-navy-muted">Você tirou</p>

        <div aria-live="polite" className="grid">
          <div
            className={`col-start-1 row-start-1 transition-opacity duration-200 ${
              revealed ? "invisible opacity-0" : "opacity-100"
            }`}
          >
            <div
              aria-hidden="true"
              className="mt-2 h-10 w-44 rounded-field bg-coral-soft"
            />
            <p className="mt-5 text-[15px] text-navy-muted">
              O nome fica guardado até você decidir ver. Assim ninguém descobre
              por cima do seu ombro.
            </p>
            <button
              ref={revealButton}
              type="button"
              onClick={show}
              className="mt-5 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-button bg-navy px-5 py-3 font-bold text-white shadow-soft transition-[background-color,transform] duration-150 hover:bg-[#2b2766] active:scale-[0.98]"
            >
              <Eye />
              Revelar quem eu tirei
            </button>
          </div>

          <div
            className={`col-start-1 row-start-1 ${
              revealed ? "sorteco-reveal" : "invisible opacity-0"
            }`}
          >
            <p className="mt-1 font-display text-4xl font-extrabold">
              Ana Souza
            </p>
            <ul
              aria-label="Do que a Ana gosta"
              className="mt-4 flex flex-wrap gap-2"
            >
              {INTERESTS.map((label) => (
                <li
                  key={label}
                  className="rounded-pill bg-coral-soft px-3 py-1 text-[15px] font-semibold text-coral-ink"
                >
                  {label}
                </li>
              ))}
            </ul>
            <p className="mt-4 border-t border-line pt-3 text-[15px] text-navy-muted">
              Camiseta M, calçado 37
            </p>
            <button
              ref={hideButton}
              type="button"
              onClick={hide}
              className="mt-2 inline-flex min-h-11 items-center gap-1.5 rounded-button px-2 text-[15px] font-semibold text-navy-muted hover:bg-coral-soft/60 hover:text-navy"
            >
              <EyeSlash />
              Esconder de novo
            </button>
          </div>
        </div>
      </div>

      <figcaption className="mt-4 text-center text-[15px] text-navy-muted">
        Exemplo da tela de quem participa. Toque para ver.
      </figcaption>
    </figure>
  );
}
