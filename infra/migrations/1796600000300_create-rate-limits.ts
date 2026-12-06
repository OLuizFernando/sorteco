import type { MigrationBuilder } from "node-pg-migrate";

export async function up(pgm: MigrationBuilder): Promise<void> {
  pgm.createTable("rate_limits", {
    // Nunca o IP ou o e-mail em claro: só o hash, o que mantém a chave com
    // tamanho fixo e deixa a tabela sem PII.
    key: {
      type: "text",
      notNull: true,
    },

    window_start: {
      type: "timestamptz",
      notNull: true,
    },

    hits: {
      type: "integer",
      notNull: true,
      default: 1,
    },
  });

  // A chave primária composta é o que permite contar com um único UPSERT
  // atômico, sem transação e sem disputa entre instâncias serverless.
  pgm.addConstraint("rate_limits", "rate_limits_pkey", {
    primaryKey: ["key", "window_start"],
  });

  // Usado apenas pela limpeza oportunista de janelas antigas.
  pgm.createIndex("rate_limits", "window_start");
}

export const down = false;
