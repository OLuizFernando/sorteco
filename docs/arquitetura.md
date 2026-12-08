# Sorteco — Arquitetura técnica (MVP)

Segue a arquitetura dos projetos irmãos `../letterna.com.br` (referência principal, TypeScript) e `../estudafatec.com`. Na dúvida sobre um padrão, ver como o Letterna resolve.

## Stack

- **Next.js, Pages Router**, React, **TypeScript `strict`**. Node 24.
- **Hospedagem:** Vercel.
- **Banco:** PostgreSQL no **Neon** (produção/preview); Postgres via **Docker Compose** em desenvolvimento.
  - App usa o endpoint **pooled**; migrations usam o **direto** (advisory locks do `node-pg-migrate`).
- **Acesso a dados:** **sem ORM** — `pg` puro com queries parametrizadas (`$n`), migrations com `node-pg-migrate` (arquivos `.ts`).
- **E-mail:** `nodemailer` via SMTP genérico — **Resend** em produção, **Mailcatcher** local. Único e-mail: magic link.
- **Estilo:** **Tailwind CSS v4**, tokens de `docs/identidade-visual.md` em `@theme` no `styles/globals.css`.
- **Fontes:** `next/font/google` (Baloo 2 + Nunito Sans), auto-hospedadas.
- **Prévia do link (Open Graph):** `ImageResponse` de `next/og`, servido por rotas de API (`/api/og/site`, com cache de CDN; `/api/p/[accessToken]/og`, `no-store` porque a URL leva o segredo do link). O Satori não lê WOFF2, então as fontes da marca também ficam em TTF em `assets/fonts/` (OFL), incluídas na função por `outputFileTracingIncludes`. As tags ficam em `components/SocialMeta.tsx`.
- **Qualidade:** Prettier, ESLint, `tsc --noEmit`, husky, commitlint (Conventional Commits), commitizen; CI no GitHub Actions em PRs.
- **Testes:** Jest, **TDD**, testes de integração contra banco real (Docker), sem mocks de banco/e-mail; `describe` por rota e por perfil (`"Anonymous user"`, `"Default user"`).

## Organização (MVC não co-localizado)

- `models/` — toda a regra de negócio; nunca lógica HTTP.
- `pages/api/` — controllers finos com `next-connect` (`createRouter()`), cadeia: `controller.injectAnonymousOrAuthenticatedUser` → `controller.canRequest(feature)` → `controller.rateLimit(rules)` (quando aplicável) → handler → `controller.errorHandlers`.
- `pages/` + `components/` — UI.
- `infra/` — `postgres.ts`, `email.ts`, `errors.ts`, `controller.ts`, `google-oauth.ts`, `webserver.ts`, `compose.yaml`, `migrations/`, `scripts/`.
- `utils/` — funções puras compartilhadas.

## Autenticação e autorização

- **Só o anfitrião tem conta.** Implementação própria (sem Auth.js/Better Auth):
  - Sessão: token aleatório (48+ bytes) em cookie `httpOnly; Secure; SameSite=lax`; só o hash no banco; 30 dias, renovada no uso. O token nunca aparece no corpo de resposta.
  - **Google OAuth 2.0** (authorization code + PKCE), isolado em `infra/google-oauth.ts` (copiar do Letterna).
  - **Magic link:** token de uso único, 15 min, hash sha256 no banco; link abre página de confirmação com botão "Entrar"; cross-device; rate limit por IP e e-mail hasheado.
- **Autorização por features** (`controller.canRequest`) + `authorization.filterOutput()` em toda saída. Checagem de posse (IDOR) em toda rota do anfitrião.
- **Participante não tem credencial.** Rotas do participante são autorizadas pelo `access_token` do link do evento + id do participante. O cookie de "pessoas deste aparelho" é só UX.
- Erros tipados de `infra/errors.ts`; rate limit fail-open com identificadores hasheados; headers de segurança no `next.config`; nunca logar PII.

## Modelo de dados

```text
users                 id, email (único), name, google_sub (nulo), features[], created_at, updated_at
sessions              id, token_hash, user_id, expires_at, created_at, updated_at
login_tokens          id, email, token_hash, expires_at, used_at, created_at
rate_limits           (igual ao Letterna)

events                id, owner_user_id, name, exchange_date (date → string YYYY-MM-DD),
                      budget_min_cents, budget_max_cents, location, description,
                      access_token (segredo do link; fixo enquanto o evento existir), drawn_at (nulo = não sorteado),
                      created_at, updated_at
                      -- "arquivado" é calculado: exchange_date < hoje

participants          id, event_id, name, is_host, shirt_sizes (lista, PP–XGG), pants_size, shoe_size, notes,
                      created_at, updated_at
                      UNIQUE (event_id, nome normalizado — lower + unaccent)

participant_interests participant_id, slug   (só o que a pessoa curte)
                      PK (participant_id, slug)

participant_custom_interests  id, participant_id, parent_slug ('outros' = área geral da busca),
                      text (até 40), created_at   -- até 5 por (participant_id, parent_slug)

draw_assignments      event_id, giver_id, receiver_id, revealed_at (nulo = não revelou)
                      UNIQUE (event_id, giver_id), UNIQUE (event_id, receiver_id),
                      CHECK (giver_id <> receiver_id)
```

- **Sortear:** transação que grava o ciclo e `drawn_at`.
- **Refazer:** transação que apaga `draw_assignments` do evento e zera `drawn_at`.
- **Algoritmo:** Fisher-Yates com `crypto.randomInt` e ligação em ciclo único (A→B→…→A). Mínimo 3 participantes.

## Catálogo de interesses

- Constante TypeScript em `models/catalog.ts` (árvore até 3 níveis, slugs estáveis, flag `deprecated`).
- Não vai para o banco; o model valida o slug antes de gravar `participant_interests`.

## Sem jobs agendados

Nenhum cron no MVP: arquivamento é calculado na leitura, e não há e-mails automáticos.
