import type { AppProps } from "next/app";
import { useRouter } from "next/router";
import { Baloo_2, Nunito_Sans } from "next/font/google";
import { IconContext } from "@phosphor-icons/react";
import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/react";
import { maskAnalyticsPathname, maskAnalyticsUrl } from "utils/analyticsUrl";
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

// O Vercel Analytics conta quem chegou a cada tela, e o Speed Insights mede
// quanto tempo ela levou para ficar utilizável (Core Web Vitals do navegador de
// quem visitou de verdade). Sem cookie, sem identificador de pessoa e servidos
// pelo nosso domínio (`/_vercel/...`), então a CSP continua sem origem externa.
//
// O `beforeSend` não é opcional: é ele que impede o token do link do evento de
// sair na URL da métrica (ver `utils/analyticsUrl.ts`).
//
// O `/react` e não o `/next`: o entrypoint do Next é montado sobre os hooks de
// `next/navigation`, do App Router. Aqui é Pages Router, e a versão genérica
// conta a navegação pelo histórico do navegador, que é o que o `next/link`
// move. A `route` do Speed Insights (que agrupa as medições no painel) vem do
// `router.route`, já no formato `/e/[accessToken]`.
function beforeSendAnalyticsEvent<Event extends { url: string }>(
  event: Event,
): Event {
  return { ...event, url: maskAnalyticsUrl(event.url) };
}

function beforeSendSpeedInsightsEvent<
  Event extends { url: string; route?: string },
>(event: Event): Event {
  return {
    ...event,
    url: maskAnalyticsUrl(event.url),
    route: event.route ? maskAnalyticsPathname(event.route) : event.route,
  };
}

export default function App({ Component, pageProps }: AppProps) {
  const router = useRouter();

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
      <Analytics beforeSend={beforeSendAnalyticsEvent} />
      <SpeedInsights
        route={router.route}
        beforeSend={beforeSendSpeedInsightsEvent}
      />
    </>
  );
}
