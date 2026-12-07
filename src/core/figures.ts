/**
 * Deterministic figure check (D-036). No model is involved. It adds to the number check in `checkGrounding`, which only
 * asks whether a digit string appears somewhere in the cited text:
 *
 *  1. A time of day in an answer must appear in the cited passages in the same role. "close at 8:30 AM" is wrong when the
 *     passages only say that voting commences at 8:30 and closes at 2:30 (the live failure of 7 Dec 2026).
 *  2. A time range ("8 to 8:30", "8:00-8:30") must match a range in the cited passages: a stated range, or an opening
 *     time paired with a closing time.
 *  3. A calendar date or month must appear in the cited passages (English, Hausa, Yoruba and Igbo month names).
 *  4. An amount of time ("90 days", "ninety days", "kwanaki 90") must appear in the cited passages. Hours, days and weeks
 *     convert into each other, and so do months and years ("two weeks" is accepted for "14 days").
 *
 * Role = "open" or "close" when an opening or closing word sits next to the time; "range" for "between X and Y"; "none"
 * otherwise (the time only has to appear somewhere). Number words are read in English and Hausa only; Yoruba and Igbo
 * amounts are checked when written in digits.
 */

export interface FigureResult {
  ok: boolean;
  problems: string[];
}

/** Each extension can be switched off, so the replay script can measure them one at a time. All are on by default. */
export interface FigureOptions {
  dates?: boolean;
  yorubaRoles?: boolean;
  ranges?: boolean;
  equivalents?: boolean;
  localAmounts?: boolean;
}

type Role = "open" | "close" | "range" | "none";
interface TimeMention {
  minutes: number; // minutes past midnight, mod 12 hours (am/pm is often missing or inconsistent)
  role: Role;
  text: string;
}
interface DateMention {
  day?: number;
  month: number;
  year?: number;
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
// Yoruba forms besides "bere" and "pari" above. "ṣí" alone is left out: folded it is the same as "sí" (to).
const YORUBA_OPEN = /\b(bibere|ibere|sisi|sile)\b/i;
const YORUBA_CLOSE = /\b(ipari|pipa|titipa|tipa|dopin|sopin)\b/i;

function fold(s: string): string {
  return s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/ɗ/g, "d").replace(/ɓ/g, "b").replace(/ƙ/g, "k").replace(/[’‘]/g, "'");
}

function toMinutes(h: number, m: number): number | null {
  if (h > 24 || m > 59) return null;
  return ((h % 12) * 60 + m) % 720;
}

export function timeMentions(raw: string, yorubaRoles = true): TimeMention[] {
  const openWords = yorubaRoles ? new RegExp(`${OPEN_WORDS.source}|${YORUBA_OPEN.source}`, "i") : OPEN_WORDS;
  const closeWords = yorubaRoles ? new RegExp(`${CLOSE_WORDS.source}|${YORUBA_CLOSE.source}`, "i") : CLOSE_WORDS;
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
      const o = lastIndex(openWords, before);
      const c = lastIndex(closeWords, before);
      if (o >= 0 || c >= 0) role = o > c ? "open" : "close";
      else if (openWords.test(after.slice(0, 14))) role = "open";
      else if (closeWords.test(after.slice(0, 14))) role = "close";
    }
    out.push({ minutes: f.minutes, role, text: f.text });
  });
  return out;
}

const CLOCK = String.raw`(\d{1,2})([:.]\d{2})?\s*(a\.?\s?m\.?|p\.?\s?m\.?)?`;
const RANGE = new RegExp(String.raw`(?<![\d.:,])${CLOCK}\s*(?:-|–|—|\bto\b|\buntil\b|\btill\b|\bzuwa\b|\bruo\b|\bsi\b|\btiti di\b)\s*${CLOCK}(?!\d)`, "g");

