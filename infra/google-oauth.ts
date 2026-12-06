import crypto from "node:crypto";
import webserver from "infra/webserver";
import { ServiceError, ValidationError } from "infra/errors";

// Toda a conversa com o Google mora aqui, do mesmo jeito que o gateway de
// pagamento: os models recebem um perfil já conferido e não sabem que existe
// um `id_token`, um `code` ou um endpoint de token do outro lado.
//
// Fluxo: authorization code com PKCE. O `code` que volta na URL não vale nada
// sozinho — trocá-lo por identidade exige o segredo do cliente, que só existe
// no servidor, e o `code_verifier`, que só existe no cookie de quem começou o
// fluxo.

const AUTHORIZATION_ENDPOINT = "https://accounts.google.com/o/oauth2/v2/auth";
const TOKEN_ENDPOINT = "https://oauth2.googleapis.com/token";

// O Google emite os dois valores de `iss`, e os dois são legítimos.
const VALID_ISSUERS = ["accounts.google.com", "https://accounts.google.com"];

// Tolerância para o relógio do nosso servidor estar adiantado em relação ao do
// Google na hora de conferir o `exp`.
const CLOCK_SKEW_IN_SECONDS = 60;

export type GoogleProfile = {
  // O identificador estável da conta no Google. É por ele que a conta daqui é
  // amarrada à de lá; o e-mail pode mudar, este não.
  sub: string;
  email: string;
  emailVerified: boolean;
  name: string | null;
};

// O endereço de retorno precisa ser byte a byte igual ao cadastrado no console
// do Google, então ele nasce de um lugar só, usado tanto para montar o link de
// ida quanto para a troca do código.
function getRedirectUri(): string {
  return `${webserver.origin}/api/oauth/google/callback`;
}

// Sem as credenciais, o produto segue funcionando inteiro por e-mail e senha:
// é isso que as telas consultam para decidir se mostram o botão, e é o que as
// rotas conferem antes de qualquer outra coisa. Um deploy sem as variáveis não
// é um erro, é um deploy sem login pelo Google.
function isConfigured(): boolean {
  return Boolean(
    process.env.GOOGLE_OAUTH_CLIENT_ID &&
    process.env.GOOGLE_OAUTH_CLIENT_SECRET,
  );
}

function requireCredentials() {
  const clientId = process.env.GOOGLE_OAUTH_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_OAUTH_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    throw new ServiceError({
      message: "O login pelo Google não está configurado neste ambiente.",
      cause:
        "Faltam GOOGLE_OAUTH_CLIENT_ID e/ou GOOGLE_OAUTH_CLIENT_SECRET nas variáveis de ambiente.",
    });
  }

  return { clientId, clientSecret };
}

export type AuthorizationRequest = {
  url: string;
  state: string;
  codeVerifier: string;
};

// O `state` é o que amarra a volta à ida (defesa de CSRF no fluxo), e o
// `code_verifier` é o segredo do PKCE. Os dois nascem aqui e vão para o cookie
// httpOnly; só o `state` e o desafio derivado do verifier viajam até o Google.
function createAuthorizationRequest(): AuthorizationRequest {
  const { clientId } = requireCredentials();

  const state = crypto.randomBytes(32).toString("base64url");
  const codeVerifier = crypto.randomBytes(32).toString("base64url");
  const codeChallenge = crypto
    .createHash("sha256")
    .update(codeVerifier)
    .digest("base64url");

  const parameters = new URLSearchParams({
    client_id: clientId,
    redirect_uri: getRedirectUri(),
    response_type: "code",
    // `openid` e `email` são o necessário; `profile` traz o nome, que é o que
    // a conta exibe depois. Nada além disso: o produto não lê a agenda, o
    // Drive nem os contatos de ninguém.
    scope: "openid email profile",
    state,
    code_challenge: codeChallenge,
    code_challenge_method: "S256",
    // Sem `refresh_token`: a identidade é lida uma vez, no login, e daí em
    // diante quem manda é a nossa sessão. Guardar um token de acesso de longa
    // duração seria guardar uma chave da conta Google de outra pessoa sem ter
    // o que fazer com ela.
    access_type: "online",
    // Quem tem mais de uma conta Google (a pessoal e a do trabalho) precisa
    // poder escolher. Sem isto o Google entra direto com a última usada.
    prompt: "select_account",
  });

  return {
    url: `${AUTHORIZATION_ENDPOINT}?${parameters.toString()}`,
    state,
    codeVerifier,
  };
}

