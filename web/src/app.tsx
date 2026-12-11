import { useEffect, useRef, useState } from "preact/hooks";
import { MESSAGES, OFFICIAL_CHANNEL } from "../../src/core/messages.ts";
import { ApiError, api, type AskResult, type Health } from "./api.ts";
import { LANG_NAMES, STRINGS, UI_REVIEWED, type Lang, type Strings } from "./i18n.ts";
import { Recorder } from "./recorder.ts";

type Route = "ask" | "glossary" | "sources" | "about";

function load<T>(key: string, fallback: T): T {
  try {
    const v = localStorage.getItem(key);
    return v === null ? fallback : (JSON.parse(v) as T);
  } catch {
    return fallback;
  }
}
function save(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage unavailable: preference lasts for this page only */
  }
}

/** Friendly HTTP 429 text; waits a minute when the server sent no Retry-After. */
function tooManyMessage(t: Strings, retryAfter?: number): string {
  return t.tooMany.replace("{seconds}", String(retryAfter && retryAfter > 0 ? retryAfter : 60));
}

function routeFromHash(): Route {
  const h = location.hash.replace("#/", "");
  return h === "glossary" || h === "sources" || h === "about" ? h : "ask";
}

export function App() {
  const [lang, setLang] = useState<Lang | null>(() => load<Lang | null>("oc_lang", null));
  const [large, setLarge] = useState(() => load("oc_large", false));
  const [contrast, setContrast] = useState(() => load("oc_contrast", false));
  const [route, setRoute] = useState<Route>(routeFromHash);
  const [health, setHealth] = useState<Health | null>(null);

  useEffect(() => {
    const on = () => setRoute(routeFromHash());
    addEventListener("hashchange", on);
    api.health().then(setHealth).catch(() => setHealth(null));
    return () => removeEventListener("hashchange", on);
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang ?? "en";
    document.documentElement.classList.toggle("large", large);
    document.documentElement.classList.toggle("contrast", contrast);
  }, [lang, large, contrast]);

  const chooseLang = (l: Lang) => {
    setLang(l);
    save("oc_lang", l);
  };

  if (!lang) return <LanguagePicker onPick={chooseLang} />;
  const t = STRINGS[lang];

  return (
    <div class="shell">
      <a class="skip" href="#main">Skip to content</a>
      <header class="top">
        <div>
          <h1 class="brand"><a href="#/">OpenCivic</a></h1>
          <p class="tagline">{t.tagline}</p>
        </div>
        <div class="controls">
          <label class="lang">
            <span class="sr">{t.chooseLanguage}</span>
            <select value={lang} onChange={(e) => chooseLang((e.target as HTMLSelectElement).value as Lang)}>
              {(Object.keys(LANG_NAMES) as Lang[]).map((l) => (
                <option value={l} key={l}>{LANG_NAMES[l]}</option>
              ))}
            </select>
          </label>
          <button type="button" class="toggle" aria-pressed={large} onClick={() => { setLarge(!large); save("oc_large", !large); }}>{t.largeText}</button>
          <button type="button" class="toggle" aria-pressed={contrast} onClick={() => { setContrast(!contrast); save("oc_contrast", !contrast); }}>{t.highContrast}</button>
        </div>
        <nav aria-label="Main">
          <a href="#/" aria-current={route === "ask" ? "page" : undefined}>{t.ask}</a>
          <a href="#/glossary" aria-current={route === "glossary" ? "page" : undefined}>{t.glossary}</a>
          <a href="#/sources" aria-current={route === "sources" ? "page" : undefined}>{t.sourcesPage}</a>
          <a href="#/about" aria-current={route === "about" ? "page" : undefined}>{t.about}</a>
        </nav>
      </header>
      {!(health?.translationsReviewed?.[lang]?.interface ?? UI_REVIEWED[lang]) && <p class="banner">{t.draftTranslation}</p>}
      {health && health.mode === "mock" && <p class="banner">{t.demoMode}</p>}
      {health && (!health.library.built || health.library.documents === 0) && <p class="banner warn">The source library has not been built yet, so no questions can be answered.</p>}
      <main id="main" tabIndex={-1}>
        {route === "ask" && <AskView lang={lang} t={t} health={health} />}
        {route === "glossary" && <GlossaryView lang={lang} />}
        {route === "sources" && <SourcesView lang={lang} />}
        {route === "about" && <AboutView />}
      </main>
      <footer class="foot">
        <p>{MESSAGES[lang].interpretation_note}</p>
        <p>Official channel: <a href={`https://${OFFICIAL_CHANNEL}`} rel="noopener noreferrer">{OFFICIAL_CHANNEL}</a></p>
      </footer>
    </div>
  );
}

