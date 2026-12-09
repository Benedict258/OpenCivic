import type { Language, LibraryIndex, Passage } from "../core/types.ts";

/** Election dates, read from the calendar passage in the reviewed library. Nothing is typed in by hand. */
export interface ElectionEvent {
  name: string;
  /** ISO date, e.g. "2027-01-16". */
  date: string;
  type: string;
  passageId: string;
}

const MONTHS = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];

export function readCalendar(library: LibraryIndex): ElectionEvent[] {
  return library.passages
    .filter((p: Passage) => p.documentId === "inec-election-calendar")
    .flatMap((p) =>
      p.text.split("\n").flatMap((line) => {
        const m = /^(.+?)\. .*?([\w -]+)\. Scheduled date: (\w+) (\d{1,2}), (\d{4})\./.exec(line.trim());
        if (!m) return [];
        const month = MONTHS.indexOf(m[3]!.toLowerCase());
        if (month < 0) return [];
        const date = `${m[5]}-${String(month + 1).padStart(2, "0")}-${m[4]!.padStart(2, "0")}`;
        return [{ name: m[1]!, type: m[2]!.trim(), date, passageId: p.id }];
      }),
    );
}

const DAY = 86_400_000;
/** Today's date in Nigeria (UTC+1, no daylight saving). */
export const nigeriaDate = (now: Date) => new Date(now.getTime() + 3_600_000).toISOString().slice(0, 10);
export const daysBetween = (from: string, to: string) => Math.round((Date.parse(to) - Date.parse(from)) / DAY);
export const daysBefore = (date: string, days: number) => new Date(Date.parse(date) - days * DAY).toISOString().slice(0, 10);

export function upcoming(events: ElectionEvent[], today: string): ElectionEvent[] {
  return events.filter((e) => e.date >= today).sort((a, b) => a.date.localeCompare(b.date));
}

/** Hausa, Yoruba and Igbo wording is unreviewed, needs native speaker. */
export const CALENDAR_TEXT: Record<Language, { event: (name: string, date: string, days: number) => string; none: string; missing: string; confirm: string }> = {
  en: {
    event: (name, date, days) => `${name}: ${date} (${days === 0 ? "today" : `${days} days from today`}).`,
    none: "The calendar we have shows no upcoming election.",
    missing: "That date is not in the documents we have.",
    confirm: "Dates can change. Please confirm with INEC.",
  },
  ha: {
    event: (name, date, days) => `${name}: ${date} (${days === 0 ? "yau" : `saura kwanaki ${days}`}).`,
    none: "Jadawalin da muke da shi bai nuna wani zabe mai zuwa ba.",
    missing: "Wannan ranar ba ta cikin takardun da muke da su.",
    confirm: "Ranaku za su iya canzawa. Don Allah a tabbatar da INEC.",
  },
  yo: {
    event: (name, date, days) => `${name}: ${date} (${days === 0 ? "òní" : `ọjọ́ ${days} sí i`}).`,
    none: "Kàlẹ́ńdà tí a ní kò fi ìdìbò kankan tó ń bọ̀ hàn.",
    missing: "Ọjọ́ yẹn kò sí nínú àwọn ìwé tí a ní.",
    confirm: "Ọjọ́ lè yí padà. Jọ̀wọ́ fìdí rẹ̀ múlẹ̀ lọ́dọ̀ INEC.",
  },
  ig: {
    event: (name, date, days) => `${name}: ${date} (${days === 0 ? "taa" : `ụbọchị ${days} fọdụrụ`}).`,
    none: "Kalenda anyị nwere egosighị ntuli aka ọ bụla na-abịa.",
    missing: "Ụbọchị ahụ adịghị n'akwụkwọ anyị nwere.",
    confirm: "Ụbọchị nwere ike ịgbanwe. Biko chọpụta na INEC.",
  },
};

export function calendarText(language: Language, events: ElectionEvent[], today: string): string {
  const t = CALENDAR_TEXT[language];
  const next = upcoming(events, today);
  const lines = next.length ? next.map((e) => t.event(e.name, e.date, daysBetween(today, e.date))) : [t.none];
  return [...lines, t.confirm].join("\n");
}

export const missingDateText = (language: Language) => `${CALENDAR_TEXT[language].missing} ${CALENDAR_TEXT[language].confirm}`;
