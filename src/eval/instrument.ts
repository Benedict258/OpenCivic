// Preload for evaluation runs: node --import ./src/eval/instrument.ts src/eval/cli.ts
// Counts model calls per question (task, replying model) and HTTP statuses per provider host. Changes no behaviour.
// Writes CALLS_LOG (default var/eval/calls.jsonl): one line per question, then one line of HTTP counts. No question text.
import { AsyncLocalStorage } from "node:async_hooks";
import { appendFileSync, mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { AnswerService } from "../core/pipeline.ts";
import { ModelRouter } from "../models/router.ts";

const log = process.env.CALLS_LOG ?? "var/eval/calls.jsonl";
mkdirSync(dirname(log), { recursive: true });
const question = new AsyncLocalStorage<Array<{ task: string; model: string | null }>>();
const http: Record<string, Record<string, number>> = {};

/** Provider name only: hosts and URLs are never written. */
const provider = (url: string) => (url.includes("generativelanguage") ? "gemini" : url.includes("openrouter") ? "openrouter" : "natlas");

const realFetch = globalThis.fetch;
globalThis.fetch = (async (input: Parameters<typeof fetch>[0], init?: RequestInit) => {
  const name = provider(String(input instanceof Request ? input.url : input));
  const count = (key: string) => ((http[name] ??= {})[key] = (http[name]![key] ?? 0) + 1);
  try {
    const res = await realFetch(input, init);
    count(String(res.status));
    return res;
  } catch (err) {
    count("no response");
    throw err;
  }
}) as typeof fetch;

const realChat = ModelRouter.prototype.chat;
ModelRouter.prototype.chat = async function (this: ModelRouter, ...args: Parameters<typeof realChat>) {
  const call = { task: args[0].task, model: null as string | null };
  question.getStore()?.push(call);
  const reply = await realChat.apply(this, args);
  call.model = reply.provenance.model;
  if (call.task === "relevance") appendFileSync(log.replace(/\.jsonl$/, "") + ".relevance.jsonl", JSON.stringify({ user: args[0].user, reply: reply.text.trim() }) + "\n");
  return reply;
};

const realAsk = AnswerService.prototype.ask;
AnswerService.prototype.ask = function (this: AnswerService, input: Parameters<typeof realAsk>[0]) {
  const calls: Array<{ task: string; model: string | null }> = [];
  return question.run(calls, async () => {
    const result = await realAsk.call(this, input);
    appendFileSync(log, JSON.stringify({ language: input.language, status: result.status, reason: result.reason ?? null, calls }) + "\n");
    return result;
  });
};

process.on("exit", () => appendFileSync(log, JSON.stringify({ http }) + "\n"));
