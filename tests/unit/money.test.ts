import { centsFromReais, reaisFromCents } from "utils/money";

describe("centsFromReais", () => {
  test.each([
    ["50", 5000],
    ["50,00", 5000],
    ["50,5", 5050],
    ["49,90", 4990],
    ["1.000", 100000],
    ["1.000,00", 100000],
    ["R$ 30", 3000],
    [" 30 ", 3000],
  ])("%p → %p centavos", (text, cents) => {
    expect(centsFromReais(text)).toBe(cents);
  });

  test.each(["", "   ", "abc", "R$"])("%p is empty", (text) => {
    expect(centsFromReais(text)).toBeNull();
  });
});

describe("reaisFromCents", () => {
  test.each([
    [null, ""],
    [5000, "50"],
    [4990, "49,90"],
    [100000, "1000"],
  ])("%p → %p", (cents, text) => {
    expect(reaisFromCents(cents)).toBe(text);
  });

  test("Round-trips through centsFromReais", () => {
    expect(centsFromReais(reaisFromCents(4990))).toBe(4990);
  });
});
