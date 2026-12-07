function getOrigin(): string {
  if (["test", "development"].includes(process.env.NODE_ENV)) {
    return "http://localhost:3000";
  }

  // Cada deploy de preview da Vercel tem uma URL própria, então ela só pode ser
  // descoberta em runtime.
  if (process.env.VERCEL_ENV === "preview" && process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`;
  }

  // Com o domínio próprio adicionado na Vercel, esta variável traz
  // `sorteco.com.br` (o domínio próprio mais curto do projeto; ver
  // docs/deploy.md).
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  }

  return "https://sorteco.com.br";
}

const webserver = {
  origin: getOrigin(),
};

export default webserver;
