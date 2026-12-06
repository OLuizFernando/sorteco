import type { MigrationBuilder } from "node-pg-migrate";

export async function up(pgm: MigrationBuilder): Promise<void> {
  // Só o que a pessoa curte: não existe "não curto". O `slug` é o caminho no
  // catálogo de código (models/catalog.ts), que não vai para o banco.
  pgm.createTable("participant_interests", {
    participant_id: {
      type: "uuid",
      notNull: true,
      references: "participants",
      onDelete: "CASCADE",
    },

    slug: {
      type: "text",
      notNull: true,
    },

    created_at: {
      type: "timestamptz",
      notNull: true,
      default: pgm.func("timezone('utc', now())"),
    },
  });

  pgm.addConstraint("participant_interests", "participant_interests_pkey", {
    primaryKey: ["participant_id", "slug"],
  });

  // O "+ Outro" de cada categoria/subcategoria, e a área geral "outros" para o
  // que a busca não achou.
  pgm.createTable("participant_custom_interests", {
    id: {
      type: "uuid",
      primaryKey: true,
      default: pgm.func("gen_random_uuid()"),
    },

    participant_id: {
      type: "uuid",
      notNull: true,
      references: "participants",
      onDelete: "CASCADE",
    },

    parent_slug: {
      type: "text",
      notNull: true,
    },

    text: {
      type: "varchar(40)",
      notNull: true,
    },

    created_at: {
      type: "timestamptz",
      notNull: true,
      default: pgm.func("timezone('utc', now())"),
    },
  });

  pgm.createIndex("participant_custom_interests", "participant_id");
}

export const down = false;
