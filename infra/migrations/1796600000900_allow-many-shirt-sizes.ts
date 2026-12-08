import type { MigrationBuilder } from "node-pg-migrate";

// Tem gente que veste M ou G, dependendo da peça: a camiseta passa a aceitar
// mais de um tamanho. Quem já tinha um tamanho escolhido continua com ele.
export async function up(pgm: MigrationBuilder): Promise<void> {
  pgm.sql(`
    ALTER TABLE participants
      ALTER COLUMN shirt_size TYPE varchar(5)[]
      USING CASE WHEN shirt_size IS NULL THEN '{}' ELSE ARRAY[shirt_size] END;
  `);

  pgm.renameColumn("participants", "shirt_size", "shirt_sizes");

  pgm.alterColumn("participants", "shirt_sizes", {
    notNull: true,
    default: "{}",
  });
}

export const down = false;
