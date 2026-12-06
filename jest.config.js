const dotenv = require("dotenv");
const dotenvExpand = require("dotenv-expand");

// O `.env.local` vem antes e ganha dos valores versionados, na mesma ordem que
// o `next dev` usa.
dotenvExpand.expand(dotenv.config({ path: ".env.local", quiet: true }));
dotenvExpand.expand(dotenv.config({ path: ".env.development" }));

const nextJest = require("next/jest");

const createJestConfig = nextJest({ dir: "." });

module.exports = async () => {
  const config = await createJestConfig({
    // Permite importar por caminho absoluto nos testes (`infra/postgres`,
    // `tests/orchestrator`), igual ao resto da aplicação.
    moduleDirectories: ["node_modules", "<rootDir>"],
    testTimeout: 60000,
  })();

  // Pacotes ESM puro: tirá-los da lista de ignorados faz o SWC transpilá-los.
  config.transformIgnorePatterns = [
    "/node_modules/(?!(@faker-js/faker|node-pg-migrate)/)",
    "^.+\\.module\\.(css|sass|scss)$",
  ];

  return config;
};
