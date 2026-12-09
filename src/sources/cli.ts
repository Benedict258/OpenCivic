// npm run sources:fetch [url ...]  Needs FIRECRAWL_API_KEY in the environment. Writes to sources/staging/ only.
import { readFileSync } from "node:fs";
import { firecrawl } from "./firecrawl.ts";
import { FreshnessChecker } from "./freshness.ts";
import { stagePages } from "./stage.ts";

const key = process.env.FIRECRAWL_API_KEY;
if (!key) {
  console.error("FIRECRAWL_API_KEY is not set. Nothing was fetched.");
  process.exit(1);
}
const config = JSON.parse(readFileSync("data/source-allowlist.json", "utf8")) as { domains: string[]; pages: string[] };
const results = await stagePages({
  urls: process.argv.length > 2 ? process.argv.slice(2) : config.pages,
  domains: config.domains,
  scraper: firecrawl(key),
  baseline: FreshnessChecker.loadBaseline("data/source-baseline.json"),
  outDir: "sources/staging",
});
for (const r of results) console.log(`${r.status.padEnd(9)} ${r.url} ${r.file ?? r.detail ?? ""}`);
console.log("\nNothing was added to the library. Review staged files with docs/reviews/SOURCE_REVIEW_CHECKLIST.md.");