/** Explicit time ranges. One end must look like a clock time, or a word for "o'clock" must come first. */
export function timeRanges(raw: string): Array<{ from: number; to: number; text: string }> {
  const text = fold(raw).replace(/\s+/g, " ");
  const out: Array<{ from: number; to: number; text: string }> = [];
  for (const m of text.matchAll(RANGE)) {
    const clockLike = m[2] || m[3] || m[5] || m[6] || /\b(karfe|elekere|aago)\s*$/.test(text.slice(0, m.index));
    const from = toMinutes(Number(m[1]), Number(m[2]?.slice(1) ?? 0));
    const to = toMinutes(Number(m[4]), Number(m[5]?.slice(1) ?? 0));
    if (clockLike && from !== null && to !== null) out.push({ from, to, text: m[0].trim() });
  }
  return out;
}

// Month names, folded (no tone marks or dots): English, Hausa, Yoruba and Igbo.
const MONTHS: string[][] = [
  ["january", "janairu", "januari", "jenuwari", "osu kin?ni", "osu sere"],
  ["february", "fabrairu", "faburairu", "febuari", "febuwari", "osu keji", "osu erele"],
  ["march", "maris", "marisi", "maachi", "machi", "osu keta", "osu erena"],
  ["april", "afrilu", "eprel", "epreel", "eperi", "osu kerin", "osu igbe"],
  ["may", "mayu", "mee", "osu karun(?:-un)?", "osu ebibi"],
  ["june", "yuni", "juun", "osu kefa", "osu okudu"],
  ["july", "yuli", "julai", "osu keje", "osu agemo"],
  ["august", "agusta", "agosta", "ogost", "ogoost", "osu kejo", "osu ogun"],
  ["september", "satumba", "septemba", "osu kesan(?:-an)?", "osu owewe"],
  ["october", "oktoba", "osu kewaa?", "osu owara"],
  ["november", "nuwamba", "novemba", "osu kokanla", "osu belu"],
  ["december", "disamba", "disemba", "osu kejila", "osu ope"],
];
// These are also ordinary words ("may", "march", Igbo "mee"), so they count only next to a day or a year.
const AMBIGUOUS = new Set(["may", "march", "mee"]);
const MONTH = new RegExp(String.raw`\b(?:${MONTHS.map((names) => `(${names.join("|")})`).join("|")})\b`, "g");
const BEFORE_MONTH = /(?<![\d.:,])(\d{1,2})(?:st|nd|rd|th)?\s*(?:(?:to|and|-|zuwa|ruo)\s*(\d{1,2})(?:st|nd|rd|th)?\s*)?(?:(?:day of|of|ga watan|ga|watan|nke onwa|nke|onwa|ti)\s*)?$/;
const DAY_AFTER = /^\s*(\d{1,2})(?:st|nd|rd|th)?(?![\d]|[:.]\d)/;
const YEAR_AFTER = /^[\s,]*(?:(?:odun|shekarar|na|afo|of)\s+)?((?:19|20)\d\d)(?!\d)/;

export function dateMentions(raw: string): DateMention[] {
  const text = fold(raw).replace(/\s+/g, " ");
  const out: DateMention[] = [];
  for (const m of text.matchAll(MONTH)) {
    const month = m.slice(1).findIndex(Boolean) + 1;
    const before = BEFORE_MONTH.exec(text.slice(Math.max(0, m.index - 30), m.index));
    let rest = text.slice(m.index + m[0].length);
    const days = before ? [before[1], before[2]].filter(Boolean).map(Number) : [];
    const after = days.length ? null : DAY_AFTER.exec(rest);
    if (after) {
      days.push(Number(after[1]));
      rest = rest.slice(after[0].length);
    }
    const year = YEAR_AFTER.exec(rest)?.[1];
    if (!days.length && !year && AMBIGUOUS.has(m[0])) continue;
    const common = { month, ...(year ? { year: Number(year) } : {}), text: [...days, m[0], year].filter(Boolean).join(" ") };
    if (days.length) for (const day of days) out.push({ day, ...common });
    else out.push(common);
  }
  for (const m of text.matchAll(/(?<![\d/])(?:(\d{1,2})\/(\d{1,2})\/((?:19|20)\d\d)|((?:19|20)\d\d)-(\d\d)-(\d\d))(?![\d/])/g)) {
    const [day, month, year] = m[1] ? [Number(m[1]), Number(m[2]), Number(m[3])] : [Number(m[6]), Number(m[5]), Number(m[4])];
    if (month! >= 1 && month! <= 12) out.push({ day: day!, month: month!, year: year!, text: m[0] });
  }
  return out;
}

