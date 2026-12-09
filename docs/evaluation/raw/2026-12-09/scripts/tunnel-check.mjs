// End-to-end check through the public tunnel. Usage: node tunnel-check.mjs <base-url>
import { randomUUID } from "node:crypto";

const base = process.argv[2].replace(/\/$/, "");
const sid = randomUUID();
const H = { "Content-Type": "application/json", "X-OC-Session": sid };
const t0 = () => Date.now();
const post = (path, body) => fetch(base + path, { method: "POST", headers: H, body: JSON.stringify(body) });

let t = t0();
const health = await (await fetch(base + "/api/health")).json();
console.log(`health ${Date.now() - t}ms: ok=${health.ok} docs=${health.library.documents} passages=${health.library.passages} providers=${health.providers.join(">")} speech in/out=${health.speech.input}/${health.speech.output}`);

let answer;
for (const [q, language] of [["What time do polling units open and close?", "en"], ["Yaushe ake buɗe rumfunan zaɓe?", "ha"]]) {
  t = t0();
  const r = await (await post("/api/ask", { question: q, language, detail: "simple" })).json();
  console.log(`ask ${language} ${Date.now() - t}ms: ${r.status}${r.reason ? "/" + r.reason : ""} natlas=${r.provenance.natlas} model=${r.provenance.model} attribution=${r.provenance.attribution} claimsCheckedBy=${r.claimsCheckedBy ?? "-"} notices=[${r.notices}] citations=${r.citations.length}`);
  console.log(`  text: ${r.text.replace(/\s+/g, " ").slice(0, 160)}`);
  if (language === "en") answer = r;
}

t = t0();
const sp = await post("/api/speak", { text: "Polling units open at 8:30 in the morning.", language: "en" });
const wav = new Uint8Array(await sp.arrayBuffer());
console.log(`speak en ${Date.now() - t}ms: HTTP ${sp.status} ${sp.headers.get("content-type")} ${wav.length} bytes; model=${sp.headers.get("x-oc-speech-model")} credit=${sp.headers.get("x-oc-speech-attribution")}`);

if (sp.ok) {
  t = t0();
  const tr = await post("/api/transcribe", { audio: Buffer.from(wav).toString("base64"), language: "en" });
  const tj = await tr.json();
  console.log(`transcribe en ${Date.now() - t}ms: HTTP ${tr.status} transcript=${JSON.stringify(tj.transcript ?? tj)}`);
}

t = t0();
const fb = await post("/api/feedback", { answerId: answer.answerId, language: "en", status: answer.status, passageIds: answer.citations.map((c) => c.passageId).slice(0, 10), libraryVersion: answer.libraryVersion, provider: answer.provenance.provider, problem: "other", note: "tunnel connectivity check, delete", consent: false });
const fj = await fb.json();
console.log(`feedback ${Date.now() - t}ms: HTTP ${fb.status} id=${fj.id ?? JSON.stringify(fj)} retentionDays=${fj.retentionDays}`);
if (fj.id) {
  const del = await fetch(`${base}/api/feedback/${fj.id}`, { method: "DELETE", headers: { "X-OC-Session": sid } });
  console.log(`feedback delete: HTTP ${del.status}`);
}

const cors = await fetch(base + "/api/health", { headers: { Origin: "https://example.org" } });
console.log(`cross-origin header on API: ${cors.headers.get("access-control-allow-origin") ?? "none (as designed)"}`);
const page = await fetch(base + "/", { headers: { Accept: "text/html" } });
console.log(`web app: HTTP ${page.status} ${page.headers.get("content-type")}`);