function LanguagePicker({ onPick }: { onPick: (l: Lang) => void }) {
  return (
    <main class="picker" id="main">
      <h1 class="brand">OpenCivic</h1>
      <p>Choose your language · Zaɓi harshenka · Yan èdè rẹ · Họrọ asụsụ gị</p>
      <div class="picker-grid">
        {(Object.keys(LANG_NAMES) as Lang[]).map((l) => (
          <button type="button" key={l} lang={l} onClick={() => onPick(l)}>{LANG_NAMES[l]}</button>
        ))}
      </div>
    </main>
  );
}

function AskView({ lang, t, health }: { lang: Lang; t: Strings; health: Health | null }) {
  const [question, setQuestion] = useState("");
  const [detail, setDetail] = useState<"simple" | "detailed">("simple");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<AskResult | null>(null);
  const [asked, setAsked] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [recording, setRecording] = useState(false);
  const [heard, setHeard] = useState(false);
  const recorder = useRef<Recorder | null>(null);
  const answerHeading = useRef<HTMLHeadingElement>(null);
  const voiceAvailable = Recorder.supported() && Boolean(health?.speech.input);

  const submit = async (q = question, d = detail) => {
    if (q.trim().length < 2) return;
    setBusy(true);
    setError(null);
    try {
      const r = await api.ask(q, lang, d);
      setResult(r);
      setAsked(q);
      setHeard(false);
      requestAnimationFrame(() => answerHeading.current?.focus());
    } catch (err) {
      // 429: the ask limit (20 a minute per connection) was hit; say so and how long to wait.
      setError(err instanceof ApiError && err.status === 429 ? tooManyMessage(t, err.retryAfter) : MESSAGES[lang].error);
    } finally {
      setBusy(false);
    }
  };

  const toggleRecording = async () => {
    if (recording) {
      setRecording(false);
      setBusy(true);
      try {
        const audio = await recorder.current!.stop();
        const { transcript } = await api.transcribe(audio, lang);
        setQuestion(transcript);
        setHeard(true);
      } catch {
        setError(t.micUnavailable);
      } finally {
        setBusy(false);
      }
      return;
    }
    try {
      recorder.current = new Recorder();
      await recorder.current.start(30_000, () => void toggleRecording());
      setRecording(true);
      setError(null);
    } catch {
      setError(t.micUnavailable);
    }
  };

  const changeDetail = (d: "simple" | "detailed") => {
    setDetail(d);
    if (result && asked) void submit(asked, d);
  };

  return (
    <section aria-labelledby="ask-h">
      <h2 id="ask-h" class="sr">{t.askLabel}</h2>
      <form class="ask" onSubmit={(e) => { e.preventDefault(); void submit(); }}>
        <label for="q">{heard ? t.transcriptLabel : t.askLabel}</label>
        <textarea id="q" rows={3} maxLength={500} value={question} placeholder={t.askPlaceholder}
          onInput={(e) => setQuestion((e.target as HTMLTextAreaElement).value)} aria-describedby="pii" lang={lang} />
        <p id="pii" class="hint">{t.noPersonal}</p>
        <div class="row">
          <button type="submit" class="primary" disabled={busy || recording}>{t.ask}</button>
          {voiceAvailable ? (
            <button type="button" class={recording ? "rec on" : "rec"} aria-pressed={recording} onClick={() => void toggleRecording()} disabled={busy && !recording}>
              {recording ? t.stop : t.speak}
            </button>
          ) : (
            <span class="hint">{t.micUnavailable}</span>
          )}
          <fieldset class="detail">
            <legend class="sr">{t.simple} / {t.detailed}</legend>
            {(["simple", "detailed"] as const).map((d) => (
              <label key={d}>
                <input type="radio" name="detail" checked={detail === d} onChange={() => changeDetail(d)} /> {t[d]}
              </label>
            ))}
          </fieldset>
        </div>
        {recording && <p class="hint" role="status">{t.recording}</p>}
      </form>

      <div aria-live="polite" aria-busy={busy}>
        {busy && !recording && <p class="loading">{t.loading}</p>}
        {error && <p class="error" role="alert">{error} <button type="button" onClick={() => void submit()}>{t.retry}</button></p>}
        {result && !busy && <AnswerCard result={result} question={asked} t={t} headingRef={answerHeading} speechOut={Boolean(health?.speech.output)} />}
      </div>
    </section>
  );
}

