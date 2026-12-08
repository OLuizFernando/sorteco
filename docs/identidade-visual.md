# Sorteco — Identidade visual (MVP)

Prévias de referência (canvas): https://claude.ai/artifact/GcmzFEbdxBG9CLufnan2Yt

## Personalidade

**Divertido e brincalhão, com um toque de mistério.** Nada de temática natalina: a marca funciona o ano todo.

**Slogan:** "Amigo secreto com dicas de presente." Fala do que só o Sorteco tem, o perfil de interesses (o antigo "sem papelzinho" servia para qualquer sorteador).

## Cores

Paleta "Coral + Azul-noite". Todas as cores vivem em tokens (variáveis CSS / tema do Tailwind) desde o início.

| Token          | Hex       | Uso                                                          |
| -------------- | --------- | ------------------------------------------------------------ |
| `coral`        | `#FF6B4A` | Destaques, badges, exclamação do logo, superfícies de ênfase |
| `coral-strong` | `#E8553A` | Texto grande em coral sobre fundo claro                      |
| `coral-soft`   | `#FFE1D7` | Fundo de chips                                               |
| `coral-ink`    | `#8A2A15` | Texto sobre `coral-soft`                                     |
| `navy`         | `#1E1B4B` | Botões principais, texto principal, logo                     |
| `navy-muted`   | `#55527A` | Texto secundário                                             |
| `cream`        | `#FFF4EE` | Fundo da aplicação; texto sobre `navy`                       |
| `white`        | `#FFFFFF` | Cartões                                                      |
| `line`         | `#F1D9CD` | Divisórias e contornos decorativos                           |
| `field-line`   | `#9E8A96` | Contorno de campo de formulário (3:1 sobre o branco)         |

Regras:

- **Coral não é usado em texto pequeno** sobre fundo claro (contraste insuficiente). Coral = fundos, chips, ícones e textos grandes.
- Botões principais: fundo `navy`, texto branco.
- Contraste mínimo de 4.5:1 para texto (3:1 para texto ≥ 24px).
- Campo de formulário usa `field-line`, nunca `line`: com a borda clara demais, um campo vazio (como o de data no Chrome do Android) some da tela.
- Tudo que se clica mostra o cursor de mãozinha.

## Tipografia

- **Títulos e logo:** Baloo 2 (600–800).
- **Texto e interface:** Nunito Sans (400–800).
- Ambas pelo Google Fonts (via `next/font`).

## Logo

- **Somente o nome escrito, sem símbolo:** `sorteco!` em Baloo 2 ExtraBold (800), minúsculas.
- Cores: `sorteco` em `navy`, `!` em `coral`.
- Sobre fundo `navy`: `sorteco` em `cream`, `!` em `coral`.
- **Favicon / ícone do app:** "s!" em `navy` com `!` em `coral`, sobre quadrado `cream` arredondado. Em 16 px, apenas o "s".

## Formas

- Cantos generosamente arredondados: cartões 20–28px, botões 12–14px, chips totalmente arredondados (pílula).
- Sombras suaves e quentes; sem gradientes.
- Alvos de toque ≥ 44px.

## Tom de voz

**Leve e brincalhão.**

- Trata o usuário por **"você"**.
- **Sem emoji** nos textos da interface.
- Humor nos títulos, estados vazios e momentos especiais (revelação). Botões, instruções e erros são **claros acima de tudo**.
- "Psiu..." é a marca registrada dos momentos de segredo.

Exemplos:

| Situação                | Texto                                                        |
| ----------------------- | ------------------------------------------------------------ |
| Botão de sortear        | "Sortear agora!"                                             |
| Sorteio feito           | "Psiu... já sabe quem você tirou?"                           |
| Sorteado sem interesses | "A Ana ainda não contou do que gosta. Hora de ser criativo!" |

## Prévia do link (Open Graph)

Canvas com as opções: https://claude.ai/artifact/7UkFHHVzqwkARoKW7qHuAh (escolhidas: "Site B" e "Convite F"). Ambas 1200×630, desenhadas em `components/og/`.

- **Site (`sorteco.com.br`):** fundo `navy`, logo, slogan e "Cada um conta do que gosta.", com uma pilha inclinada de chips de interesse.
- **Convite (`/e/...`):** fundo `navy`, "Psiu... tenho um convite pra você." e um bilhete `cream` inclinado com o nome do evento, a data da troca ("Troca em 20 de dezembro") e o logo no rodapé, depois de um picote tracejado. A letra do nome diminui conforme o tamanho; o rótulo "Amigo secreto" some quando o nome já começa assim. Nunca mostra participantes nem nada do sorteio.

## Modo escuro

Fora do MVP. Com as cores em tokens, entra depois com fundo `navy`, texto `cream` e `coral` como destaque.

## Backlog

- Modo escuro.
- Mascote: macaco "Sorteco" em SVG flat, pose principal "psiu" (ver `regras-de-negocio.md`).
