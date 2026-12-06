# Sorteco MVP Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Entregar o MVP do Sorteco: anfitrião (com conta) cria evento, cadastra nomes e sorteia; participantes (sem conta) entram pelo link, escolhem o nome, montam o perfil de interesses e revelam quem tiraram.

**Architecture:** Next.js Pages Router + `next-connect`, TypeScript strict, `pg` puro com `node-pg-migrate`, auth própria do anfitrião (sessão em cookie, Google OAuth PKCE, magic link), participante autorizado pelo `access_token` do link. Réplica da arquitetura de `../letterna.com.br` — quando um passo diz "copiar do Letterna", abrir o arquivo lá, copiar e remover o que é específico daquele produto (pagamento, fotos, guestbook, senha).

**Tech Stack:** Next.js 16 (mesma versão do Letterna), React 19, TypeScript 5.9, Node 24, PostgreSQL 16 (Docker local / Neon em produção), node-pg-migrate 9, nodemailer (Mailcatcher local / Resend), Tailwind CSS v4, Jest 30, husky + commitlint.

**Spec:** `CLAUDE.md`, `docs/regras-de-negocio.md`, `docs/arquitetura.md`, `docs/identidade-visual.md`, `models/catalog.ts` (já existe, gerado e aprovado).

## Global Constraints

- **Git:** nunca commitar na `main`. Todo o plano roda na branch `feat/mvp` (criada na Task 1). Push e PR só quando o usuário pedir; nunca fazer merge.
- **Commits:** Conventional Commits (commitlint ativo a partir da Task 1).
- **UI:** antes de qualquer task que toque `pages/` (exceto `pages/api/`), `components/` ou `styles/`, carregar as skills `frontend-design:frontend-design` e `ui-ux-pro-max`.
- **Next.js:** ler o guia relevante em `node_modules/next/dist/docs/` antes de escrever código Next (a versão tem mudanças).
- **Sem ORM**, queries parametrizadas (`$n`), nunca concatenar input em SQL.
- **Erros** sempre via `infra/errors.ts`; **toda saída de API** por `authorization.filterOutput()`; **nunca logar PII** (e-mail, nomes de participantes).
- **Cores (tokens):** `coral #FF6B4A`, `coral-strong #E8553A`, `coral-soft #FFE1D7`, `coral-ink #8A2A15`, `navy #1E1B4B`, `navy-muted #55527A`, `cream #FFF4EE`, `white #FFFFFF`. Coral nunca em texto pequeno sobre fundo claro. Botão primário: fundo `navy`, texto branco.
- **Fontes:** Baloo 2 (títulos/logo) + Nunito Sans (texto) via `next/font/google`.
- **Logo:** `sorteco` em `navy` + `!` em `coral`, Baloo 2 800, minúsculas. Sobre `navy`: `sorteco` em `cream`.
- **Tom:** "você", sem emoji na UI, botões/erros claros, humor só em títulos/vazios/revelação.
- **Datas:** `exchange_date` é `date` devolvido como string `YYYY-MM-DD` (type parser do Letterna). "Hoje" é sempre calculado no fuso `America/Sao_Paulo`.
- **Mínimo de participantes para sortear:** 3.
- **Tamanho de "+ Outro":** até 40 caracteres; até 5 por `(participant_id, parent_slug)`; `parent_slug = 'outros'` é a área geral da busca.
- **Nome de participante:** 1–60 caracteres após `trim` e colapso de espaços; único por evento comparando `lower(unaccent(nome))`.

## Review Focus

1. **Duplo clique em "Sortear agora!"** (duas requisições simultâneas) — esperado: um sorteio só; a segunda recebe 409. → teste na Task 9.
2. **Link antigo depois de "gerar novo link"** — esperado: o token antigo responde 404 com mensagem amigável, nunca dados do evento. → teste na Task 8 e Task 10.
3. **Refazer o sorteio depois que alguém já revelou** — esperado: o resultado antigo some, `revealed_at` volta a nulo, "quem já viu" zera. → teste na Task 9.
4. **Lista colada com linhas em branco, espaços e duplicatas na própria colagem** ("Ana", " ana ", "Ána") — esperado: brancos ignorados, nome normalizado, duplicata rejeitada com a lista dos nomes conflitantes, nada é gravado parcialmente. → teste na Task 8.
5. **Virada do dia/fuso** — evento com troca "hoje" em São Paulo não pode aparecer arquivado às 22h de Brasília (já é amanhã em UTC); regra de dezembro usa o mês de `exchange_date`, não a data atual. → testes unitários na Task 7 e Task 12.

---

## File Structure

```text
infra/
  compose.yaml            Postgres 16 + Mailcatcher (projeto "sorteco")
  postgres.ts             copiado do Letterna (query, getDb, isUniqueViolation) + withTransaction
  errors.ts               copiado do Letterna
  webserver.ts            copiado do Letterna
  email.ts                copiado do Letterna; wordmarkHtml() do Sorteco
  controller.ts           copiado do Letterna, sem activation/foto/cron
  google-oauth.ts         copiado do Letterna sem mudanças de lógica
  migrations/             node-pg-migrate (.ts)
  scripts/wait-for-postgres.js
models/
  catalog.ts              (existe) árvore do catálogo
  catalogIndex.ts         lookup por caminho de slug, validação, labels
  authorization.ts        features + filterOutput
  user.ts                 usuários sem senha
  session.ts              copiado do Letterna
  rateLimit.ts            copiado do Letterna
  loginToken.ts           magic link
  googleSignIn.ts         adaptado do Letterna (sem senha)
  event.ts                eventos do anfitrião
  participant.ts          cadastro de nomes pelo anfitrião
  draw.ts                 sortear, refazer, revelar, status
  profile.ts              perfil de interesses do participante
  publicEvent.ts          visão do evento pelo link
utils/
  names.ts                normalizeName, firstNameKey, parsePastedNames
  dates.ts                todayInSaoPaulo, isArchived, isDecember
  drawCycle.ts            Fisher-Yates + ciclo único (puro)
  confirmationText.ts     texto do checkbox
  shareMessages.ts        mensagens prontas + link wa.me
  deviceParticipants.ts   memória "pessoas deste aparelho" (cookie)
pages/api/...             controllers (ver cada task)
pages/, components/, styles/globals.css   UI (Tasks 13–16)
tests/orchestrator.ts, tests/integration/**, tests/unit/**
```

