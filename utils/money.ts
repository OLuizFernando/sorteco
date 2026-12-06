// Valor digitado em reais, do jeito brasileiro: "50", "50,00", "1.000,50",
// "R$ 30". Ponto é milhar, vírgula é centavo. Vazio (ou sem número) vira null.
export function centsFromReais(text: string): number | null {
  const cleaned = text.replace(/[^\d.,]/g, "");
  if (!/\d/.test(cleaned)) return null;

  const [whole, fraction = ""] = cleaned.split(",");
  const reais = Number(whole.replace(/\./g, "") || "0");
  const centavos = Number(
    fraction.replace(/\D/g, "").padEnd(2, "0").slice(0, 2),
  );

  return reais * 100 + centavos;
}

// Para o campo de edição: "50" quando é inteiro, "49,90" quando tem centavos.
export function reaisFromCents(cents: number | null | undefined): string {
  if (cents === null || cents === undefined) return "";
  const reais = Math.floor(cents / 100);
  const centavos = cents % 100;
  return centavos === 0
    ? String(reais)
    : `${reais},${String(centavos).padStart(2, "0")}`;
}
