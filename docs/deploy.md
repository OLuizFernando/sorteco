# Deploy — Vercel + Neon + Resend

Roteiro do primeiro deploy. Os passos pedem login interativo e criação de
conta, então são feitos por você; o repositório já está pronto para todos eles.

## 1. Projeto na Vercel

```bash
npx vercel login
npx vercel link
```

O framework é detectado como Next.js; não precisa mudar build command nem
output directory. **Região das funções:** `gru1` (São Paulo), em Settings →
Functions, a mesma do banco.

## 2. Domínio: `sorteco.com.br`

Registrado no registro.br, com os **nameservers apontando para a Cloudflare**: é
lá que ficam todos os registros DNS (site, e-mail). No registro.br não se mexe
em mais nada.

1. Na Vercel, em Settings → Domains, adicione `www.sorteco.com.br` (domínio
   principal) e `sorteco.com.br` com **redirect 308 para
   `www.sorteco.com.br`**.
2. Na Cloudflare, crie os registros que a Vercel mostrar (um `A` para a raiz e
   um `CNAME` para o `www`; copie os valores da tela, eles podem mudar). Deixe
   esses dois em **DNS only** (nuvem cinza): o proxy da Cloudflare na frente da
   Vercel atrapalha a emissão do certificado e duplica cache e firewall.
3. Espere a Vercel marcar os dois como _Valid Configuration_; o certificado
   HTTPS sai sozinho.

A origem de produção é fixa em `infra/webserver.ts`:
`https://www.sorteco.com.br`. É dela que saem os links dos e-mails e dos
eventos e a URI de retorno do Google. Não dá para usar
`VERCEL_PROJECT_PRODUCTION_URL`: ela traz o domínio próprio mais curto
(`sorteco.com.br`), que aqui só redireciona. Se o domínio principal mudar, mude
lá também. Os previews continuam nas URLs `*.vercel.app` de cada deploy.

## 3. Banco no Neon

Pela integração da Vercel (cria o banco e já injeta as variáveis):

```bash
npx vercel integration add neon
```

Ou à mão em https://console.neon.tech:

- **Região:** `aws-sa-east-1` (São Paulo). **Postgres:** 16, igual ao container local.
- Um só projeto e um só branch, com **dois bancos**: o de produção (ex.:
  `neondb`) e o `staging`, usado pelos deploys de preview (código ainda não
  revisado). É o mesmo padrão dos outros projetos: host, role e senha são os
  mesmos; só o nome do banco muda.
- Anote as duas conexões do branch: a **pooled** (host com `-pooler`), usada
  pela aplicação, e a **direct**, usada só pelas migrations — os advisory
  locks do `node-pg-migrate` não sobrevivem ao PgBouncer.

## 4. E-mail no Resend

O envio sai do próprio domínio **`sorteco.com.br`**, com o remetente
`Sorteco <entrar@sorteco.com.br>`.

1. Em https://resend.com → Domains, adicione `sorteco.com.br` na região
   `sa-east-1` (São Paulo).
2. Crie na Cloudflare os registros que a Resend mostrar (MX e TXT de SPF em
   `send`, TXT de DKIM em `resend._domainkey`), todos **DNS only**. A
   Resend também oferece configurar sozinha pela Cloudflare (_Auto configure_).
3. Recomendado: um TXT `_dmarc.sorteco.com.br` com `v=DMARC1; p=none;`, que
   ajuda a não cair no spam.
4. Espere o domínio ficar _Verified_ e crie uma API key com permissão só de
   envio, restrita a esse domínio.
5. SMTP: host `smtp.resend.com`, porta `465`, usuário `resend`, senha = a API key.

O único e-mail do sistema é o link de entrada do anfitrião.

**Contato (`contato@sorteco.com.br`):** é o canal publicado nas páginas legais
(`utils/legalEntity.ts`) e o e-mail de suporte do Google. A Resend só envia;
quem recebe é o **Email Routing da Cloudflare** (Email → Email Routing), que
encaminha `contato@` para a sua caixa pessoal. Ele cria os próprios MX na raiz,
que convivem com o MX de `send` da Resend.

## 5. Login com Google

No Google Cloud Console → APIs & Services → Credentials, crie um **OAuth client
ID** do tipo _Web application_:

- **Authorized JavaScript origins:** em branco (o login roda no servidor).
- **Authorized redirect URIs:** `https://www.sorteco.com.br/api/oauth/google/callback`
  (e, se quiser testar no preview, a URL do preview com o mesmo caminho — mas
  cada deploy de preview tem uma URL própria, e o Google só aceita URIs
  cadastradas uma a uma, então o login do Google tende a falhar no preview).

Tela de consentimento (Google Auth Platform):

- **Branding:** nome `Sorteco`; e-mail de suporte `contato@sorteco.com.br`; sem
  logo (logo obriga a verificação manual da marca); página inicial
  `https://www.sorteco.com.br`, política `https://www.sorteco.com.br/privacidade`,
  termos `https://www.sorteco.com.br/termos`; domínio autorizado
  `sorteco.com.br`; contato do desenvolvedor: o seu e-mail.
- **Público:** _External_, e **publicar o app** (_In production_). Em _Testing_
  só os usuários de teste cadastrados conseguem entrar.
- **Acesso a dados:** só `openid`, `.../auth/userinfo.email` e
  `.../auth/userinfo.profile`, os que `infra/google-oauth.ts` pede. São escopos
  não sensíveis: o app vai para produção sem revisão do Google.
- **Verificação da marca:** o domínio precisa estar verificado no Google Search
  Console (registro TXT na Cloudflare), e a home precisa linkar a política de
  privacidade (rodapé de `pages/index.tsx`, conferido em
  `tests/integration/pages/legal.test.ts`).

## 6. Variáveis de ambiente

