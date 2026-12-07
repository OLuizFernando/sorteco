// Quem responde pelo serviço, em um lugar só. As duas páginas legais e os
// rodapés leem daqui, então a identificação nunca fica divergente.
//
// É o que a LGPD pede para o controlador ser identificável e alcançável
// (art. 5º, VI e art. 9º): um responsável com nome e um canal de contato que
// funciona. Operando como pessoa física, o próprio controlador acumula a função
// de encarregado (art. 41), e o que precisa existir é o canal publicado.
//
// O endereço só recebe porque o roteamento de e-mail da Cloudflare o encaminha
// para uma caixa de verdade (ver docs/deploy.md). A Resend só envia.

export const LEGAL_ENTITY = {
  name: "Luiz Fernando de Matos Carvalho",
  email: "contato@sorteco.com.br",
} as const;

// A data da última alteração das páginas legais, em YYYY-MM-DD. Muda à mão
// quando o texto mudar: é ela que diz ao titular se o que leu ainda vale.
export const LEGAL_LAST_UPDATED = "2026-12-07";
