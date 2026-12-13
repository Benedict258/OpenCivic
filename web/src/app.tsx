import { useEffect, useRef, useState } from "preact/hooks";
import { speechText } from "../../src/core/format.ts";
import { MESSAGES, OFFICIAL_CHANNEL } from "../../src/core/messages.ts";
import { ApiError, api, type AskResult, type Health } from "./api.ts";
import { LANG_NAMES, STRINGS, UI_REVIEWED, type Lang, type Strings } from "./i18n.ts";
import { Recorder } from "./recorder.ts";
import { RichText } from "./richtext.tsx";
import { Link, ROUTE_PATHS, type AppRoute } from "./router.tsx";
import { load, save } from "./store.ts";

/** Friendly HTTP 429 text; waits a minute when the server sent no Retry-After. */
function tooManyMessage(t: Strings, retryAfter?: number): string {
  return t.tooMany.replace("{seconds}", String(retryAfter && retryAfter > 0 ? retryAfter : 60));
}

export function App({ route }: { route: AppRoute }) {
  const [lang, setLang] = useState<Lang | null>(() => load<Lang | null>("oc_lang", null));
  const [large, setLarge] = useState(() => load("oc_large", false));
  const [contrast, setContrast] = useState(() => load("oc_contrast", false));
  const [health, setHealth] = useState<Health | null>(null);
  const [menu, setMenu] = useState(false);

  useEffect(() => {
    api.health().then(setHealth).catch(() => setHealth(null));
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang ?? "en";
    document.documentElement.classList.toggle("large", large);
    document.documentElement.classList.toggle("contrast", contrast);
  }, [lang, large, contrast]);

  useEffect(() => {
    const t = STRINGS[lang ?? "en"];
    const titles: Record<AppRoute, string> = { ask: t.ask, words: t.glossary, documents: t.sourcesPage, privacy: t.about };
    document.title = `${titles[route]} · OpenCivic`;
    setMenu(false);
  }, [route, lang]);

  const chooseLang = (l: Lang) => {
    setLang(l);
    save("oc_lang", l);
  };

  if (!lang) return <LanguagePicker onPick={chooseLang} />;
  const t = STRINGS[lang];
  const draft = !(health?.translationsReviewed?.[lang]?.interface ?? UI_REVIEWED[lang]);

  return (
    <div class="app">
      <a class="skip" href="#main">Skip to content</a>
      <header class="bar">
        <a class="logo" href="/">OpenCivic<span class="logo-mark" aria-hidden="true" /></a>
        <div class="bar-right">
          <label class="lang-select">
            <span class="sr">{t.chooseLanguage}</span>
            <select value={lang} onChange={(e) => chooseLang((e.target as HTMLSelectElement).value as Lang)}>
              {(Object.keys(LANG_NAMES) as Lang[]).map((l) => (
                <option value={l} key={l}>{LANG_NAMES[l]}</option>
              ))}
            </select>
          </label>
          <button type="button" class="menu-btn" aria-expanded={menu} aria-controls="menu" onClick={() => setMenu(!menu)}>
            <span class="burger" aria-hidden="true"><i /><i /><i /></span>
            <span class="sr">{t.menu}</span>
          </button>
        </div>
      </header>

      {menu && (
        <Menu t={t} route={route} large={large} contrast={contrast} onClose={() => setMenu(false)}
          onLarge={() => { setLarge(!large); save("oc_large", !large); }}
          onContrast={() => { setContrast(!contrast); save("oc_contrast", !contrast); }} />
      )}

      <main id="main" tabIndex={-1} class="app-main">
        {draft && <p class="note-bar">{t.draftTranslation}</p>}
        {health && health.mode === "mock" && <p class="note-bar">{t.demoMode}</p>}
        {health && (!health.library.built || health.library.documents === 0) && <p class="note-bar warn">The source library has not been built yet, so no questions can be answered.</p>}
        {route === "ask" && <AskView lang={lang} t={t} health={health} />}
        {route !== "ask" && (
          <div class="page">
            <Link class="back" href={ROUTE_PATHS.ask}><span aria-hidden="true">←</span> {t.ask}</Link>
            {route === "words" && <GlossaryView lang={lang} />}
            {route === "documents" && <SourcesView lang={lang} />}
            {route === "privacy" && <AboutView />}
          </div>
        )}
      </main>

      <footer class="app-foot">
        <p>{MESSAGES[lang].interpretation_note}</p>
        <p>Official channel: <a href={`https://${OFFICIAL_CHANNEL}`} rel="noopener noreferrer">{OFFICIAL_CHANNEL}</a></p>
      </footer>
    </div>
  );
}

