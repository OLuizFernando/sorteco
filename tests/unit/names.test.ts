import {
  cleanName,
  firstNameKey,
  normalizeName,
  parsePastedNames,
} from "utils/names";

describe("utils/names", () => {
  test("cleanName trims and collapses spaces", () => {
    expect(cleanName("  Ana   Souza  ")).toBe("Ana Souza");
  });

  test("normalizeName ignores case and accents", () => {
    expect(normalizeName("  Ána  Souza ")).toBe("ana souza");
    expect(normalizeName("JOÃO")).toBe(normalizeName("joao"));
  });

  test("parsePastedNames splits lines and drops blanks", () => {
    expect(parsePastedNames("Ana\n\n  Bruno  \r\nCarlos\n")).toEqual([
      "Ana",
      "Bruno",
      "Carlos",
    ]);
  });

  test("firstNameKey is the normalized first name", () => {
    expect(firstNameKey("Luiz Fernando")).toBe("luiz");
    expect(firstNameKey("  Álvaro  ")).toBe("alvaro");
  });
});
