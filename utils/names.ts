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

// Partículas que não contam como nome: "Maria da Silva" é "Maria Silva".
const CONNECTIVES = new Set(["da", "das", "de", "do", "dos", "e"]);

// O nome que vem do Google costuma ser o completo, de documento. Na lista da
// turma, dois nomes bastam para reconhecer: "Luiz Fernando de Matos Carvalho"
// vira "Luiz Fernando".
export function shortName(raw: string): string {
  const words = cleanName(raw).split(" ");
  const names = words.filter((word) => !CONNECTIVES.has(word.toLowerCase()));
  if (names.length === 0) return cleanName(raw);
  return names.slice(0, 2).join(" ");
}

// Tratamentos que vêm antes do nome na lista da família: sozinhos não dizem
// quem é ("Entrar como Vó"), então ficam junto do nome seguinte.
const TITLES = new Set([
  "vo",
  "vovo",
  "tia",
  "tio",
  "dona",
  "seu",
  "prima",
  "primo",
  "madrinha",
  "padrinho",
]);

// Como a tela chama a pessoa em frases curtas ("O perfil de Ana", "Entrar
// como Ana"): o primeiro nome, ou o tratamento com o nome ("Vó Lurdes").
export function callName(raw: string): string {
  const words = cleanName(raw).split(" ");
  const first = normalizeName(words[0] ?? "");
  if (TITLES.has(first) && words.length > 1) return words.slice(0, 2).join(" ");
  return words[0] ?? "";
}