---

### Task 1: Base do projeto, infra e `/api/status`

**Files:**

- Create: `package.json`, `tsconfig.json`, `next.config.ts`, `jest.config.js`, `eslint.config.mjs`, `.prettierignore`, `.editorconfig`, `.nvmrc` (`24`), `commitlint.config.js`, `.husky/commit-msg`, `.gitignore`, `.env.development`, `.env.example`, `infra/compose.yaml`, `infra/postgres.ts`, `infra/errors.ts`, `infra/webserver.ts`, `infra/scripts/wait-for-postgres.js`, `models/migrator.ts`, `pages/api/status/index.ts`, `tests/orchestrator.ts`, `.github/workflows/linting.yaml`, `.github/workflows/tests.yaml`
- Test: `tests/integration/api/status/get.test.ts`

**Interfaces:**

- Produces: `postgres.query(q)`, `postgres.getDb({ pooled })`, `postgres.isUniqueViolation(err)`, **novo** `postgres.withTransaction<T>(fn: (client: Client) => Promise<T>): Promise<T>` (BEGIN/COMMIT/ROLLBACK num único client, erros embrulhados em `ServiceError` exceto `ValidationError`/`NotFoundError`/`ConflictError` que passam intactos); erros `ValidationError`, `NotFoundError`, `UnauthorizedError`, `ForbiddenError`, `MethodNotAllowedError`, `ServiceError`, `InternalServerError` + **novo** `ConflictError` (409); `orchestrator.waitForAllServices()`, `clearDatabase()`, `runPendingMigrations()`, `headersFromUniqueIp()`.

- [ ] **Step 1:** `git switch -c feat/mvp` e commitar os docs já existentes (`CLAUDE.md`, `docs/`, `models/catalog.ts`) com `docs: definições do MVP`.
- [ ] **Step 2:** Copiar do Letterna `package.json` (renomear para `sorteco`; remover deps de AWS, archiver, mercadopago, qrcode, react-easy-crop, bcryptjs, zxcvbn, jszip, jsqr, pngjs e o script `cupom:criar`; manter versões fixas), `tsconfig.json`, `jest.config.js` (sem a lista do archiver), `eslint.config.mjs`, `commitlint.config.js`, `.husky/`, `.prettierignore`, `.editorconfig`, workflows (remover etapas de MinIO/Mercado Pago). `npm install`.
- [ ] **Step 3:** `infra/compose.yaml` com `name: sorteco`, serviços `postgres` (`postgres-sorteco-dev`, `postgres:16.0-alpine3.18`, porta `5432`) e `mailcatcher` (`1025`/`1080`). `.env.development` com as mesmas chaves do Letterna (`POSTGRES_*`, `POSTGRES_HOST_UNPOOLED`, `EMAIL_SMTP_*`, `EMAIL_HTTP_*`, `WEBSERVER_*`), sem S3/pagamento. Migration inicial `create-extensions` com `CREATE EXTENSION IF NOT EXISTS unaccent`.
- [ ] **Step 4:** Copiar do Letterna `infra/postgres.ts`, `infra/errors.ts`, `infra/webserver.ts`, `models/migrator.ts`, `infra/scripts/wait-for-postgres.js`, `pages/api/status/index.ts` e o teste `tests/integration/api/status/get.test.ts` (apenas o bloco "Anonymous user" por enquanto), `tests/orchestrator.ts` (só as funções listadas em Produces). Adicionar `ConflictError` e `withTransaction`.
- [ ] **Step 5:** `npm test -- tests/integration/api/status` → PASS. `npm run lint:types:check` e `npm run lint:eslint:check` → sem erros.
- [ ] **Step 6:** Commit `chore: base do projeto no padrão do letterna`.

---

### Task 2: Usuários, sessões, rate limit, autorização e controller

**Files:**

- Create: `infra/migrations/*_create-users.ts`, `*_create-sessions.ts`, `*_create-rate-limits.ts`, `models/user.ts`, `models/session.ts`, `models/rateLimit.ts`, `models/authorization.ts`, `infra/controller.ts`, `pages/api/user/index.ts`, `pages/api/sessions/index.ts`
- Test: `tests/integration/api/user/get.test.ts`, `tests/integration/api/sessions/delete.test.ts`

**Interfaces:**

- Consumes: Task 1.
- Produces:
  - `users(id uuid pk default gen_random_uuid(), email varchar(254) unique not null, name varchar(100) null, google_sub text unique null, features text[] not null, created_at, updated_at)`. `name` nulo = ainda não passou pelo "como você se chama?".
  - `user.createWithEmail(email: string): Promise<User>`, `user.findOneById(id)`, `user.findOneByEmailOrNull(email)`, `user.findOneByGoogleSub(sub)`, `user.linkGoogleSub(id, sub)`, `user.updateName(id, name)`. Type `User = { id; email; name: string | null; google_sub: string | null; features: Feature[]; created_at; updated_at }`.
  - `session.*` igual ao Letterna (`create`, `findOneValidByToken`, `renewById`, `expireById`). `rateLimit.*` igual ao Letterna.
  - `authorization.can(actor, feature)`, `authorization.filterOutput(actor, feature, resource)`. Features: `ANONYMOUS_FEATURES = ["read:status", "create:login_token", "create:session", "read:event:public", "update:participant_profile:public", "create:reveal:public"]`; `DEFAULT_USER_FEATURES = [...ANONYMOUS_FEATURES, "read:user:self", "update:user:self", "delete:session", "create:event", "read:event:self", "update:event:self", "delete:event:self", "manage:participants", "manage:draw"]`.
  - `controller` com `errorHandlers`, `setSessionCookie`, `clearSessionCookie`, `setOAuthHandshakeCookie`, `readOAuthHandshakeCookie`, `clearOAuthHandshakeCookie`, `injectAnonymousOrAuthenticatedUser`, `canRequest(feature)`, `rateLimit(rules)`, `getClientIp`. Tratar `ConflictError` → 409.
  - `orchestrator.createUserWithSession({ email?, name? }): Promise<{ user: User; cookie: string }>`.

