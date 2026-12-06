// O login pelo Google é uma navegação de página inteira, não um `fetch`: o
// que der errado no meio do caminho volta como um redirecionamento para o
// login, e não como um corpo JSON que uma tela leria. Então o que atravessa é
// um código curto na query string, e a frase mora aqui — um lugar só, lido
// pela rota que redireciona e pela tela que exibe.
//
// Códigos, e não a mensagem pronta na URL: uma mensagem na query string é uma
// frase que qualquer um escreve no link de outra pessoa, e ela apareceria na
// nossa tela com a nossa cara.

export const GOOGLE_OAUTH_ERROR_PARAM = "erro_google";

const MESSAGES = {
  // As credenciais não estão configuradas neste ambiente.
  indisponivel:
    "O login pelo Google não está disponível agora. Entre com o link por e-mail.",
  // A pessoa fechou a tela do Google ou recusou a permissão.
  recusado: "O acesso pelo Google não foi concluído.",
  // O cookie do handshake sumiu ou não confere: aba velha, dez minutos
  // parados, ou alguém tentando completar um fluxo que não começou aqui.
  expirado: "O login pelo Google demorou demais. Tente de novo.",
  // O Google não confirma que o endereço é de quem está entrando.
  email_nao_verificado:
    "O Google não confirmou que este e-mail é seu. Verifique o e-mail na sua conta do Google, ou entre com o link por e-mail.",
  // Qualquer outra coisa: o Google fora do ar, resposta inesperada, falha
  // nossa. A causa fica no log do servidor.
  falhou: "Não foi possível entrar com o Google. Tente de novo.",
} as const;

export type GoogleOAuthErrorCode = keyof typeof MESSAGES;

export function googleOAuthErrorMessage(code: unknown): string | null {
  if (typeof code !== "string") return null;

  return MESSAGES[code as GoogleOAuthErrorCode] ?? null;
}
