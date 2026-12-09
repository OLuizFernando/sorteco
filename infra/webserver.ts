import { CANONICAL_ORIGIN } from "utils/canonicalUrl";

function getOrigin(): string {
  if (["test", "development"].includes(process.env.NODE_ENV)) {
    return "http://localhost:3000";
  }

  // Cada deploy de preview da Vercel tem uma URL própria, então ela só pode ser
  // descoberta em runtime.
  if (process.env.VERCEL_ENV === "preview" && process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`;
  }

  // Fixa, e não VERCEL_PROJECT_PRODUCTION_URL: essa variável traz o domínio
  // próprio mais curto (`sorteco.com.br`), mas o principal é o `www` e a raiz
  // só redireciona para ele (ver docs/deploy.md). É daqui que saem os links dos
  // e-mails e dos eventos e a URI de retorno do Google.
  return CANONICAL_ORIGIN;
}

const webserver = {
  origin: getOrigin(),
};

export default webserver;
