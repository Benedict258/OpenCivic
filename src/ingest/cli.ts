import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { buildLibrary } from "./build.ts";

// Usage: npm run ingest -- [manifest] [output]
const manifest = process.argv[2] ?? "sources/manifest.json";
const output = process.argv[3] ?? "sources/index/library.json";

const library = buildLibrary(manifest);
mkdirSync(dirname(output), { recursive: true });
writeFileSync(output, JSON.stringify(library, null, 2));
console.log(`Library ${library.version}: ${library.documents.length} documents, ${library.passages.length} passages -> ${output}`);
