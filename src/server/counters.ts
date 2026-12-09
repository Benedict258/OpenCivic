import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import type { AskResult } from "../core/types.ts";

/**
 * Anonymous question counters (COUNTERS=on): how often each (topic, language, outcome) occurred. No question text, IP
 * address, session ID or time of an individual question. The file is lost when the host's disk is reset.
 */
export class Counters {
  private readonly path: string;
  private readonly counts: Record<string, number>;

  constructor(path: string) {
    this.path = path;
    this.counts = existsSync(path) ? (JSON.parse(readFileSync(path, "utf8")) as Record<string, number>) : {};
  }

  /** Topic: the fixed topic's id, else the top cited sections, else nothing. */
  static key(result: AskResult): string {
    const sections = result.citations.slice(0, 2).map((c) => `${c.documentId}:${c.section.replace(/ \(.*\)$/, "")}`);
    const topic = result.topic ? `fixed:${result.topic}` : sections.join("+") || "-";
    return `${topic}|${result.language}|${result.status}${result.reason ? `:${result.reason}` : ""}`;
  }

  add(result: AskResult): void {
    // A refused question gets no topic: only that it was refused, and why.
    const key = result.status === "refused" ? `-|${result.language}|refused:${result.reason}` : Counters.key(result);
    this.counts[key] = (this.counts[key] ?? 0) + 1;
    mkdirSync(dirname(this.path), { recursive: true });
    writeFileSync(this.path, JSON.stringify(this.counts));
  }

  rows() {
    return countRows(this.counts);
  }
}

export function countRows(counts: Record<string, number>) {
  const topics = new Map<string, { topic: string; total: number; hasFixedAnswer: boolean; languages: Record<string, number>; outcomes: Record<string, number> }>();
  for (const [key, n] of Object.entries(counts)) {
    const [topic = "-", language = "", outcome = ""] = key.split("|");
    const row = topics.get(topic) ?? { topic, total: 0, hasFixedAnswer: topic.startsWith("fixed:"), languages: {}, outcomes: {} };
    row.total += n;
    row.languages[language] = (row.languages[language] ?? 0) + n;
    row.outcomes[outcome] = (row.outcomes[outcome] ?? 0) + n;
    topics.set(topic, row);
  }
  return [...topics.values()].sort((a, b) => b.total - a.total);
}
