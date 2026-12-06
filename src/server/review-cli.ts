import { join } from "node:path";
import { FeedbackStore, REVIEW_MARKS, type FeedbackRecord, type ReviewMarkValue } from "./feedback.ts";

/**
 * Reviewer tool for "Report a problem" reports. It reads and writes the local report file directly, so it runs
 * on the host only. There is deliberately no web endpoint for it: the service has no sign-in, and reports hold
 * consented question and answer text.
 *
 *   npm run review -- list [open|all|confirmed|wrong|unclear|needs_native_speaker]
 *   npm run review -- show <id>
 *   npm run review -- mark <id> <mark> --by <name or role> [--note "text"]
 *   npm run review -- summary
 */

export function line(r: FeedbackRecord): string {
  const mark = r.review ? r.review.mark : "open";
  return `${r.id}  ${r.receivedAt.slice(0, 10)}  ${r.language}  ${r.problem.padEnd(11)} ${r.status.padEnd(14)} ${mark}`;
}

export function detail(r: FeedbackRecord): string {
  const rows = [
    `id:        ${r.id}`,
    `received:  ${r.receivedAt}`,
    `language:  ${r.language}`,
    `problem:   ${r.problem}${r.note ? ` (note: ${r.note})` : ""}`,
    `answer:    ${r.answerId}  status ${r.status}  provider ${r.provider}  library ${r.libraryVersion}`,
    `passages:  ${r.passageIds.join(", ") || "none"}`,
    r.consent ? `question:  ${r.question ?? "(none)"}` : "question:  (not stored: the reporter did not consent)",
    r.consent ? `answer text:\n${r.answerText ?? "(none)"}` : "answer text: (not stored)",
    r.review
      ? `review:    ${r.review.mark} by ${r.review.reviewer} on ${r.review.at.slice(0, 10)}${r.review.note ? ` (${r.review.note})` : ""}`
      : "review:    open",
  ];
  return rows.join("\n");
}

export function summary(records: FeedbackRecord[]): string {
  const count = (f: (r: FeedbackRecord) => boolean) => records.filter(f).length;
  const out = [`${records.length} reports; ${count((r) => !r.review)} open`];
  for (const m of REVIEW_MARKS) out.push(`  ${m}: ${count((r) => r.review?.mark === m)}`);
  const open = records.filter((r) => !r.review);
  const byLang = ["en", "ha", "yo", "ig"].map((l) => `${l} ${open.filter((r) => r.language === l).length}`).join(", ");
  out.push(`open by language: ${byLang}`);
  return out.join("\n");
}

export function filterRecords(records: FeedbackRecord[], which: string): FeedbackRecord[] {
  if (which === "all") return records;
  if (which === "open") return records.filter((r) => !r.review);
  return records.filter((r) => r.review?.mark === which);
}

function flag(args: string[], name: string): string | undefined {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : undefined;
}

export function run(argv: string[], store: FeedbackStore): { code: number; text: string } {
  const [cmd, ...rest] = argv;
  if (cmd === "list") {
    const which = rest[0] ?? "open";
    if (which !== "all" && which !== "open" && !REVIEW_MARKS.includes(which as ReviewMarkValue)) return { code: 2, text: `unknown filter: ${which}` };
    const rows = filterRecords(store.list(), which);
    return { code: 0, text: rows.length ? rows.map(line).join("\n") : `no ${which} reports` };
  }
  if (cmd === "show") {
    const r = store.list().find((x) => x.id === rest[0]);
    return r ? { code: 0, text: detail(r) } : { code: 1, text: "no such report (it may have been deleted or passed retention)" };
  }
  if (cmd === "mark") {
    const [id, mark] = rest;
    const by = flag(rest, "--by");
    if (!id || !mark || !by) return { code: 2, text: "usage: mark <id> <mark> --by <name or role> [--note text]" };
    if (!REVIEW_MARKS.includes(mark as ReviewMarkValue)) return { code: 2, text: `mark must be one of: ${REVIEW_MARKS.join(", ")}` };
    const done = store.mark(id, { mark: mark as ReviewMarkValue, reviewer: by, note: flag(rest, "--note") });
    return done ? { code: 0, text: `marked ${id} ${mark}` } : { code: 1, text: "no such report" };
  }
  if (cmd === "summary") return { code: 0, text: summary(store.list()) };
  return { code: 2, text: "commands: list [open|all|<mark>], show <id>, mark <id> <mark> --by <who> [--note text], summary" };
}

if (process.argv[1]?.endsWith("review-cli.ts")) {
  const retention = Number(process.env.FEEDBACK_RETENTION_DAYS ?? 30);
  const store = new FeedbackStore(join(process.env.DATA_DIR ?? "var", "feedback.jsonl"), retention);
  const { code, text } = run(process.argv.slice(2), store);
  console.log(text);
  process.exitCode = code;
}
