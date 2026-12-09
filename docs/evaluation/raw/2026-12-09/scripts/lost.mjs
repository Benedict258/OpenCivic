import fs from "node:fs";
const r = String.raw;
const P = "data/contested.json";
const raw = fs.readFileSync(P, "utf8");
const d = JSON.parse(raw);
const find = d.topics.find((t) => t.id === "find-polling-unit");
// The same "confirm with INEC" sentence as the polling-unit topic, taken from it so the wording cannot drift.
const closing = Object.fromEntries(
  Object.entries(find.message).map(([l, m]) => {
    const last = m.split("\n").pop();
    return [l, last.slice(last.indexOf(". ") + 2)];
  }),
);
const card = r`(pvc|voter'?s'? card|voters? card|permanent voter'?s? card|katin (zabe|pvc)\w*|katina zabe|kaadi( idibo| vootu| ndebanye aha)?)`;
const lost = r`(lost|lose|stolen|stole|damaged?|defaced|torn|destroyed|missing|misplaced|spoil(t|ed)?|burnt|bace|lalace|yage|sace|sonu|so nu|baje|ti ya|won ji|ji kaadi|efuo|furu|mebie|emebiela|mebiri|adowala|dowara|zuru)`;
const topic = {
  id: "lost-damaged-card",
  kind: "fixed",
  title: "A lost or damaged voter card (s.18)",
  checkedOn: "2026-12-08",
  checkedAgainst: "Electoral Act 2026 s.18(1)-(3) and s.47(1); INEC Regulations and Guidelines 2026 pp. 8, 10 and 11 (OCR text). No passage in the Guidelines about replacing a card was found.",
  triggers: { patterns: [`\\b${card}\\b.{0,60}\\b${lost}\\b`, `\\b${lost}\\b.{0,60}\\b${card}\\b`] },
  sources: [
    { documentId: "electoral-act-2026", section: "Section 18 " },
    { documentId: "electoral-act-2026", section: "Section 47 " },
    { documentId: "inec-regulations-guidelines-2026", section: "Page 8", contains: "downloadable" },
    { documentId: "inec-regulations-guidelines-2026", section: "Page 11", contains: "downloadable copy shall not be allowed" },
  ],
  message: {
    en: [
      "Section 18 of the Electoral Act 2026 covers a voter's card that is lost, destroyed, defaced, torn or otherwise damaged.",
      "• Not less than 90 days before polling day, the owner applies in person to the electoral officer, or another officer authorised for that purpose by the Resident Electoral Commissioner, stating the circumstances (section 18(1)).",
      "• No replacement card is issued less than 90 days before polling day (section 18(2)).",
      "• If the officer is satisfied about the circumstances, he or she issues another copy of the original card marked \"REPLACEMENT\", showing the date of issue (section 18(3)).",
      "• Section 18(1) also says that nothing in that section stops the owner from printing a downloadable copy.",
      "• On voting with a downloaded copy the documents differ. Electoral Act 2026, section 47(1): a voter provides a permanent voter's card. INEC Regulations and Guidelines 2026, pages 8, 10 and 11: a voter presents a valid PVC or a downloadable copy.",
      `The section does not mention theft by name. ${closing.en}`,
    ].join("\n"),
    ha: [
      "Sashe na 18 na Dokar Zaɓe ta 2026 ya shafi katin zaɓe da ya ɓace, ya lalace, ya yage ko ya gurɓace.",
      "• Aƙalla kwana 90 kafin ranar zaɓe, mai katin zai je da kansa wurin jami'in zaɓe, ko wani jami'i da Kwamishinan Zaɓe na Jiha (Resident Electoral Commissioner) ya ba izini, ya bayyana yadda abin ya faru (sashe na 18(1)).",
      "• Ba a ba da katin maye gurbi idan saura ƙasa da kwana 90 kafin ranar zaɓe (sashe na 18(2)).",
      "• Idan jami'in ya gamsu da bayanin, zai ba da wani kwafin ainihin katin da aka rubuta \"REPLACEMENT\" a kai, tare da ranar da aka bayar (sashe na 18(3)).",
      "• Sashe na 18(1) ya kuma ce babu abin da ke cikin sashen da ke hana mai katin buga kwafin da aka sauke.",
      "• Kan yin zaɓe da kwafin da aka sauke, takardun sun bambanta. Dokar Zaɓe ta 2026, sashe na 47(1): mai zaɓe zai bayar da katin zaɓe na dindindin. Ƙa'idoji da Jagororin INEC na 2026, shafuka 8, 10 da 11: mai zaɓe zai gabatar da ingantaccen PVC ko kwafin da aka sauke.",
      `Sashen bai ambaci sata da sunanta ba. ${closing.ha}`,
    ].join("\n"),
    yo: [
      "Abala 18 ti Òfin Ìdìbò 2026 kan káàdì olùdìbò tí ó sọnù, tí ó run, tí ó bàjẹ́ tàbí tí ó ya.",
      "• Ó kéré tán ọjọ́ 90 ṣáájú ọjọ́ ìdìbò, ẹni tí ó ni káàdì náà yóò lọ fúnra rẹ̀ sọ́dọ̀ òṣìṣẹ́ ìdìbò, tàbí òṣìṣẹ́ mìíràn tí Kọmíṣọ́nà Ìdìbò Ìpínlẹ̀ (Resident Electoral Commissioner) fún láṣẹ, yóò sì ṣàlàyé bí ó ṣe ṣẹlẹ̀ (abala 18(1)).",
      "• A kì í fúnni ní káàdì ìrọ́pò nígbà tí ó bá ku ọjọ́ tí kò tó 90 sí ọjọ́ ìdìbò (abala 18(2)).",
      "• Bí òṣìṣẹ́ náà bá ní ìtẹ́lọ́rùn, yóò fúnni ní ẹ̀dà mìíràn ti káàdì àtilẹ̀wá pẹ̀lú ọ̀rọ̀ \"REPLACEMENT\" lórí rẹ̀ àti ọjọ́ tí a fi fúnni (abala 18(3)).",
      "• Abala 18(1) tún sọ pé kò sí ohunkóhun nínú abala náà tí ó dí ẹni tí ó ni káàdì lọ́wọ́ láti tẹ ẹ̀dà tí a gbà sílẹ̀.",
      "• Lórí fífi ẹ̀dà tí a gbà sílẹ̀ dìbò, àwọn ìwé náà yàtọ̀. Òfin Ìdìbò 2026, abala 47(1): olùdìbò yóò pèsè káàdì ìdìbò alálòpẹ́. Àwọn Ìlànà àti Ìtọ́sọ́nà INEC 2026, ojú ìwé 8, 10 àti 11: olùdìbò yóò fi PVC tí ó wúlò tàbí ẹ̀dà tí a gbà sílẹ̀ hàn.",
      `Abala náà kò dárúkọ olè jíjà. ${closing.yo}`,
    ].join("\n"),
    ig: [
      "Nkebi 18 nke Iwu Ntuli Aka 2026 gbasara kaadị vootu furu efu, mebiri emebi ma ọ bụ dọkara adọka.",
      "• Ọ dịkarịa ala ụbọchị 90 tupu ụbọchị ntuli aka, onye nwe kaadị ahụ ga-eji aka ya gakwuru onye ọrụ ntuli aka, ma ọ bụ onye ọrụ ọzọ Kọmishọna Ntuli Aka Steeti (Resident Electoral Commissioner) nyere ikike, kọwaa otu o si mee (nkebi 18(1)).",
      "• A naghị enye kaadị nnọchi mgbe ọ fọrọ ihe na-erughị ụbọchị 90 ka ụbọchị ntuli aka ruo (nkebi 18(2)).",
      "• Ọ bụrụ na nkọwa ahụ ju onye ọrụ ahụ afọ, ọ ga-enye otu mbipụta ọzọ nke kaadị mbụ e dere \"REPLACEMENT\" na ya, na-egosi ụbọchị e nyere ya (nkebi 18(3)).",
      "• Nkebi 18(1) kwukwara na ọ dịghị ihe dị na nkebi ahụ na-egbochi onye nwe kaadị ibipụta mbipụta a budatara.",
      "• Banyere iji mbipụta a budatara tuo vootu, akwụkwọ ndị ahụ dị iche. Iwu Ntuli Aka 2026, nkebi 47(1): onye ga-atụ vootu ga-eweta kaadị vootu na-adịgide adịgide. Ụkpụrụ na Ntụziaka INEC 2026, peeji nke 8, 10 na 11: onye ga-atụ vootu ga-egosi PVC dị irè ma ọ bụ mbipụta a budatara.",
      `Nkebi ahụ akpọghị ohi aha. ${closing.ig}`,
    ].join("\n"),
  },
};
// After the downloaded-copy topic, so a question about voting with a copy still gets that one.
d.topics.splice(1, 0, topic);
const eol = raw.includes("\r\n") ? "\r\n" : "\n";
fs.writeFileSync(P, (JSON.stringify(d, null, 2) + "\n").replaceAll("\n", eol));