- [ ] **Step 1:** Escrever os testes: `GET /api/user` anônimo → 403 com `ForbiddenError`; com sessão → 200 `{ id, email, name, created_at, updated_at }` sem `features` nem `google_sub`; sessão expirada → 401 e `Set-Cookie` limpando `session_id`. `DELETE /api/sessions` → 200, cookie limpo, sessão expirada no banco.
- [ ] **Step 2:** Rodar → FAIL (rotas inexistentes).
- [ ] **Step 3:** Migrations + copiar/adaptar do Letterna `models/session.ts`, `models/rateLimit.ts`, `models/authorization.ts` (lista de features acima; `filterOutput` cobrindo `read:user:self`), `models/user.ts` (sem senha/ativação), `infra/controller.ts` (remover activation binding, `readPhotoBody`, `cronOnly`, `rateLimitServerSideProps` se não usado). Rotas `pages/api/user/index.ts` (GET) e `pages/api/sessions/index.ts` (DELETE).
- [ ] **Step 4:** Rodar → PASS.
- [ ] **Step 5:** Commit `feat: usuários, sessões e autorização do anfitrião`.

---

### Task 3: Magic link do anfitrião

**Files:**

- Create: `infra/migrations/*_create-login-tokens.ts`, `infra/email.ts`, `models/loginToken.ts`, `pages/api/login-tokens/index.ts`, `pages/api/sessions/magic-link.ts`
- Test: `tests/integration/api/login-tokens/post.test.ts`, `tests/integration/api/sessions/magic-link.test.ts`

**Interfaces:**

- Consumes: Task 2 (`user`, `session`, `controller`, `rateLimit`).
- Produces:
  - `login_tokens(id uuid pk, email varchar(254) not null, token_hash text unique not null, expires_at timestamptz not null, used_at timestamptz null, created_at)`.
  - `loginToken.create(email): Promise<{ token: string }>` (32 bytes `base64url`, guarda sha256, expira em **15 min**); `loginToken.consume(token): Promise<{ email: string }>` (atômico: `UPDATE ... SET used_at = now() WHERE token_hash = $1 AND used_at IS NULL AND expires_at > now() RETURNING email`; nada atualizado → `UnauthorizedError` "Este link expirou ou já foi usado.").
  - `POST /api/login-tokens { email }` → sempre **202** `{}` (mesmo se e-mail novo — sem enumeração), envia e-mail com link `${webserver.origin}/entrar/confirmar?token=<token>`. Rate limit: por IP 10/15min, por e-mail hasheado 3/15min.
  - `POST /api/sessions/magic-link { token }` → consome; cria usuário se não existe (`user.createWithEmail`); cria sessão; seta cookie; 201 `{ needs_name: boolean }`.
  - `email.wordmarkHtml()` → `sorteco<span style="color:#FF6B4A">!</span>` em Baloo/fallback sans, cor `#1E1B4B`.

- [ ] **Step 1:** Testes: pedido com e-mail válido → 202 e um e-mail no Mailcatcher para o endereço, contendo o link com token; e-mail inválido → 400; 4º pedido para o mesmo e-mail em 15 min → 429; consumir token válido → 201, cookie `session_id`, `needs_name: true` para conta nova e `false` para conta com nome; consumir de novo → 401; token expirado (ajustar `expires_at` no banco) → 401; dois consumos simultâneos do mesmo token → exatamente um 201.
- [ ] **Step 2:** Rodar → FAIL.
- [ ] **Step 3:** Implementar. Assunto do e-mail: `Seu link para entrar no Sorteco`. Corpo texto: `Psiu! Aqui está o seu link para entrar no Sorteco:\n\n<link>\n\nEle vale por 15 minutos e só funciona uma vez. Se não foi você que pediu, é só ignorar este e-mail.`
- [ ] **Step 4:** Rodar → PASS.
- [ ] **Step 5:** Commit `feat: login do anfitrião por magic link`.

---

### Task 4: Login com Google

**Files:**

- Create: `infra/google-oauth.ts`, `models/googleSignIn.ts`, `pages/api/oauth/google/index.ts`, `pages/api/oauth/google/callback.ts`
- Test: `tests/integration/api/oauth/google.test.ts`

**Interfaces:**

- Consumes: Task 2/3.
- Produces: `googleSignIn.signIn(profile: GoogleProfile): Promise<User>` — conta por `google_sub`; senão por e-mail verificado (liga o `google_sub`); senão cria com `name` do Google. Rotas iguais às do Letterna (`GET /api/oauth/google?return=/eventos` → 302 para o Google; callback → sessão + 302 para `returnPath`, ou `/boas-vindas` se `name` nulo).

- [ ] **Step 1:** Copiar do Letterna os testes de OAuth que cobrem: redirect com `state`/PKCE, `state` divergente → erro, e-mail não verificado → erro, ligação a conta existente por e-mail, criação de conta nova. Adaptar nomes de rota/destino.
- [ ] **Step 2:** Rodar → FAIL.
- [ ] **Step 3:** Copiar `infra/google-oauth.ts` sem mudanças de lógica e adaptar `models/googleSignIn.ts` (sem `discardContestedPassword` nem ativação).
- [ ] **Step 4:** Rodar → PASS.
- [ ] **Step 5:** Commit `feat: login do anfitrião com Google`.