Só nomes; os valores ficam na Vercel. Todas vão em Production **e** Preview com
o mesmo valor, menos `POSTGRES_DB`, que tem uma entrada por ambiente: o banco de
produção em Production e `staging` em Preview.

| Variável                     | O quê                                       |
| ---------------------------- | ------------------------------------------- |
| `POSTGRES_HOST`              | host **pooled** do Neon (aplicação)         |
| `POSTGRES_HOST_UNPOOLED`     | host **direct** do Neon (migrations)        |
| `POSTGRES_PORT`              | `5432`                                      |
| `POSTGRES_USER`              | role do Neon                                |
| `POSTGRES_PASSWORD`          | senha do role                               |
| `POSTGRES_DB`                | `neondb` (Production) / `staging` (Preview) |
| `EMAIL_SMTP_HOST`            | `smtp.resend.com`                           |
| `EMAIL_SMTP_PORT`            | `465`                                       |
| `EMAIL_SMTP_USER`            | `resend`                                    |
| `EMAIL_SMTP_PASSWORD`        | API key do Resend                           |
| `GOOGLE_OAUTH_CLIENT_ID`     | client ID do Google                         |
| `GOOGLE_OAUTH_CLIENT_SECRET` | client secret do Google                     |

Não defina na Vercel:

- `NODE_ENV`: a Vercel já usa `production`, inclusive nos previews; é o que liga
  o SSL da conexão com o banco.
- `VERCEL_URL`, `VERCEL_ENV`: a Vercel define sozinha; dizem se o deploy é
  preview e qual a URL dele (a origem de produção é fixa, seção 2).
- `DATABASE_URL`: só as migrations usam, e elas rodam da sua máquina (seção 7).

Opcional: `EMAIL_FROM`, só para trocar o remetente sem mexer no código. Sem
ela vale o padrão de `infra/email.ts`, `Sorteco <entrar@sorteco.com.br>`; o
domínio de quem envia precisa estar verificado no Resend.

Enquanto `sorteco.com.br` não estiver verificado no Resend, as `EMAIL_*` podem
ficar para depois: só são lidas na hora de enviar, e sem domínio verificado o
Resend só entrega para o e-mail da própria conta.

```bash
npx vercel env add POSTGRES_HOST production
# ... uma por variável e por ambiente (production, preview)
```

## 7. Migrations em produção e no preview

Não rodam no deploy: rodam da sua máquina, contra o host **direct**, antes do
deploy que precisa delas — e na primeira vez, para criar o schema nos bancos
vazios. Cada ambiente tem o seu arquivo, git ignorado:

- `.env.production.local` → banco de produção
- `.env.preview.local` → banco `staging`

`npx vercel env pull .env.production.local --environment=production` (ou
`--environment=preview`) traz as variáveis da Vercel. Mas o CLI do
`node-pg-migrate` **só lê `DATABASE_URL`** — as `POSTGRES_*` são da aplicação.
Acrescente em cada arquivo (as `$VAR` são expandidas):

```bash
DATABASE_URL=postgres://$POSTGRES_USER:$POSTGRES_PASSWORD@$POSTGRES_HOST_UNPOOLED:$POSTGRES_PORT/$POSTGRES_DB?sslmode=require
```

O host tem que ser o **direct** (`POSTGRES_HOST_UNPOOLED`, sem `-pooler`). Depois:

```bash
npm run migrations:up:preview:dry      # confere o que vai rodar no staging
npm run migrations:up:preview
npm run migrations:up:production:dry   # confere o que vai rodar em produção
npm run migrations:up:production
```

Rode primeiro no preview. As migrations só acrescentam; nenhuma apaga coluna em
uso.

## 8. Checklist do deploy

- [ ] PR com CI verde (prettier, eslint, `tsc`, commitlint, testes).
- [ ] Variáveis da tabela acima em Production **e** Preview (`POSTGRES_DB`
      diferente em cada um).
- [ ] Migrations aplicadas no banco de produção e no `staging`.
- [ ] `www.sorteco.com.br` e `sorteco.com.br` com _Valid Configuration_ na
      Vercel; a raiz redireciona para o `www`.
- [ ] Redirect do Google aponta para `https://www.sorteco.com.br/...`.
- [ ] Tela de consentimento do Google publicada, com os links de privacidade e
      termos; `contato@sorteco.com.br` recebendo pelo Email Routing.
- [ ] `sorteco.com.br` verificado no Resend (SPF, DKIM e DMARC).
- [ ] Depois do deploy: `GET /api/status` responde 200; entrar pelo e-mail e
      pelo Google; criar um evento, abrir o link no celular, sortear e revelar.
- [ ] Conferir os headers de segurança na resposta de `/`
      (`X-Frame-Options: DENY`, `Content-Security-Policy`).
- [ ] `robots.txt`, `sitemap.xml` e `llms.txt` respondem 200 em
      `https://www.sorteco.com.br`.

## 9. Google Search Console

1. Em https://search.google.com/search-console, adicione uma propriedade do
   tipo **Domínio** para `sorteco.com.br` (cobre `www` e raiz). A verificação
   é um registro TXT na raiz: crie na Cloudflare, **DNS only**.
2. Em Sitemaps, envie `https://www.sorteco.com.br/sitemap.xml`.
3. Em Inspeção de URL, peça a indexação da home e de
   `/ideias-de-presente`; as categorias o Google descobre pelo sitemap e pelos
   links internos.
4. Opcional: o mesmo no Bing Webmaster Tools (importa direto do Search
   Console).

Os deploys de preview não entram no índice: com `VERCEL_ENV=preview`, o
`next.config.ts` manda `X-Robots-Tag: noindex` em todas as rotas, e o canonical
de toda página pública aponta para `https://www.sorteco.com.br`.