function AnswerCard({ result, question, t, headingRef, speechOut }: { result: AskResult; question: string; t: Strings; headingRef: preact.RefObject<HTMLHeadingElement | null>; speechOut: boolean }) {
  const lang = result.language;
  const [audio, setAudio] = useState<{ url: string; model: string; attribution: string } | null>(null);
  const [audioState, setAudioState] = useState<"idle" | "loading" | "error">("idle");
  const [reporting, setReporting] = useState(false);
  const showSources = result.citations.length > 0;
  const sourcesHeading = result.status === "answered" ? t.sources : t.related;

  const listen = async () => {
    setAudioState("loading");
    try {
      setAudio(await api.speak(result.text, lang));
      setAudioState("idle");
    } catch (err) {
      if (err instanceof ApiError && err.status === 503 && lang === "en" && "speechSynthesis" in window) {
        // English only: the device's own voice, labelled as such.
        speechSynthesis.speak(Object.assign(new SpeechSynthesisUtterance(result.text), { lang: "en-NG" }));
        setAudioState("idle");
        return;
      }
      setAudioState("error");
    }
  };

  const share = async () => {
    const text = `${result.text}\n\n${result.citations.map((c) => `${c.documentTitle}, ${c.section}`).join("\n")}\n${MESSAGES[lang].interpretation_note}`;
    try {
      if (navigator.share) await navigator.share({ text });
      else await navigator.clipboard.writeText(text);
    } catch {
      /* user cancelled */
    }
  };

  return (
    <article class={`answer ${result.status}`}>
      <h2 tabIndex={-1} ref={headingRef}>{question}</h2>
      <p class="answer-text" lang={lang}>{result.text}</p>
      <ul class="notices">
        {result.notices.includes("demo_mode") && <li>{t.demoMode}</li>}
        {result.notices.includes("fallback_model") && (
          <li>{t.fallback.replace("{model}", [result.provenance.model, result.provenance.host].filter(Boolean).join(", "))}</li>
        )}
        {result.notices.includes("limited_testing") && <li>{t.limitedTesting}</li>}
        {result.notices.includes("capacity") && <li>{t.capacity}</li>}
        {result.notices.includes("contested") && <li>{t.noticeContested}</li>}
        {result.notices.includes("figures_unverified") && <li>{t.noticeFigures}</li>}
        {result.notices.includes("claims_unverified") && <li>{t.noticeClaims}</li>}
        {result.notices.includes("time_limit") && <li>{t.noticeTimeLimit}</li>}
        {result.notices.includes("source_changed") && <li>{t.noticeSourceChanged}</li>}
      </ul>
      {result.provenance.natlas && result.provenance.attribution && (
        <p class="attribution">N-ATLaS · {result.provenance.attribution}</p>
      )}

      {result.status !== "refused" && (
        <div class="row actions">
          {speechOut && result.status !== "retrieval_only" && (
            <button type="button" onClick={() => void listen()} disabled={audioState === "loading"}>{t.listen}</button>
          )}
          <button type="button" onClick={() => void share()}>{t.share}</button>
          <button type="button" onClick={() => setReporting(!reporting)} aria-expanded={reporting}>{t.report}</button>
        </div>
      )}
      {lang !== "en" && audio && <p class="hint">{t.speechExperimental}</p>}
      {audio && (
        <div class="audio">
          <audio controls src={audio.url} autoPlay />
          <p class="hint">Audio: {audio.model} · {audio.attribution}</p>
        </div>
      )}
      {audioState === "error" && <p class="hint">{t.audioUnavailable}</p>}
      {reporting && <ReportForm result={result} question={question} t={t} onDone={() => setReporting(false)} />}

      {showSources && (
        <section class="sources" aria-label={sourcesHeading}>
          <h3>{sourcesHeading}</h3>
          <ol>
            {result.citations.map((c) => (
              <li key={c.passageId}>
                <p class="src-meta">
                  <a href={c.url} rel="noopener noreferrer">{c.documentTitle}</a> · {c.section}
                  {c.page !== null && !c.section.startsWith("Page ") && ` · p. ${c.page}`} · {c.publisher}, {c.publishedOn}
                </p>
                {c.ocr && <p class="hint">Text read by OCR from a scanned document. Check the original page before relying on exact wording or numbers.</p>}
                <blockquote lang="en">{c.text}</blockquote>
              </li>
            ))}
          </ol>
          <p class="hint">Library {result.libraryVersion}</p>
        </section>
      )}
    </article>
  );
}

