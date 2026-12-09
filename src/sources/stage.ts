import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { allowed, robotsPermits, type Scraper } from "./firecrawl.ts";
import { textHash } from "./freshness.ts";

export interface StagedPage {
  url: string;
  status: "staged" | "unchanged" | "refused" | "failed";
  detail?: string;
  sha256?: string;
  file?: string;
}

/**
 * Fetches allowlisted official pages into a staging folder with URL, retrieval date and hash. Nothing here touches the
 * library: a person reviews the file (docs/reviews/SOURCE_REVIEW_CHECKLIST.md) and adds it by hand.
 */
export async function stagePages(options: {
  urls: string[];
  domains: string[];
  scraper: Scraper;
  baseline: Record<string, string>;
  outDir: string;
  now?: Date;
  fetch?: typeof fetch;
}): Promise<StagedPage[]> {
  const fetchImpl = options.fetch ?? fetch;
  const retrievedAt = (options.now ?? new Date()).toISOString();
  const results: StagedPage[] = [];
  for (const url of options.urls) {
    if (!allowed(url, options.domains)) {
      results.push({ url, status: "refused", detail: "not an allowlisted official https page" });
      continue;
    }
    try {
      const { origin, pathname, search } = new URL(url);
      const robots = await fetchImpl(`${origin}/robots.txt`, { signal: AbortSignal.timeout(15_000) });
      // 404 means no rules. Any other failure: we cannot tell what is permitted, so the page is not fetched.
      if (!robots.ok && robots.status !== 404) throw new Error(`robots.txt unreadable: HTTP ${robots.status}`);
      if (robots.ok && !robotsPermits(await robots.text(), pathname + search)) {
        results.push({ url, status: "refused", detail: "robots.txt does not permit it" });
        continue;
      }
      const text = await options.scraper.scrape(url, AbortSignal.timeout(60_000));
      const sha256 = textHash(text);
      if (options.baseline[url] === sha256) {
        results.push({ url, status: "unchanged", sha256 });
        continue;
      }
      mkdirSync(options.outDir, { recursive: true });
      const name = `${retrievedAt.slice(0, 10)}-${url.replace(/^https:\/\//, "").replace(/[^A-Za-z0-9]+/g, "-").slice(0, 80)}`;
      const file = join(options.outDir, `${name}.md`);
      writeFileSync(file, text);
      writeFileSync(join(options.outDir, `${name}.json`), JSON.stringify({ url, retrievedAt, sha256, reviewed: false }, null, 2) + "\n");
      results.push({ url, status: "staged", sha256, file });
    } catch (err) {
      results.push({ url, status: "failed", detail: (err as Error).message });
    }
  }
  return results;
}
