import type { MigrationBuilder } from "node-pg-migrate";

// Quem tirou quem. O banco garante o que o sorteio promete: cada pessoa dá um
// presente, recebe um, e ninguém tira a si mesmo.
export async function up(pgm: MigrationBuilder): Promise<void> {
  pgm.createTable("draw_assignments", {
    event_id: {
      type: "uuid",
      notNull: true,
      references: "events",
      onDelete: "CASCADE",
    },

    giver_id: {
      type: "uuid",
      notNull: true,
      references: "participants",
      onDelete: "CASCADE",
    },

    receiver_id: {
      type: "uuid",
      notNull: true,
      references: "participants",
      onDelete: "CASCADE",
    },

    // Quando a pessoa clicou em "Revelar quem eu tirei". É o que o anfitrião
    // acompanha, sem nunca ver o par.
    revealed_at: {
      type: "timestamptz",
    },
  });

  pgm.addConstraint("draw_assignments", "draw_assignments_pkey", {
    primaryKey: ["event_id", "giver_id"],
  });

  pgm.addConstraint("draw_assignments", "draw_assignments_receiver_unique", {
    unique: ["event_id", "receiver_id"],
  });

  pgm.addConstraint("draw_assignments", "draw_assignments_not_self", {
    check: "giver_id <> receiver_id",
  });
}

export const down = false;