const WORDS: Record<string, number> = {
  one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12,
  thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19, twenty: 20,
  thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90, hundred: 100,
};
const UNITS = "(day|days|hour|hours|week|weeks|month|months|year|years)";
const NUM = String.raw`(\d{1,4}|(?:twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety)(?:[- ](?:one|two|three|four|five|six|seven|eight|nine))?|one hundred|a hundred|hundred|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty)`;
const AMOUNT = new RegExp(String.raw`\b${NUM}[- ]${UNITS}\b`, "gi");

function wordsToNumber(s: string): number {
  const t = s.toLowerCase().replace(/^a /, "one ");
  if (/^\d+$/.test(t)) return Number(t);
  return t.split(/[- ]/).reduce((sum, w) => (w === "hundred" ? (sum || 1) * 100 : sum + (WORDS[w] ?? 0)), 0);
}

/** Amounts written in English. */
export function amountMentions(raw: string): AmountMention[] {
  const out: AmountMention[] = [];
  const text = raw.replace(/,/g, "").replace(/\ba fortnight\b/gi, "two weeks").replace(/\ba week\b/gi, "one week");
  for (const m of text.matchAll(AMOUNT)) {
    const n = wordsToNumber(m[1]!);
    if (n > 0) out.push({ n, unit: m[2]!.toLowerCase().replace(/s$/, "") as AmountMention["unit"], text: m[0] });
  }
  return out;
}

// Hausa, Yoruba and Igbo put the unit before the number ("kwanaki 90", "ọjọ́ 90"); Igbo also writes "90 ụbọchị".
const LOCAL_UNITS: Record<string, AmountMention["unit"]> = {
  kwanaki: "day", kwana: "day", ojo: "day", ubochi: "day",
  "sa'o'i": "hour", "sa'a": "hour", awa: "hour", wakati: "hour",
  makonni: "week", mako: "week", ose: "week", izu: "week",
  watanni: "month", wata: "month", osu: "month", onwa: "month",
  shekaru: "year", shekara: "year", odun: "year", afo: "year",
};
const HAUSA_NUMBERS: Record<string, number> = {
  daya: 1, biyu: 2, uku: 3, hudu: 4, biyar: 5, shida: 6, bakwai: 7, takwas: 8, tara: 9, goma: 10,
  "goma sha hudu": 14, "sha hudu": 14, ashirin: 20, talatin: 30, "arba'in": 40, hamsin: 50, sittin: 60,
  "saba'in": 70, tamanin: 80, "casa'in": 90,
};
const NUMBER_ALT = Object.keys(HAUSA_NUMBERS).sort((a, b) => b.length - a.length).join("|");
const UNIT_FIRST = new RegExp(String.raw`\b(${Object.keys(LOCAL_UNITS).join("|")})\s+(\d{1,4}|(?:${NUMBER_ALT}))(?![\w'])`, "g");
const IGBO_NUMBER_FIRST = /(?<![\d.,])(\d{1,3})\s+(ubochi|onwa|izu|afo)\b/g;
const MONTH_NEXT = new RegExp(String.raw`^\s*(?:(?:ga watan|ga|watan|nke onwa|nke|onwa|ti)\s*)?(?:${MONTHS.flat().join("|")})\b`);

