import shareMessages from "utils/shareMessages";

const link = "https://sorteco.app/p/abc";

describe("utils/shareMessages", () => {
  test("Invite", () => {
    expect(shareMessages.invite("da Firma", link)).toBe(
      `Psiu! O amigo secreto da Firma já tem lista. Entre, escolha seu nome e marque do que você gosta: ${link}`,
    );
  });

  test("Draw done", () => {
    expect(shareMessages.drawn(link)).toBe(
      `Saiu o sorteio! Entre, escolha seu nome e descubra quem você tirou: ${link}`,
    );
  });

  test("Reminder for several people", () => {
    expect(shareMessages.reminder(["Ana", "Bruno", "Carlos"], link)).toBe(
      `Ana, Bruno e Carlos ainda não viram quem tiraram! ${link}`,
    );
    expect(shareMessages.reminder(["Ana", "Bruno"], link)).toBe(
      `Ana e Bruno ainda não viram quem tiraram! ${link}`,
    );
  });

  test("Reminder for one person", () => {
    expect(shareMessages.reminder(["Ana"], link)).toBe(
      `Ana ainda não viu quem tirou! ${link}`,
    );
  });

  test("WhatsApp link", () => {
    expect(shareMessages.whatsappUrl("a b&c")).toBe(
      "https://wa.me/?text=a%20b%26c",
    );
  });

  // A frase fixa é "O amigo secreto ___ já tem lista": o nome do evento
  // precisa encaixar sem repetir "amigo secreto" e sem erro de concordância.
  describe("Event name inside the invite", () => {
    test.each([
      ["Amigo secreto da Família 2026", "da Família 2026"],
      ["amigo secreto do trabalho", "do trabalho"],
      ["Família 2026", '"Família 2026"'],
      ["Natal", '"Natal"'],
      ["Amigo secreto", '"Amigo secreto"'],
      ["Dos primos", "dos primos"],
    ])("%p → %p", (eventName, expected) => {
      expect(shareMessages.inviteEventName(eventName)).toBe(expected);
    });
  });
});
