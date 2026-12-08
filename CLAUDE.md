# CLAUDE.md — Sorteco (amigo secreto com perfil de interesses)

Contexto de produto e técnico do MVP. Leia por completo antes de gerar qualquer código.

## Fontes de verdade

As decisões detalhadas estão em `docs/`. Este arquivo resume o essencial e aponta para lá; em caso de divergência, **os docs valem** — e devem ser atualizados junto com qualquer mudança de regra.

- `docs/regras-de-negocio.md` — funcionamento, regras e backlog.
- `docs/identidade-visual.md` — cores, tipografia, logo, formas e tom de voz.
- `docs/arquitetura.md` — stack, organização, autenticação, modelo de dados.
- Prévias visuais (paletas, tipografia, logo): https://claude.ai/artifact/GcmzFEbdxBG9CLufnan2Yt

---

## 1. Produto em uma página

- **Sorteco** é um app web de amigo secreto. Um **anfitrião** (com conta) cria o evento, cadastra o nome de todos os participantes e compartilha **um link**.
- **Participantes não têm conta:** abrem o link, **clicam no próprio nome**, marcam um checkbox de confirmação e entram. Funciona na **base da confiança** — não há senha, PIN nem e-mail para participante.
- Cada participante monta um **perfil de interesses** a partir de um catálogo (Categoria → Subcategoria → Item), mais tamanhos e observações. Só se marca o que a pessoa **curte** (não há "não curto").
- O anfitrião **sorteia manualmente** (mínimo 3, ciclo único, sem restrições), pode **refazer** o sorteio, e acompanha **quem já revelou** o resultado. Ninguém vê o resultado completo, nem o anfitrião.
- Comunicação com os participantes é **pelo anfitrião**, com mensagens prontas e botões **WhatsApp (`wa.me`)** + **Copiar mensagem**. O único e-mail do sistema é o magic link do anfitrião.

### Regras que mais quebram se esquecidas

- O **anfitrião entra automaticamente** na lista de participantes (fixo no topo, selo "Você (anfitrião)"); avisar sobre possível nome duplicado.
- **Nomes únicos por evento** (sem maiúsculas/acentos).
- Depois do sorteio: corrigir nome é livre; adicionar/remover participante **exige refazer o sorteio**.
- Entrada do participante: **checkbox obrigatório** — em dezembro "Juro pelo Papai Noel que sou **{nome}**, e não um curioso espiando o amigo secreto dos outros."; no resto do ano "Sou **{nome}** de verdade, e não um curioso espiando o amigo secreto dos outros."
- **Abrir o link sempre cai no "quem é você?"** (não existe botão "Trocar de pessoa": ele incentivava espiar). O aparelho lembra quem já entrou: quem já entrou só confirma "Quer mesmo entrar como {nome}?"; nome novo passa pelo checkbox. **Não existe "sair deste aparelho".**
- **Link e mensagens prontas só aparecem depois do sorteio.** Não existe "gerar novo link".
- **Revelação em dois passos:** o sorteado fica atrás de "Revelar quem eu tirei".
- Interesses são editados **só pelo próprio participante** (o anfitrião não edita perfis pelo painel). O perfil **salva sozinho** a cada toque (não há botão "Salvar").
- Todos veem os perfis de todos no evento; o do sorteado aparece em destaque.
- Evento **arquivado** (modo leitura) quando `exchange_date < hoje` — calculado, sem cron.

---

## 2. Marca (resumo de `docs/identidade-visual.md`)

- Personalidade: **divertida e brincalhona, com um toque de mistério**. Nada de temática natalina na marca.
- Cores: **coral `#FF6B4A`** (destaque) + **azul-noite `#1E1B4B`** (botões principais, texto) sobre **creme `#FFF4EE`**. **Coral nunca em texto pequeno** sobre fundo claro.
- Tipografia: **Baloo 2** (títulos/logo) + **Nunito Sans** (texto/UI), via `next/font/google`.
- Logo: wordmark **`sorteco!`** em Baloo 2 800, minúsculas, `sorteco` em azul-noite e **`!` em coral**. Sem símbolo.
- Formas: cantos bem arredondados, chips em pílula, sombras suaves, sem gradientes. Alvos de toque ≥ 44px.
- Tom: leve e brincalhão, trata por "você", **sem emoji na UI**; humor em títulos/estados vazios/revelação, nunca em instruções e erros. "Psiu..." nos momentos de segredo.
- Só modo claro no MVP, mas **todas as cores como tokens** em `@theme`.
- **Ao criar ou alterar qualquer parte que o usuário final vê** (páginas, componentes, protótipos, e-mails, textos de UI), carregar antes as skills **`frontend-design:frontend-design`** e **`ui-ux-pro-max`**.

