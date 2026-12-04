import { randomUUID } from "node:crypto";
import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import type { Language } from "../core/types.ts";

export interface FeedbackRecord {
  id: string;
  receivedAt: string;
  answerId: string;
  language: Language;
  status: string;
  passageIds: string[];
  libraryVersion: string;
  provider: string;
  /** What was wrong, chosen from a fixed list. */
  problem: "wrong" | "unclear" | "translation" | "audio" | "other";
  note: string | null;
  /** Only present when the user ticked the consent box. */
  question: string | null;
  answerText: string | null;
  consent: boolean;
}

/**
 * Append-only JSONL store for "report a wrong answer". Consented question and answer text are the only user
 * text OpenCivic stores. `purge` deletes records older than the retention period; it runs at start-up and daily.
 */
export class FeedbackStore {
  private readonly path: string;
  readonly retentionDays: number;

  constructor(path: string, retentionDays: number) {
    this.path = path;
    this.retentionDays = retentionDays;
    mkdirSync(dirname(path), { recursive: true });
  }

  add(record: Omit<FeedbackRecord, "id" | "receivedAt">): FeedbackRecord {
    const full: FeedbackRecord = { id: randomUUID(), receivedAt: new Date().toISOString(), ...record };
    appendFileSync(this.path, `${JSON.stringify(full)}\n`);
    return full;
  }

  list(): FeedbackRecord[] {
    if (!existsSync(this.path)) return [];
    return readFileSync(this.path, "utf8")
      .split("\n")
      .filter(Boolean)
      .map((l) => JSON.parse(l) as FeedbackRecord);
  }

  /** Deletes one report (a reporter's deletion request) and records past retention. Returns how many were removed. */
  purge(options: { now?: Date; id?: string } = {}): number {
    const cutoff = (options.now ?? new Date()).getTime() - this.retentionDays * 86_400_000;
    const all = this.list();
    const keep = all.filter((r) => Date.parse(r.receivedAt) >= cutoff && r.id !== options.id);
    if (keep.length !== all.length) writeFileSync(this.path, keep.map((r) => `${JSON.stringify(r)}\n`).join(""));
    return all.length - keep.length;
  }
}
