/** Languages OpenCivic supports for questions and answers. Codes follow the OpenAtlas SDK chat codes. */
export const LANGUAGES = ["en", "ha", "yo", "ig"] as const;
export type Language = (typeof LANGUAGES)[number];

export function isLanguage(value: unknown): value is Language {
  return typeof value === "string" && (LANGUAGES as readonly string[]).includes(value);
}

/** One approved source document, as listed in sources/manifest.json. */
export interface SourceDocument {
  id: string;
  title: string;
  publisher: string;
  url: string;
  /** Version label, e.g. "2026". Documents sharing a `family` with different versions trigger conflict handling. */
  version: string;
  family: string;
  publishedOn: string;
  language: Language;
  /** Path of the plain-text copy, relative to sources/. */
  file: string;
  /** True when the text was produced by OCR from a scanned PDF: citations tell the user to check the original page. */
  ocr?: boolean;
  /** How passages are labelled: by numbered sections, by markdown headings, or by page. */
  sections?: "numbered" | "headings" | "pages";
  /** Regex: text before the first match is dropped (e.g. a table of contents). */
  startAt?: string;
  /** Regexes for lines to drop (e.g. running page headers). */
  dropLines?: string[];
  /** Join small-caps headings that extraction spaced out ("P ART I" -> "PART I"). */
  fixSmallCaps?: boolean;
  /** Read section titles from the "N. Title" lines before `startAt` (an arrangement of sections) into labels. */
  sectionTitlesFromContents?: boolean;
  /** Ranking weights for passages whose section label matches a pattern (e.g. schedules of court rules). */
  weights?: Array<{ section: string; weight: number }>;
  /** Provenance of the copy: where and when it was downloaded, and its SHA-256. */
  retrieval?: { sourceUrl: string; retrievedAt: string; sha256: string; rawFile: string; extraction: string };
}

/** A retrievable chunk of a source document, traceable to its location. */
export interface Passage {
  id: string;
  documentId: string;
  section: string;
  /** Page number where known (PDF sources); null for plain-text sources. */
  page: number | null;
  /** Character offsets of this passage in the document's plain text. */
  start: number;
  end: number;
  text: string;
  /** Ranking weight (default 1). */
  weight?: number;
}

export interface LibraryIndex {
  /** Content hash of the manifest and passages: names the exact library an answer used. */
  version: string;
  builtAt: string;
  documents: SourceDocument[];
  passages: Passage[];
}

export type AnswerStatus = "answered" | "not_confirmed" | "refused" | "retrieval_only" | "error";

export type RefusalReason = "partisan" | "legal_advice" | "personal_data" | "results_validity" | "out_of_scope" | "harmful";

export type NotConfirmedReason = "no_passage" | "model_declined" | "grounding_failed" | "not_relevant" | "conflicting_sources" | "contested" | "clarify";

/** Who produced a piece of model output. Only `natlas: true` output may carry the N-ATLaS attribution. */
export interface Provenance {
  provider: "openatlas" | "fallback" | "mock" | "none";
  model: string | null;
  /** Who served the model (e.g. "Google Gemini API"), shown with the answer. */
  host?: string;
  /** The attribution string that must be shown with this output (e.g. "Powered by Awarri"), or null. */
  attribution: string | null;
  natlas: boolean;
}

export interface Citation {
  passageId: string;
  documentId: string;
  documentTitle: string;
  publisher: string;
  publishedOn: string;
  version: string;
  url: string;
  section: string;
  page: number | null;
  text: string;
  ocr: boolean;
}

export type Detail = "simple" | "detailed";

export interface AskResult {
  answerId: string;
  status: AnswerStatus;
  language: Language;
  detail: Detail;
  /** Answer text in the user's language (or a fixed, pre-written message for refusals and "not confirmed"). */
  text: string;
  reason?: RefusalReason | NotConfirmedReason;
  /** Id of the fixed topic whose text this is. */
  topic?: string;
  citations: Citation[];
  provenance: Provenance;
  /** Model that ran the relevance check on an answered result (may differ from the one that wrote it). */
  relevanceCheckedBy?: string;
  /** Model that ran the claim-support check on an answered result. */
  claimsCheckedBy?: string;
  /** Translate mode: the model that translated the checked English answer (notice "translated"). */
  translatedBy?: string;
  libraryVersion: string;
  /** Short machine-readable notices the UI renders as labels (e.g. "experimental_language", "capacity"). */
  notices: string[];
  /** Why an answer was rejected (e.g. grounding problems), for evaluation and operators; not shown to users. */
  diagnostics?: string[];
}
