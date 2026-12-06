import { useSyncExternalStore } from "react";

function subscribe() {
  // O cookie só muda por ação desta própria tela, que navega em seguida.
  return () => {};
}

// `document.cookie` no navegador; `null` no servidor e na hidratação, para a
// tela não decidir nada antes de saber quem já entrou neste aparelho.
export function useDeviceCookie(): string | null {
  return useSyncExternalStore(
    subscribe,
    () => document.cookie,
    () => null,
  );
}

// Lembra neste aparelho que `participantId` já entrou no evento.
export function rememberOnDevice(
  eventId: string,
  participantId: string,
  read: (cookie: string, eventId: string) => string[],
  add: (ids: string[], id: string) => string[],
  serialize: (eventId: string, ids: string[]) => string,
) {
  const current = read(document.cookie, eventId);
  document.cookie = serialize(eventId, add(current, participantId));
}
