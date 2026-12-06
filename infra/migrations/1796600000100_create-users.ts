import type { MigrationBuilder } from "node-pg-migrate";

export async function up(pgm: MigrationBuilder): Promise<void> {
  pgm.createTable("users", {
    id: {
      type: "uuid",
      primaryKey: true,
      default: pgm.func("gen_random_uuid()"),
    },

    // Nulo enquanto a pessoa não respondeu o "como você se chama?" do primeiro
    // acesso pelo magic link. Pelo Google o nome já chega preenchido.
    name: {
      type: "varchar(100)",
    },

    // Por que 254? https://stackoverflow.com/a/1199238/
    email: {
      type: "varchar(254)",
      notNull: true,
      unique: true,
    },

    // O `sub` da conta no Google, quando ela está ligada a uma.
    google_sub: {
      type: "text",
      unique: true,
    },

    // As permissões vivem na própria linha do usuário: `controller.canRequest`
    // precisa delas em toda requisição autenticada.
    features: {
      type: "text[]",
      notNull: true,
      default: "{}",
    },

    created_at: {
      type: "timestamptz",
      notNull: true,
      default: pgm.func("timezone('utc', now())"),
    },

    updated_at: {
      type: "timestamptz",
      notNull: true,
      default: pgm.func("timezone('utc', now())"),
    },
  });
}

export const down = false;
