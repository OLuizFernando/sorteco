import {
  cleanName,
  firstNameKey,
  normalizeName,
  parsePastedNames,
  shortName,
  callName,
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

  describe("shortName keeps the first two names", () => {
    test.each([
      ["Luiz Fernando de Matos Carvalho", "Luiz Fernando"],
      ["Maria da Silva Souza", "Maria Silva"],
      ["  Ana   dos  Santos ", "Ana Santos"],
      ["João e Silva", "João Silva"],
      ["Rafael", "Rafael"],
      ["Bia Costa", "Bia Costa"],
      ["Maria Da Glória", "Maria Glória"],
    ])("%s → %s", (input, expected) => {
      expect(shortName(input)).toBe(expected);
    });

    test("a name made only of connectives is kept as it came", () => {
      expect(shortName("de")).toBe("de");
    });
  });

  describe("callName is how the screen calls someone", () => {
    test.each([
      ["Ana Souza", "Ana"],
      ["Vó Lurdes", "Vó Lurdes"],
      ["tia Cida Pereira", "tia Cida"],
      ["Dona Maria", "Dona Maria"],
      ["Pedrinho", "Pedrinho"],
      ["Vó", "Vó"],
    ])("%s → %s", (input, expected) => {
      expect(callName(input)).toBe(expected);
    });
  });
});
