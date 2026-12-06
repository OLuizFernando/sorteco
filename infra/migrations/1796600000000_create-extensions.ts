import type { MigrationBuilder } from "node-pg-migrate";

// `unaccent` fica disponível para consultas; a unicidade de nomes usa uma
// chave normalizada pela aplicação (ver utils/names.ts), porque `unaccent` não
// é IMMUTABLE e não entra em índice.
export async function up(pgm: MigrationBuilder): Promise<void> {
  pgm.createExtension("unaccent", { ifNotExists: true });
}

export async function down(): Promise<void> {}
