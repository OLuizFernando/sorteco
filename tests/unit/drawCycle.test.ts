import { buildCycle } from "utils/drawCycle";

function idsOf(count: number) {
  return Array.from({ length: count }, (_, index) => `p${index}`);
}

// Um gerador previsível: sempre o mesmo "aleatório" para a mesma semente.
function seededRandomInt(seed: number) {
  let state = seed;
  return (max: number) => {
    state = (state * 1103515245 + 12345) % 2147483648;
    return state % max;
  };
}

describe("utils/drawCycle", () => {
  test("Forms a single cycle covering everyone, for 3 to 30 people", () => {
    for (let count = 3; count <= 30; count++) {
      const ids = idsOf(count);
      const pairs = buildCycle(ids);

      expect(pairs).toHaveLength(count);
      expect(new Set(pairs.map((pair) => pair.giverId)).size).toBe(count);
      expect(new Set(pairs.map((pair) => pair.receiverId)).size).toBe(count);

      for (const pair of pairs) {
        expect(pair.giverId).not.toBe(pair.receiverId);
      }

      const receiverOf = new Map(
        pairs.map((pair) => [pair.giverId, pair.receiverId]),
      );

      for (const start of ids) {
        let current = start;
        let steps = 0;

        do {
          current = receiverOf.get(current)!;
          steps++;
        } while (current !== start && steps <= count);

        expect(steps).toBe(count);
      }
    }
  });

  test("Is reproducible with a deterministic random source", () => {
    const ids = idsOf(8);

    expect(buildCycle(ids, seededRandomInt(42))).toEqual(
      buildCycle(ids, seededRandomInt(42)),
    );
  });

  test("Does not change the input array", () => {
    const ids = idsOf(5);
    const copy = [...ids];

    buildCycle(ids);

    expect(ids).toEqual(copy);
  });

  test("Needs at least 3 people", () => {
    expect(() => buildCycle(idsOf(2))).toThrow();
  });
});