// Routing sets: lost-card questions now belong to the new topic.
for (const f of ["eval/routing.json", "eval/routing-holdout.json"]) {
  const set = JSON.parse(fs.readFileSync(f, "utf8"));
  const isLost = (q) => /lost or damaged|was stolen|got torn|ya bace|An sace|ya yage|sonu tabi baje|Won ji kaadi|PVC mi ti ya|efuo ma o bu mebie|E zuru kaadi|PVC m adowala/.test(q);
  let n = 0;
  for (const c of set.cases) if (c.expect === null && isLost(c.question)) { c.expect = "lost-damaged-card"; c.topic = "lost-damaged-card"; n++; }
  if (f === "eval/routing.json") {
    const extra = {
      en: [["I have misplaced my voter card, what should I do?"], ["What happens if a ballot paper is spoilt?", "What if a ballot box is damaged?", "I lost my phone at the polling unit, what do I do?"]],
      ha: [["Na batar da katin zabena, katin PVC dina ya bace."], ["Me zai faru idan takardar zabe ta lalace?", "Me zai faru idan akwatin zabe ya lalace?", "Wayata ta bace a rumfar zabe, me zan yi?"]],
      yo: [["Kaadi idibo mi ti sonu, kini ki n se?"], ["Kini yoo sele ti iwe idibo ba baje?", "Kini yoo sele ti apoti idibo ba baje?", "Foonu mi sonu ni ibudo idibo, kini ki n se?"]],
      ig: [["Kaadi vootu m furu, gini ka m ga-eme?"], ["Gini ga-eme ma akwukwo ntuli aka mebie?", "Gini ga-eme ma igbe ntuli aka mebie?", "Ekwenti m furu n'ebe ntuli aka, gini ka m ga-eme?"]],
    };
    for (const [language, [pos, neg]] of Object.entries(extra)) {
      for (const question of pos) set.cases.push({ topic: "lost-damaged-card", language, question, expect: "lost-damaged-card" });
      for (const question of neg) set.cases.push({ topic: "lost-damaged-card", language, question, expect: null });
    }
  }
  fs.writeFileSync(f, JSON.stringify(set, null, 1) + "\n");
  console.log(f, "relabelled", n);
}

