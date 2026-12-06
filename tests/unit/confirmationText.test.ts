import { confirmationText } from "utils/confirmationText";

describe("utils/confirmationText", () => {
  test("In December it swears by Santa", () => {
    expect(confirmationText("Ana Souza", "2026-12-20")).toEqual({
      before: "Juro pelo Papai Noel que sou ",
      name: "Ana Souza",
      after: ", e não um curioso espiando o amigo secreto dos outros.",
    });
  });

  test("The rest of the year it is plain", () => {
    expect(confirmationText("Ana Souza", "2027-04-10")).toEqual({
      before: "Sou ",
      name: "Ana Souza",
      after:
        " de verdade, e não um curioso espiando o amigo secreto dos outros.",
    });
  });
});
