import fs from "node:fs";
const edit = (p, from, to) => {
  const raw = fs.readFileSync(p, "utf8");
  const eol = raw.includes("\r\n") ? "\r\n" : "\n";
  const s = raw.replaceAll("\r\n", "\n");
  if (!s.includes(from)) throw new Error(`not found in ${p}: ${from.slice(0, 60)}`);
  fs.writeFileSync(p, s.replace(from, () => to).replaceAll("\n", eol));
};

edit("src/config.ts", "  LIBRARY_PATH: z.string()", `  /** Bounded orchestrator with tools, follow-ups and a trace (API 1.3, D-046). */
  AGENT: z.enum(["on", "off"]).default("off"),
  /** Compare official pages with the reviewed copy (D-047). Needs FIRECRAWL_API_KEY. */
  SOURCE_FRESHNESS: z.enum(["on", "off"]).default("off"),
  FIRECRAWL_API_KEY: z.string().default(""),
  /** Anonymous (topic, language, outcome) counters (D-048). */
  COUNTERS: z.enum(["on", "off"]).default("off"),
  /** Low-bandwidth endpoints (D-049). */
  LITE_API: z.enum(["on", "off"]).default("off"),
  /** /api/status and /api/about (D-050). */
  STATUS_API: z.enum(["on", "off"]).default("off"),
  LIBRARY_PATH: z.string()`);

const T = "src/core/types.ts";
edit(T, '"conflicting_sources" | "contested";', '"conflicting_sources" | "contested" | "clarify";');
edit(T, "  reason?: RefusalReason | NotConfirmedReason;\n", "  reason?: RefusalReason | NotConfirmedReason;\n  /** Id of the fixed topic whose text this is. */\n  topic?: string;\n");

const P = "src/core/pipeline.ts";
edit(P, "  skipNatlas?: boolean;\n}", "  skipNatlas?: boolean;\n  /** Set by the orchestrator for its single rewrite: why the first draft was rejected. */\n  revise?: string[];\n}");
edit(P, "    const budget = new RequestBudget(this.requestLimitMs);\n", "    const budget = input.budget ?? new RequestBudget(this.requestLimitMs);\n");
edit(P, '        reason: "contested",\n        text: contested.topic.message[language],', '        reason: "contested",\n        topic: contested.topic.id,\n        text: contested.topic.message[language],');
edit(P, 'reason: "contested", text: fixed.topic.message[language],', 'reason: "contested", topic: fixed.topic.id, text: fixed.topic.message[language],');
edit(P, '        reason: "contested",\n        text: strayed.topic.message[language],', '        reason: "contested",\n        topic: strayed.topic.id,\n        text: strayed.topic.message[language],');
edit(P, "    const modelReason = merged ? merged.reason : await this.modelGuard(question, input);\n", "    // A rewrite of the same question has already passed the model guard.\n    const modelReason = input.revise ? null : merged ? merged.reason : await this.modelGuard(question, input);\n");
edit(P, "user: writeIn !== language && restated ? `${question}\\n(In English: ${restated})` : question,", "user: [\n            writeIn !== language && restated ? `${question}\\n(In English: ${restated})` : question,\n            ...(input.revise ? [`A first draft was rejected (${input.revise.slice(0, 3).join(\"; \")}). Write it again using only the passages, citing each sentence.`] : []),\n          ].join(\"\\n\"),");
edit(P, "  private async checkClaims(", "  /** The same search a question gets, without model calls (used by the retrieve_sections tool). */\n  async search(query: string): Promise<ScoredPassage[]> {\n    const found = retrieve(this.index, [query, ...expandQuery(this.glossary, query).expansions]);\n    return this.wholeSections(await this.withEmbeddings(found, query, \"\"));\n  }\n\n  private async checkClaims(");

edit("src/core/contested.ts", "  byId(id: string)", "  all(): ContestedMatch[] {\n    return this.topics.map((topic) => ({ topic, passages: this.resolve(topic) }));\n  }\n\n  byId(id: string)");