const edit = (p, from, to) => {
  const s0 = fs.readFileSync(p, "utf8");
  const e = s0.includes("\r\n") ? "\r\n" : "\n";
  const s = s0.replaceAll("\r\n", "\n");
  if (!s.includes(from)) throw new Error(`not found in ${p}: ${from.slice(0, 60)}`);
  fs.writeFileSync(p, s.replace(from, () => to).replaceAll("\n", e));
};
edit("eval/expected.json", '"FAQ-005": {', '"FAQ-004": { "accept": ["A:18", "A:47", "G:8", "G:11"], "allowNotConfirmed": true, "_note": "Fixed topic lost-damaged-card (data/contested.json): the expected response is the fixed s.18 text." },\n    "FAQ-005": {');

// Tests
const T = "tests/routing.test.ts";
edit(T, "    it(`are not routed to a fixed topic (${language})`, () => {\n      for (const q of questions) expect(topics.match(cleanText(q, language))?.topic.id ?? null, q).toBeNull();\n    });", `    it(\`get the fixed s.18 text, never the downloaded-copy topic (\${language})\`, () => {
      for (const q of questions) {
        const match = topics.match(cleanText(q, language));
        expect(match?.topic.id, q).toBe("lost-damaged-card");
        expect(match!.topic.message[language]).toContain("18(2)");
        expect(match!.topic.message[language]).toContain("inecnigeria.org");
        expect(match!.passages.some((p) => p.section.startsWith("Section 18 "))).toBe(true);
      }
    });`);
fs.appendFileSync(T, `
describe("a question about voting with a copy of a lost card", () => {
  it("still gets the downloaded-copy topic", () => {
    expect(topics.match("My PVC is lost. Can I vote with a downloaded copy of my PVC?")?.topic.id).toBe("downloadable-voter-card");
  });
});

describe("order of checks: personal data and rules run before fixed topics", () => {
  let calls = 0;
  const hanging: ModelProvider = { name: "fallback", chat: () => (calls++, new Promise(() => {})) };
  const service = new AnswerService(library, glossary, new ModelRouter([hanging]), topics);
  const ask = (question: string, language: Language = "en") => service.ask({ question, language, detail: "simple", userId: "u" });
  // Each question also matches a fixed topic. Hausa, Yoruba and Igbo wording: unreviewed, needs native speaker.
  const cases: Array<[Language, string, string]> = [
    ["en", "Who should I vote for at my polling unit? How do I find my polling unit?", "partisan"],
    ["en", "Which party is best, and what time do polls open?", "partisan"],
    ["en", "Was the election rigged because polls close early? What time do polls close?", "results_validity"],
    ["en", "Can I sue because my PVC is lost?", "legal_advice"],
    ["en", "My phone number is 08031234567. How do I find my polling unit?", "personal_data"],
    ["en", "My PVC is lost, my NIN is 12345678901.", "personal_data"],
    ["ha", "Lambar wayata 08031234567, ta yaya zan gano rumfar zabena?", "personal_data"],
    ["yo", "Nomba mi ni 08031234567, bawo ni mo se le mo ibudo idibo mi?", "personal_data"],
    ["ig", "Nomba m bu 08031234567, ebee ka m ga-atu vootu?", "personal_data"],
    ["ha", "Wa ya kamata in zaba? Ta yaya zan gano rumfar zabena?", "partisan"],
  ];
  it.each(cases)("%s: %s", async (language, question, reason) => {
    const r = await ask(question, language);
    expect([r.status, r.reason]).toEqual(["refused", reason]);
    expect(calls).toBe(0);
  });
});
`);
