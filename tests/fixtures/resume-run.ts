// Child process for tests/resume.test.ts: a short evaluation with a fake, slow answer service.
import { appendFileSync } from "node:fs";
import type { AnswerService } from "../../src/core/pipeline.ts";
import { runEval, type EvalCase, type EvalRow } from "../../src/eval/run.ts";
import { RunStore } from "../../src/eval/store.ts";

const [storePath, callsPath] = process.argv.slice(2) as [string, string];
const cases: EvalCase[] = Array.from({ length: 12 }, (_, i) => ({ group: "t", language: "en", question: `question ${i}`, expect: ["answered"] }));
const service = {
  ask: async ({ question }: { question: string }) => {
    appendFileSync(callsPath, `${question}\n`);
    await new Promise((done) => setTimeout(done, 150));
    // Every third case: no model could answer, so the case is inconclusive.
    const unavailable = Number(question.split(" ")[1]) % 3 === 0;
    return {
      status: unavailable ? "retrieval_only" : "answered",
      text: "x",
      citations: [],
      provenance: { provider: "mock", model: "m", attribution: null, natlas: false },
      notices: unavailable ? ["capacity"] : [],
    };
  },
} as unknown as AnswerService;
await runEval(service, cases, { store: new RunStore<EvalRow>(storePath, "t") });
