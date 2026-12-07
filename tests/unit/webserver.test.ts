// A origem é calculada quando o módulo carrega, então cada caso troca o
// ambiente e importa o módulo de novo, isolado.
const env = process.env as Record<string, string | undefined>;
const original = { ...env };

afterEach(() => {
  for (const key of Object.keys(env)) delete env[key];
  Object.assign(env, original);
});

function originWith(vars: Record<string, string | undefined>): string {
  // `process.env` grava `undefined` como a string "undefined": apagar é o que
  // simula a variável ausente.
  for (const [key, value] of Object.entries(vars)) {
    if (value === undefined) delete env[key];
    else env[key] = value;
  }
  let origin = "";
  jest.isolateModules(() => {
    origin = jest.requireActual("infra/webserver").default.origin;
  });
  return origin;
}

describe("infra/webserver", () => {
  test("Development uses localhost", () => {
    expect(originWith({ NODE_ENV: "development" })).toBe(
      "http://localhost:3000",
    );
  });

  test("Preview uses the deployment's own URL", () => {
    expect(
      originWith({
        NODE_ENV: "production",
        VERCEL_ENV: "preview",
        VERCEL_URL: "sorteco-abc123.vercel.app",
      }),
    ).toBe("https://sorteco-abc123.vercel.app");
  });

  test("Production uses the www domain, whatever Vercel reports", () => {
    expect(
      originWith({
        NODE_ENV: "production",
        VERCEL_ENV: "production",
        VERCEL_URL: "sorteco-abc123.vercel.app",
        VERCEL_PROJECT_PRODUCTION_URL: "sorteco.com.br",
      }),
    ).toBe("https://www.sorteco.com.br");
  });

  test("Production build outside Vercel uses the www domain", () => {
    expect(
      originWith({
        NODE_ENV: "production",
        VERCEL_ENV: undefined,
        VERCEL_URL: undefined,
        VERCEL_PROJECT_PRODUCTION_URL: undefined,
      }),
    ).toBe("https://www.sorteco.com.br");
  });
});