function Menu({ t, route, large, contrast, onClose, onLarge, onContrast }: {
  t: Strings; route: AppRoute; large: boolean; contrast: boolean; onClose: () => void; onLarge: () => void; onContrast: () => void;
}) {
  const first = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    first.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, []);
  const links: Array<[AppRoute, string]> = [["ask", t.ask], ["words", t.glossary], ["documents", t.sourcesPage], ["privacy", t.about]];
  return (
    <div class="sheet-wrap" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div class="sheet" id="menu" role="dialog" aria-modal="true" aria-label={t.menu}>
        <div class="sheet-head">
          <p class="eyebrow">{t.menu}</p>
          <button type="button" class="close" ref={first} onClick={onClose}>{t.close}</button>
        </div>
        <nav aria-label={t.menu}>
          {links.map(([r, label]) => (
            <Link key={r} class="sheet-link" href={ROUTE_PATHS[r]} aria-current={route === r ? "page" : undefined} onNavigate={onClose}>
              {label}<span aria-hidden="true">→</span>
            </Link>
          ))}
        </nav>
        <div class="sheet-toggles">
          <button type="button" class="switch" aria-pressed={large} onClick={onLarge}><span class="switch-dot" aria-hidden="true" />{t.largeText}</button>
          <button type="button" class="switch" aria-pressed={contrast} onClick={onContrast}><span class="switch-dot" aria-hidden="true" />{t.highContrast}</button>
        </div>
      </div>
    </div>
  );
}

