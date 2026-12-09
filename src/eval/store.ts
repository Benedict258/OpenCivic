import { createHash } from "node:crypto";
import { appendFileSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import { dirname } from "node:path";

/**
 * Append-only results file for one evaluation run: one JSON line per finished case, keyed by run name and case id.
 * A run that is killed can be started again with the same name: finished cases are skipped. A last line cut off by
 * the kill is ignored. Inconclusive cases are stored as inconclusive and are not run again unless asked.
 */
export class RunStore<Row> {
  readonly run: string;
  private readonly path: string;
  private readonly done = new Map<string, Row>();

  constructor(path: string, run: string) {
    this.path = path;
    this.run = run;
    mkdirSync(dirname(path), { recursive: true });
    if (!existsSync(path)) return;
    const text = readFileSync(path, "utf8");
    // A kill can leave a half-written last line: end it, so the next result starts on a line of its own.
    if (text.length > 0 && !text.endsWith("\n")) appendFileSync(path, "\n");
    for (const line of text.split("\n")) {
      try {
        const entry = JSON.parse(line) as { run: string; id: string; row: Row };
        if (entry.run === run) this.done.set(entry.id, entry.row);
      } catch {
        // an empty or cut-off line
      }
    }
  }

  has(id: string): boolean {
    return this.done.has(id);
  }

  get(id: string): Row | undefined {
    return this.done.get(id);
  }

  get size(): number {
    return this.done.size;
  }

  /** Written straight away, so a kill loses at most the case in progress. */
  add(id: string, row: Row): void {
    this.done.set(id, row);
    appendFileSync(this.path, `${JSON.stringify({ run: this.run, id, row })}\n`);
  }

  /** In the order the ids are given; ids without a result are left out. */
  rows(ids: string[]): Row[] {
    return ids.flatMap((id) => (this.done.has(id) ? [this.done.get(id)!] : []));
  }
}

/** Stable across restarts: the same case always gets the same id. */
export const caseId = (...parts: string[]) => createHash("sha1").update(parts.join("\u0001")).digest("hex").slice(0, 12);

export type Outcome = "pass" | "fail" | "inconclusive";

/**
 * Normal evaluation: a case where no model could write or check an answer says nothing about the answer, so it is
 * inconclusive even if "passages only" was an acceptable status. It never counts as a pass.
 */
export function evalOutcome(row: { status: string; pass: boolean; notices: string[]; diagnostics?: string[] }): Outcome {
  // Passages shown because an answer failed a code check ("figures_unverified", "claims_unverified") is a real result.
  const unavailable =
    row.status === "retrieval_only" &&
    (row.notices.some((n) => ["capacity", "time_limit", "relevance_unavailable", "claim_check_unavailable"].includes(n)) ||
      (row.diagnostics ?? []).some((d) => d.startsWith("answer writing:") || d.startsWith("relevance check:") || d.startsWith("claim check unavailable")));
  if (unavailable) return "inconclusive";
  return row.pass ? "pass" : "fail";
}