---

### Task 5: Nome do anfitrião

**Files:**

- Modify: `pages/api/user/index.ts`
- Test: `tests/integration/api/user/patch.test.ts`

**Interfaces:**

- Produces: `PATCH /api/user { name }` → 200 com o usuário filtrado. Só aceita `name` (whitelist). `name` = 1–100 caracteres após trim.

- [ ] **Step 1:** Testes: anônimo → 403; nome válido → 200 e `name` gravado; campo extra (`email`) é ignorado; nome vazio/101 caracteres → 400.
- [ ] **Step 2:** Rodar → FAIL. **Step 3:** Implementar com `user.updateName`. **Step 4:** Rodar → PASS.
- [ ] **Step 5:** Commit `feat: nome do anfitrião`.

---

### Task 6: Catálogo — índice e validação

**Files:**

- Create: `models/catalogIndex.ts`
- Test: `tests/unit/catalogIndex.test.ts`

**Interfaces:**

- Consumes: `models/catalog.ts` (`catalog`, `CatalogNode`).
- Produces: `catalogIndex.find(path: string): { node: CatalogNode; labels: string[] } | null`; `catalogIndex.isSelectable(path): boolean` (existe e nem ele nem um ancestral é `deprecated`); `catalogIndex.isValidCustomParent(path): boolean` (categoria ou subcategoria existente, ou `"outros"`); `catalogIndex.displayLabel(path): string` (`"Esportes e movimento"` para categoria, `"Corrida"` para subcategoria, `"Corrida: Tênis de corrida"` para item).

- [ ] **Step 1:** Testes: todos os caminhos do catálogo são únicos e casam `/^[a-z0-9-]+(\.[a-z0-9-]+){0,2}$/`; `find("esportes.corrida.tenis-de-corrida")` devolve labels `["Esportes e movimento","Corrida","Tênis de corrida"]`; `find("esportes.nao-existe")` → `null`; profundidade máxima 3; `isValidCustomParent("outros") === true`; `isValidCustomParent("esportes.corrida.tenis-de-corrida") === false` (item não recebe "Outro"); nó `deprecated` (catálogo de teste injetado) não é selecionável.
- [ ] **Step 2:** Rodar → FAIL. **Step 3:** Implementar (índice `Map` construído uma vez; aceitar catálogo opcional por parâmetro para o teste). **Step 4:** Rodar → PASS.
- [ ] **Step 5:** Commit `feat: índice do catálogo de interesses`.

---

### Task 7: Eventos do anfitrião

**Files:**

- Create: `infra/migrations/*_create-events.ts`, `utils/dates.ts`, `models/event.ts`, `pages/api/events/index.ts`, `pages/api/events/[eventId]/index.ts`, `pages/api/events/[eventId]/access-token.ts`
- Test: `tests/unit/dates.test.ts`, `tests/integration/api/events/post.test.ts`, `get.test.ts`, `[eventId]/patch.test.ts`, `[eventId]/delete.test.ts`, `[eventId]/access-token.test.ts`

**Interfaces:**

- Consumes: Task 2.
- Produces:
  - `events(id uuid pk, owner_user_id uuid not null references users on delete cascade, name varchar(80) not null, exchange_date date not null, budget_min_cents int null check >= 0, budget_max_cents int null check (budget_max_cents is null or budget_min_cents is null or budget_max_cents >= budget_min_cents), location varchar(200) null, description varchar(1000) null, access_token text unique not null, drawn_at timestamptz null, created_at, updated_at)`.
  - `utils/dates.ts`: `todayInSaoPaulo(now?: Date): string` (`YYYY-MM-DD`); `isArchived(exchangeDate: string, now?: Date): boolean` (`exchangeDate < todayInSaoPaulo(now)`); `isDecember(exchangeDate: string): boolean`.
  - `event.create(ownerUserId, input)` — **na mesma transação** cria o evento e o participante anfitrião (`participants` vem na Task 8; até lá, o teste da Task 7 só confere o evento — a Task 8 acrescenta a asserção do anfitrião). `access_token` = 24 bytes `base64url`.
  - `event.listByOwner(userId): Promise<EventSummary[]>` com `archived` calculado e `participants_count`; `event.findOwnedOrThrow(eventId, userId)` (`NotFoundError` também quando é de outro dono — não vazar existência); `event.update(eventId, userId, input)` (whitelist: `name, exchange_date, budget_min_cents, budget_max_cents, location, description`; evento arquivado → `ValidationError`); `event.remove(eventId, userId)`; `event.rotateAccessToken(eventId, userId): Promise<string>`.
  - Rotas: `POST/GET /api/events`, `GET/PATCH/DELETE /api/events/[eventId]`, `POST /api/events/[eventId]/access-token`. Saída inclui `access_token` só para o dono.

- [ ] **Step 1:** Testes unitários de `dates`: `todayInSaoPaulo(new Date("2026-12-24T02:30:00Z")) === "2026-12-23"`; `isArchived("2026-12-23", new Date("2026-12-24T02:30:00Z")) === false`; `isArchived("2026-12-22", mesma data) === true`; `isDecember("2026-12-01") === true`, `isDecember("2026-11-30") === false`.
- [ ] **Step 2:** Testes de integração: criar com nome+data → 201; sem data → 400; `budget_max < budget_min` → 400; listar só os próprios eventos; GET de evento de outro usuário → 404; PATCH com campo extra `drawn_at` é ignorado; PATCH em evento arquivado → 400; DELETE → 200 e some da lista; rotacionar token → 200 com token diferente do anterior; anônimo em todas → 403.
- [ ] **Step 3:** Rodar → FAIL. **Step 4:** Implementar. **Step 5:** Rodar → PASS.
- [ ] **Step 6:** Commit `feat: eventos do anfitrião`.

