import { existsSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import compress from "@fastify/compress";
import rateLimit from "@fastify/rate-limit";
import fastifyStatic from "@fastify/static";
import { ACCESS_HEADER, isExternal, tokenMatches } from "./access-gate.ts";
import Fastify, { type FastifyInstance, type FastifyRequest } from "fastify";
import { z } from "zod";
import type { Glossary } from "../core/glossary.ts";
import { MESSAGES_REVIEWED } from "../core/messages.ts";
import type { AnswerService } from "../core/pipeline.ts";
import { LANGUAGES } from "../core/types.ts";
import type { ModelRouter } from "../models/router.ts";
import { LicenceCapError, ProviderUnavailableError } from "../models/types.ts";
import { redactPersonalData } from "../core/pii.ts";
import type { FeedbackStore } from "./feedback.ts";
import type { SessionHasher } from "./session.ts";
import type { Orchestrator } from "../agent/orchestrator.ts";
import type { ContestedTopics } from "../core/contested.ts";
import type { Counters } from "./counters.ts";
import { fixedBundle, liteResult } from "./lite.ts";
import { speechText } from "../core/format.ts";

/** Decides, per hashed user, whether N-ATLaS may be used (see LicenceCapGuard). */
export interface CapGuard {
  admit(userId: string): { skipNatlas: boolean };
  markGatewayCap?(): void;
  status?(): { active: number; limit: number; softLimit: number; band: string };
}
export const NO_CAP_GUARD: CapGuard = { admit: () => ({ skipNatlas: false }) };

export interface AppDeps {
  answers: AnswerService;
  router: ModelRouter;
  glossary: Glossary;
  feedback: FeedbackStore;
  sessions: SessionHasher;
  capGuard?: CapGuard;
  mode: string;
  libraryBuilt: boolean;
  /** Native-speaker sign-off status (data/review-status.json). */
  reviewStatus?: Record<string, { interface: boolean; messages: boolean; glossary: boolean; answers: boolean }>;
  webRoot?: string;
  logger?: boolean;
  /**
   * Behind a reverse proxy: take the client IP from X-Forwarded-For so rate limits are per user. true trusts every hop
   * (first entry, which a client can set); a number trusts that many hops (the entry the nearest proxy appended).
   */
  trustProxy?: boolean | number;
  /**
   * Header that the platform proxy sets itself to the real client address (Fly.io: "fly-client-ip"). When set, rate
   * limits key on it instead of X-Forwarded-For, which a client can fill in with any value to dodge the limits
   * (seen on the first Fly deploy, 7 Dec 2026). Only set it when the proxy overwrites that header.
   */
  clientIpHeader?: string;
  /** Test tunnels only (TUNNEL_ACCESS_TOKEN): requests through a proxy or tunnel must send this token. Off when empty. */
  tunnelAccessToken?: string;
  /** gzip responses (D-055). Off only when explicitly false. */
  compression?: boolean;
  /** Optional features, each absent unless its flag is on. */
  agent?: Orchestrator;
  counters?: Counters;
  /** With counters on: GET /api/counters/export exists only when this is set. */
  exportToken?: string;
  lite?: { contested: ContestedTopics };
  status?: () => Promise<unknown>;
  about?: () => Record<string, unknown>;
}

const Language = z.enum(LANGUAGES);
const AskBody = z.object({
  question: z.string().trim().min(2).max(500),
  language: Language,
  detail: z.enum(["simple", "detailed"]).default("simple"),
  /** Used only when the agent is on. Held by the client; nothing is stored here. */
  context: z.object({ previousQuestion: z.string().trim().max(500).optional(), clarified: z.boolean().optional() }).optional(),
});
const TranscribeBody = z.object({
  /** Base64 audio, at most ~30 s of compressed speech. */
  audio: z.string().min(16).max(1_400_000),
  language: Language,
});
const SpeakBody = z.object({ text: z.string().trim().min(1).max(4000), language: Language });
const FeedbackBody = z.object({
  answerId: z.string().uuid(),
  language: Language,
  status: z.string().max(40),
  passageIds: z.array(z.string().max(120)).max(10),
  libraryVersion: z.string().max(40),
  provider: z.enum(["openatlas", "fallback", "mock", "none"]),
  problem: z.enum(["wrong", "unclear", "translation", "audio", "other"]),
  note: z.string().trim().max(1000).optional(),
  consent: z.boolean(),
  question: z.string().trim().max(500).optional(),
  answerText: z.string().trim().max(2000).optional(),
});

const trustHops = (hops: number) => (_addr: string, i: number) => i < hops;

export async function buildApp(deps: AppDeps): Promise<FastifyInstance> {
  const app = Fastify({
    bodyLimit: 1_600_000,
    // A hop count becomes a function (Fastify's types take no number): trust the first n hops from this server.
    trustProxy: typeof deps.trustProxy === "number" ? trustHops(deps.trustProxy) : (deps.trustProxy ?? false),
    logger: deps.logger
      ? {
          // Log method, path and status only: no IP addresses, headers or bodies.
          serializers: {
            req: (req: FastifyRequest) => ({ method: req.method, url: req.url.split("?")[0] }),
            res: (res: { statusCode: number }) => ({ statusCode: res.statusCode }),
          },
        }
      : false,
  });
  // Users are counted against the N-ATLaS licence only when N-ATLaS is actually configured.
  const natlasConfigured = deps.router.chain.some((p) => p.name === "openatlas");
  const capGuard = natlasConfigured ? (deps.capGuard ?? NO_CAP_GUARD) : NO_CAP_GUARD;
  deps.router.onLicenceCap = () => capGuard.markGatewayCap?.();
  const reviewStatus = deps.reviewStatus
    ? Object.fromEntries(Object.entries(deps.reviewStatus).filter(([k]) => !k.startsWith("_")))
    : MESSAGES_REVIEWED;

  // Temporary access gate for test tunnels (off unless a token is configured). Runs before everything else,
  // including the web app, so nothing is served through the tunnel without the token.
  const accessToken = deps.tunnelAccessToken ?? "";
  if (accessToken) {
    app.addHook("onRequest", async (req, reply) => {
      if (!isExternal(req.headers, req.socket.remoteAddress)) return;
      if (tokenMatches(req.headers[ACCESS_HEADER], accessToken)) return;
      return reply.code(401).send({ error: "access_token_required" });
    });
  }

  // gzip only (no brotli): the free host has a tenth of a CPU, and gzip at the default level is cheap. Compressible
  // types only (JSON, JS, CSS, HTML, SVG); speech audio is left as it is. Replies under 1 KB are sent uncompressed.
  if (deps.compression !== false) await app.register(compress, { encodings: ["gzip"], threshold: 1024 });

  const ipHeader = deps.clientIpHeader?.toLowerCase();
  await app.register(rateLimit, {
    max: 60,
    timeWindow: "1 minute",
    // The global limit protects the API. The web app's own files (HTML, JS, CSS, icons, service worker) are exempt:
    // they are static and cheap, and counting them let one shared address (a venue's Wi-Fi, a mobile carrier's NAT)
    // exhaust the 60-a-minute budget on page loads, after which the app shell itself got HTTP 429 and showed a blank page.
    allowList: (req) => !req.url.startsWith("/api/"),
    keyGenerator: (req) => {
      const v = ipHeader ? req.headers[ipHeader] : undefined;
      return (typeof v === "string" && v.trim()) || req.ip;
    },
  });

  app.addHook("onSend", async (_req, reply, payload) => {
    reply.header(
      "Content-Security-Policy",
      "default-src 'self'; media-src 'self' blob:; img-src 'self' data:; style-src 'self'; script-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'",
    );
    reply.header("X-Content-Type-Options", "nosniff");
    reply.header("Referrer-Policy", "no-referrer");
    reply.header("Permissions-Policy", "microphone=(self), camera=(), geolocation=()");
    return payload;
  });

  const userFor = (req: FastifyRequest) => deps.sessions.hash(req.headers["x-oc-session"] as string | undefined);

  app.get("/api/health", async () => ({
    ok: true,
    mode: deps.mode,
    library: {
      built: deps.libraryBuilt,
      version: deps.answers.library.version,
      documents: deps.answers.library.documents.length,
      passages: deps.answers.library.passages.length,
    },
    providers: deps.router.chain.map((p) => p.name),
    speech: { input: Boolean(deps.router.find("transcribe")), output: Boolean(deps.router.find("speak")) },
    // Counts only; no IDs.
    cap: capGuard.status?.() ?? null,
    translationsReviewed: reviewStatus,
  }));

  app.get("/api/sources", async () => ({
    libraryVersion: deps.answers.library.version,
    builtAt: deps.answers.library.builtAt,
    documents: deps.answers.library.documents.map(({ file: _file, ...doc }) => doc),
  }));

  // `local_draft` phrases are unreviewed and for search only (D-031, API 1.2.2): they never leave the server.
  // Draft phrases and search-only terms (D-055, D-060) help search but are never shown to users.
  const publicGlossary = { ...deps.glossary, terms: deps.glossary.terms.filter((t) => !t.search_only).map(({ local_draft: _draft, ...term }) => term) };
  app.get("/api/glossary", async () => publicGlossary);

  app.post("/api/ask", { config: { rateLimit: { max: 20, timeWindow: "1 minute" } } }, async (req, reply) => {
    const userId = userFor(req);
    if (!userId) return reply.code(400).send({ error: "missing_session" });
    const body = AskBody.safeParse(req.body);
    if (!body.success) return reply.code(400).send({ error: "invalid_request" });
    return answer(body.data, userId);
  });

  const answer = async (data: z.infer<typeof AskBody>, userId: string) => {
    const { skipNatlas } = capGuard.admit(userId);
    const { context, ...asked } = data;
    const result = deps.agent ? await deps.agent.ask({ ...asked, context, userId, skipNatlas }) : await deps.answers.ask({ ...asked, userId, skipNatlas });
    try {
      deps.counters?.add(result);
    } catch (err) {
      app.log.error(`counter not saved: ${(err as Error).name}`);
    }
    return result;
  };

  if (deps.lite) {
    const { contested } = deps.lite;
    app.get("/api/lite/fixed", async (req, reply) => {
      const language = Language.safeParse((req.query as { language?: string }).language);
      if (!language.success) return reply.code(400).send({ error: "invalid_request" });
      const bundle = fixedBundle(contested, (ids) => deps.answers.cite(ids), deps.answers.library.version, language.data);
      const etag = `"${bundle.version}"`;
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

  if (deps.counters && deps.exportToken) {
    const counters = deps.counters;
    const token = deps.exportToken;
    app.get("/api/counters/export", { config: { rateLimit: { max: 5, timeWindow: "1 minute" } } }, async (req, reply) => {
      const sent = /^Bearer (.+)$/.exec(req.headers.authorization ?? "")?.[1];
      if (!tokenMatches(sent, token)) return reply.code(401).header("WWW-Authenticate", "Bearer").send({ error: "unauthorized" });
      reply.header("Cache-Control", "no-store");
      return { exportedAt: new Date().toISOString(), note: "Counts since the counter file was created. On free hosting it is lost at each restart or redeploy.", topics: counters.rows() };
    });
  }

  if (deps.status) app.get("/api/status", async () => deps.status!());
  if (deps.about) {
    app.get("/api/about", async () => ({
      libraryVersion: deps.answers.library.version,
      sources: deps.answers.library.documents.map((d) => ({ id: d.id, title: d.title, publisher: d.publisher, publishedOn: d.publishedOn, url: d.url })),
      ...deps.about!(),
    }));
  }

  app.post("/api/transcribe", { config: { rateLimit: { max: 10, timeWindow: "1 minute" } } }, async (req, reply) => {
    const userId = userFor(req);
    if (!userId) return reply.code(400).send({ error: "missing_session" });
    const body = TranscribeBody.safeParse(req.body);
    if (!body.success) return reply.code(400).send({ error: "invalid_request" });
    const provider = deps.router.find("transcribe");
    if (!provider?.transcribe || capGuard.admit(userId).skipNatlas) return reply.code(503).send({ error: "speech_unavailable" });
    try {
      // Audio lives only in this request's memory. It is never written to disk or logged.
      const audio = Buffer.from(body.data.audio.replace(/^data:[^,]+,/, ""), "base64");
      const result = await provider.transcribe({ audio, language: body.data.language, userId });
      return { transcript: result.text, provenance: result.provenance };
    } catch (err) {
      if (err instanceof LicenceCapError) capGuard.markGatewayCap?.();
      if (err instanceof ProviderUnavailableError || err instanceof LicenceCapError) {
        return reply.code(503).send({ error: "speech_unavailable" });
      }
      throw err;
    }
  });

  app.post("/api/speak", { config: { rateLimit: { max: 20, timeWindow: "1 minute" } } }, async (req, reply) => {
    const userId = userFor(req);
    if (!userId) return reply.code(400).send({ error: "missing_session" });
    const body = SpeakBody.safeParse(req.body);
    if (!body.success) return reply.code(400).send({ error: "invalid_request" });
    const provider = deps.router.find("speak");
    if (!provider?.speak || capGuard.admit(userId).skipNatlas) return reply.code(503).send({ error: "speech_unavailable" });
    try {
      // Clean text only (D-065): no citation markers, bullets or bold marks, whatever the client sent.
      const result = await provider.speak({ text: speechText(body.data.text) || body.data.text.slice(0, 1000), language: body.data.language, userId });
      reply.header("Content-Type", result.mime);
      reply.header("X-OC-Speech-Model", result.provenance.model ?? "");
      reply.header("X-OC-Speech-Attribution", encodeURIComponent(result.provenance.attribution ?? ""));
      reply.header("Access-Control-Expose-Headers", "X-OC-Speech-Model, X-OC-Speech-Attribution");
      return reply.send(Buffer.from(result.audio));
    } catch (err) {
      if (err instanceof LicenceCapError) capGuard.markGatewayCap?.();
      if (err instanceof ProviderUnavailableError || err instanceof LicenceCapError) {
        return reply.code(503).send({ error: "speech_unavailable" });
      }
      throw err;
    }
  });

  app.post("/api/feedback", { config: { rateLimit: { max: 10, timeWindow: "1 minute" } } }, async (req, reply) => {
    const userId = userFor(req);
    const body = FeedbackBody.safeParse(req.body);
    if (!body.success) return reply.code(400).send({ error: "invalid_request" });
    // Anything the personal-data screen would flag is replaced before the report is stored or forwarded.
    const f = {
      ...body.data,
      note: body.data.note === undefined ? undefined : redactPersonalData(body.data.note),
      question: body.data.question === undefined ? undefined : redactPersonalData(body.data.question),
      answerText: body.data.answerText === undefined ? undefined : redactPersonalData(body.data.answerText),
    };
    const record = deps.feedback.add({
      answerId: f.answerId,
      language: f.language,
      status: f.status,
      passageIds: f.passageIds,
      libraryVersion: f.libraryVersion,
      provider: f.provider,
      problem: f.problem,
      note: f.note ?? null,
      consent: f.consent,
      // Question and answer text are stored only with consent.
      question: f.consent ? (f.question ?? null) : null,
      answerText: f.consent ? (f.answerText ?? null) : null,
    });
    // N-ATLaS corrections go to the OpenAtlas correction dataset only with consent, and only for N-ATLaS output.
    const reporter = deps.router.find("reportIssue");
    if (f.consent && f.provider === "openatlas" && f.question && f.answerText && reporter?.reportIssue) {
      reporter
        .reportIssue({
          kind: "chat",
          input: f.question,
          output: f.answerText,
          correction: f.note || "(no correction given; flagged by user)",
          language: f.language,
          note: `OpenCivic report: ${f.problem}`,
          userId: userId ?? undefined,
        })
        .catch(() => undefined);
    }
    return { id: record.id, retentionDays: deps.feedback.retentionDays };
  });

  app.delete("/api/feedback/:id", async (req, reply) => {
    const id = z.string().uuid().safeParse((req.params as { id?: string }).id);
    if (!id.success) return reply.code(400).send({ error: "invalid_request" });
    const removed = deps.feedback.purge({ id: id.data });
    return { removed };
  });

  const webRoot = deps.webRoot && resolve(deps.webRoot);
  if (webRoot && existsSync(webRoot)) {
    await app.register(fastifyStatic, { root: webRoot, wildcard: false });
    // Digital Asset Links for the Android app (a Trusted Web Activity): Android checks this file to hide the browser bar.
    // fastify-static skips dot-folders, so it is served here. It lists the app's package and signing-key fingerprint (both public).
    const assetLinks = join(webRoot, ".well-known", "assetlinks.json");
    app.get("/.well-known/assetlinks.json", async (_req, reply) => {
      if (!existsSync(assetLinks)) return reply.code(404).send({ error: "not_found" });
      return reply.header("cache-control", "public, max-age=3600").type("application/json").send(readFileSync(assetLinks, "utf8"));
    });
    app.setNotFoundHandler((req, reply) => {
      if (req.url.startsWith("/api/")) return reply.code(404).send({ error: "not_found" });
      // A missing file (an old hashed asset after a deploy, a mistyped icon) is a 404, never the HTML page: browsers
      // refuse HTML as a script or stylesheet. Page paths such as /app or /app/words get index.html (client routing).
      const path = req.url.split("?")[0]!;
      if (path.startsWith("/assets/") || /\.[a-z0-9]{2,12}$/i.test(path)) return reply.code(404).send({ error: "not_found" });
      return reply.sendFile("index.html");
    });
  }

  return app;
}
