// Para onde voltar depois de entrar. Quem abre o link de um evento sem sessão
// é mandado para o login; sem isso, cairia na lista de eventos e teria de
// achar o caminho de novo.
//
// Só caminhos do próprio site: `//outro.site` e `/\outro.site` são lidos pelo
// navegador como outro domínio, e virariam um redirecionamento aberto.
export function loginPathFor(returnTo: string) {
  return `/entrar?next=${encodeURIComponent(returnTo)}`;
}

// Caractere de controle ou barra invertida em qualquer ponto. O navegador
// apaga tab e quebra de linha da URL antes de lê-la, então `/\t/outro.site`
// chega a ele como `//outro.site`; e trata `\` como `/`. Nenhum caminho nosso
// precisa de nenhum dos dois.
function hasUnsafeCharacter(path: string) {
  return [...path].some((character) => {
    const code = character.charCodeAt(0);
    return code < 0x20 || code === 0x7f || character === "\\";
  });
}

// Origem de mentira só para resolver o caminho: se o resultado sair dela, o
// caminho apontava para outro site.
const PROBE_ORIGIN = "https://sorteco.invalid";

export function safeReturnPath(next: unknown): string {
  if (
    typeof next !== "string" ||
    !next.startsWith("/") ||
    next.startsWith("//") ||
    hasUnsafeCharacter(next)
  ) {
    return "/eventos";
  }

  try {
    if (new URL(next, PROBE_ORIGIN).origin !== PROBE_ORIGIN) {
      return "/eventos";
    }
  } catch {
    return "/eventos";
  }

  return next;
}
