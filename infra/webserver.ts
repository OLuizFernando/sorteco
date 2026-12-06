function getOrigin(): string {
  if (["test", "development"].includes(process.env.NODE_ENV)) {
    return "http://localhost:3000";
  }

  // Cada deploy de preview da Vercel tem uma URL própria, então ela só pode ser
  // descoberta em runtime.
  if (process.env.VERCEL_ENV === "preview" && process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`;
  }

  // Domínio de produção ainda a definir (ver docs/deploy.md). Enquanto não
  // houver um, a URL de produção da Vercel serve.
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  }

  return "https://sorteco.vercel.app";
}

const webserver = {
  origin: getOrigin(),
};

export default webserver;
