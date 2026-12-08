// "sábado, 20 de dezembro de 2026". A data é só o dia (YYYY-MM-DD), então é
// lida em UTC para o fuso do servidor não empurrar para o dia anterior.
export function formatExchangeDate(exchangeDate: string): string {
  return new Intl.DateTimeFormat("pt-BR", {
    timeZone: "UTC",
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(`${exchangeDate}T12:00:00Z`));
}

// "20 de dezembro": a data da troca na imagem de prévia do convite, onde o ano
// só ocupa espaço.
export function formatDayMonth(exchangeDate: string): string {
  return new Intl.DateTimeFormat("pt-BR", {
    timeZone: "UTC",
    day: "numeric",
    month: "long",
  }).format(new Date(`${exchangeDate}T12:00:00Z`));
}

export function formatShortDate(exchangeDate: string): string {
  return new Intl.DateTimeFormat("pt-BR", {
    timeZone: "UTC",
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(`${exchangeDate}T12:00:00Z`));
}

export function formatBudget(
  minCents: number | null,
  maxCents: number | null,
): string | null {
  const brl = (cents: number) =>
    new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
      maximumFractionDigits: cents % 100 === 0 ? 0 : 2,
    }).format(cents / 100);

  if (minCents !== null && maxCents !== null) {
    return minCents === maxCents
      ? brl(minCents)
      : `de ${brl(minCents)} a ${brl(maxCents)}`;
  }
  if (maxCents !== null) return `até ${brl(maxCents)}`;
  if (minCents !== null) return `a partir de ${brl(minCents)}`;
  return null;
}