---

### Task 8: Participantes cadastrados pelo anfitrião

**Files:**

- Create: `infra/migrations/*_create-participants.ts`, `utils/names.ts`, `models/participant.ts`, `pages/api/events/[eventId]/participants/index.ts`, `pages/api/events/[eventId]/participants/[participantId].ts`
- Modify: `models/event.ts` (criar anfitrião na transação de `create`)
- Test: `tests/unit/names.test.ts`, `tests/integration/api/events/[eventId]/participants/*.test.ts`, acrescentar asserção em `tests/integration/api/events/post.test.ts`

**Interfaces:**

- Consumes: Task 7.
- Produces:
  - `participants(id uuid pk, event_id uuid not null references events on delete cascade, name varchar(60) not null, name_key text not null, is_host boolean not null default false, shirt_size varchar(5) null, pants_size varchar(5) null, shoe_size varchar(5) null, notes varchar(500) null, created_at, updated_at, unique (event_id, name_key))` + índice parcial único `(event_id) where is_host`. `name_key` = `normalizeName` gravado pela aplicação (não depende de `unaccent` imutável em índice).
  - `utils/names.ts`: `cleanName(raw: string): string` (trim + colapsa espaços); `normalizeName(raw: string): string` (clean + lowercase + sem acentos); `firstNameKey(raw: string): string`; `parsePastedNames(text: string): string[]` (quebra por linha, limpa, descarta vazias).
  - `participant.addMany(eventId, ownerUserId, names: string[]): Promise<Participant[]>` — tudo ou nada; duplicatas (entre si ou contra existentes) → `ValidationError` com `duplicates: string[]`; evento sorteado → `ConflictError` "Para adicionar alguém depois do sorteio, refaça o sorteio."
  - `participant.rename(eventId, ownerUserId, participantId, name)` — permitido mesmo após o sorteio; duplicata → `ValidationError`.
  - `participant.remove(eventId, ownerUserId, participantId)` — anfitrião → `ValidationError` "O anfitrião sempre participa."; evento sorteado → `ConflictError`.
  - `participant.listByEvent(eventId)` ordenado: anfitrião primeiro, depois `name_key`.
  - Rotas: `GET/POST /api/events/[eventId]/participants` (POST `{ names: string[] }`), `PATCH/DELETE /api/events/[eventId]/participants/[participantId]`.

- [ ] **Step 1:** Testes unitários: `normalizeName("  Ána  Souza ") === "ana souza"`; `parsePastedNames("Ana\n\n  Bruno  \r\nCarlos\n") ` → `["Ana","Bruno","Carlos"]`; `firstNameKey("Luiz Fernando") === "luiz"`.
- [ ] **Step 2:** Testes de integração: criar evento já traz o anfitrião com `is_host: true` e `name` = nome do usuário; adicionar `["Ana","Bruno"]` → 201 com 2; adicionar `["Carla"," carla "]` → 400 com `duplicates` e nada gravado; adicionar `["Ána"]` com "Ana" existente → 400; renomear para nome existente → 400; remover anfitrião → 400; outro dono → 404; após sorteio (inserir `drawn_at` direto no banco): adicionar → 409, remover → 409, renomear → 200; GET → anfitrião primeiro.
- [ ] **Step 3:** Rodar → FAIL. **Step 4:** Implementar. **Step 5:** Rodar → PASS.
- [ ] **Step 6:** Commit `feat: cadastro de participantes pelo anfitrião`.

---

### Task 9: Sorteio, refazer e status de revelação

**Files:**

- Create: `infra/migrations/*_create-draw-assignments.ts`, `utils/drawCycle.ts`, `models/draw.ts`, `pages/api/events/[eventId]/draw.ts`
- Test: `tests/unit/drawCycle.test.ts`, `tests/integration/api/events/[eventId]/draw.test.ts`

**Interfaces:**

- Consumes: Tasks 7–8, `postgres.withTransaction`.
- Produces:
  - `draw_assignments(event_id uuid references events on delete cascade, giver_id uuid references participants on delete cascade, receiver_id uuid references participants on delete cascade, revealed_at timestamptz null, primary key (event_id, giver_id), unique (event_id, receiver_id), check (giver_id <> receiver_id))`.
  - `utils/drawCycle.ts`: `buildCycle(ids: string[], randomInt: (max: number) => number = crypto.randomInt): Array<{ giverId: string; receiverId: string }>` — Fisher-Yates e liga `shuffled[i] → shuffled[(i+1) % n]`. `ids.length < 3` → lança `Error`.
  - `draw.run(eventId, ownerUserId)` — transação: `SELECT ... FROM events WHERE id = $1 FOR UPDATE`; já sorteado → `ConflictError` "O sorteio já foi feito."; < 3 participantes → `ValidationError` "Para sortear, o evento precisa de pelo menos 3 participantes."; arquivado → `ValidationError`; grava pares e `drawn_at = now()`.
  - `draw.reset(eventId, ownerUserId)` — transação: apaga pares, `drawn_at = null`.
  - `draw.status(eventId, ownerUserId): Promise<Array<{ participant_id; name; revealed: boolean }>>` — nunca expõe `receiver_id`.
  - Rotas: `POST /api/events/[eventId]/draw` (201 `{ drawn_at }`), `DELETE /api/events/[eventId]/draw` (200), `GET /api/events/[eventId]/draw` (200 status).

