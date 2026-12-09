import { maskAnalyticsPathname, maskAnalyticsUrl } from "utils/analyticsUrl";

const ORIGIN = "https://www.sorteco.com.br";
// O formato real: 32 bytes em base64url (`models/event.ts`).
const ACCESS_TOKEN = "q3Zt0-Xb9_LkP2mWvR7sYc4NdH1eJ6aFgU8iOoTzQ5E";
const UUID = "6f1b2c3d-4e5f-4a6b-8c9d-0e1f2a3b4c5d";

describe("maskAnalyticsUrl", () => {
  describe("Link do evento", () => {
    test("troca o token pelo formato da rota", () => {
      expect(maskAnalyticsUrl(`${ORIGIN}/e/${ACCESS_TOKEN}`)).toBe(
        `${ORIGIN}/e/[accessToken]`,
      );
    });

    test("esconde o token e o participante na tela do perfil", () => {
      expect(maskAnalyticsUrl(`${ORIGIN}/e/${ACCESS_TOKEN}/${UUID}`)).toBe(
        `${ORIGIN}/e/[accessToken]/[participantId]`,
      );
    });

    test("não deixa o nome escolhido voltar pela query string", () => {
      expect(
        maskAnalyticsUrl(`${ORIGIN}/e/${ACCESS_TOKEN}?pessoa=${UUID}`),
      ).toBe(`${ORIGIN}/e/[accessToken]`);
    });
  });

  describe("Área do anfitrião", () => {
    test("esconde o id do evento", () => {
      expect(maskAnalyticsUrl(`${ORIGIN}/eventos/${UUID}`)).toBe(
        `${ORIGIN}/eventos/[eventId]`,
      );
    });

    test("não manda o token do link de entrada", () => {
      expect(
        maskAnalyticsUrl(`${ORIGIN}/entrar/confirmar?token=${"a".repeat(64)}`),
      ).toBe(`${ORIGIN}/entrar/confirmar`);
    });
  });

  describe("Rota que ainda não está na lista", () => {
    test("corta o UUID", () => {
      expect(maskAnalyticsUrl(`${ORIGIN}/algo/${UUID}`)).toBe(
        `${ORIGIN}/algo/[redigido]`,
      );
    });

    test("corta o token em base64url", () => {
      expect(maskAnalyticsUrl(`${ORIGIN}/convite/${ACCESS_TOKEN}`)).toBe(
        `${ORIGIN}/convite/[redigido]`,
      );
    });
  });

  describe("Páginas públicas", () => {
    test("mantêm o caminho", () => {
      expect(maskAnalyticsUrl(`${ORIGIN}/ideias-de-presente/cultura-pop`)).toBe(
        `${ORIGIN}/ideias-de-presente/cultura-pop`,
      );
    });

    test("a home continua sendo a home", () => {
      expect(maskAnalyticsUrl(`${ORIGIN}/`)).toBe(`${ORIGIN}/`);
    });
  });

  test("Entrada que não dá para interpretar vira a home", () => {
    expect(maskAnalyticsUrl("nada disso é uma URL")).toBe("/");
  });
});

describe("maskAnalyticsPathname", () => {
  test("a rota do Next passa como está", () => {
    expect(maskAnalyticsPathname("/e/[accessToken]")).toBe("/e/[accessToken]");
  });

  test("o caminho preenchido perde o token", () => {
    expect(maskAnalyticsPathname(`/e/${ACCESS_TOKEN}`)).toBe(
      "/e/[accessToken]",
    );
  });
});
