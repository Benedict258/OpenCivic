import type { Lang } from "./i18n.ts";

export interface Citation {
  passageId: string;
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

export interface Provenance {
  provider: "openatlas" | "fallback" | "mock" | "none";
  model: string | null;
  host?: string;
  attribution: string | null;
  natlas: boolean;
}

export interface AskResult {
  answerId: string;
  status: "answered" | "not_confirmed" | "refused" | "retrieval_only" | "error";
  language: Lang;
  detail: "simple" | "detailed";
  text: string;
  reason?: string;
  citations: Citation[];
  provenance: Provenance;
  libraryVersion: string;
  notices: string[];
}

export interface Health {
  mode: string;
  library: { built: boolean; version: string; documents: number; passages: number };
  providers: string[];
  speech: { input: boolean; output: boolean };
  translationsReviewed?: Partial<Record<Lang, { interface: boolean; messages: boolean; glossary: boolean; answers: boolean }>>;
}

const KEY = "oc_browser_id";

/** One anonymous random ID per browser, kept in local storage. It holds no personal data. */
function browserId(): string {
  try {
    const existing = localStorage.getItem(KEY);
    if (existing) return existing;
    const id = crypto.randomUUID();
    localStorage.setItem(KEY, id);
    return id;
  } catch {
    // Storage blocked (private mode): fall back to one ID for this page load.
    return (memoryId ??= crypto.randomUUID());
  }
}
let memoryId: string | undefined;

async function post<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(path, {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-OC-Session": browserId() },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new ApiError(res.status);
  return (await res.json()) as T;
}

export class ApiError extends Error {
  readonly status: number;
  constructor(status: number) {
    super(`HTTP ${status}`);
    this.status = status;
  }
}

export const api = {
  health: async (): Promise<Health> => (await fetch("/api/health")).json(),
  sources: async () => (await fetch("/api/sources")).json(),
  glossary: async () => (await fetch("/api/glossary")).json(),
  ask: (question: string, language: Lang, detail: "simple" | "detailed") => post<AskResult>("/api/ask", { question, language, detail }),
  transcribe: (audio: string, language: Lang) => post<{ transcript: string }>("/api/transcribe", { audio, language }),
  feedback: (body: unknown) => post<{ id: string; retentionDays: number }>("/api/feedback", body),
  speak: async (text: string, language: Lang): Promise<{ url: string; model: string; attribution: string }> => {
    const res = await fetch("/api/speak", {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-OC-Session": browserId() },
      body: JSON.stringify({ text, language }),
    });
    if (!res.ok) throw new ApiError(res.status);
    return {
      url: URL.createObjectURL(await res.blob()),
      model: res.headers.get("X-OC-Speech-Model") ?? "",
      attribution: decodeURIComponent(res.headers.get("X-OC-Speech-Attribution") ?? ""),
    };
  },
};
