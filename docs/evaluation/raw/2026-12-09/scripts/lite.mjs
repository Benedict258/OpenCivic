// Model-free check of the built layout: health, the web shell, response sizes of the full and text-only endpoints.
import { gzipSync } from "node:zlib";
import { readdirSync, statSync } from "node:fs";
const base = `http://127.0.0.1:${process.argv[2]}`;
const root = process.argv[3];
for (let i = 0; i < 100; i++) {
  if (await fetch(`${base}/api/health`).then((r) => r.ok).catch(() => false)) break;
  await new Promise((r) => setTimeout(r, 200));
}
const headers = { "content-type": "application/json", "x-oc-session": "lowband-check-session-1" };
const size = async (res) => {
  const body = Buffer.from(await res.arrayBuffer());
  return { status: res.status, bytes: body.length, gzip: gzipSync(body).length, encoding: res.headers.get("content-encoding"), cache: res.headers.get("cache-control"), body };
};
const row = (label, r) => console.log(`${label.padEnd(44)} HTTP ${r.status}  ${String(r.bytes).padStart(7)} B  gzip ${String(r.gzip).padStart(6)} B  content-encoding: ${r.encoding ?? "none"}${r.cache ? `  cache-control: ${r.cache}` : ""}`);

const health = await size(await fetch(`${base}/api/health`));
row("/api/health", health);
console.log("  health:", JSON.stringify(JSON.parse(health.body.toString())).slice(0, 220));
const shell = await size(await fetch(`${base}/`));
row("/ (web app shell)", shell);

const ask = (path, question, language = "en") => fetch(`${base}${path}`, { method: "POST", headers, body: JSON.stringify({ question, language }) }).then(size);
for (const [label, q, lang] of [["fixed topic, English", "What time does voting start?", "en"], ["fixed topic, Hausa", "Karfe nawa ake fara zabe?", "ha"], ["no model: passages only", "Who may observe an election at a polling unit?", "en"]]) {
  const full = await ask("/api/ask", q, lang);
  const lite = await ask("/api/lite/ask", q, lang);
  row(`/api/ask      ${label}`, full);
  row(`/api/lite/ask ${label}`, lite);
  const j = JSON.parse(lite.body.toString());
  console.log(`    lite: status ${j.status}, text ${j.text.length} chars, ${j.sources.length} sources (no passage text); saves ${Math.round(100 - (100 * lite.bytes) / full.bytes)}% of the bytes`);
}
for (const lang of ["en", "ha", "yo", "ig"]) {
  const r = await size(await fetch(`${base}/api/lite/fixed?language=${lang}`));
  row(`/api/lite/fixed?language=${lang}`, r);
  if (lang === "en") {
    const again = await fetch(`${base}/api/lite/fixed?language=en`, { headers: { "if-none-match": (await fetch(`${base}/api/lite/fixed?language=en`)).headers.get("etag") } });
    console.log(`    revalidation with If-None-Match: HTTP ${again.status}`);
  }
}
const about = await size(await fetch(`${base}/api/about`));
row("/api/about", about);
const a = JSON.parse(about.body.toString());
console.log(`    about: library ${a.libraryVersion}, ${a.sources.length} sources, last evaluation ${a.lastEvaluation ? "present" : "null"}, ${a.knownLimitations.length} limitations`);
const status = await size(await fetch(`${base}/api/status`));
row("/api/status (no providers configured)", status);

let total = 0, gz = 0;
const walk = (d) => readdirSync(d).forEach((f) => { const p = `${d}/${f}`; statSync(p).isDirectory() ? walk(p) : (total += statSync(p).size); });
walk(`${root}/dist/web`);
console.log(`web build on disk: ${(total / 1024).toFixed(0)} KB (the server sends it uncompressed: ${shell.encoding ?? "no content-encoding"})`);
