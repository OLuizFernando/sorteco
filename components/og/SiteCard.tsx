import { OG_COLORS, OG_SIZE } from "components/og/theme";

// Interesses de exemplo, como chips do perfil: mostram o diferencial sem
// precisar ler. Os em coral só dão ritmo à pilha.
const CHIPS = [
  { label: "Livros", coral: false },
  { label: "Café especial", coral: true },
  { label: "Camiseta M", coral: false },
  { label: "Plantas", coral: false },
  { label: "Jogos de tabuleiro", coral: false },
  { label: "Chocolate", coral: true },
];

// A prévia do link do site (opção "Site B" do canvas de prévias).
export default function SiteCard() {
  return (
    <div
      style={{
        ...OG_SIZE,
        display: "flex",
        alignItems: "center",
        gap: 48,
        padding: "72px 80px",
        background: OG_COLORS.navy,
        color: OG_COLORS.cream,
        fontFamily: "Nunito Sans",
      }}
    >
      <div
        style={{ flex: 1, display: "flex", flexDirection: "column", gap: 24 }}
      >
        <div
          style={{
            display: "flex",
            fontFamily: "Baloo 2",
            fontWeight: 800,
            fontSize: 72,
            lineHeight: 1,
            letterSpacing: -1,
          }}
        >
          sorteco<span style={{ color: OG_COLORS.coral }}>!</span>
        </div>
        <div
          style={{
            fontFamily: "Baloo 2",
            fontWeight: 800,
            fontSize: 68,
            lineHeight: 1,
            letterSpacing: -1,
          }}
        >
          Amigo secreto com dicas de presente.
        </div>
        <div
          style={{
            fontSize: 28,
            fontWeight: 700,
            lineHeight: 1.35,
            color: OG_COLORS.onNavyMuted,
          }}
        >
          Cada um conta do que gosta.
        </div>
      </div>

      <div
        style={{
          width: 400,
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          gap: 14,
          transform: "rotate(-6deg)",
        }}
      >
        {CHIPS.map(({ label, coral }) => (
          <div
            key={label}
            style={{
              padding: "14px 26px",
              borderRadius: 9999,
              background: coral ? OG_COLORS.coral : OG_COLORS.cream,
              color: OG_COLORS.navy,
              fontSize: 28,
              fontWeight: 800,
            }}
          >
            {label}
          </div>
        ))}
      </div>
    </div>
  );
}
