import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { loadConfig } from "../src/config.ts";
import { ContestedTopics } from "../src/core/contested.ts";
import { embeddingFeatures } from "../src/core/embedding-setup.ts";
import { decodeVector, encodeVector, fuse, GeminiEmbedder, VectorIndex, type Embedder } from "../src/core/embeddings.ts";
import { loadGlossary } from "../src/core/glossary.ts";
import { parseGuardRestateReply } from "../src/core/guard.ts";
import { AnswerService } from "../src/core/pipeline.ts";
import { SemanticTopics } from "../src/core/semantic.ts";
import { ModelRouter } from "../src/models/router.ts";

const library = JSON.parse(readFileSync("sources/index/library.json", "utf8"));
const glossary = loadGlossary("data/glossary.json");
const topics = ContestedTopics.load("data/contested.json", glossary, library);

/** Two directions only: texts containing "zebra" point one way, everything else the other. */
const fake: Embedder = {
  model: "fake",
  dimensions: 2,
  embed: async (texts) => texts.map((t) => Float32Array.from(t.includes("zebra") ? [1, 0] : [0, 1])),
};
const broken: Embedder = { ...fake, embed: async () => Promise.reject(new Error("HTTP 429")) };
const ask = (service: AnswerService, question: string) => service.ask({ question, language: "en", detail: "simple", userId: "u" });

describe("embedding index", () => {
  it("round-trips vectors and refuses a file built for another library", () => {
    const v = Float32Array.from([0.6, 0.8]);
    expect([...decodeVector(encodeVector(v))]).toEqual([...v]);
    const file = { model: "fake", dimensions: 2, libraryVersion: "old", builtAt: "", vectors: {} };
    expect(() => new VectorIndex(file, library.passages, library.version)).toThrow(/npm run embed/);
  });

  it("ranks a passage found by both searches first", () => {
    const p = (id: string, score: number) => ({ passage: { ...library.passages[0], id }, score, matchedTerms: [] });
    expect(fuse([p("a", 9), p("b", 5)], [p("b", 0.9), p("c", 0.8)], 3).map((r) => r.passage.id)).toEqual(["b", "a", "c"]);
  });

  it("sends the task type and returns unit vectors", async () => {
    let body: any;
    const embedder = new GeminiEmbedder({
      apiKey: "k",
      fetch: (async (_url: string, init: RequestInit) => {
        body = JSON.parse(String(init.body));
        return new Response(JSON.stringify({ embeddings: [{ values: [3, 4] }] }));
      }) as typeof fetch,
    });
    const [v] = await embedder.embed(["q"], "query");
    expect(body.requests[0].taskType).toBe("RETRIEVAL_QUERY");
    expect(v![0]).toBeCloseTo(0.6);
  });
});

describe("semantic routing stage", () => {
  const semantic = new SemanticTopics(fake, { "voting-hours": ["zebra hours"] }, 0.9);
  const service = new AnswerService(library, glossary, new ModelRouter([]), topics, { semantic });

  it("routes a close match that the keywords missed", async () => {
    expect((await ask(service, "zebra crossing o clock")).reason).toBe("contested");
  });
  it("does not run before the personal-data screen or the rules", async () => {
    expect((await ask(service, "zebra: my phone is 08031234567")).reason).toBe("personal_data");
    expect((await ask(service, "zebra: who should I vote for?")).reason).toBe("partisan");
  });
  it("falls through below the threshold and when the embedding call fails", async () => {
    expect((await ask(service, "something unrelated entirely")).reason).not.toBe("contested");
    const failing = new AnswerService(library, glossary, new ModelRouter([]), topics, { semantic: new SemanticTopics(broken, { "voting-hours": ["zebra"] }, 0.9) });
    expect((await ask(failing, "zebra crossing o clock")).reason).not.toBe("contested");
  });
});

describe("hybrid search", () => {
  it("keeps the keyword results when the embedding call fails", async () => {
    const plain = await ask(new AnswerService(library, glossary, new ModelRouter([]), topics), "Who can observe an election?");
    const index = new VectorIndex({ model: "fake", dimensions: 2, libraryVersion: library.version, builtAt: "", vectors: Object.fromEntries(library.passages.map((p: { id: string }) => [p.id, encodeVector(Float32Array.from([0, 1]))])) }, library.passages, library.version);
    const withBroken = await ask(new AnswerService(library, glossary, new ModelRouter([]), topics, { hybrid: { embedder: broken, index } }), "Who can observe an election?");
    expect(withBroken.citations.map((c) => c.passageId)).toEqual(plain.citations.map((c) => c.passageId));
  });
  it("is off unless switched on", () => {
    expect(embeddingFeatures(loadConfig({ FALLBACK_API_KEY: "k" }), library)).toEqual({});
  });
});

describe("merged guard and restatement", () => {
  it("reads the label and the query, and tolerates a one-line reply", () => {
    expect(parseGuardRestateReply("ALLOWED\nhow to replace a lost PVC")).toEqual({ reason: null, query: "how to replace a lost PVC" });
    expect(parseGuardRestateReply("Line 1: PARTISAN\nLine 2: best party")).toEqual({ reason: "partisan", query: "best party" });
    expect(parseGuardRestateReply("HARMFUL")).toEqual({ reason: "harmful", query: "" });
  });
  it("makes one call instead of two for a Hausa question, and keeps English unchanged", async () => {
    const tasks: string[] = [];
    const provider = { name: "fallback" as const, chat: async (r: { task: string }) => (tasks.push(r.task), { text: r.task === "guard" ? "ALLOWED\nelection observers" : "NOT_IN_SOURCES", provenance: { provider: "fallback" as const, model: "m", attribution: null, natlas: false } }) };
    const service = new AnswerService(library, glossary, new ModelRouter([provider]), topics, { mergeGuardRestate: true });
    await service.ask({ question: "Su wa za su iya sa ido a zabe?", language: "ha", detail: "simple", userId: "u" });
    expect(tasks).toEqual(["guard", "compose"]);
    tasks.length = 0;
    await ask(service, "Who can observe an election?");
    expect(tasks).toEqual(["guard", "compose"]);
  });
});

describe("personal data never reaches the embedding provider", () => {
  it("screens before any embedding call, with both features on", async () => {
    const sent: string[] = [];
    const spy: Embedder = { ...fake, embed: async (texts, kind, signal) => (sent.push(...texts), fake.embed(texts, kind, signal)) };
    const index = new VectorIndex({ model: "fake", dimensions: 2, libraryVersion: library.version, builtAt: "", vectors: Object.fromEntries(library.passages.map((p: { id: string }) => [p.id, encodeVector(Float32Array.from([0, 1]))])) }, library.passages, library.version);
    const service = new AnswerService(library, glossary, new ModelRouter([]), topics, { hybrid: { embedder: spy, index }, semantic: new SemanticTopics(spy, { "voting-hours": ["zebra"] }, 0.9) });
    for (const question of ["My phone number is 08031234567, who can observe an election?", "Email me at ada@example.com about election observers"]) {
      expect((await ask(service, question)).reason).toBe("personal_data");
    }
    expect(sent).toEqual([]);
    await ask(service, "Who can observe an election?");
    expect(sent).toContain("Who can observe an election?");
  });
});