---

## 3. Arquitetura (resumo de `docs/arquitetura.md`)

Mesma arquitetura do projeto irmão **`../letterna.com.br`** (referência principal; TypeScript) e de `../estudafatec.com`. **Na dúvida sobre um padrão, abrir o Letterna e replicar** (`infra/`, `models/`, testes, scripts do `package.json`).

- **Next.js Pages Router** + `next-connect`; **TypeScript `strict`**; Node 24; Vercel.
- **Sem ORM:** `pg` puro, queries parametrizadas, migrations com `node-pg-migrate`. Neon em produção (pooled para a app, direto para migrations); Docker Compose local (Postgres + Mailcatcher).
- **MVC não co-localizado:** `models/` (negócio), `pages/api/` (controllers finos), `pages/` + `components/` (UI), `infra/`, `utils/`.
- **Rotas:** `controller.injectAnonymousOrAuthenticatedUser` → `controller.canRequest(feature)` → `controller.rateLimit(rules)` → handler → `controller.errorHandlers`. Erros tipados de `infra/errors.ts`. Toda saída passa por `authorization.filterOutput()`.
- **Auth do anfitrião (implementação própria):** sessão em cookie `httpOnly` (hash no banco, 30 dias), **Google OAuth + PKCE** (`infra/google-oauth.ts`), **magic link** (uso único, 15 min, hash sha256, página de confirmação com botão "Entrar").
- **Participante:** sem credencial; rotas autorizadas pelo `access_token` do link + id do participante. Cookie de "pessoas deste aparelho" é só UX.
- **E-mail:** `nodemailer` via SMTP (Resend em produção, Mailcatcher local).
- **Catálogo de interesses:** constante em `models/catalog.ts`, slugs estáveis, `deprecated` em vez de apagar; não vai para o banco.
- **Sorteio:** Fisher-Yates com `crypto.randomInt`, ciclo único; sortear e refazer em **transação**; o banco garante unicidade de doador/recebedor e `giver <> receiver`.
- **Testes:** **TDD**, Jest, integração contra banco real, sem mocks de banco/e-mail.
- **Segurança:** queries parametrizadas, checagem de posse (IDOR) em toda rota do anfitrião, whitelist de campos em updates, headers de segurança, nunca logar PII.

---

## 4. Fluxo de trabalho com git

- **Nunca commitar direto na `main`.** Antes de qualquer `git add`, conferir `git branch --show-current`; se for `main`, criar branch: `git switch -c <tipo>/<resumo-em-kebab>` (tipo de Conventional Commits: `feat`, `fix`, `chore`, `docs`...). Se já estiver numa branch de trabalho, seguir nela.
- **Nunca fazer `push` na `main`, nem merge local nela.** O caminho até a `main` é via pull request — é lá que a CI roda prettier, eslint, `tsc`, commitlint e os testes.
- **Push e abertura do PR são passos separados**, só quando o usuário pedir. Usar `gh pr create`; fallback: `https://github.com/OLuizFernando/sorteco/compare/<branch>?expand=1`.
- **Nunca fazer merge do PR.** Decidir mesclar é do usuário.

---

## 5. Notas finais

- Priorizar simplicidade no fluxo do participante — é o que pessoas de todas as idades vão usar, muitas vezes no celular de outra pessoa.
- Itens do backlog (`docs/regras-de-negocio.md`) **não** entram no MVP sem decisão explícita.
- Dúvidas não cobertas aqui ficam a critério de quem desenvolve, desde que respeitem as regras de negócio, a arquitetura de referência e a identidade visual.

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
