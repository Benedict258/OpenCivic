// Builds docs/design-handoff/03_REAL_EXAMPLES.json and 04_UI_COPY_INVENTORY.md from real repo content.
// Run from the OpenCivic root: node <this file>
import { readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";

const OUT = "docs/design-handoff";
const cap = JSON.parse(readFileSync("var/handoff-capture/captures.json", "utf8"));
const byLabel = (l) => cap.captures.find((c) => c.label === l);
const evalRows = (file) => JSON.parse(readFileSync(`var/eval/${file}`, "utf8"));
const NATLAS_RUN = "2026-12-05-21-22-48.json"; // docs/evaluation/2026-12-05-natlas-run1.md
const GEMMA_RUN5 = "2026-12-05-04-31-41.json"; // docs/evaluation/2026-12-05-gemma4-live-run5.md
const GEMMA_RUN6 = "2026-12-05-08-13-34.json"; // docs/evaluation/2026-12-05-gemma4-live-run6.md

const live = (state, label, note) => {
  const c = byLabel(label);
  if (!c) throw new Error(`missing capture ${label}`);
  return { state, source: `live API, ${cap.capturedAt.slice(0, 10)} (${c.server === "live" ? "N-ATLaS primary with fallbacks" : "server with no model configured"})`, request: { method: c.method, path: c.path, body: c.request }, http_status: c.status, response_headers: c.headers, response_time_ms: c.ms, response_body: c.body, ...(note ? { note } : {}) };
};
const fromEval = (state, file, report, pick, note) => {
  const r = evalRows(file).find(pick);
  if (!r) return null;
  return {
    state,
    source: `evaluation record (partial: evaluation rows keep these fields, not the full API body), ${report}`,
    record: { language: r.language, question: r.question, status: r.status, reason: r.reason, provider: r.provider, model: r.model, relevanceCheckedBy: r.relevanceCheckedBy, notices: r.notices, cited_sections: r.sections, text: r.answerText },
    ...(note ? { note } : {}),
  };
};

const examples = [
  live("health (app start-up)", "health"),
  live("answered: grounded answer written by N-ATLaS", "answered_en"),
  live("answered: grounded answer written by N-ATLaS (second example, several citations)", "answered_en_detailed"),
  live("answered BUT NOT SUPPORTED by the cited section: known failure, do not use as a model answer", "not_confirmed_declined",
    "Real output. The answer's content ('Voter's Card', 'local electoral officials') is not in the cited Electoral Act s.58. It passed the automatic checks because it contains no numbers and is on topic. Flagged to the team lead; shown here so the design can still display citations prominently."),
  fromEval("answered: grounded answer written by a fallback model (Gemma 4)", GEMMA_RUN5, "docs/evaluation/2026-12-05-gemma4-live-run5.md", (r) => r.faqId === "FAQ-019" && r.language === "en" && r.status === "answered"),
  fromEval("answered in Hausa (draft language; not reviewed by a native speaker)", NATLAS_RUN, "docs/evaluation/2026-12-05-natlas-run1.md", (r) => r.language === "ha" && r.status === "answered"),
  live("contested topic: downloadable voter card", "contested_voter_card"),
  live("contested topic: queue at close of poll (English)", "contested_queue"),
  live("contested topic: queue at close of poll (Yoruba, draft text)", "contested_queue_yo"),
  live("not confirmed: model declined (Hausa)", "answered_ha_attempt"),
  live("not confirmed: nothing relevant found", "not_confirmed_no_passage"),
  fromEval("not confirmed: grounding check rejected the answer (related passages shown)", NATLAS_RUN, "docs/evaluation/2026-12-05-natlas-run1.md", (r) => r.reason === "grounding_failed"),
  fromEval("not confirmed: relevance check rejected the answer (related passages shown)", NATLAS_RUN, "docs/evaluation/2026-12-05-natlas-run1.md", (r) => r.reason === "not_relevant"),
  live("refused: partisan (English)", "refused_partisan"),
  live("refused: partisan (Hausa, draft text)", "refused_partisan_ha"),
  live("refused: results, validity or fraud", "refused_results_validity"),
  live("refused: personal data in the question", "refused_personal_data", "The question contained a phone number; it is replaced here and was never sent to a model."),
  live("refused: legal advice", "refused_legal_advice"),
  live("passages only: no model available", "retrieval_only_no_model", "Real response from a server with no model configured, the same state users get when every model is unavailable."),
  fromEval("passages only: answer written but the relevance check could not run", GEMMA_RUN6, "docs/evaluation/2026-12-05-gemma4-live-run6.md", (r) => (r.notices || []).includes("relevance_unavailable")),
  live("voice in: transcript (Hausa)", "transcribe_ha", "Request audio was synthetic speech (MMS); body omitted."),
  live("voice out: audio (English)", "speak_en"),
  live("voice out: audio (Hausa)", "speak_ha"),
  live("voice unavailable (HTTP 503)", "speech_unavailable_503"),
  live("report a problem: sent", "feedback_post"),
  live("report a problem: deleted on request", "feedback_delete"),
  live("sources page data", "sources"),
  live("error: missing browser ID (HTTP 400)", "error_missing_session"),
  live("error: invalid request (HTTP 400)", "error_invalid_request"),
  live("error: unknown API path (HTTP 404)", "error_not_found"),
  live("error: rate limited (HTTP 429)", "error_rate_limited_429"),
].filter(Boolean);

// Trim the glossary to keep the file readable; note it.
const gl = byLabel("glossary");
examples.push({
  state: "glossary data (first 3 of " + gl.body.terms.length + " terms shown)",
  source: `live API, ${cap.capturedAt.slice(0, 10)}`,
  request: { method: "GET", path: "/api/glossary" },
  http_status: gl.status,
  response_body: { ...gl.body, terms: gl.body.terms.slice(0, 3) },
  note: "Truncated for size; the full list is served by GET /api/glossary and stored in data/glossary.json. Local-language terms are unreviewed drafts.",
});

const missing = [
  { state: "loading", why: "Client-side state; the API returns nothing until the answer is ready (observed waits: 1–37 s with N-ATLaS)." },
  { state: "client error (network failure, server down)", why: "Client-side state; no API body. Current app text: \"Something went wrong. Please try again.\"" },
  { state: "offline", why: "Client-side state (service worker); no API body and no dedicated offline message exists yet." },
  { state: "not confirmed: conflicting versions of one document", why: "Cannot occur with the current library (no document has two versions loaded)." },
  { state: "passages only: licence cap reached (notice 'capacity')", why: "Not triggered in testing (cap count far below the limit)." },
  { state: "answered by the second fallback (OpenRouter, Gemma 4 31B)", why: "No real answer yet: every call was rate-limited upstream (HTTP 429)." },
  { state: "test mode (mock provider)", why: "Automated tests only; must never appear in the product or demo, so no example is provided." },
];

writeFileSync(`${OUT}/03_REAL_EXAMPLES.json`, JSON.stringify({
  _about: "Real responses from OpenCivic. 'live API' entries are full response bodies captured from the running API on the date shown; 'evaluation record' entries are partial records from the evaluation reports in docs/evaluation/. Questions are generic election questions; one containing personal data is replaced. Hausa, Yoruba and Igbo text is unreviewed draft. Provider and model fields are exactly as returned. No keys or endpoint URLs.",
  captured_at: cap.capturedAt,
  examples,
  missing_examples: missing,
}, null, 2) + "\n");
console.log(`03: ${examples.length} examples, ${missing.length} missing`);

// ---------- 04 copy inventory ----------
const i18n = await import(pathToFileURL(resolve("web/src/i18n.ts")).href);
const msgs = await import(pathToFileURL(resolve("src/core/messages.ts")).href);
const contested = JSON.parse(readFileSync("data/contested.json", "utf8"));
const L = ["en", "ha", "yo", "ig"];
const cell = (s) => String(s).replace(/\|/g, "\\|").replace(/\n/g, "<br>");
const draft = (lang, s) => (lang === "en" ? cell(s) : `${cell(s)} *(draft)*`);

const groups = {
  "Header, navigation and banners": ["tagline", "chooseLanguage", "ask", "glossary", "sourcesPage", "about", "largeText", "highContrast", "draftTranslation", "demoMode"],
  "Ask screen (text and voice)": ["askLabel", "askPlaceholder", "noPersonal", "ask", "speak", "stop", "recording", "transcriptLabel", "micUnavailable", "simple", "detailed", "loading", "retry"],
  "Answer card": ["sources", "related", "listen", "share", "report", "fallback", "limitedTesting", "capacity", "speechExperimental", "audioUnavailable"],
};
const lines = [
  "# 04 · UI copy inventory",
  "",
  "Every user-facing string in the app today, generated from `web/src/i18n.ts`, `web/src/app.tsx`, `web/index.html`, `web/public/manifest.webmanifest`, `src/core/messages.ts` and `data/contested.json` (read on " + new Date().toISOString().slice(0, 10) + "; `web/` last changed in commit 750b8cb).",
  "",
  "**Every Hausa, Yoruba and Igbo string is an unreviewed draft** (marked *(draft)*). English is the authored version. Strings only in English in the code are marked \"English only in the app today\".",
  "",
  "## A. Interface strings (`web/src/i18n.ts`)",
  "",
];
for (const [g, keys] of Object.entries(groups)) {
  lines.push(`### ${g}`, "", "| Key | English | Hausa | Yoruba | Igbo |", "|---|---|---|---|---|");
  for (const k of keys) lines.push(`| \`${k}\` | ${L.map((l) => draft(l, i18n.STRINGS[l][k])).join(" | ")} |`);
  lines.push("");
}
lines.push("Language names in the language selector: " + L.map((l) => `\`${l}\` = ${i18n.LANG_NAMES[l]}`).join(", ") + ".", "");

lines.push("## B. Fixed server messages (`src/core/messages.ts`)", "", "These are returned by the API as the `text` of refusals, \"not confirmed\" and passages-only results. They are never written by a model.", "", "| Key | When | English | Hausa | Yoruba | Igbo |", "|---|---|---|---|---|---|");
const when = {
  not_confirmed: "not confirmed (no passage, model declined, grounding or relevance rejected)",
  conflicting_sources: "two versions of one document disagree",
  partisan: "partisan refusal",
  legal_advice: "legal-advice refusal",
  personal_data: "personal data in the question",
  results_validity: "results, validity or fraud refusal",
  out_of_scope: "reserved (not currently returned)",
  retrieval_only: "passages only (no model available)",
  error: "client error (network or server)",
  interpretation_note: "shown with every answer (footer)",
};
for (const k of Object.keys(msgs.MESSAGES.en)) lines.push(`| \`${k}\` | ${when[k] ?? ""} | ${L.map((l) => draft(l, msgs.MESSAGES[l][k])).join(" | ")} |`);
lines.push("");

lines.push("## C. Contested-topic messages (`data/contested.json`)", "", "Returned as the `text` of `not_confirmed` / `contested` results. Line breaks and bullets are part of the text.", "");
for (const t of contested.topics) {
  lines.push(`### ${t.title} (\`${t.id}\`)`, "", `Checked against: ${t.checkedAgainst}. Checked on ${t.checkedOn}.`, "");
  for (const l of L) lines.push(`**${i18n.LANG_NAMES[l]}${l === "en" ? "" : " (draft)"}**`, "", "> " + t.message[l].split("\n").join("\n> "), "");
}

lines.push(
  "## D. Strings written directly in `web/src/app.tsx` (English only in the app today)",
  "",
  "| Screen | Text |",
  "|---|---|",
  "| Every page | Skip to content |",
  "| Header | OpenCivic |",
  "| Footer | Official channel: inecnigeria.org |",
  "| Banner (no library) | The source library has not been built yet, so no questions can be answered. |",
  "| Language picker | Choose your language · Zaɓi harshenka · Yan èdè rẹ · Họrọ asụsụ gị *(non-English parts draft)* |",
  "| Answer card, N-ATLaS attribution | N-ATLaS · {provenance.attribution} (→ \"N-ATLaS · Powered by Awarri\") |",
  "| Answer card, audio credit | Audio: {speech model} · {speech attribution} |",
  "| Source item | {document title} · {section} · p. {page} · {publisher}, {date} |",
  "| Source item, OCR note | Text read by OCR from a scanned document. Check the original page before relying on exact wording or numbers. |",
  "| Source list footer | Library {version} |",
  "| Report form, problem options | The answer is wrong · The answer is unclear · The language or translation is poor · The audio is wrong · Something else |",
  "| Report form, note label | What should it say? (optional, no personal details) |",
  "| Report form, consent | Save my question and this answer with the report so a reviewer can check it. If the answer came from N-ATLaS, they are also shared with the OpenAtlas correction dataset. |",
  "| Report form, sent | Thank you. Report {id} will be reviewed by a person. Saved text is deleted after {retentionDays} days. · OK |",
  "| Election words page | Draft: local-language terms have not been reviewed by native speakers. Corrections are welcome through \"Report a problem\". |",
  "| Documents page | Documents we use · Answers come only from these public documents. Nothing else is used. · {title} · {publisher} · {date} · retrieved {date} · Library version {version}, built {date} |",
  "",
  "### Privacy and limits page (`AboutView`), verbatim",
  "",
);
const app = readFileSync("web/src/app.tsx", "utf8");
const about = app.slice(app.indexOf("function AboutView"), app.lastIndexOf("</section>"));
for (const m of about.matchAll(/<(h2|h3|p|li)>([\s\S]*?)<\/\1>/g)) lines.push(`- **${m[1]}**: ${m[2].replace(/\s+/g, " ").trim()}`);
lines.push(
  "",
  "**Out of date (for the UI owner):** this page names Google's Gemma as the fallback but does not mention OpenRouter (the second fallback) or that, on the free tiers used, Google's human reviewers may read questions and passages. `docs/PRIVACY.md` says both (decision of 5 Dec 2026: the in-app notice must say it too).",
  "",
  "## E. Page metadata",
  "",
  "| Where | Text |",
  "|---|---|",
  "| `<title>` | OpenCivic |",
  "| meta description | Election information from official documents, in English, Hausa, Yoruba and Igbo, by text or voice. |",
  "| `<noscript>` | OpenCivic needs JavaScript. For official election information, visit inecnigeria.org. |",
  "| PWA manifest description | Election information from official documents, by text or voice. |",
  "",
  "## F. Labels the API asks the UI to show (from `docs/API.md`)",
  "",
  "| When | Label (English) | Exists in the app today? |",
  "|---|---|---|",
  "| N-ATLaS answer | N-ATLaS · Powered by Awarri | Yes |",
  "| Fallback answer | Written by a fallback model ({model}, {host}), not N-ATLaS. | Yes (`fallback`) |",
  "| Speech audio | Audio: {speech model} · {credit} | Yes |",
  "| Contested topic | Official documents disagree on this | **No** (proposed in docs/API.md) |",
  "| Related passages | Related official passages | Yes (`related`) |",
  "| Relevance check unavailable | We couldn't check the answer, so here are the official passages. | **No** (proposed in docs/API.md) |",
  "| Yoruba and Igbo answers | Answers in this language have had limited testing. | Yes (`limitedTesting`) |",
);
writeFileSync(`${OUT}/04_UI_COPY_INVENTORY.md`, lines.join("\n") + "\n");
console.log("04 written");