async function exchangeCodeForProfile({
  code,
  codeVerifier,
}: {
  code: string;
  codeVerifier: string;
}): Promise<GoogleProfile> {
  const { clientId, clientSecret } = requireCredentials();

  let response: Response;

  try {
    response = await fetch(TOKEN_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: getRedirectUri(),
        grant_type: "authorization_code",
        code_verifier: codeVerifier,
      }),
    });
  } catch (error) {
    throw new ServiceError({
      message: "Não foi possível falar com o Google agora.",
      cause: error,
    });
  }

  if (!response.ok) {
    // O corpo do erro não entra no `cause`: ele repete o `code`, e o log não
    // precisa de credencial nenhuma. O status já diz o que houve.
    throw new ValidationError({
      message: "O Google não confirmou este acesso.",
      action: "Tente entrar de novo.",
    });
  }

  const body = (await response.json()) as { id_token?: string };

  if (!body.id_token) {
    throw new ServiceError({
      message: "O Google respondeu de um jeito inesperado.",
      cause: "A resposta do endpoint de token veio sem `id_token`.",
    });
  }

  return readIdToken(body.id_token, clientId);
}

type IdTokenClaims = {
  iss?: string;
  aud?: string;
  exp?: number;
  sub?: string;
  email?: string;
  email_verified?: boolean | string;
  name?: string;
};

// A assinatura do `id_token` **não** é conferida aqui, de propósito, e isso não
// é um atalho: o token acabou de chegar pela nossa própria conexão TLS com o
// endpoint de token do Google, autenticada com o segredo do cliente. Não houve
// intermediário entre quem emitiu e quem lê. É a dispensa que o próprio
// OpenID Connect prevê (Core 1.0, seção 3.1.3.7, item 6) para o fluxo de
// authorization code.
//
// O que **é** conferido são as afirmações do token, porque elas continuam
// valendo alguma coisa: `iss` e `aud` garantem que este token foi emitido pelo
// Google para a nossa aplicação e não para outra, e `exp` que ele não é um
// token velho reaproveitado.
function readIdToken(idToken: string, clientId: string): GoogleProfile {
  const claims = decodeClaims(idToken);

  if (!claims.iss || !VALID_ISSUERS.includes(claims.iss)) {
    throw invalidTokenError("O emissor do token não é o Google.");
  }

  if (claims.aud !== clientId) {
    throw invalidTokenError("O token foi emitido para outra aplicação.");
  }

  const nowInSeconds = Math.floor(Date.now() / 1000);

  if (!claims.exp || claims.exp + CLOCK_SKEW_IN_SECONDS < nowInSeconds) {
    throw invalidTokenError("O token já expirou.");
  }

  if (!claims.sub || !claims.email) {
    throw invalidTokenError("O token veio sem identificador ou sem e-mail.");
  }

  return {
    sub: claims.sub,
    email: claims.email,
    // O Google manda booleano, mas a especificação permite a string "true", e
    // a diferença aqui decide se a conta é ligada a um e-mail ou não.
    emailVerified:
      claims.email_verified === true || claims.email_verified === "true",
    name: claims.name?.trim() || null,
  };
}

function decodeClaims(idToken: string): IdTokenClaims {
  const payload = idToken.split(".")[1];

  if (!payload) {
    throw invalidTokenError("O token não tem o formato de um JWT.");
  }

  try {
    return JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
  } catch (error) {
    throw new ServiceError({
      message: "O Google respondeu de um jeito inesperado.",
      cause: error,
    });
  }
}

function invalidTokenError(reason: string) {
  return new ServiceError({
    message: "O Google respondeu de um jeito inesperado.",
    cause: `id_token recusado: ${reason}`,
  });
}

const googleOAuth = {
  isConfigured,
  getRedirectUri,
  createAuthorizationRequest,
  exchangeCodeForProfile,
  readIdToken,
};

export default googleOAuth;