function LanguagePicker({ onPick }: { onPick: (l: Lang) => void }) {
  useEffect(() => { document.title = "OpenCivic"; }, []);
  return (
    <div class="app picker-page">
      <header class="bar"><a class="logo" href="/">OpenCivic<span class="logo-mark" aria-hidden="true" /></a></header>
      <main class="picker" id="main">
        <p class="eyebrow">Language · Harshe · Èdè · Asụsụ</p>
        <h1 class="heading">Choose your language</h1>
        <p class="picker-sub">Zaɓi harshenka · Yan èdè rẹ · Họrọ asụsụ gị</p>
        <div class="picker-grid">
          {(Object.keys(LANG_NAMES) as Lang[]).map((l) => (
            <button type="button" key={l} lang={l} onClick={() => onPick(l)}>{LANG_NAMES[l]}<span aria-hidden="true">→</span></button>
          ))}
        </div>
      </main>
    </div>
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
  // The auto-stop timer fires long after the render that started it, so the live state is read from refs.
  const recordingRef = useRef(false);
  const answerHeading = useRef<HTMLHeadingElement>(null);
  const askButton = useRef<HTMLButtonElement>(null);
  const voiceAvailable = Recorder.supported() && health?.speech.input !== false;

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

  const stopRecording = async () => {
    if (!recordingRef.current || !recorder.current) return;
    recordingRef.current = false;
    setRecording(false);
    setBusy(true);
    try {
      const audio = await recorder.current.stop();
      const { transcript } = await api.transcribe(audio, lang);
      if (!transcript.trim()) throw new Error("empty transcript");
      setQuestion(transcript);
      setHeard(true);
      requestAnimationFrame(() => askButton.current?.focus());
    } catch (err) {
      setError(err instanceof ApiError && err.status === 429 ? tooManyMessage(t, err.retryAfter) : t.micUnavailable);
    } finally {
      recorder.current = null;
      setBusy(false);
    }
  };

  const startRecording = async () => {
    try {
      const rec = new Recorder();
      await rec.start(30_000, () => void stopRecording());
      recorder.current = rec;
      recordingRef.current = true;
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
      <div class="ask-card">
        <p class="eyebrow">{t.tagline}</p>
        <h1 id="ask-h" class="ask-title">{heard ? t.transcriptLabel : t.askLabel}</h1>
        <form class="ask" onSubmit={(e) => { e.preventDefault(); void submit(); }}>
          <label for="q" class="sr">{t.askLabel}</label>
          <textarea id="q" rows={3} maxLength={500} value={question} placeholder={t.askPlaceholder}
            onInput={(e) => setQuestion((e.target as HTMLTextAreaElement).value)} aria-describedby="pii" lang={lang} />
          <p id="pii" class="hint">{t.noPersonal}</p>
          <div class="ask-actions">
            {voiceAvailable && (
              <button type="button" class={recording ? "mic on" : "mic"} aria-pressed={recording}
                onClick={() => void (recording ? stopRecording() : startRecording())} disabled={busy && !recording}>
                <span class="mic-icon" aria-hidden="true" />
                <span>{recording ? t.stop : t.speak}</span>
              </button>
            )}
            <button type="submit" class="btn btn-dark ask-go" ref={askButton} disabled={busy || recording}>{t.ask} <span aria-hidden="true">→</span></button>
          </div>
          {!voiceAvailable && <p class="hint">{t.micUnavailable}</p>}
          {recording && <p class="rec-status" role="status"><span class="rec-dot" aria-hidden="true" />{t.recording}</p>}
        </form>
      </div>

      <div aria-live="polite" aria-busy={busy}>
        {busy && !recording && <p class="loading"><span class="loading-bar" aria-hidden="true" />{t.loading}</p>}
        {error && <p class="error" role="alert">{error} <button type="button" class="link-btn" onClick={() => void submit()}>{t.retry}</button></p>}
        {result && !busy && (
          <AnswerCard result={result} question={asked} t={t} headingRef={answerHeading} speechOut={Boolean(health?.speech.output)}
            detail={detail} onDetail={changeDetail} />
        )}
      </div>
    </section>
  );
}

function AnswerCard({ result, question, t, headingRef, speechOut, detail, onDetail }: {
  result: AskResult; question: string; t: Strings; headingRef: preact.RefObject<HTMLHeadingElement | null>; speechOut: boolean;
  detail: "simple" | "detailed"; onDetail: (d: "simple" | "detailed") => void;
}) {
  const lang = result.language;
  const [audio, setAudio] = useState<{ url: string; model: string; attribution: string } | null>(null);
  const [audioState, setAudioState] = useState<"idle" | "loading" | "device" | "error">("idle");
  const [reporting, setReporting] = useState(false);
  const showSources = result.citations.length > 0;
  const sourcesHeading = result.status === "answered" ? t.sources : t.related;
  const canListen = (speechOut || (lang === "en" && "speechSynthesis" in window)) && result.status !== "retrieval_only";

  useEffect(() => () => { if (audio) URL.revokeObjectURL(audio.url); }, [audio]);

  const deviceVoice = () => {
    // English only: the device's own voice, labelled as such.
    speechSynthesis.cancel();
    speechSynthesis.speak(Object.assign(new SpeechSynthesisUtterance(speechText(result.text)), { lang: "en-NG" }));
    setAudioState("device");
  };

  const listen = async () => {
    setAudioState("loading");
    if (!speechOut && lang === "en" && "speechSynthesis" in window) return deviceVoice();
    try {
      setAudio(await api.speak(speechText(result.text), lang));
      setAudioState("idle");
    } catch (err) {
      if (err instanceof ApiError && err.status === 503 && lang === "en" && "speechSynthesis" in window) return deviceVoice();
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
      <h2 tabIndex={-1} ref={headingRef} class="answer-q">{question}</h2>
      <RichText class="answer-text" lang={lang} text={result.text} />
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
        <div class="answer-actions">
          {canListen && (
            <button type="button" class="pill" onClick={() => void listen()} disabled={audioState === "loading"}>
              <span class="play" aria-hidden="true" />{t.listen}
            </button>
          )}
          {result.status === "answered" && (
            <button type="button" class="pill" onClick={() => onDetail(detail === "simple" ? "detailed" : "simple")}>
              {detail === "simple" ? t.detailed : t.simple}
            </button>
          )}
        </div>
      )}
      {lang !== "en" && audio && <p class="hint">{t.speechExperimental}</p>}
      {audio && (
        <div class="audio">
          <audio controls src={audio.url} autoPlay />
          <p class="hint">Audio: {audio.model} · {audio.attribution}</p>
        </div>
      )}
      {audioState === "device" && <p class="hint">Audio: this device's own voice.</p>}
      {audioState === "error" && <p class="hint">{t.audioUnavailable}</p>}

      {showSources && (
        <details class="sources">
          <summary>{sourcesHeading} <span class="count">{result.citations.length}</span></summary>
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
          <p class="hint mono">Library {result.libraryVersion}</p>
        </details>
      )}

      {result.status !== "refused" && (
        <div class="answer-foot">
          <button type="button" class="link-btn" onClick={() => void share()}>{t.share}</button>
          <button type="button" class="link-btn" onClick={() => setReporting(!reporting)} aria-expanded={reporting}>{t.report}</button>
        </div>
      )}
      {reporting && <ReportForm result={result} question={question} t={t} onDone={() => setReporting(false)} />}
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
      <p class="report-done" role="status">
        {t.reportThanks.replace("{id}", sent.id).replace("{days}", String(sent.retentionDays))} <button type="button" class="link-btn" onClick={onDone}>{t.ok}</button>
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
        <span>{t.reportConsent}</span>
      </label>
      {failed && <p class="error" role="alert">{failed}</p>}
      <button type="submit" class="btn btn-dark">{t.reportSend}</button>
    </form>
  );
}

interface GlossaryTerm { id: string; en: string; explain_en: string; local: Partial<Record<Lang, string[]>> }

function GlossaryView({ lang }: { lang: Lang }) {
  const [terms, setTerms] = useState<GlossaryTerm[] | null>(null);
  useEffect(() => { api.glossary().then((g) => setTerms(g.terms)).catch(() => setTerms([])); }, []);
  return (
    <section>
      <h1 class="heading">{STRINGS[lang].glossary}</h1>
      <p class="note-bar">{STRINGS[lang].glossaryBanner}</p>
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
      <h1 class="heading">{STRINGS[lang].sourcesPage}</h1>
      <p class="lead-sm">{STRINGS[lang].sourcesIntro}</p>
      <ul class="doclist">
        {data?.documents.map((d) => (
          <li key={d.id}>
            <a href={d.url} rel="noopener noreferrer">{d.title}</a>
            <span class="doc-meta">{d.publisher} · {d.publishedOn}{d.retrieval && ` · retrieved ${d.retrieval.retrievedAt.slice(0, 10)}`}</span>
          </li>
        ))}
      </ul>
      {data && <p class="hint mono">Library version {data.libraryVersion}{data.builtAt && `, built ${data.builtAt.slice(0, 10)}`}</p>}
    </section>
  );
}

function AboutView() {
  return (
    <section class="prose">
      <h1 class="heading">Privacy and limits</h1>
      <h2>What OpenCivic is</h2>
      <p>A nonpartisan tool that explains how elections work, using only approved public documents. It is not part of INEC, it is not an official ruling, and it is not legal advice. It never tells you who to vote for.</p>
      <h2>What we keep</h2>
      <ul>
        <li>No accounts. Your browser keeps one random ID; it contains nothing about you. The server only uses a scrambled (hashed) version of it, to count users against the model licence limit.</li>
        <li>Questions and answers are not stored, unless you report a problem and tick the box to include them. Those reports go to the project lead and are deleted after the retention period. On the free hosting we use, reports can be lost when the service restarts, so a report may not be read.</li>
        <li>Voice recordings are sent once to be turned into text and are not stored by OpenCivic.</li>
      </ul>
      <h2>Who processes your question</h2>
      <p>Answers are written by N-ATLaS through the OpenAtlas SDK. If N-ATLaS is unavailable or at capacity, a fallback model may be used: first Google (Gemma, via the Gemini API), and if that is also unavailable, OpenRouter, which passes the request to Google AI Studio. Your question, the official passages and the draft answer are then sent to that provider, and the answer is labelled with the model's name and host. Voice is never sent to a fallback.</p>
      <p>Both fallbacks run on free (unpaid) tiers. Under Google's terms for unpaid services, human reviewers may read that input and output, and Google may use it to improve its products and machine-learning technologies. OpenRouter's policy says some model providers may use inputs and outputs to train or improve models. Do not put personal details in your question; OpenCivic refuses questions with phone numbers, emails, ID numbers or voter card numbers before anything is sent.</p>
      <p> If no model is available, you see the official passages only. Spoken audio is made by a separate speech engine, named under the audio player. Full details: docs/PRIVACY.md in the project repository.</p>
      <h2>Limits</h2>
      <ul>
        <li>Answers can be wrong. Always check important details with INEC.</li>
        <li>Yoruba and Igbo answers have had limited testing. Spoken audio outside English is experimental.</li>
        <li>Nigerian Pidgin is planned, not supported yet.</li>
        <li>If the documents do not cover your question, or they disagree, we say so instead of guessing.</li>
      </ul>
    </section>
  );
}
