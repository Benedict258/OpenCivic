/**
 * Deterministic figure check (Benedict, 2026-12-07). No model is involved. It adds two things to the number check in
 * `checkGrounding`, which only asks whether a digit string appears somewhere in the cited text:
 *
 *  1. A time of day in an answer must appear in the cited passages in the same role. "close at 8:30 AM" is wrong when the
 *     passages only say that voting commences at 8:30 and closes at 2:30 (the live failure of 7 Dec 2026, where both
 *     8:00 and 8:30 were in the cited passages but not as the closing time).
 *  2. An amount of time ("90 days", "ninety days", "two weeks") must appear in the cited passages with the same unit,
 *     written in digits or in words.
 *
 * Role = "open" or "close" when an opening or closing word sits next to the time ("from 8:30 to 2:30" gives open and
 * close); "range" for "between X and Y"; "none" otherwise. A time with role none in the answer only has to appear
 * somewhere in the passages. Opening and closing words are English, Hausa and Igbo; a Yoruba time has no role (no safe
 * keyword), so it is only checked for presence.
 */

export interface FigureResult {
  ok: boolean;
  problems: string[];
}

type Role = "open" | "close" | "range" | "none";
interface TimeMention {
  minutes: number; // minutes past midnight, mod 12 hours (am/pm is often missing or inconsistent)
  role: Role;
  text: string;
}
interface AmountMention {
  n: number;
  unit: "day" | "hour" | "week" | "month" | "year";
  text: string;
}

const TIME = /(?<![\d.:])(\d{1,2})(?:[:.](\d{2}))\s*(a\.?\s?m\.?|p\.?\s?m\.?)?(?![\d])|(?<![\d.:])(\d{1,2})\s*(a\.?\s?m\.?|p\.?\s?m\.?)(?![a-z])/gi;
const OPEN_WORDS = /\b(open|opens|opened|opening|commence|commences|commencement|start|starts|begin|begins|bude|budewa|farawa|emeghe|meghe|bere|buda|malite|amalite)\b/i;
const CLOSE_WORDS = /\b(close|closes|closed|closing|end|ends|ending|rufe|rufewa|karewa|emechi|emechie|mechie|mechi|pari)\b/i;

function fold(s: string): string {
  return s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/ɗ/g, "d").replace(/ɓ/g, "b").replace(/ƙ/g, "k");
}

function toMinutes(h: number, m: number): number | null {
  if (h > 24 || m > 59) return null;
  return ((h % 12) * 60 + m) % 720;
}

export function timeMentions(raw: string): TimeMention[] {
  const text = fold(raw).replace(/\s+/g, " ");
  const out: TimeMention[] = [];
  const found: Array<{ start: number; end: number; minutes: number; text: string }> = [];
  for (const m of text.matchAll(TIME)) {
    const h = Number(m[1] ?? m[4]);
    const min = Number(m[2] ?? 0);
    const minutes = toMinutes(h, min);
    if (minutes === null) continue;
    found.push({ start: m.index!, end: m.index! + m[0].length, minutes, text: m[0].trim() });
  }
  found.forEach((f, i) => {
    const sentenceStart = Math.max(text.lastIndexOf(". ", f.start), text.lastIndexOf("; ", f.start), -1) + 1;
    const before = text.slice(Math.max(sentenceStart, f.start - 45), f.start);
    const after = text.slice(f.end, Math.min(text.length, f.end + 20));
    let role: Role = "none";
    // "from X to Y" / "X to Y" / "X until Y": the first time opens, the second closes.
    const prev = found[i - 1];
    const next = found[i + 1];
    if (next && /\b(from|between|daga|lati|site na)\s*$/.test(before) && /^\s*(to|until|till|-|and|zuwa|ruo|si)\s*$/.test(text.slice(f.end, next.start))) {
      role = /between\s*$/.test(before) && /^\s*and\s*$/.test(text.slice(f.end, next.start)) ? "range" : "open";
    } else if (prev && /^\s*(to|until|till|-|zuwa|ruo|si)\s*$/.test(text.slice(prev.end, f.start)) && /\b(from|daga|lati|site na)\s*$/.test(text.slice(Math.max(0, prev.start - 12), prev.start))) {
      role = "close";
    } else if (prev && /^\s*and\s*$/.test(text.slice(prev.end, f.start)) && /\bbetween\s*$/.test(text.slice(Math.max(0, prev.start - 10), prev.start))) {
      role = "range";
    } else {
      // Nearest opening or closing word before the time, otherwise just after it.
      const lastIndex = (re: RegExp, s: string) => {
        let idx = -1;
        for (const m of s.matchAll(new RegExp(re.source, "gi"))) idx = m.index!;
        return idx;
      };
      const o = lastIndex(OPEN_WORDS, before);
      const c = lastIndex(CLOSE_WORDS, before);
      if (o >= 0 || c >= 0) role = o > c ? "open" : "close";
      else if (OPEN_WORDS.test(after.slice(0, 14))) role = "open";
      else if (CLOSE_WORDS.test(after.slice(0, 14))) role = "close";
    }
    out.push({ minutes: f.minutes, role, text: f.text });
  });
  return out;
}

const WORDS: Record<string, number> = {
  one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12,
  thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19, twenty: 20,
  thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90, hundred: 100,
};
const UNITS = "(day|days|hour|hours|week|weeks|month|months|year|years)";
const NUM = `(\\d{1,4}|(?:twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety)(?:[- ](?:one|two|three|four|five|six|seven|eight|nine))?|one hundred|a hundred|hundred|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty)`;
const AMOUNT = new RegExp(`\\b${NUM}[- ]${UNITS}\\b`, "gi");

function wordsToNumber(s: string): number {
  const t = s.toLowerCase().replace(/^a /, "one ");
  if (/^\d+$/.test(t)) return Number(t);
  return t.split(/[- ]/).reduce((sum, w) => (w === "hundred" ? (sum || 1) * 100 : sum + (WORDS[w] ?? 0)), 0);
}

export function amountMentions(raw: string): AmountMention[] {
  const out: AmountMention[] = [];
  for (const m of raw.replace(/,/g, "").matchAll(AMOUNT)) {
    const n = wordsToNumber(m[1]!);
    if (n > 0) out.push({ n, unit: m[2]!.toLowerCase().replace(/s$/, "") as AmountMention["unit"], text: m[0] });
  }
  return out;
}

/** Checks the figures of a drafted answer (citation markers already removed) against the cited passages' text. */
export function checkFigures(answer: string, citedText: string): FigureResult {
  const problems: string[] = [];
  const passageTimes = timeMentions(citedText);
  for (const t of timeMentions(answer)) {
    const supported = passageTimes.some((p) => {
      if (p.minutes !== t.minutes) return false;
      if (t.role === "none") return true;
      if (t.role === "range") return p.role === "range" || p.role === "none";
      return p.role === t.role;
    });
    if (!supported) problems.push(t.role === "none" ? `time not in cited passages: ${t.text}` : `time not in cited passages as ${t.role} time: ${t.text}`);
  }
  const passageAmounts = amountMentions(citedText);
  for (const a of amountMentions(answer)) {
    if (!passageAmounts.some((p) => p.n === a.n && p.unit === a.unit)) problems.push(`amount not in cited passages: ${a.text}`);
  }
  return { ok: problems.length === 0, problems };
}
