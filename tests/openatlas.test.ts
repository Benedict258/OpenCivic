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

describe("N-ATLaS speech (shapes of the self-hosted gateway, seen live 2026-12-05)", () => {
  const RIFF = new Uint8Array([0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0, 0x57, 0x41, 0x56, 0x45]);

  it("speech output: always asks for MMS, reads audio_base64, and credits the real speech model (not N-ATLaS)", async () => {
    const bodies: any[] = [];
    const f = (async (_url: string, init: RequestInit) => {
      bodies.push(JSON.parse(String(init.body)));
      return new Response(JSON.stringify({ audio_base64: Buffer.from(RIFF).toString("base64"), format: "wav", model: "facebook/mms-tts-hau", engine: "mms" }), { status: 200 });
    }) as unknown as typeof fetch;
    const r = await new OpenAtlasProvider({ apiKey: "k", baseURL: "https://g.example/v1", fetch: f }).speak({ text: "Sannu", language: "ha", userId: "u" });
    expect(bodies[0].engine).toBe("mms");
    expect(Array.from(r.audio)).toEqual(Array.from(RIFF));
    expect(r.provenance).toMatchObject({ natlas: false, model: "facebook/mms-tts-hau", attribution: "Meta MMS-TTS (facebook/mms-tts-hau)" });
  });

  it("speech-to-text: sends a multipart upload with the audio file and language", async () => {
    let seen: FormData | null = null;
    const f = (async (_url: string, init: RequestInit) => {
      seen = init.body as FormData;
      return new Response(JSON.stringify({ text: "ta yaya zan duba", model: "n-atlas-asr-ha" }), { status: 200 });
    }) as unknown as typeof fetch;
    const r = await new OpenAtlasProvider({ apiKey: "k", baseURL: "https://g.example", fetch: f }).transcribe({ audio: RIFF, language: "ha", userId: "u" });
    expect(seen).toBeInstanceOf(FormData);
    expect(seen!.get("language")).toBe("ha");
    expect((seen!.get("audio") as File).type).toBe("audio/wav");
    expect(r.text).toBe("ta yaya zan duba");
    expect(r.provenance).toMatchObject({ natlas: true, attribution: NATLAS_ATTRIBUTION });
  });

  it("speech-to-text: falls back to the SDK's JSON body when a gateway rejects multipart", async () => {
    const kinds: string[] = [];
    const f = (async (_url: string, init: RequestInit) => {
      kinds.push(typeof init.body === "string" ? "json" : "multipart");
      return typeof init.body === "string"
        ? new Response(JSON.stringify({ text: "hello", model: "m" }), { status: 200 })
        : new Response("{}", { status: 422 });
    }) as unknown as typeof fetch;
    const r = await new OpenAtlasProvider({ apiKey: "k", baseURL: "https://g.example", fetch: f }).transcribe({ audio: RIFF, language: "en", userId: "u" });
    expect(kinds).toEqual(["multipart", "json"]);
    expect(r.text).toBe("hello");
  });

  it("treats a tunnel timeout (HTTP 524) as unavailable", async () => {
    const f = (async () => new Response("timeout", { status: 524 })) as unknown as typeof fetch;
    await expect(new OpenAtlasProvider({ apiKey: "k", baseURL: "https://g.example", fetch: f }).speak({ text: "x", language: "yo", userId: "u" })).rejects.toThrow("openatlas unavailable");
  });
});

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

  it.each([404, 401, 403])("treats HTTP %i (stale tunnel URL or wrong key) as unavailable, so the next provider answers", async (status) => {
    const p = new OpenAtlasProvider({ apiKey: "k", baseURL: "https://gateway.example" });
    (p as unknown as { client: { fetchImpl: typeof fetch } }).client.fetchImpl = (async () =>
      new Response(JSON.stringify({ error: { message: "not found" } }), { status, headers: { "Content-Type": "application/json" } })) as unknown as typeof fetch;
    await expect(p.chat({ task: "compose", system: "s", user: "u", language: "en", userId: "x" })).rejects.toThrow("openatlas unavailable");
  });
});
