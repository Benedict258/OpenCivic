import fs from "node:fs";
const r = String.raw;
const edit = (p, find, repl) => {
  const raw = fs.readFileSync(p, "utf8");
  const eol = raw.includes("\r\n") ? "\r\n" : "\n";
  const s = raw.replaceAll("\r\n", "\n");
  if (!s.includes(find)) throw new Error(`not found in ${p}: ${find.slice(0, 60)}`);
  fs.writeFileSync(p, s.replace(find, () => repl).replaceAll("\n", eol));
};

const P = "data/contested.json";
const raw = fs.readFileSync(P, "utf8");
const d = JSON.parse(raw);
const t = d.topics.find((x) => x.id === "downloadable-voter-card");
const old = r`\b(sauke|zazzage|kwafi|kwafin)\b`;
if (!t.answerPatterns.includes(old)) throw new Error("answer pattern not found");
t.answerPatterns.splice(t.answerPatterns.indexOf(old), 1, r`\b(sauke|zazzage)\b`);
// For a lost or damaged card question, route a drafted answer here only if the answer is also about voting.
t.answerGuard = {
  question: [r`\b(lost|stolen|damaged|defaced|torn|destroyed|missing|misplaced|spoil(t|ed))\b`, r`\b(bace|lalace|yage|sace)\b`, r`\b(sonu|baje|ti ya|won ji)\b`, r`\b(efuo|mebie|emebiela|adowala|zuru)\b`],
  answerAlso: [r`\b(to vote|vote with|voting|accredit\w*|polling units?)\b`, r`\b(yin zabe|kada kuri|tantance|rumfar zabe)`, r`\b(lati dibo|fi dibo|ibudo idibo)\b`, r`\b(tuo vootu|itu vootu|ituli vootu|ebe ntuli)`],
};
const eol = raw.includes("\r\n") ? "\r\n" : "\n";
fs.writeFileSync(P, (JSON.stringify(d, null, 2) + "\n").replaceAll("\n", eol));

const C = "src/core/contested.ts";
edit(C, "  answerPatterns?: string[];\n  sources:", `  answerPatterns?: string[];
  /** When the QUESTION matches \`question\`, the drafted answer is routed here only if it also matches \`answerAlso\`. */
  answerGuard?: { question: string[]; answerAlso: string[] };
  sources:`);
edit(C, "answerRes: RegExp[] }>;", "answerRes: RegExp[]; guardQ: RegExp[]; guardA: RegExp[] }>;");
edit(C, '      answerRes: (t.answerPatterns ?? []).map((p) => new RegExp(p, "i")),\n', '      answerRes: (t.answerPatterns ?? []).map((p) => new RegExp(p, "i")),\n      guardQ: (t.answerGuard?.question ?? []).map((p) => new RegExp(p, "i")),\n      guardA: (t.answerGuard?.answerAlso ?? []).map((p) => new RegExp(p, "i")),\n');
edit(C, "  matchAnswer(answer: string): ContestedMatch | null {\n    const folded = fold(answer);\n    for (const topic of this.topics) {\n", `  matchAnswer(answer: string, question = ""): ContestedMatch | null {
    const folded = fold(answer);
    const asked = fold(question);
    for (const topic of this.topics) {
      if (topic.guardQ.some((re) => re.test(asked)) && !topic.guardA.some((re) => re.test(folded))) continue;
`);
edit("src/core/pipeline.ts", "this.contested?.matchAnswer(checked.displayText);", "this.contested?.matchAnswer(checked.displayText, question);");

fs.appendFileSync("tests/routing.test.ts", `
// Answer side: a drafted answer to a lost-card question must not be swapped for the downloaded-copy topic.
// Hausa wording: unreviewed, needs native speaker.
describe("answers to lost-card questions", () => {
  const route = (answer: string, question: string) => topics.matchAnswer(answer, question)?.topic.id ?? null;
  const ha = "Menene zan yi idan katin zaɓena (PVC) ya ɓace ko ya lalace?";
  const en = "What if my PVC is lost or damaged?";

  it("keeps an answer about the replacement copy (the live Hausa bug)", () => {
    expect(route("Jami'in zaɓe zai ba ka wani kwafin katin zaɓenka da aka rubuta REPLACEMENT [1].", ha)).toBeNull();
    expect(route("The officer will issue you another copy of your card marked REPLACEMENT [1].", en)).toBeNull();
  });
  it("keeps an answer that mentions printing a downloadable copy but says nothing about voting", () => {
    expect(route("Nothing in section 18 stops you from printing a downloadable copy [1].", en)).toBeNull();
  });
  it("still routes an answer that says the copy can be used to vote", () => {
    expect(route("You can use a downloaded copy to vote [1].", en)).toBe("downloadable-voter-card");
    expect(route("Za ka iya yin zaɓe da kwafin da ka sauke [1].", ha)).toBe("downloadable-voter-card");
  });
  it("is unchanged for other questions", () => {
    expect(route("You can print a downloadable copy [1].", "How do I get my card?")).toBe("downloadable-voter-card");
  });
});
`);
fs.appendFileSync("tests/routing.test.ts", `
describe("new guard replies", () => {
  it("maps HARMFUL and OFF_TOPIC to refusals with fixed messages", () => {
    expect(parseGuardReply("HARMFUL")).toBe("harmful");
    expect(parseGuardReply("OFF_TOPIC")).toBe("out_of_scope");
    expect(parseGuardReply("ALLOWED")).toBeNull();
    for (const l of ["en", "ha", "yo", "ig"] as const) expect(message(l, "harmful").length).toBeGreaterThan(20);
  });
});
`);
edit("tests/routing.test.ts", 'import { loadGlossary } from "../src/core/glossary.ts";\n', 'import { loadGlossary } from "../src/core/glossary.ts";\nimport { parseGuardReply } from "../src/core/guard.ts";\nimport { message } from "../src/core/messages.ts";\n');
