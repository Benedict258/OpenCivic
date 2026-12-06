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
  /** Set by a human reviewer through `npm run review`. Absent until someone has looked at the report. */
  review?: ReviewMark;
}

/**
 * What a reviewer can decide about a report.
 * - confirmed: the answer was in error, as reported (the error manager fixes the cause);
 * - wrong: the report is mistaken; the answer was fine;
 * - unclear: the reviewer cannot tell from what is stored;
 * - needs_native_speaker: a language reviewer must judge it (Hausa, Yoruba or Igbo wording, or a translation).
 */
export const REVIEW_MARKS = ["confirmed", "wrong", "unclear", "needs_native_speaker"] as const;
export type ReviewMarkValue = (typeof REVIEW_MARKS)[number];

export interface ReviewMark {
  mark: ReviewMarkValue;
  /** Free text; a name or role. Never validated against a list. */
  reviewer: string;
  note: string | null;
  at: string;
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

  /**
   * Records a reviewer's decision on one report (replacing an earlier one). Returns the updated record, or null when
   * the report doesn't exist (it may have been deleted or may have passed retention).
   */
  mark(id: string, review: { mark: ReviewMarkValue; reviewer: string; note?: string | null; now?: Date }): FeedbackRecord | null {
    if (!REVIEW_MARKS.includes(review.mark)) throw new Error(`unknown mark: ${review.mark}`);
    const reviewer = review.reviewer.trim();
    if (!reviewer) throw new Error("a reviewer name or role is required");
    const all = this.list();
    const found = all.find((r) => r.id === id);
    if (!found) return null;
    found.review = {
      mark: review.mark,
      reviewer: reviewer.slice(0, 80),
      note: review.note?.trim() ? review.note.trim().slice(0, 500) : null,
      at: (review.now ?? new Date()).toISOString(),
    };
    writeFileSync(this.path, all.map((r) => `${JSON.stringify(r)}\n`).join(""));
    return found;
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
