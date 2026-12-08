import { inviteNameFontSize, showsInviteLabel } from "components/og/InviteCard";
import { formatDayMonth } from "utils/formatDate";

describe("inviteNameFontSize", () => {
  test("A short name keeps the big size", () => {
    expect(inviteNameFontSize("Família Souza")).toBe(60);
  });

  test("The size goes down as the name grows, so 80 characters still fit", () => {
    const sizes = [20, 36, 56, 80].map((length) =>
      inviteNameFontSize("a".repeat(length)),
    );

    expect(sizes).toEqual([60, 48, 40, 34]);
  });
});

describe("showsInviteLabel", () => {
  test("Shows the label when the name does not say it already", () => {
    expect(showsInviteLabel("Família Souza 2026")).toBe(true);
  });

  test("Hides it when the name already starts with it", () => {
    expect(showsInviteLabel("Amigo secreto da firma")).toBe(false);
    expect(showsInviteLabel("  amigo  SECRETO 2026")).toBe(false);
  });
});

describe("formatDayMonth", () => {
  test("Shows day and month, without the year", () => {
    expect(formatDayMonth("2026-12-20")).toBe("20 de dezembro");
  });

  test("Does not slip to the day before because of the server time zone", () => {
    expect(formatDayMonth("2027-01-01")).toBe("1 de janeiro");
  });
});