- [ ] **Step 1:** Testes unitários: para n de 3 a 30, `buildCycle` cobre todos como doador e recebedor exatamente uma vez, nunca `giver === receiver`, e seguir `receiver` a partir de qualquer id volta a ele em exatamente n passos (ciclo único); com `randomInt` determinístico o resultado é reproduzível; n = 2 lança.
- [ ] **Step 2:** Testes de integração: 2 participantes → 400; 3+ → 201 e `n` linhas em `draw_assignments`; segundo POST → 409; **dois POST simultâneos** (`Promise.all`) → um 201 e um 409, e só `n` linhas; GET status → todos `revealed: false` e nenhum campo de recebedor na resposta; marcar `revealed_at` de um no banco, DELETE (refazer) → 0 linhas e `drawn_at` nulo; novo POST → status todo `false`; outro dono → 404.
- [ ] **Step 3:** Rodar → FAIL. **Step 4:** Implementar. **Step 5:** Rodar → PASS.
- [ ] **Step 6:** Commit `feat: sorteio em ciclo único, refazer e status`.

---

### Task 10: Evento pelo link (lado do participante) e revelação

**Files:**

- Create: `models/publicEvent.ts`, `pages/api/p/[accessToken]/index.ts`, `pages/api/p/[accessToken]/participants/[participantId]/reveal.ts`
- Test: `tests/integration/api/p/get.test.ts`, `tests/integration/api/p/reveal.test.ts`

**Interfaces:**

- Consumes: Tasks 6–9.
- Produces:
  - `publicEvent.findByAccessTokenOrThrow(token)` → `NotFoundError` "Este link não existe mais. Peça o link novo para quem organizou." para token desconhecido.
  - `GET /api/p/[accessToken]` (feature `read:event:public`, rate limit por IP 120/min) → `{ event: { id, name, exchange_date, budget_min_cents, budget_max_cents, location, description, drawn: boolean, archived: boolean, december: boolean }, participants: Array<{ id, name, is_host, shirt_size, pants_size, shoe_size, notes, interests: Array<{ path, label }>, custom_interests: Array<{ parent_slug, parent_label, text }> }> }`. **Nunca** inclui `access_token`, `owner_user_id`, nem dados de sorteio.
  - `POST /api/p/[accessToken]/participants/[participantId]/reveal` (feature `create:reveal:public`) → 200 `{ receiver: { id, name } }` e grava `revealed_at` se nulo; evento não sorteado → 409 "O sorteio ainda não foi feito."; participante de outro evento → 404.

- [ ] **Step 1:** Testes: token válido → 200 com evento e participantes (anfitrião incluído) e sem campos proibidos; token antigo após rotação → 404 com a mensagem acima; revelar antes do sorteio → 409; revelar após → recebedor correto (conferir no banco) e `revealed_at` preenchido; revelar de novo mantém o primeiro `revealed_at`; após refazer o sorteio, revelar devolve o recebedor novo; participante de outro evento → 404.
- [ ] **Step 2:** Rodar → FAIL. **Step 3:** Implementar (a parte `interests`/`custom_interests` lê tabelas da Task 11 — nesta task devolver arrays vazios e deixar a Task 11 preencher). **Step 4:** Rodar → PASS.
- [ ] **Step 5:** Commit `feat: evento pelo link e revelação do sorteado`.

---

### Task 11: Perfil de interesses do participante

**Files:**

- Create: `infra/migrations/*_create-participant-interests.ts`, `models/profile.ts`, `pages/api/p/[accessToken]/participants/[participantId]/profile.ts`
- Modify: `models/publicEvent.ts` (preencher `interests`/`custom_interests`)
- Test: `tests/integration/api/p/profile.test.ts`

**Interfaces:**

- Consumes: Tasks 6, 10.
- Produces:
  - `participant_interests(participant_id uuid references participants on delete cascade, slug text not null, created_at, primary key (participant_id, slug))`; `participant_custom_interests(id uuid pk, participant_id uuid references participants on delete cascade, parent_slug text not null, text varchar(40) not null, created_at)`.
  - `profile.replace(accessToken, participantId, input: { shirt_size?: string|null; pants_size?: string|null; shoe_size?: string|null; notes?: string|null; interests: string[]; custom_interests: Array<{ parent_slug: string; text: string }> })` — substitui tudo numa transação. Regras: slug precisa ser `isSelectable` **ou** já estar gravado para o participante (deprecated mantido); `parent_slug` precisa ser `isValidCustomParent`; `text` 1–40 após trim; ≤ 5 por `parent_slug`; `shirt_size ∈ {PP,P,M,G,GG,XGG}`; `pants_size`/`shoe_size` 1–5 caracteres; `notes` ≤ 500; evento arquivado → `ValidationError` "Este evento já passou e está só para consulta."
  - `PUT /api/p/[accessToken]/participants/[participantId]/profile` (feature `update:participant_profile:public`, rate limit por IP 60/min) → 200 com o participante no formato do GET público.

- [ ] **Step 1:** Testes: salvar interesses válidos → aparecem no GET público com labels; slug inexistente → 400; 6 customs no mesmo `parent_slug` → 400; `parent_slug` = item → 400; `"outros"` aceito; custom com 41 caracteres → 400; `shirt_size: "XL"` → 400; evento arquivado (mudar `exchange_date` no banco) → 400; participante de outro evento → 404; segundo PUT substitui o primeiro (não acumula).
- [ ] **Step 2:** Rodar → FAIL. **Step 3:** Implementar. **Step 4:** Rodar → PASS.
- [ ] **Step 5:** Commit `feat: perfil de interesses do participante`.

---

### Task 12: Utilitários de texto e aparelho (puros)

**Files:**

- Create: `utils/confirmationText.ts`, `utils/shareMessages.ts`, `utils/deviceParticipants.ts`
- Test: `tests/unit/confirmationText.test.ts`, `tests/unit/shareMessages.test.ts`, `tests/unit/deviceParticipants.test.ts`

**Interfaces:**

