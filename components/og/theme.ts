import { readFileSync } from "node:fs";
import { join } from "node:path";

// As imagens de prévia do link (Open Graph) são desenhadas pelo Satori, que
// não lê o CSS do app: as cores e as fontes da marca vêm daqui. Os valores são
// os mesmos do `@theme` em `styles/globals.css`.
export const OG_COLORS = {
  coral: "#FF6B4A",
  navy: "#1E1B4B",
  navyMuted: "#55527A",
  // Texto secundário sobre o azul-noite: o `navy-muted` some no fundo escuro.
  onNavyMuted: "#D9D6F2",
  cream: "#FFF4EE",
  line: "#F1D9CD",
};

export const OG_SIZE = { width: 1200, height: 630 };

// O Satori só lê TTF/OTF/WOFF, e o `next/font` entrega WOFF2: por isso as
// fontes da marca também ficam em `assets/fonts` (licença OFL, ao lado).
// Lidas uma vez, quando o módulo carrega.
function font(file: string) {
  return readFileSync(join(process.cwd(), "assets", "fonts", file));
}

export const OG_FONTS = [
  { name: "Baloo 2", data: font("Baloo2-Bold.ttf"), weight: 700 as const },
  { name: "Baloo 2", data: font("Baloo2-ExtraBold.ttf"), weight: 800 as const },
  {
    name: "Nunito Sans",
    data: font("NunitoSans-Bold.ttf"),
    weight: 700 as const,
  },
  {
    name: "Nunito Sans",
    data: font("NunitoSans-ExtraBold.ttf"),
    weight: 800 as const,
  },
].map((item) => ({ ...item, style: "normal" as const }));
