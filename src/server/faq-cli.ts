// npm run faq:report | npm run faq:export. Reads the anonymous counters; reviewers promote topics to fixed answers via git.
import { join } from "node:path";
import { loadConfig } from "../config.ts";
import { Counters } from "./counters.ts";

const rows = new Counters(join(loadConfig().DATA_DIR, "counters.json")).rows();
if (process.argv[2] === "export") {
  console.log(JSON.stringify({ exportedAt: new Date().toISOString(), topics: rows }, null, 2));
} else if (rows.length === 0) {
  console.log("No counts. Counters are off unless COUNTERS=on, and reset when the host's disk is reset.");
} else {
  console.log("asked  fixed answer  topic  (languages)");
  for (const r of rows.slice(0, 30)) console.log(`${String(r.total).padStart(5)}  ${(r.hasFixedAnswer ? "yes" : "NO").padEnd(12)}  ${r.topic}  ${JSON.stringify(r.languages)}`);
}
