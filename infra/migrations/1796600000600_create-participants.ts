import type { MigrationBuilder } from "node-pg-migrate";

export async function up(pgm: MigrationBuilder): Promise<void> {
  pgm.createTable("participants", {
    id: {
      type: "uuid",
      primaryKey: true,
      default: pgm.func("gen_random_uuid()"),
    },

    event_id: {
      type: "uuid",
      notNull: true,
      references: "events",
      onDelete: "CASCADE",
    },

    name: {
      type: "varchar(60)",
      notNull: true,
    },

    // O nome normalizado (sem maiúsculas nem acentos), calculado pela
    // aplicação em utils/names. É ele que garante nomes únicos por evento:
    // `unaccent` não é IMMUTABLE e não pode entrar num índice.
    name_key: {
      type: "text",
      notNull: true,
    },

    is_host: {
      type: "boolean",
      notNull: true,
      default: false,
    },

    shirt_size: { type: "varchar(5)" },
    pants_size: { type: "varchar(5)" },
    shoe_size: { type: "varchar(5)" },
    notes: { type: "varchar(500)" },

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

  pgm.addConstraint("participants", "participants_event_name_key_unique", {
    unique: ["event_id", "name_key"],
  });

  // Um anfitrião por evento.
  pgm.createIndex("participants", "event_id", {
    name: "participants_one_host_per_event",
    unique: true,
    where: "is_host",
  });
}

export const down = false;
