import type { MigrationBuilder } from "node-pg-migrate";

export async function up(pgm: MigrationBuilder): Promise<void> {
  pgm.createTable("events", {
    id: {
      type: "uuid",
      primaryKey: true,
      default: pgm.func("gen_random_uuid()"),
    },

    owner_user_id: {
      type: "uuid",
      notNull: true,
      references: "users",
      onDelete: "CASCADE",
    },

    name: {
      type: "varchar(80)",
      notNull: true,
    },

    // `date`, sem hora nem fuso: é o dia da troca. "Arquivado" é calculado na
    // leitura contra o hoje de São Paulo (ver utils/dates), sem cron.
    exchange_date: {
      type: "date",
      notNull: true,
    },

    // Em centavos, para não haver ponto flutuante em dinheiro.
    budget_min_cents: {
      type: "integer",
      check: "budget_min_cents >= 0",
    },

    budget_max_cents: {
      type: "integer",
      check: "budget_max_cents >= 0",
    },

    location: {
      type: "varchar(200)",
    },

    description: {
      type: "varchar(1000)",
    },

    // O segredo do link dos participantes. Trocá-lo ("gerar novo link")
    // invalida o link antigo na hora.
    access_token: {
      type: "text",
      notNull: true,
      unique: true,
    },

    drawn_at: {
      type: "timestamptz",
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

  pgm.addConstraint("events", "events_budget_range_check", {
    check:
      "budget_max_cents IS NULL OR budget_min_cents IS NULL OR budget_max_cents >= budget_min_cents",
  });

  pgm.createIndex("events", "owner_user_id");
}

export const down = false;
