import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";

/**
 * Re-checks approved sources for changes (run before the submission and before each source update).
 * - Web pages (the INEC calendar): re-fetches the page and compares the content OpenCivic uses (calendar rows and
 *   the Election Day directive) with the stored copy. The whole page's hash is not compared: its surrounding HTML
 *   changes on its own.
 * - PDFs (with --all): re-downloads and compares the SHA-256 recorded in the manifest.
 * One request per document; nothing else on the publishers' sites is touched.
 *
 * Usage: npm run sources:check [-- --all]
 */
interface Doc {
  id: string;
  file: string;
  retrieval?: { sourceUrl: string; retrievedAt: string; sha256: string; rawFile: string };
}

const all = process.argv.includes("--all");
const manifest = JSON.parse(readFileSync("sources/manifest.json", "utf8")) as { documents: Doc[] };
let changed = 0;

export function calendarFacts(html: string): string[] {
  const text = html
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<style[\s\S]*?<\/style>/gi, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ");
  const facts = new Set<string>();
  for (const m of text.matchAll(/(Presidential \/ National Assembly Election|Governorship \/ State House Of Assembly Election|[A-Z]{3,} \([^)]+\) Bye-Election)[^|]*?\b((?:January|February|March|April|May|June|July|August|September|October|November|December) \d{1,2}, \d{4})/g)) {
    facts.add(`${m[1]} :: ${m[2]}`);
  }
  const directive = text.match(/Accreditation and voting proceed[^.]*\.[^.]*\./);
  if (directive) facts.add(directive[0].trim());
  return [...facts].sort();
}

for (const doc of manifest.documents) {
  const r = doc.retrieval;
  if (!r) continue;
  const isPage = !/\.pdf$/i.test(r.rawFile);
  if (!isPage && !all) {
    console.log(`SKIP     ${doc.id} (PDF; use --all to re-download and compare its hash)`);
    continue;
  }
  let res: Response;
  try {
    res = await fetch(r.sourceUrl, { headers: { "User-Agent": "OpenCivic-source-check/1.0" } });
  } catch (err) {
    console.log(`ERROR    ${doc.id}: ${(err as Error).message}`);
    changed++;
    continue;
  }
  const body = Buffer.from(await res.arrayBuffer());
  if (!res.ok) {
    console.log(`ERROR    ${doc.id}: HTTP ${res.status}`);
    changed++;
    continue;
  }
  if (isPage) {
    const before = calendarFacts(readFileSync(`sources/${r.rawFile}`, "utf8"));
    const now = calendarFacts(body.toString("utf8"));
    const added = now.filter((f) => !before.includes(f));
    const removed = before.filter((f) => !now.includes(f));
    if (added.length || removed.length) {
      changed++;
      console.log(`CHANGED  ${doc.id} (stored copy retrieved ${r.retrievedAt})`);
      for (const f of removed) console.log(`   - ${f}`);
      for (const f of added) console.log(`   + ${f}`);
    } else {
      console.log(`SAME     ${doc.id}: ${now.length} facts match the copy retrieved ${r.retrievedAt}`);
    }
  } else {
    const hash = createHash("sha256").update(body).digest("hex");
    if (hash === r.sha256) console.log(`SAME     ${doc.id}: SHA-256 matches (retrieved ${r.retrievedAt})`);
    else {
      changed++;
      console.log(`CHANGED  ${doc.id}: SHA-256 ${hash} differs from recorded ${r.sha256}`);
    }
  }
}
if (changed) {
  console.log(`\n${changed} source(s) changed or could not be checked. Review, update sources/, re-run ingest, tests and eval.`);
  process.exitCode = 1;
}
