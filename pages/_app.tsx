import type { AppProps } from "next/app";
import { Baloo_2, Nunito_Sans } from "next/font/google";
import { IconContext } from "@phosphor-icons/react";
import "styles/globals.css";

// Auto-hospedadas pelo next/font: nenhuma ida ao Google Fonts no celular de
// quem abre o link do evento, e a CSP sem origem externa.
const baloo = Baloo_2({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  display: "swap",
});

const nunito = Nunito_Sans({
  subsets: ["latin"],
  weight: ["400", "600", "700", "800"],
  display: "swap",
});

// Ícones sempre acompanham texto: escondidos do leitor de tela, no tamanho do
// texto ao lado, com traço firme para combinar com a Baloo.
const iconDefaults = {
  weight: "bold",
  size: "1.15em",
  "aria-hidden": true,
} as const;

export default function App({ Component, pageProps }: AppProps) {
  return (
    <>
      <style jsx global>{`
        :root {
          --font-baloo: ${baloo.style.fontFamily};
          --font-nunito: ${nunito.style.fontFamily};
        }
      `}</style>
      <IconContext.Provider value={iconDefaults}>
        <Component {...pageProps} />
      </IconContext.Provider>
    </>
  );
}
