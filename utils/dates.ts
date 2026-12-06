// O "hoje" do Sorteco é o de São Paulo: o servidor roda em UTC, e às 23h30 de
// 23/12 no Brasil já seria 24/12 lá. Sem isso, um evento do dia 23 viraria
// "arquivado" ainda na noite da troca.
const TIME_ZONE = "America/Sao_Paulo";

export function todayInSaoPaulo(now: Date = new Date()): string {
  // `en-CA` formata como YYYY-MM-DD.
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

// Datas no formato YYYY-MM-DD comparam certo como texto.
export function isArchived(exchangeDate: string, now: Date = new Date()) {
  return exchangeDate < todayInSaoPaulo(now);
}

export function isDecember(exchangeDate: string): boolean {
  return exchangeDate.slice(5, 7) === "12";
}

const DATE_FORMAT = /^\d{4}-\d{2}-\d{2}$/;

// Aceita só datas reais no formato do banco: "2026-02-30" não passa.
export function isValidDate(value: unknown): value is string {
  if (typeof value !== "string" || !DATE_FORMAT.test(value)) return false;

  const parsed = new Date(`${value}T00:00:00Z`);
  return (
    !Number.isNaN(parsed.getTime()) &&
    parsed.toISOString().slice(0, 10) === value
  );
}
