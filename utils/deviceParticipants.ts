// "Quem já entrou neste aparelho": a lista de participantes escolhidos aqui,
// por evento. É só conveniência de tela (pular o checkbox para quem já
// confirmou), não credencial: por isso não é httpOnly e a tela lê direto.

const MAX_AGE_IN_SECONDS = 400 * 24 * 60 * 60;
const MAX_IDS = 30;

function cookieName(eventId: string) {
  return `sorteco_p_${eventId}`;
}

function read(cookieHeader: string, eventId: string): string[] {
  const name = cookieName(eventId);

  for (const part of (cookieHeader ?? "").split(";")) {
    const [rawKey, ...rest] = part.trim().split("=");
    if (rawKey !== name) continue;

    try {
      return decodeURIComponent(rest.join("="))
        .split(",")
        .map((id) => id.trim())
        .filter(Boolean);
    } catch {
      return [];
    }
  }

  return [];
}

function add(current: string[], participantId: string): string[] {
  return [participantId, ...current.filter((id) => id !== participantId)].slice(
    0,
    MAX_IDS,
  );
}

function serialize(eventId: string, ids: string[]): string {
  return `${cookieName(eventId)}=${encodeURIComponent(ids.join(","))}; Path=/; Max-Age=${MAX_AGE_IN_SECONDS}; SameSite=Lax`;
}

const deviceParticipants = {
  read,
  add,
  serialize,
};

export default deviceParticipants;
