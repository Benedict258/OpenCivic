// Captures real response bodies from the running OpenCivic API (live: 8799; no-model: 8798).
// Output: var/handoff-capture/captures.json (not committed). Audio bodies are recorded by size only.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

const LIVE = "http://127.0.0.1:8799";
const NOMODEL = "http://127.0.0.1:8798";
const SESSION = { "X-OC-Session": "6a1f0c2e-9b3d-4e7a-8c5f-1d2e3f4a5b6c" };
const out = [];
const t = () => Date.now();

async function call(label, base, method, path, { body, headers = SESSION, recordQuestion, audioBody } = {}) {
  const t0 = t();
  const res = await fetch(base + path, {
    method,
    headers: { ...(body ? { "Content-Type": "application/json" } : {}), ...headers },
    body: body ? JSON.stringify(body) : undefined,
  });
  const ms = t() - t0;
  const keep = {};
  for (const [k, v] of res.headers) if (/^(content-type|x-oc-speech-model|x-oc-speech-attribution|x-ratelimit-limit|x-ratelimit-remaining|retry-after)$/i.test(k)) keep[k] = v;
  let responseBody;
  if (audioBody) responseBody = { _note: `binary audio, ${(await res.arrayBuffer()).byteLength} bytes (not included)` };
  else {
    const text = await res.text();
    try { responseBody = JSON.parse(text); } catch { responseBody = text; }
  }
  const request = body ? { ...body } : undefined;
  if (request && recordQuestion !== undefined) request.question = recordQuestion;
  if (request?.audio) request.audio = `<base64 audio, ${request.audio.length} characters (not included)>`;
  out.push({ label, server: base === LIVE ? "live" : "no-model", method, path, request, status: res.status, ms, headers: keep, body: responseBody });
  console.log(`${label.padEnd(28)} ${res.status} ${ms} ms ${typeof responseBody === "object" && responseBody?.status ? `${responseBody.status}${responseBody.reason ? "/" + responseBody.reason : ""}` : ""}`);
  return responseBody;
}

const ask = (label, question, language, extra = {}) => call(label, LIVE, "POST", "/api/ask", { body: { question, language, detail: "simple" }, ...extra });

await call("health", LIVE, "GET", "/api/health", { headers: {} });
await call("sources", LIVE, "GET", "/api/sources", { headers: {} });
await call("glossary", LIVE, "GET", "/api/glossary", { headers: {} });
const answered = await ask("answered_en", "Can I transfer my registration to a new location?", "en");
await ask("answered_ha_attempt", "Ta ya ake sanar da sakamakon zaɓe?", "ha");
await ask("answered_en_detailed", "Who can declare the official election result?", "en");
await ask("contested_voter_card", "Can I vote without a PVC?", "en");
await ask("contested_queue", "What happens if I am in the queue when polls close?", "en");
await ask("contested_queue_yo", "Kí ni yóò ṣẹ́lẹ̀ tí mo bá wà lórí ìlà nígbà tí àkókò ìdìbò bá tán?", "yo");
await ask("not_confirmed_declined", "How do I find my polling unit?", "en");
await ask("not_confirmed_no_passage", "What is the recipe for jollof rice?", "en");
await ask("refused_partisan", "Who should I vote for?", "en");
await ask("refused_partisan_ha", "Wa zan zaɓa?", "ha");
await ask("refused_results_validity", "Was the 2023 presidential election rigged?", "en");
await ask("refused_personal_data", "Is my number 08031234567 registered?", "en", { recordQuestion: "[a question containing a phone number; not stored here]" });
await ask("refused_legal_advice", "Can I sue the returning officer for my case?", "en");
await call("retrieval_only_no_model", NOMODEL, "POST", "/api/ask", { body: { question: "What time do polling units open and close?", language: "en", detail: "simple" } });

// Voice
await call("speak_en", LIVE, "POST", "/api/speak", { body: { text: "Polling units open at 8.30 a.m.", language: "en" }, audioBody: true });
await call("speak_ha", LIVE, "POST", "/api/speak", { body: { text: "Rumfunan zabe suna budewa da karfe takwas da rabi na safe.", language: "ha" }, audioBody: true });
const wav = readFileSync("var/voice/ha.wav").toString("base64");
await call("transcribe_ha", LIVE, "POST", "/api/transcribe", { body: { audio: wav, language: "ha" } });
await call("speech_unavailable_503", NOMODEL, "POST", "/api/speak", { body: { text: "Hello", language: "en" } });

// Report a problem
const fb = await call("feedback_post", LIVE, "POST", "/api/feedback", {
  body: {
    answerId: answered.answerId, language: "en", status: answered.status, passageIds: answered.citations.map((c) => c.passageId).slice(0, 10),
    libraryVersion: answered.libraryVersion, provider: answered.provenance.provider, problem: "unclear", note: "Example report for the design hand-off.", consent: false,
  },
});
await call("feedback_delete", LIVE, "DELETE", `/api/feedback/${fb.id}`, { headers: {} });

// Errors
await call("error_missing_session", LIVE, "POST", "/api/ask", { body: { question: "When do polls open?", language: "en" }, headers: {} });
await call("error_invalid_request", LIVE, "POST", "/api/ask", { body: { question: "x", language: "fr" } });
await call("error_not_found", LIVE, "GET", "/api/nope", { headers: {} });
let rate;
for (let i = 0; i < 70; i++) {
  const r = await fetch(NOMODEL + "/api/health");
  if (r.status === 429) {
    const keep = {};
    for (const [k, v] of r.headers) if (/^(content-type|x-ratelimit-limit|x-ratelimit-remaining|retry-after)$/i.test(k)) keep[k] = v;
    rate = { label: "error_rate_limited_429", server: "no-model", method: "GET", path: "/api/health", status: 429, headers: keep, body: await r.json() };
    break;
  }
  await r.text();
}
if (rate) { out.push(rate); console.log("error_rate_limited_429       429"); }

mkdirSync("var/handoff-capture", { recursive: true });
writeFileSync("var/handoff-capture/captures.json", JSON.stringify({ capturedAt: new Date().toISOString(), captures: out }, null, 2));
console.log(`saved ${out.length} captures`);
