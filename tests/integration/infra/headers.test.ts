import orchestrator from "tests/orchestrator";
import webserver from "infra/webserver";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

// `<script type="application/json">` (o `__NEXT_DATA__`) é bloco de dados:
// o navegador nem tenta executar, e a CSP não o governa.
const NON_EXECUTABLE_TYPES = ["application/json", "application/ld+json"];

function findExecutableInlineScripts(html: string): string[] {
  const scriptTags = html.match(/<script\b[^>]*>/gi) ?? [];

  return scriptTags.filter((tag) => {
    if (/\bsrc\s*=/i.test(tag)) return false;
    const type = tag.match(/\btype\s*=\s*["']([^"']*)["']/i)?.[1];
    return !type || !NON_EXECUTABLE_TYPES.includes(type.trim().toLowerCase());
  });
}

describe("Security headers", () => {
  test("The home page sends the security headers", async () => {
    const response = await fetch(`${webserver.origin}/`, {
      headers: orchestrator.headersFromUniqueIp(),
    });

    expect(response.headers.get("x-content-type-options")).toBe("nosniff");
    expect(response.headers.get("x-frame-options")).toBe("DENY");
    expect(response.headers.get("referrer-policy")).toBe(
      "strict-origin-when-cross-origin",
    );
    expect(response.headers.get("content-security-policy")).toContain(
      "frame-ancestors 'none'",
    );
  });

  test("API responses send them too", async () => {
    const response = await fetch(`${webserver.origin}/api/status`, {
      headers: orchestrator.headersFromUniqueIp(),
    });

    expect(response.headers.get("x-content-type-options")).toBe("nosniff");
  });

  // Em produção o `script-src` é só `'self'`. Se uma página passar a ter
  // script inline executável, ela sobe em branco lá; aqui falha antes.
  test("Pages have no executable inline script", async () => {
    const { createdEvent } = await orchestrator.createEventWithParticipants();
    const paths = ["/", "/entrar", `/e/${createdEvent.access_token}`];

    for (const path of paths) {
      const response = await fetch(`${webserver.origin}${path}`, {
        headers: orchestrator.headersFromUniqueIp(),
      });
      const inlineScripts = findExecutableInlineScripts(await response.text());
      expect({ path, inlineScripts }).toEqual({ path, inlineScripts: [] });
    }
  });
});
