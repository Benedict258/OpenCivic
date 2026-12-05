import { describe, expect, it } from "vitest";
import { NATLAS_ATTRIBUTION, OpenAtlasProvider } from "../src/models/openatlas.ts";

/** Captures the URL the SDK calls and replies like a self-hosted gateway that omits the attribution field. */
function gateway() {
  const urls: string[] = [];
  const fetchImpl = (async (url: string) => {
    urls.push(String(url));
    // The SDK returns the gateway's JSON as-is: { content, model, attribution? }. This gateway omits attribution.
    return new Response(JSON.stringify({ content: "YES", model: "n-atlas-llm" }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  }) as unknown as typeof fetch;
  return { urls, fetchImpl };
}

describe("N-ATLaS provider (OpenAtlas SDK)", () => {
  it("does not double /v1 when the base URL already ends with it (seen live: HTTP 404)", async () => {
    const { urls, fetchImpl } = gateway();
    const p = new OpenAtlasProvider({ apiKey: "k", baseURL: "https://gateway.example/v1" });
    // Inject the fake fetch into the SDK client.
    (p as unknown as { client: { fetchImpl: typeof fetch } }).client.fetchImpl = fetchImpl;
    await p.chat({ task: "compose", system: "s", user: "u", language: "en", userId: "x" }).catch(() => undefined);
    expect(urls[0]).toBe("https://gateway.example/v1/chat/completions");
  });

  it("always carries the required N-ATLaS attribution, even when the gateway omits it", async () => {
    const { fetchImpl } = gateway();
    const p = new OpenAtlasProvider({ apiKey: "k", baseURL: "https://gateway.example" });
    (p as unknown as { client: { fetchImpl: typeof fetch } }).client.fetchImpl = fetchImpl;
    const r = await p.chat({ task: "compose", system: "s", user: "u", language: "en", userId: "x" });
    expect(r.provenance).toMatchObject({ provider: "openatlas", natlas: true, attribution: NATLAS_ATTRIBUTION });
  });
});
