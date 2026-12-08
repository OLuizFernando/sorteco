import orchestrator from "tests/orchestrator";
import webserver from "infra/webserver";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
});

const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

describe("GET /api/og/site", () => {
  test("Returns the site preview as a PNG the CDN can cache", async () => {
    const response = await fetch(`${webserver.origin}/api/og/site`, {
      headers: orchestrator.headersFromUniqueIp(),
    });

    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toBe("image/png");
    expect(response.headers.get("cache-control")).toContain("public");

    const bytes = new Uint8Array(await response.arrayBuffer());

    expect(Array.from(bytes.slice(0, 8))).toEqual(PNG_SIGNATURE);
  });
});
