import orchestrator from "tests/orchestrator";
import webserver from "infra/webserver";
import { LEGAL_ENTITY } from "utils/legalEntity";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

async function fetchPage(path: string) {
  const response = await fetch(`${webserver.origin}${path}`, {
    headers: orchestrator.headersFromUniqueIp(),
  });

  return { status: response.status, html: await response.text() };
}

describe("Páginas legais", () => {
  describe("Anonymous user", () => {
    test("GET /privacidade responde e traz as seções que a LGPD exige", async () => {
      const { status, html } = await fetchPage("/privacidade");

      expect(status).toBe(200);

      // Cada item é uma exigência, não preferência de redação: quem é o
      // controlador (art. 5º, VI), com que base legal (art. 7º), por quanto
      // tempo (art. 9º, II), com quem se divide, transferência internacional
      // (art. 33), direitos do titular (art. 18) e o canal para exercê-los.
      for (const required of [
        "Quem é o controlador",
        "base legal",
        "Por quanto tempo guardamos",
        "Com quem dividimos",
        "Transferência internacional",
        "Seus direitos",
        "ANPD",
        LEGAL_ENTITY.name,
        LEGAL_ENTITY.email,
      ]) {
        expect(html).toContain(required);
      }
    });

    test("GET /privacidade declara o que o login pelo Google traz", async () => {
      const { html } = await fetchPage("/privacidade");

      // A verificação do Google confere se a política explica o uso dos dados
      // dos escopos pedidos (`openid email profile`).
      expect(html).toContain("conta Google");
      expect(html).toContain("google_oauth");
    });

    test("GET /privacidade declara os dados de quem participa", async () => {
      const { html } = await fetchPage("/privacidade");

      // O participante não tem conta, mas deixa dados: os tamanhos, as
      // observações e os interesses. E o cookie do aparelho é dele.
      expect(html).toContain("tamanhos");
      expect(html).toContain("sorteco_p_");
    });

    test("GET /privacidade declara a contagem de acessos e como o link é protegido", async () => {
      const { html } = await fetchPage("/privacidade");

      // O `_app.tsx` carrega o Vercel Analytics e o Speed Insights; a política
      // precisa dizer isso, e que o token do link não sai do navegador.
      expect(html).toContain("Vercel Analytics");
      expect(html).toContain("Speed Insights");
      expect(html).toContain("/e/[accessToken]");
    });

    test("GET /termos responde e traz o que o serviço é e o foro", async () => {
      const { status, html } = await fetchPage("/termos");

      expect(status).toBe(200);
      expect(html).toContain("gratuito");
      expect(html).toContain("Lei aplicável e foro");
      expect(html).toContain(LEGAL_ENTITY.email);
    });

    test("A home linka as duas, que é o que a verificação do Google exige", async () => {
      // A brand verification do Google pede o link da política de privacidade
      // na homepage do domínio verificado. Se este teste cair, a tela de
      // consentimento do login pelo Google perde o nome da marca.
      const { status, html } = await fetchPage("/");

      expect(status).toBe(200);
      expect(html).toContain('href="/privacidade"');
      expect(html).toContain('href="/termos"');
    });

    test("A tela de entrada aponta para os dois documentos que o aceite cobre", async () => {
      const { html } = await fetchPage("/entrar");

      expect(html).toContain("Ao entrar, você aceita");
      expect(html).toContain('href="/termos"');
      expect(html).toContain('href="/privacidade"');
    });

    test("O perfil do participante leva à política sem sair dele", async () => {
      const { createdEvent, participants } =
        await orchestrator.createEventWithParticipants();

      const { status, html } = await fetchPage(
        `/e/${createdEvent.access_token}/${participants[0].id}`,
      );

      // `target="_blank"`: o participante pode estar no meio do perfil.
      expect(status).toBe(200);
      expect(html).toContain('href="/privacidade"');
      expect(html).toContain('target="_blank"');
    });

    test("A página do evento leva à política", async () => {
      const { createdEvent } = await orchestrator.createEventWithParticipants();

      const { status, html } = await fetchPage(
        `/e/${createdEvent.access_token}`,
      );

      expect(status).toBe(200);
      expect(html).toContain('href="/privacidade"');
    });
  });

  describe("Host", () => {
    test("O painel leva aos dois documentos", async () => {
      const { cookie, user } = await orchestrator.createUserWithSession({
        name: "Anfitriã",
      });
      const createdEvent = await orchestrator.createEvent(user.id);

      for (const path of [
        "/eventos",
        "/eventos/novo",
        `/eventos/${createdEvent.id}`,
      ]) {
        const response = await fetch(`${webserver.origin}${path}`, {
          headers: { ...orchestrator.headersFromUniqueIp(), cookie },
          redirect: "manual",
        });
        const html = await response.text();

        expect(response.status).toBe(200);
        expect(html).toContain('href="/privacidade"');
        expect(html).toContain('href="/termos"');
      }
    });
  });
});
