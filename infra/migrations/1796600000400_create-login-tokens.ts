import type { MigrationBuilder } from "node-pg-migrate";

export async function up(pgm: MigrationBuilder): Promise<void> {
  pgm.createTable("login_tokens", {
    id: {
      type: "uuid",
      primaryKey: true,
      default: pgm.func("gen_random_uuid()"),
    },

    // O token pertence ao e-mail, não a uma conta: o primeiro login é o que
    // cria a conta, então ela pode ainda não existir quando o link sai.
    email: {
      type: "varchar(254)",
      notNull: true,
    },

    // sha256 do token do link. O token em si só existe no e-mail.
    token_hash: {
      type: "char(64)",
      notNull: true,
      unique: true,
    },

    expires_at: {
      type: "timestamptz",
      notNull: true,
    },

    used_at: {
      type: "timestamptz",
    },

    created_at: {
      type: "timestamptz",
      notNull: true,
      default: pgm.func("timezone('utc', now())"),
    },
  });
}

export const down = false;
