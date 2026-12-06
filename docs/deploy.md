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

## 2. Banco no Neon

Pela integração da Vercel (cria o banco e já injeta as variáveis):

```bash
npx vercel integration add neon
```

Ou à mão em https://console.neon.tech:

- **Região:** `aws-sa-east-1` (São Paulo). **Postgres:** 16, igual ao container local.
- Crie um branch `preview` a partir do de produção, com **auto-delete
  desligado**: é o banco dos deploys de preview (código ainda não revisado).
- Para cada branch, anote as duas conexões: a **pooled** (host com `-pooler`),
  usada pela aplicação, e a **direct**, usada só pelas migrations — os advisory
  locks do `node-pg-migrate` não sobrevivem ao PgBouncer.

## 3. E-mail no Resend

1. Em https://resend.com, adicione e verifique o domínio (registros DNS).
2. Crie uma API key com permissão só de envio.
3. SMTP: host `smtp.resend.com`, porta `465`, usuário `resend`, senha = a API key.

O único e-mail do sistema é o link de entrada do anfitrião.

## 4. Login com Google

No Google Cloud Console → APIs & Services → Credentials, crie um **OAuth client
ID** do tipo _Web application_:

- **Authorized redirect URIs:** `https://<domínio>/api/oauth/google/callback`
  (e, se quiser testar no preview, a URL do preview com o mesmo caminho).
- Tela de consentimento: escopos `openid`, `email` e `profile` apenas.

## 5. Variáveis de ambiente

Só nomes; os valores ficam na Vercel (Production e Preview, cada um com o seu
banco).

| Variável                     | O quê                                        |
| ---------------------------- | -------------------------------------------- |
| `POSTGRES_HOST`              | host **pooled** do Neon (aplicação)          |
| `POSTGRES_HOST_UNPOOLED`     | host **direct** do Neon (migrations)         |
| `POSTGRES_PORT`              | `5432`                                       |
| `POSTGRES_USER`              | role do Neon                                 |
| `POSTGRES_PASSWORD`          | senha do role                                |
| `POSTGRES_DB`                | nome do banco                                |
| `EMAIL_SMTP_HOST`            | `smtp.resend.com`                            |
| `EMAIL_SMTP_PORT`            | `465`                                        |
| `EMAIL_SMTP_USER`            | `resend`                                     |
| `EMAIL_SMTP_PASSWORD`        | API key do Resend                            |
| `EMAIL_FROM`                 | remetente, ex.: `Sorteco <entrar@<domínio>>` |
| `GOOGLE_OAUTH_CLIENT_ID`     | client ID do Google                          |
| `GOOGLE_OAUTH_CLIENT_SECRET` | client secret do Google                      |

A origem pública (links dos e-mails e do evento) vem sozinha de
`VERCEL_PROJECT_PRODUCTION_URL` / `VERCEL_URL`, que a Vercel define.

```bash
npx vercel env add POSTGRES_HOST production
# ... uma por variável e por ambiente (production, preview)
```

## 6. Migrations em produção

Rodam da sua máquina, contra o host **direct**, antes do deploy que precisa
delas. Ponha as variáveis de produção num `.env.production.local` (git
ignorado; `npx vercel env pull .env.production.local --environment=production`
traz tudo) e rode:

```bash
npm run migrations:up:production:dry   # confere o que vai rodar
npm run migrations:up:production
```

As migrations só acrescentam; nenhuma apaga coluna em uso.

## 7. Checklist do deploy

- [ ] PR com CI verde (prettier, eslint, `tsc`, commitlint, testes).
- [ ] Variáveis da tabela acima em Production **e** Preview.
- [ ] Migrations aplicadas no banco de produção (e no branch `preview`).
- [ ] Redirect do Google aponta para o domínio de produção.
- [ ] Domínio verificado no Resend; `EMAIL_FROM` usa esse domínio.
- [ ] Depois do deploy: `GET /api/status` responde 200; entrar pelo e-mail e
      pelo Google; criar um evento, abrir o link no celular, sortear e revelar.
- [ ] Conferir os headers de segurança na resposta de `/`
      (`X-Frame-Options: DENY`, `Content-Security-Policy`).