- Produces:
  - `confirmationText(name: string, exchangeDate: string): { before: string; name: string; after: string }` — dezembro: `{ before: "Juro pelo Papai Noel que sou ", name, after: ", e não um curioso espiando o amigo secreto dos outros." }`; resto do ano: `{ before: "Sou ", name, after: " de verdade, e não um curioso espiando o amigo secreto dos outros." }` (o nome é renderizado em negrito pela UI).
  - `shareMessages.invite(eventName, link)` → `Psiu! O amigo secreto ${eventName} já tem lista. Entre, escolha seu nome e marque do que você gosta: ${link}`; `shareMessages.drawn(link)` → `Saiu o sorteio! Entre, escolha seu nome e descubra quem você tirou: ${link}`; `shareMessages.reminder(names: string[], link)` → nomes unidos por vírgula e " e " no último, + ` ainda não viram quem tiraram! ${link}` (um nome: `Ana ainda não viu quem tirou! ${link}`); `shareMessages.whatsappUrl(text)` → `https://wa.me/?text=${encodeURIComponent(text)}`.
  - `deviceParticipants.read(cookieHeader: string, eventId: string): string[]`, `deviceParticipants.add(current: string[], participantId: string): string[]` (sem duplicar, mais recente primeiro), `deviceParticipants.serialize(eventId, ids): string` (cookie `sorteco_p_<eventId>`, `path=/`, `max-age` 400 dias, `SameSite=Lax`, **não** httpOnly — é só UX).

- [ ] **Step 1:** Testes com as strings exatas acima; `confirmationText("Ana Souza","2026-12-20").before` começa com "Juro pelo Papai Noel"; `("Ana Souza","2027-04-10").after` termina com "dos outros."; `reminder(["Ana","Bruno","Carlos"], L)` === `Ana, Bruno e Carlos ainda não viram quem tiraram! L`; `whatsappUrl("a b&c")` === `https://wa.me/?text=a%20b%26c`.
- [ ] **Step 2:** Rodar → FAIL. **Step 3:** Implementar. **Step 4:** Rodar → PASS.
- [ ] **Step 5:** Commit `feat: textos de confirmação, mensagens prontas e memória do aparelho`.

---

### Task 13: Fundação visual

> Carregar `frontend-design:frontend-design` e `ui-ux-pro-max` antes.

**Files:**

- Create: `styles/globals.css`, `pages/_app.tsx`, `pages/_document.tsx`, `components/Logo.tsx`, `components/Button.tsx`, `components/Chip.tsx`, `components/Page.tsx`, `public/favicon.ico`, `public/apple-touch-icon.png`, `public/icon.svg`
- Test: `tests/integration/pages/home.test.ts`

**Interfaces:**

- Produces: tokens em `@theme` (cores de Global Constraints como `--color-coral`, etc.; fontes `--font-display` Baloo 2, `--font-sans` Nunito Sans; raios `--radius-card: 24px`, `--radius-button: 14px`, `--radius-pill: 9999px`); `<Logo size="sm|md|lg" onDark? />`; `<Button variant="primary|secondary|ghost" />` (≥ 44px); `<Chip selected onToggle />` (selecionado: fundo coral + ícone ✓, nunca só cor); `<Page>` com container mobile-first (max 560px nas telas do participante).
- Página `/` simples: logo, título "Amigo secreto sem papelzinho" (ou equivalente aprovado na hora), CTA "Criar meu amigo secreto" → `/entrar`.

- [ ] **Step 1:** Teste: `GET /` → 200 e HTML contém `sorteco` e o link para `/entrar`.
- [ ] **Step 2:** Rodar → FAIL. **Step 3:** Implementar; favicon "s!" (navy + `!` coral) sobre quadrado creme, só "s" no 16px. **Step 4:** Rodar → PASS.
- [ ] **Step 5:** Commit `feat: fundação visual e página inicial`.

---

### Task 14: Telas do anfitrião — entrar e nome

> Carregar as skills de UI antes.

**Files:**

- Create: `pages/entrar/index.tsx` (Google + e-mail), `pages/entrar/confirmar.tsx` (botão "Entrar" que chama `POST /api/sessions/magic-link`; nunca consome no carregamento), `pages/boas-vindas.tsx` (pergunta o nome → `PATCH /api/user` → `/eventos`)
- Test: `tests/integration/_use-cases/host-sign-in.test.ts`

- [ ] **Step 1:** Teste de caso de uso via API + HTML: pedir link → abrir `/entrar/confirmar?token=…` responde 200 **sem** consumir o token (consumir depois pela API ainda funciona) → consumir → `needs_name: true` → PATCH nome → `GET /api/user` traz o nome.
- [ ] **Step 2:** Rodar → FAIL. **Step 3:** Implementar telas. Estados: "Enviamos um link para <e-mail>. Ele vale por 15 minutos."; erro de token: "Este link expirou ou já foi usado. Peça um novo." com botão para `/entrar`. **Step 4:** Rodar → PASS.
- [ ] **Step 5:** Commit `feat: telas de login do anfitrião`.

---

### Task 15: Telas do anfitrião — eventos e painel

> Carregar as skills de UI antes.

**Files:**

- Create: `pages/eventos/index.tsx` ("Meus eventos" + "Eventos passados"), `pages/eventos/novo.tsx`, `pages/eventos/[eventId].tsx`, `components/host/ParticipantList.tsx`, `components/host/ShareMessages.tsx`, `components/host/DrawPanel.tsx`
- Test: `tests/integration/_use-cases/host-event.test.ts`

**Interfaces (UI, regras da spec):**

