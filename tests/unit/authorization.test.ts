import authorization, { DEFAULT_USER_FEATURES } from "models/authorization";

const host = { features: DEFAULT_USER_FEATURES };

// "Toda saída passa por filterOutput": a resposta do sorteio leva só o que a
// tela usa, mesmo se o model um dia devolver mais (o par, por exemplo).
describe("filterOutput for manage:draw", () => {
  test("Status rows keep only who and whether they revealed", () => {
    const output = authorization.filterOutput(host, "manage:draw", [
      {
        participant_id: "p1",
        name: "Ana",
        revealed: true,
        receiver_id: "p2",
        revealed_at: new Date(),
      },
    ]);

    expect(output).toEqual([
      { participant_id: "p1", name: "Ana", revealed: true },
    ]);
  });

  test("The draw result is only its date", () => {
    const drawnAt = new Date("2026-12-06T12:00:00Z");

    const output = authorization.filterOutput(host, "manage:draw", {
      drawn_at: drawnAt,
      pairs: [["p1", "p2"]],
    });

    expect(output).toEqual({ drawn_at: drawnAt });
  });
});