function ReportForm({ result, question, t, onDone }: { result: AskResult; question: string; t: Strings; onDone: () => void }) {
  const [problem, setProblem] = useState<"wrong" | "unclear" | "translation" | "audio" | "other">("wrong");
  const [note, setNote] = useState("");
  const [consent, setConsent] = useState(false);
  const [sent, setSent] = useState<{ id: string; retentionDays: number } | null>(null);
  const [failed, setFailed] = useState<string | null>(null);

  const send = async () => {
    setFailed(null);
    try {
      setSent(await api.feedback({
      answerId: result.answerId,
      language: result.language,
      status: result.status,
      passageIds: result.citations.map((c) => c.passageId),
      libraryVersion: result.libraryVersion,
      provider: result.provenance.provider,
      problem,
      note: note || undefined,
      consent,
      question: consent ? question : undefined,
      answerText: consent ? result.text : undefined,
      }));
    } catch (err) {
      setFailed(err instanceof ApiError && err.status === 429 ? tooManyMessage(t, err.retryAfter) : t.reportFailed);
    }
  };

  if (sent) {
    return (
      <p class="hint" role="status">
        {t.reportThanks.replace("{id}", sent.id).replace("{days}", String(sent.retentionDays))} <button type="button" onClick={onDone}>{t.ok}</button>
      </p>
    );
  }
  return (
    <form class="report" onSubmit={(e) => { e.preventDefault(); void send(); }}>
      <label for="problem">{t.report}</label>
      <select id="problem" value={problem} onChange={(e) => setProblem((e.target as HTMLSelectElement).value as typeof problem)}>
        <option value="wrong">{t.problemWrong}</option>
        <option value="unclear">{t.problemUnclear}</option>
        <option value="translation">{t.problemTranslation}</option>
        <option value="audio">{t.problemAudio}</option>
        <option value="other">{t.problemOther}</option>
      </select>
      <label for="note">{t.reportNote}</label>
      <textarea id="note" rows={2} maxLength={1000} value={note} onInput={(e) => setNote((e.target as HTMLTextAreaElement).value)} />
      <label class="consent">
        <input type="checkbox" checked={consent} onChange={(e) => setConsent((e.target as HTMLInputElement).checked)} />
        {t.reportConsent}
      </label>
      {failed && <p class="error" role="alert">{failed}</p>}
      <button type="submit" class="primary">{t.reportSend}</button>
    </form>
  );
}

interface GlossaryTerm { id: string; en: string; explain_en: string; local: Partial<Record<Lang, string[]>> }

