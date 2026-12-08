import { OG_COLORS, OG_SIZE } from "components/og/theme";

// O nome do evento vai até 80 caracteres e mora num bilhete de 432px de
// texto: quanto mais longo, menor a letra, para nunca passar de 4 linhas.
export function inviteNameFontSize(name: string): number {
  const length = name.trim().length;
  if (length <= 20) return 60;
  if (length <= 36) return 48;
  if (length <= 56) return 40;
  return 34;
}

// Muita gente já batiza o evento de "Amigo secreto da firma": aí o rótulo
// "Amigo secreto" em cima do nome só repete.
export function showsInviteLabel(name: string): boolean {
  return !/^amigo\s+secreto\b/i.test(name.trim());
}

type InviteCardProps = {
  eventName: string;
  // Já formatada: "20 de dezembro".
  exchangeDay: string;
};

// A prévia do link do convite (opção "Convite F" do canvas de prévias): o
// "Psiu..." em azul-noite e um bilhete creme com o nome do evento e a data.
// Só o que já está no convite: nenhum participante, nada do sorteio.
export default function InviteCard({
  eventName,
  exchangeDay,
}: InviteCardProps) {
  return (
    <div
      style={{
        ...OG_SIZE,
        display: "flex",
        alignItems: "center",
        gap: 48,
        padding: "64px 80px",
        background: OG_COLORS.navy,
        color: OG_COLORS.cream,
        fontFamily: "Nunito Sans",
      }}
    >
      <div
        style={{ flex: 1, display: "flex", flexDirection: "column", gap: 16 }}
      >
        <div
          style={{
            display: "flex",
            fontFamily: "Baloo 2",
            fontWeight: 800,
            fontSize: 150,
            lineHeight: 0.92,
            letterSpacing: -3,
          }}
        >
          Psiu<span style={{ color: OG_COLORS.coral }}>...</span>
        </div>
        <div
          style={{
            fontFamily: "Baloo 2",
            fontWeight: 700,
            fontSize: 40,
            lineHeight: 1.1,
            color: OG_COLORS.onNavyMuted,
            textWrap: "balance",
          }}
        >
          tenho um convite pra você.
        </div>
      </div>

      <div
        style={{
          width: 520,
          display: "flex",
          flexDirection: "column",
          gap: 18,
          padding: "40px 44px",
          borderRadius: 28,
          background: OG_COLORS.cream,
          color: OG_COLORS.navy,
          transform: "rotate(4deg)",
          boxShadow: "0 28px 56px rgba(0, 0, 0, 0.28)",
        }}
      >
        {showsInviteLabel(eventName) ? (
          <div
            style={{
              fontSize: 26,
              fontWeight: 700,
              color: OG_COLORS.navyMuted,
            }}
          >
            Amigo secreto
          </div>
        ) : null}
        <div
          style={{
            fontFamily: "Baloo 2",
            fontWeight: 800,
            fontSize: inviteNameFontSize(eventName),
            lineHeight: 1,
            letterSpacing: -1,
            lineClamp: 4,
          }}
        >
          {eventName}
        </div>
        <div style={{ display: "flex" }}>
          <div
            style={{
              padding: "12px 24px",
              borderRadius: 9999,
              background: OG_COLORS.coral,
              fontSize: 26,
              fontWeight: 800,
            }}
          >
            {`Troca em ${exchangeDay}`}
          </div>
        </div>
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            marginTop: 10,
            paddingTop: 20,
            borderTop: `2px dashed ${OG_COLORS.line}`,
            fontFamily: "Baloo 2",
            fontWeight: 800,
            fontSize: 40,
            lineHeight: 1,
          }}
        >
          sorteco<span style={{ color: OG_COLORS.coral }}>!</span>
        </div>
      </div>
    </div>
  );
}