- Lista de participantes: anfitrião fixo no topo com selo **"Você (anfitrião)"**; acima do campo: _"Você já está na lista! Agora adicione os outros participantes."_; campo para colar vários nomes (um por linha) + adicionar um a um; aviso de possível duplicata por `firstNameKey` antes de enviar: _"O nome '<novo>' parece já estar na lista como '<existente>'. Adicionar mesmo assim?"_ (para o anfitrião, `'<nome> (você)'`); erro de duplicata exata vindo da API listado por nome.
- Painel do sorteio: botão **"Sortear agora!"** (desabilitado com menos de 3, com o motivo escrito), depois lista ✓/✗ de quem já revelou e botão "Refazer sorteio" com confirmação explicando que todos precisarão ver de novo.
- Mensagens prontas (`ShareMessages`): convite, sorteio feito, cobrar quem não viu (só os ✗) — cada uma com **dois botões lado a lado: "WhatsApp"** (`shareMessages.whatsappUrl`) **e "Copiar mensagem"** (com feedback "Copiada!").
- "Gerar novo link" com confirmação ("O link atual vai parar de funcionar."); "Excluir evento" com confirmação.
- Evento arquivado: tudo em modo leitura.

- [ ] **Step 1:** Teste de caso de uso: anfitrião cria evento → GET da página `/eventos/[id]` → 200 com o nome do anfitrião e o selo "Você (anfitrião)"; adiciona 3 nomes pela API → página mostra "Sortear agora!" habilitado.
- [ ] **Step 2:** Rodar → FAIL. **Step 3:** Implementar. **Step 4:** Rodar → PASS. Conferir manualmente no navegador (`npm run dev`) em largura de 375px.
- [ ] **Step 5:** Commit `feat: painel do anfitrião`.

---

### Task 16: Telas do participante

> Carregar as skills de UI antes. Referência visual aprovada: quadro "Catálogo de interesses" em https://claude.ai/artifact/GcmzFEbdxBG9CLufnan2Yt

**Files:**

- Create: `pages/e/[accessToken]/index.tsx` (escolha do nome), `pages/e/[accessToken]/[participantId].tsx` (evento como participante), `components/participant/WhoAreYou.tsx`, `components/participant/SwitchPerson.tsx`, `components/participant/Reveal.tsx`, `components/participant/InterestPicker.tsx`, `components/participant/ProfileForm.tsx`, `components/participant/PeopleProfiles.tsx`
- Test: `tests/integration/_use-cases/participant-flow.test.ts`

**Interfaces (UI, regras da spec):**

- Escolha do nome: lista de nomes; ao tocar, checkbox com `confirmationText` (nome em negrito); botão "Entrar" desabilitado até marcar; ao entrar, `deviceParticipants.add` e vai para `/e/[token]/[participantId]`.
- Topo sempre visível: **"Você está como: <nome>"** + botão por extenso **"Trocar de pessoa"**. Tela de troca: seção **"Já entraram neste aparelho"** (toque → confirmação **"Quer mesmo entrar como <nome>?"**, sem checkbox) e **"Outra pessoa"** (lista completa → checkbox). **Sem** "sair deste aparelho".
- Revelação em dois passos: card fechado com **"Revelar quem eu tirei"** → `POST reveal` → nome sorteado (momento de comemoração com confete coral/creme, respeitando `prefers-reduced-motion`); antes do sorteio: "Psiu... o sorteio ainda não aconteceu."
- `InterestPicker`: busca no topo (sem acento/maiúscula, por categoria/subcategoria/item) com "Não achou? Adicionar '<texto>' como outro interesse" (`parent_slug: "outros"`); categorias e subcategorias com itens expansíveis por setinha; "Qualquer coisa de <x>" marca o nível; chips selecionados coral com ✓; "+ Outro" em cada categoria e subcategoria aberta (até 40 caracteres, até 5); contador por categoria/subcategoria. Só "curto" — sem "não curto".
- `ProfileForm`: tamanhos (camiseta PP–XGG, calça, calçado) e observações com placeholder _"Ex.: torço pro Grêmio, uso tênis 40, não gosto de perfume doce"_; salvar via `PUT profile`.
- `PeopleProfiles`: perfis de todos; o do sorteado (após revelar) em destaque no topo.
- Evento arquivado: perfil e interesses só leitura.

- [ ] **Step 1:** Teste de caso de uso via API: participante abre `GET /api/p/[token]`, salva perfil com 2 interesses e 1 "Outro", revela após o sorteio, e o GET público de outro participante mostra o perfil salvo; página `/e/[token]` → 200 com os nomes; `/e/<token-antigo>` → 404 com "Este link não existe mais".
- [ ] **Step 2:** Rodar → FAIL. **Step 3:** Implementar. **Step 4:** Rodar → PASS. Conferir no navegador em 375px: fluxo responsável → filho (entrar como "Ana", trocar para "Pedrinho" com checkbox, voltar para "Ana" com "Quer mesmo entrar como Ana?").
- [ ] **Step 5:** Commit `feat: telas do participante`.

---

### Task 17: Segurança, CI e deploy

**Files:**

- Modify: `next.config.ts` (headers de segurança do Letterna), `.github/workflows/*`
- Create: `docs/deploy.md`

- [ ] **Step 1:** Copiar os headers de segurança do `next.config` do Letterna; teste `tests/integration/infra/headers.test.ts` conferindo `X-Content-Type-Options: nosniff`, `Referrer-Policy` e `X-Frame-Options: DENY` em `/`.
- [ ] **Step 2:** Rodar → FAIL → implementar → PASS. Rodar a suíte inteira (`npm test`) e `lint:*` → tudo verde.
- [ ] **Step 3 (com o usuário):** carregar a skill `vercel:marketplace` e provisionar **Neon** (`vercel integration add neon`), configurar **Resend** (SMTP) e credenciais **Google OAuth** (redirect `https://<domínio>/api/oauth/google/callback`). Registrar em `docs/deploy.md` as variáveis (só nomes), o comando de migração em produção (`npm run migrations:up:production`) e o checklist de deploy.
- [ ] **Step 4:** Commit `chore: segurança e preparação do deploy`. Avisar o usuário que a branch está pronta para push/PR quando ele quiser.
