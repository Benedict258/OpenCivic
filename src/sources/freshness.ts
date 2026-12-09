import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import type { Scraper } from "./firecrawl.ts";

/** Text hash that ignores whitespace-only differences. */
export const textHash = (text: string) => createHash("sha256").update(text.replace(/\s+/g, " ").trim()).digest("hex");

export type Freshness = "same" | "changed" | "unknown";

/**
 * Tells whether an official page differs from what a reviewer last approved. The live text is only hashed: it is never
 * used to answer. At most one fetch per URL per interval; any failure is "unknown".
 */
export class FreshnessChecker {
  private readonly cache = new Map<string, { at: number; state: Freshness }>();
  private readonly baseline: Record<string, string>;
  private readonly scraper: Scraper | null;
  private readonly intervalMs: number;
  private readonly timeoutMs: number;
  private readonly now: () => number;

  constructor(options: { baseline: Record<string, string>; scraper: Scraper | null; intervalMs?: number; timeoutMs?: number; now?: () => number }) {
    this.baseline = options.baseline;
    this.scraper = options.scraper;
    this.intervalMs = options.intervalMs ?? 3_600_000;
    this.timeoutMs = options.timeoutMs ?? 4_000;
    this.now = options.now ?? Date.now;
  }

  /** data/source-baseline.json: { "<url>": "<sha256 of the reviewed page text>" } */
  static loadBaseline(path: string): Record<string, string> {
    return existsSync(path) ? (JSON.parse(readFileSync(path, "utf8")) as Record<string, string>) : {};
  }

  async check(url: string): Promise<Freshness> {
    const approved = this.baseline[url];
    if (!approved || !this.scraper) return "unknown";
    const cached = this.cache.get(url);
    if (cached && this.now() - cached.at < this.intervalMs) return cached.state;
    let state: Freshness;
    try {
      state = textHash(await this.scraper.scrape(url, AbortSignal.timeout(this.timeoutMs))) === approved ? "same" : "changed";
    } catch (err) {
      console.error(`Source freshness check unavailable: ${(err as Error).name}`);
      state = "unknown";
    }
    this.cache.set(url, { at: this.now(), state });
    return state;
  }
}
