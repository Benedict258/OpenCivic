import { readFileSync, writeFileSync } from "node:fs";
const f = "README.md";
let s = readFileSync(f, "utf8");
const rep = (a, b) => { if (!s.includes(a)) throw new Error("no match: " + a.slice(0, 50)); s = s.replace(a, b); };
rep("  → grounding check                 must cite; no number missing from the cited passage\n  → relevance check                 does the answer address the question? (if it can't run: passages only)\n",
    "  → grounding check                 must cite; no number missing from the cited passage\n  → claim-support check             each sentence checked against its passages; unsupported ones removed (if it can't run: passages only)\n  → relevance check                 does the answer address the question? (if it can't run: passages only)\n");
rep("Development: `npm run dev` (API, restarts on change)", "Deployment (Docker or Node, any host; nothing deployed yet): `docs/DEPLOYMENT.md`.\n\nDevelopment: `npm run dev` (API, restarts on change)");
rep("npm run eval                # evaluation report into var/eval/ (uses MODEL_MODE)\n", "npm run eval                # evaluation report into var/eval/ (uses MODEL_MODE)\nnpm run eval:claims         # live claim-check regression on recorded unsupported answers\n");
rep("npm test                    # unit, API and source-library tests (58)", "npm test                    # unit, API and source-library tests");
writeFileSync(f, s);
console.log("ok");