/** Amounts written in Hausa, Yoruba or Igbo. */
export function localAmountMentions(raw: string): AmountMention[] {
  const text = fold(raw).replace(/(\d),(?=\d{3})/g, "$1").replace(/\s+/g, " ");
  const out: AmountMention[] = [];
  const taken: number[] = [];
  // "ọjọ́ 16 oṣù ..." is a date and "ọdún 2027" is a year, not amounts.
  const add = (n: number, unit: string, end: number, match: string) => {
    if (n > 0 && n < 1900 && !MONTH_NEXT.test(text.slice(end, end + 30))) out.push({ n, unit: LOCAL_UNITS[unit]!, text: match });
  };
  for (const m of text.matchAll(IGBO_NUMBER_FIRST)) {
    add(Number(m[1]), m[2]!, m.index + m[0].length, m[0]);
    taken.push(m.index + m[0].indexOf(m[2]!));
  }
  for (const m of text.matchAll(UNIT_FIRST)) {
    if (!taken.includes(m.index)) add(HAUSA_NUMBERS[m[2]!] ?? Number(m[2]), m[1]!, m.index + m[0].length, m[0]);
  }
  return out;
}

/** An amount in a base unit: hours for hours, days and weeks; months for months and years. */
const BASE: Record<AmountMention["unit"], [string, number]> = { hour: ["h", 1], day: ["h", 24], week: ["h", 168], month: ["m", 1], year: ["m", 12] };
const base = (a: AmountMention) => `${BASE[a.unit][0]}${a.n * BASE[a.unit][1]}`;

/** Checks the figures of a drafted answer (citation markers already removed) against the cited passages' text. */
export function checkFigures(answer: string, citedText: string, options: FigureOptions = {}): FigureResult {
  const { dates = true, yorubaRoles = true, ranges = true, equivalents = true, localAmounts = true } = options;
  const problems: string[] = [];
  const passageTimes = timeMentions(citedText, yorubaRoles);
  for (const t of timeMentions(answer, yorubaRoles)) {
    const supported = passageTimes.some((p) => {
      if (p.minutes !== t.minutes) return false;
      if (t.role === "none") return true;
      if (t.role === "range") return p.role === "range" || p.role === "none";
      return p.role === t.role;
    });
    if (!supported) problems.push(t.role === "none" ? `time not in cited passages: ${t.text}` : `time not in cited passages as ${t.role} time: ${t.text}`);
  }
  if (ranges) {
    const closes = passageTimes.filter((p) => p.role === "close");
    const pairs = new Set([
      ...timeRanges(citedText).map((r) => `${r.from}-${r.to}`),
      ...passageTimes.filter((p) => p.role === "open").flatMap((o) => closes.map((c) => `${o.minutes}-${c.minutes}`)),
    ]);
    // "between X and Y" in a passage is a range too.
    passageTimes.forEach((p, i) => {
      if (p.role === "range" && passageTimes[i + 1]?.role === "range") pairs.add(`${p.minutes}-${passageTimes[i + 1]!.minutes}`);
    });
    for (const r of timeRanges(answer)) if (!pairs.has(`${r.from}-${r.to}`)) problems.push(`time range not in cited passages: ${r.text}`);
  }
  if (dates) {
    const passageDates = dateMentions(citedText);
    for (const d of dateMentions(answer)) {
      const supported = passageDates.some(
        (p) =>
          p.month === d.month &&
          (d.day === undefined || p.day === d.day) &&
          (d.year === undefined || p.year === d.year || (p.year === undefined && citedText.includes(String(d.year)))),
      );
      if (!supported) problems.push(`date not in cited passages: ${d.text}`);
    }
  }
  const amounts = (text: string) => [...amountMentions(text), ...(localAmounts ? localAmountMentions(text) : [])];
  const passageAmounts = amounts(citedText);
  for (const a of amounts(answer)) {
    const supported = passageAmounts.some((p) => (equivalents ? base(p) === base(a) : p.n === a.n && p.unit === a.unit));
    if (!supported) problems.push(`amount not in cited passages: ${a.text}`);
  }
  return { ok: problems.length === 0, problems };
}
