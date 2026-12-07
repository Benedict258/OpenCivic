import { describe, expect, it } from "vitest";
import { checkFigures, dateMentions, localAmountMentions } from "../src/core/figures.ts";

const passages =
  "INEC Full Election Calendar & Timetable (web page, as retrieved 4 December 2026). Presidential election. Scheduled date: January 16, 2027. " +
  "Governorship. Scheduled date: February 6, 2027. The National Convention shall hold on the Third Saturday of January. " +
  "On election day, accreditation and voting shall commence at 8.30am and close at 2:30pm. Between 8:00am and 8:30am the Presiding Officer shall display the empty ballot box. " +
  "An application shall be made not less than 90 days before polling day. The list is displayed for 14 days. Imprisonment for a term of 12 months or both, or not more than two years.";
const ok = (answer: string) => checkFigures(answer, passages).ok;

describe("figure check: dates and months", () => {
  it("accepts supported dates in digits and written forms, in four languages", () => {
    for (const a of [
      "The election is on 16 January 2027.",
      "The election is on January 16th, 2027.",
      "The election is on 16/01/2027.",
      "Za a yi zaɓe ranar 16 ga Janairu, 2027.",
      "Ìdìbò yóò wáyé ní ọjọ́ 16 oṣù Kìíní ọdún 2027.".replace("Kìíní", "Kínní"),
      "A ga-eme ntuli aka na 16 Jenụwarị 2027.",
      "The governorship election is in February.",
      "This page was retrieved on 4 December 2026.",
    ])
      expect(checkFigures(a, passages).problems, a).toEqual([]);
  });
  it("rejects a wrong day, month or year, in four languages", () => {
    for (const a of [
      "The election is on 18 January 2027.",
      "The election is on 16 March 2027.",
      "The election is on 16 January 2023.",
      "Za a yi zaɓe ranar 25 ga Fabrairu.",
      "Ìdìbò yóò wáyé ní ọjọ́ 25 oṣù Kejì.",
      "A ga-eme ntuli aka na 25 Febụwarị.",
      "Registration ends in July.",
    ])
      expect(ok(a), a).toBe(false);
  });
  it("does not read 'may', 'march' or Igbo 'mee' as months on their own", () => {
    expect(dateMentions("You may apply. Observers march. Mee nke ahụ.")).toEqual([]);
    expect(dateMentions("in May 2027")).toHaveLength(1);
  });
});

describe("figure check: amounts and equivalents", () => {
  it("accepts simple equivalents", () => {
    for (const a of ["The list is shown for two weeks.", "It is shown for a fortnight.", "The term is one year.", "The term is 24 months."])
      expect(ok(a), a).toBe(true);
    expect(ok("The list is shown for three weeks.")).toBe(false);
  });
  it("reads local-language amounts", () => {
    for (const a of ["Aƙalla kwana 90 kafin zaɓe.", "Kwanaki casa'in kafin zaɓe.", "Kò dín ní ọjọ́ 90.", "Ụbọchị 90 tupu ntuli aka.", "Mkpọrọ 12 ọnwa."])
      expect(ok(a), a).toBe(true);
    // Wrong figures seen in stored answers: 9 months for 90 days, 2 months for two years, 12 years for 12 months.
    for (const a of ["Nan da watanni tara kafin ranar zabe.", "Zaman gidan yari na watanni biyu.", "Mkpọrọ nke afọ 12."]) expect(ok(a), a).toBe(false);
  });
  it("does not read a local date or year as an amount", () => {
    expect(localAmountMentions("ọjọ́ 16 oṣù Kínní, ọdún 2027")).toEqual([]);
  });
});

describe("figure check: ranges and Yoruba roles", () => {
  it("a range with no opening or closing word must match a range in the passages", () => {
    for (const a of ["Voting: 8:30am - 2:30pm.", "Zaɓe: 8:30 zuwa 2:30.", "Between the hours: 8:00-8:30."]) expect(ok(a), a).toBe(true);
    for (const a of ["Voting: 8:00-2:30.", "Zaɓe: karfe 8 zuwa 2.", "Voting hours are 8 to 8:00pm."]) expect(ok(a), a).toBe(false);
  });
  it("reads Yoruba opening and closing words", () => {
    expect(ok("Ìbẹ̀rẹ̀ ìdìbò jẹ́ 8:30.")).toBe(true);
    expect(ok("Ìparí ìdìbò jẹ́ 8:30.")).toBe(false);
    expect(ok("Ìdìbò dópin ní 8:00.")).toBe(false);
  });
});
