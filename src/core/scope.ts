import { expandQuery, type Glossary } from "./glossary.ts";
import { tokenize } from "./text.ts";

/**
 * Election vocabulary for the no-model scope check (D-060). With no model there is no model guard, so an off-topic
 * question ("exchange rate of the naira") used to get whatever passage shared a word with it. A question that
 * names none of these words and no glossary term is answered as out of scope instead. Words are folded (no tone
 * marks). Entries ending in "*" match as prefixes. Hausa, Yoruba and Igbo entries are drafts, not reviewed by
 * native speakers; a miss here only means "out of scope" with a pointer to INEC, never a wrong answer.
 */
const LEXICON: string[] = [
  // English
  "vote*", "voter*", "voting", "elect*", "inec", "poll", "polls", "polling", "ballot*", "candidat*", "campaign*",
  "pvc", "pvcs", "bvas", "irev", "accredit*", "collat*", "tribunal*", "petition*", "constituenc*", "governor*",
  "governorship", "president*", "senat*", "rally", "rallies", "delegate*", "primaries", "primary", "nominat*",
  "rig", "rigging", "rigged", "thumbprint*", "regist*", "party", "parties", "politic*", "aspirant*", "returning",
  "observer*", "ward", "wards", "lga", "councillor*", "chairmanship", "recount", "overvoting", "manifesto*",
  "referendum", "recall", "franchise", "suffrage", "democra*", "legislat*", "lawmaker*", "assembly", "unopposed",
  "uncontested", "electoral", "card", "cards",
  // Hausa (draft)
  "zabe", "zaben", "zabuka", "kuri'a", "kuri'u", "kuria", "kuriu", "rumfa", "rumfar", "rumfuna", "rumfunan", "rajista*",
  "rijista*", "zab*", "takara", "takarar", "takararta", "jam'iyya*", "jamiyya*", "yakin", "kamfen",
  // Yoruba (draft)
  "idibo", "dibo", "ibo", "oludibo", "oludije", "oselu", "ipolongo", "forukosile", "iforukosile", "fukosile",
  // Igbo (draft)
  "ntuli", "vootu", "votu", "ndoro", "mkposa", "debanye", "idebanye", "ndebanye", "kampeen",
];

const EXACT = new Set(LEXICON.filter((w) => !w.endsWith("*")));
const PREFIXES = LEXICON.filter((w) => w.endsWith("*")).map((w) => w.slice(0, -1));

/** Glossary terms whose everyday words also fit other topics ("what time", "results", "lost", "photo"). */
const WEAK_TERMS = new Set(["poll_hours", "state", "documents", "official_info", "photo", "secrecy", "lost_card", "downloadable_card", "transfer", "timetable", "intimidation", "queue", "results", "away_from_home"]);

/** Words that mark a question as about something else; with one, a weak glossary term alone is not enough. */
const OTHER_TOPIC = new Set(["jamb", "waec", "neco", "exam", "exams", "examination", "football", "match", "league", "game", "games", "bitcoin", "crypto", "recipe", "weather", "rain", "movie", "movies", "song", "songs", "lab", "test", "covid", "visa", "passport", "salary"]);

/**
 * True when the question names an election word or a glossary term specific to elections, or a weaker glossary
 * term ("results", "what time", "secret") and nothing that marks another topic ("JAMB results").
 */
export function looksElectoral(question: string, glossary: Glossary): boolean {
  const tokens = tokenize(question);
  if (tokens.some((t) => EXACT.has(t) || PREFIXES.some((p) => t.startsWith(p)))) return true;
  const ids = expandQuery(glossary, question).termIds;
  if (ids.some((id) => !WEAK_TERMS.has(id))) return true;
  return ids.length > 0 && !tokens.some((t) => OTHER_TOPIC.has(t));
}
