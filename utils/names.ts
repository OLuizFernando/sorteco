// Regras de nome de participante. Vive em `utils/` porque a tela do anfitrião
// usa as mesmas funções para avisar de nome repetido antes de enviar.

export const PARTICIPANT_NAME_MAX_LENGTH = 60;

export function cleanName(raw: string): string {
  return raw.replace(/\s+/g, " ").trim();
}

// A chave de unicidade: "Ána  Souza" e "ana souza" são a mesma pessoa.
export function normalizeName(raw: string): string {
  return cleanName(raw)
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();
}

// Para o aviso "o nome 'Luiz' parece já estar na lista como 'Luiz Fernando'".
export function firstNameKey(raw: string): string {
  return normalizeName(raw).split(" ")[0] ?? "";
}

// A colagem de uma lista: um nome por linha, linhas vazias ignoradas.
export function parsePastedNames(text: string): string[] {
  return text
    .split(/\r?\n/)
    .map(cleanName)
    .filter((name) => name.length > 0);
}
