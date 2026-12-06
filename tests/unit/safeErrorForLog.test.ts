import { safeErrorForLog } from "utils/safeErrorForLog";

// O `detail` de um erro do Postgres traz valores da linha
// ("Key (event_id, name_key)=(..., ana souza) already exists"): nome é PII e
// não vai para o log.
function pgUniqueViolation() {
  return Object.assign(
    new Error('duplicate key value violates unique constraint "x"'),
    {
      code: "23505",
      constraint: "participants_event_id_name_key_key",
      table: "participants",
      detail: "Key (event_id, name_key)=(1, ana souza) already exists.",
      where: "SQL statement",
      parameters: ["Ana Souza"],
    },
  );
}

describe("safeErrorForLog", () => {
  test("Keeps what helps debugging and drops row values", () => {
    const logged = JSON.stringify(safeErrorForLog(pgUniqueViolation()));

    expect(logged).toContain("23505");
    expect(logged).toContain("participants_event_id_name_key_key");
    expect(logged).toContain("duplicate key value");
    expect(logged.toLowerCase()).not.toContain("ana souza");
  });

  test("Follows the cause chain", () => {
    const wrapper = new Error("Um erro interno não esperado aconteceu.", {
      cause: pgUniqueViolation(),
    });

    const logged = JSON.stringify(safeErrorForLog(wrapper));

    expect(logged).toContain("23505");
    expect(logged.toLowerCase()).not.toContain("ana souza");
  });

  test("Non-error values become a type name only", () => {
    expect(safeErrorForLog({ email: "a@b.com" })).toEqual({ type: "object" });
  });
});
