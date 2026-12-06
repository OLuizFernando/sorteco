import { isArchived, isDecember, todayInSaoPaulo } from "utils/dates";

describe("utils/dates", () => {
  const lateNightInBrazil = new Date("2026-12-24T02:30:00Z");

  test("Today is counted in São Paulo, not in UTC", () => {
    expect(todayInSaoPaulo(lateNightInBrazil)).toBe("2026-12-23");
  });

  test("The exchange day itself is not archived", () => {
    expect(isArchived("2026-12-23", lateNightInBrazil)).toBe(false);
  });

  test("The day after the exchange is archived", () => {
    expect(isArchived("2026-12-22", lateNightInBrazil)).toBe(true);
  });

  test("December is detected from the exchange date", () => {
    expect(isDecember("2026-12-01")).toBe(true);
    expect(isDecember("2026-12-31")).toBe(true);
    expect(isDecember("2026-11-30")).toBe(false);
    expect(isDecember("2027-01-01")).toBe(false);
  });
});
