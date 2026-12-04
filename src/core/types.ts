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
}

export interface LibraryIndex {
  /** Content hash of the manifest and passages: names the exact library an answer used. */
  version: string;
  builtAt: string;
  documents: SourceDocument[];
  passages: Passage[];
}

export type AnswerStatus = "answered" | "not_confirmed" | "refused" | "retrieval_only" | "error";

export type RefusalReason = "partisan" | "legal_advice" | "personal_data" | "out_of_scope";

export type NotConfirmedReason = "no_passage" | "model_declined" | "grounding_failed" | "conflicting_sources";

/** Who produced a piece of model output. Only `natlas: true` output may carry the N-ATLaS attribution. */
export interface Provenance {
  provider: "openatlas" | "fallback" | "mock" | "none";
  model: string | null;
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
  citations: Citation[];
  provenance: Provenance;
  libraryVersion: string;
  /** Short machine-readable notices the UI renders as labels (e.g. "experimental_language", "capacity"). */
  notices: string[];
}
