import { runner } from "node-pg-migrate";
import { resolve } from "node:path";
import postgres from "infra/postgres";

const defaultMigrationOptions = {
  dryRun: true,
  dir: resolve("infra", "migrations"),
  direction: "up" as const,
  log: () => {},
  migrationsTable: "pgmigrations",
};

async function listPendingMigrations() {
  let dbClient;

  try {
    // `pooled: false`: os advisory locks do node-pg-migrate são session-scoped
    // e não sobrevivem ao PgBouncer do Neon.
    dbClient = await postgres.getDb({ pooled: false });

    return await runner({ ...defaultMigrationOptions, dbClient });
  } finally {
    await dbClient?.end();
  }
}

async function runPendingMigrations() {
  let dbClient;

  try {
    dbClient = await postgres.getDb({ pooled: false });

    return await runner({
      ...defaultMigrationOptions,
      dbClient,
      dryRun: false,
    });
  } finally {
    await dbClient?.end();
  }
}

const migrator = {
  listPendingMigrations,
  runPendingMigrations,
};

export default migrator;
