import { timeMentions } from "./figures.ts";
import { fold } from "./text.ts";

/**
 * Code checks on a drafted answer for failure patterns seen in review (docs/DECISIONS.md D-044). They protect questions
 * whose wording the fixed topics did not catch. No model is involved.
 *
 * `topic` names the fixed topic (data/contested.json) that replaces the answer; null means the answer is dropped and the
 * official passages are shown instead.
 */
export interface AnswerFinding {
  check: "polling_unit_lookup" | "transfer_documents" | "voting_hours" | "unsupported_place" | "registration_check";
  topic: string | null;
  detail: string;
}

const sentences = (folded: string) => folded.split(/(?<=[.!?])\s+|\n+/).filter(Boolean);

const POLLING_UNIT = /\b(polling (units?|stations?)|rumfar zabe|rumfunan zabe|wurin zabe|wajen da zan yi zabe|ibudo idibo|ebe (ntuli aka|a na-atu|ituli|itu vootu|m ga-atu))/;
const LOOK_UP = /\b(find|finding|know|check|checking|locate|locating|look(ing)? up|confirm|gano|sani|sanin|duba|mo|wa ibudo|chota|mara|lelee)\b/;
const LOOK_UP_SOURCE = /\b(voter'?s'? card|pvc|katin (zabe|kada)|kaadi|(electoral|inec|election) (officials?|officers?|office)|local (government )?officials?|jami'(ai|in) zabe|ofishin?|ofiisi|website|online|portal|sms|hotline|phone|nin|identification number|lambar|jerin sunaye\w*)\b/;
const DENIES = /\b(do(es)? not|don't|doesn't|cannot|not (say|state|explain|specify)|ba su (bayyana|fada)|ba a bayyana|ko so|anaghi akowa|ekwughi)\b/;

const TRANSFER = /\b(transfer\w*|mov(e|ed|ing) (your )?registration|canja wurin|mayar da rajista|sauya wurin|gbe iforuko\w*|bufee\w*)\b/;
const OTHER_DOCUMENT = /\b(proof of (current )?(residen\w+|address)|evidence of (residen\w+|address)|utility bill|tenancy|national identi\w+|nin|passport|birth certificate|driver'?s licen[cs]e|means of identification|shaidar (zama|zaman)|eri ibugbe|ihe ama obibi)\b/;

const ABOUT_VOTING = /\b(poll\w*|vot(e|es|ing)|accredit\w*|zabe|idibo|vootu|ntuli)\b/;
/** 8.00 is when officials open the unit (Guidelines p.10); 8.30am to 2.30pm is accreditation and voting. */
const OPENING = new Set([8 * 60, 8 * 60 + 30]);
const CLOSING = new Set([14 * 60 + 30, 2 * 60 + 30]);

/** A kind of place or channel an answer may name only when a cited passage names it too. */
const PLACES: Array<{ name: string; answer: RegExp; source: RegExp }> = [
  { name: "police station", answer: /\b(police station|ofishin 'yan sanda|ago olopaa|ulo ndi uwe ojii)\b/, source: /\bpolice station\b/ },
  { name: "office", answer: /\b(offices?|headquarters|secretariat|ofishin?|ofiisi)\b/, source: /\b(offices?|headquarters|secretariat|electoral officer)\b/ },
  { name: "website", answer: /\b(websites?|web site|portal|online|shafin (intanet|yanar)|ori ayelujara|na ntaneti)\b/, source: /\b(websites?|portal|online|electronic)\b/ },
  { name: "phone or message line", answer: /\b(hotline|helpline|call (cent(re|er)|inec)|sms|text message|toll[- ]free)\b/, source: /\b(hotline|helpline|sms|text message|call cent)\b/ },
];

/**
 * Proposed additions (ANSWER_CHECKS_EXTRA, off). Yoruba and Igbo wording is unreviewed, needs native speaker.
 */
const EXTRA_PLACES: Array<{ name: string; answer: RegExp; source: RegExp }> = [
  // "ile ise" is any workplace in Yoruba, so only with elections or INEC. Igbo "ulo oru" also names the Commission
  // itself, so only when the user is told to go there.
  { name: "office", answer: /\b(ile[- ]ise (idibo|inec)|(gaa|gakwuru)( na| n')? ?(ulo oru|ofiisi))/, source: PLACES[1]!.source },
  { name: "website", answer: /(ayelujara|oju[- ]opo|weebu|webusaiti|\bntaneti)/, source: PLACES[2]!.source },
];

const CHECKING_REGISTRATION = /((check|know|confirm|find out)\w*.{0,30}regist|am i (already )?registered|duba.{0,25}rajista|ko na yi rajista|boya.{0,25}(forukosile|fukosile)|(mara|ma) m edebanyela)/;
/** Ways of checking that section 19 does not give (it gives the registration area and the website). */
const NOT_A_WAY_TO_CHECK = /\b(polling (units?|stations?)|(election|electoral|inec) (office|officials?)|bvas|accredit\w*|ask (someone|staff|an? official)|ibudo idibo|ile[- ]ise idibo|ebe (ntuli aka|a na-atu)|rumfar zabe|ofishin zabe)\b/;

export function checkAnswer(answer: string, citedText: string, question: string, extra: { registration?: boolean; patterns?: boolean } = {}): AnswerFinding | null {
  const text = fold(answer);
  const cited = fold(citedText);
  const parts = sentences(text);

  if (extra.registration && CHECKING_REGISTRATION.test(fold(question))) {
    const claim = parts.find((s) => NOT_A_WAY_TO_CHECK.test(s) && !DENIES.test(s));
    if (claim) return { check: "registration_check", topic: null, detail: claim };
  }

  // The fixed polling-unit text only fits a question about a polling unit, not e.g. "am I registered?".
  if (POLLING_UNIT.test(fold(question)) && POLLING_UNIT.test(text) && LOOK_UP.test(text)) {
    const claim = parts.find((s) => LOOK_UP.test(s) && LOOK_UP_SOURCE.test(s) && !DENIES.test(s));
    // Only an answer about looking a unit up: the unit and the verb must meet in some sentence, or the sentence refers back ("this information").
    if (claim && parts.some((s) => POLLING_UNIT.test(s) && LOOK_UP.test(s))) return { check: "polling_unit_lookup", topic: "find-polling-unit", detail: claim };
  }

  if (TRANSFER.test(text)) {
    const claim = parts.find((s) => OTHER_DOCUMENT.test(s) && !DENIES.test(s));
    if (claim) return { check: "transfer_documents", topic: "transfer-registration", detail: claim };
  }

  if (ABOUT_VOTING.test(text)) {
    for (const t of timeMentions(answer)) {
      if ((t.role === "open" && !OPENING.has(t.minutes)) || (t.role === "close" && !CLOSING.has(t.minutes))) {
        return { check: "voting_hours", topic: "voting-hours", detail: `${t.role} time ${t.text}` };
      }
    }
  }

  for (const place of extra.patterns ? [...PLACES, ...EXTRA_PLACES] : PLACES) {
    const claim = parts.find((s) => place.answer.test(s) && !DENIES.test(s));
    if (claim && !place.source.test(cited)) return { check: "unsupported_place", topic: null, detail: `${place.name}: ${claim}` };
  }
  return null;
}