const A = "src/server/app.ts";
edit(A, 'import type { SessionHasher } from "./session.ts";', 'import type { SessionHasher } from "./session.ts";\nimport type { Orchestrator } from "../agent/orchestrator.ts";\nimport type { ContestedTopics } from "../core/contested.ts";\nimport type { Counters } from "./counters.ts";\nimport { fixedBundle, liteResult } from "./lite.ts";');
edit(A, "  tunnelAccessToken?: string;\n}", `  tunnelAccessToken?: string;
  /** Optional features, each absent unless its flag is on. */
  agent?: Orchestrator;
  counters?: Counters;
  lite?: { contested: ContestedTopics };
  status?: () => Promise<unknown>;
  about?: () => Record<string, unknown>;
}`);
edit(A, '  detail: z.enum(["simple", "detailed"]).default("simple"),\n});', `  detail: z.enum(["simple", "detailed"]).default("simple"),
  /** Used only when the agent is on. Held by the client; nothing is stored here. */
  context: z.object({ previousQuestion: z.string().trim().max(500).optional(), clarified: z.boolean().optional() }).optional(),
});`);
edit(A, `    const { skipNatlas } = capGuard.admit(userId);
    return deps.answers.ask({ ...body.data, userId, skipNatlas });
  });`, `    return answer(body.data, userId);
  });

  const answer = async (data: z.infer<typeof AskBody>, userId: string) => {
    const { skipNatlas } = capGuard.admit(userId);
    const { context, ...asked } = data;
    const result = deps.agent ? await deps.agent.ask({ ...asked, context, userId, skipNatlas }) : await deps.answers.ask({ ...asked, userId, skipNatlas });
    try {
      deps.counters?.add(result);
    } catch (err) {
      app.log.error(\`counter not saved: \${(err as Error).name}\`);
    }
    return result;
  };

  if (deps.lite) {
    const { contested } = deps.lite;
    app.get("/api/lite/fixed", async (req, reply) => {
      const language = Language.safeParse((req.query as { language?: string }).language);
      if (!language.success) return reply.code(400).send({ error: "invalid_request" });
      const bundle = fixedBundle(contested, (ids) => deps.answers.cite(ids), deps.answers.library.version, language.data);
      const etag = \`"\${bundle.version}"\`;
      reply.header("ETag", etag).header("Cache-Control", "public, max-age=3600");
      if (req.headers["if-none-match"] === etag) return reply.code(304).send();
      return bundle;
    });
    app.post("/api/lite/ask", { config: { rateLimit: { max: 20, timeWindow: "1 minute" } } }, async (req, reply) => {
      const userId = userFor(req);
      if (!userId) return reply.code(400).send({ error: "missing_session" });
      const body = AskBody.safeParse(req.body);
      if (!body.success) return reply.code(400).send({ error: "invalid_request" });
      return liteResult(await answer(body.data, userId));
    });
  }

  if (deps.status) app.get("/api/status", async () => deps.status!());
  if (deps.about) {
    app.get("/api/about", async () => ({
      libraryVersion: deps.answers.library.version,
      sources: deps.answers.library.documents.map((d) => ({ id: d.id, title: d.title, publisher: d.publisher, publishedOn: d.publishedOn, url: d.url })),
      ...deps.about!(),
    }));
  }`);

const I = "src/server/index.ts";
edit(I, 'import { buildApp } from "./app.ts";', 'import { Orchestrator } from "../agent/orchestrator.ts";\nimport { firecrawl } from "../sources/firecrawl.ts";\nimport { FreshnessChecker } from "../sources/freshness.ts";\nimport { Counters } from "./counters.ts";\nimport { about, probesFrom, providerStatus } from "./status.ts";\nimport { buildApp } from "./app.ts";');
const s = fs.readFileSync(I, "utf8").replaceAll("\r\n", "\n");
const start = s.indexOf("const app = await buildApp({\n  answers: new AnswerService(");
const end = s.indexOf("  trustProxy:", start);
const svc = s.slice(start + "const app = await buildApp({\n  answers: ".length, s.indexOf("\n  }),\n", start) + "\n  })".length)
  .replace("ContestedTopics.load(\"data/contested.json\", glossary, library)", "contested");
fs.writeFileSync(I, s.slice(0, start) + `const contested = ContestedTopics.load("data/contested.json", glossary, library);
const answers = ${svc};
const freshness =
  config.SOURCE_FRESHNESS === "on"
    ? new FreshnessChecker({ baseline: FreshnessChecker.loadBaseline("data/source-baseline.json"), scraper: config.FIRECRAWL_API_KEY ? firecrawl(config.FIRECRAWL_API_KEY) : null })
    : undefined;
const agent = config.AGENT === "on" ? new Orchestrator({ answers, library, glossary, contested, router, feedback, freshness }, config.REQUEST_LIMIT_MS) : undefined;
const app = await buildApp({
  answers,
  agent,
  counters: config.COUNTERS === "on" ? new Counters(join(config.DATA_DIR, "counters.json")) : undefined,
  lite: config.LITE_API === "on" ? { contested } : undefined,
  ...(config.STATUS_API === "on" ? { status: providerStatus(probesFrom(config)), about: () => about(config) } : {}),
` + s.slice(end));

edit("Dockerfile", "data/topic-examples.json ./data/", "data/topic-examples.json data/source-allowlist.json ./data/\nCOPY README.md ./README.md");
const pkg = JSON.parse(fs.readFileSync("package.json", "utf8"));
Object.assign(pkg.scripts, {
  "sources:fetch": "node --env-file-if-exists=.env src/sources/cli.ts",
  "faq:report": "node --env-file-if-exists=.env src/server/faq-cli.ts",
  "faq:export": "node --env-file-if-exists=.env src/server/faq-cli.ts export",
});
fs.writeFileSync("package.json", JSON.stringify(pkg, null, 2) + "\n");
fs.appendFileSync(".gitignore", "sources/staging/\n");