function GlossaryView({ lang }: { lang: Lang }) {
  const [terms, setTerms] = useState<GlossaryTerm[] | null>(null);
  useEffect(() => { api.glossary().then((g) => setTerms(g.terms)).catch(() => setTerms([])); }, []);
  return (
    <section>
      <h2>{STRINGS[lang].glossary}</h2>
      <p class="banner">{STRINGS[lang].glossaryBanner}</p>
      <dl class="glossary">
        {(terms ?? []).map((term) => (
          <div key={term.id}>
            <dt>{term.en}{lang !== "en" && term.local[lang]?.length ? <span lang={lang}> · {term.local[lang]!.join(", ")}</span> : null}</dt>
            <dd>{term.explain_en}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function SourcesView({ lang }: { lang: Lang }) {
  const [data, setData] = useState<{ libraryVersion: string; builtAt: string; documents: Array<{ id: string; title: string; publisher: string; url: string; version: string; publishedOn: string; retrieval?: { retrievedAt: string } }> } | null>(null);
  useEffect(() => { api.sources().then(setData).catch(() => setData(null)); }, []);
  return (
    <section>
      <h2>{STRINGS[lang].sourcesPage}</h2>
      <p>{STRINGS[lang].sourcesIntro}</p>
      <ul class="doclist">
        {data?.documents.map((d) => (
          <li key={d.id}>
            <a href={d.url} rel="noopener noreferrer">{d.title}</a> · {d.publisher} · {d.publishedOn}
            {d.retrieval && ` · retrieved ${d.retrieval.retrievedAt.slice(0, 10)}`}
          </li>
        ))}
      </ul>
      {data && <p class="hint">Library version {data.libraryVersion}{data.builtAt && `, built ${data.builtAt.slice(0, 10)}`}</p>}
    </section>
  );
}

function AboutView() {
  return (
    <section class="prose">
      <h2>Privacy and limits</h2>
      <h3>What OpenCivic is</h3>
      <p>A nonpartisan tool that explains how elections work, using only approved public documents. It is not part of INEC, it is not an official ruling, and it is not legal advice. It never tells you who to vote for.</p>
      <h3>What we keep</h3>
      <ul>
        <li>No accounts. Your browser keeps one random ID; it contains nothing about you. The server only uses a scrambled (hashed) version of it, to count users against the model licence limit.</li>
        <li>Questions and answers are not stored, unless you report a problem and tick the box to include them. Those reports go to the project lead and are deleted after the retention period. On the free hosting we use, reports can be lost when the service restarts, so a report may not be read.</li>
        <li>Voice recordings are sent once to be turned into text and are not stored by OpenCivic.</li>
      </ul>
      <h3>Who processes your question</h3>
      <p>Answers are written by N-ATLaS through the OpenAtlas SDK. If N-ATLaS is unavailable or at capacity, a fallback model may be used: first Google (Gemma, via the Gemini API), and if that is also unavailable, OpenRouter, which passes the request to Google AI Studio. Your question, the official passages and the draft answer are then sent to that provider, and the answer is labelled with the model's name and host. Voice is never sent to a fallback.</p>
      <p>Both fallbacks run on free (unpaid) tiers. Under Google's terms for unpaid services, human reviewers may read that input and output, and Google may use it to improve its products and machine-learning technologies. OpenRouter's policy says some model providers may use inputs and outputs to train or improve models. Do not put personal details in your question; OpenCivic refuses questions with phone numbers, emails, ID numbers or voter card numbers before anything is sent.</p>
      <p> If no model is available, you see the official passages only. Spoken audio is made by a separate speech engine, named under the audio player. Full details: docs/PRIVACY.md in the project repository.</p>
      <h3>Limits</h3>
      <ul>
        <li>Answers can be wrong. Always check important details with INEC.</li>
        <li>Yoruba and Igbo answers have had limited testing. Spoken audio outside English is experimental.</li>
        <li>Nigerian Pidgin is planned, not supported yet.</li>
        <li>If the documents do not cover your question, or they disagree, we say so instead of guessing.</li>
      </ul>
    </section>
  );
}
