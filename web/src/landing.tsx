import { useEffect } from "preact/hooks";
import { OFFICIAL_CHANNEL } from "../../src/core/messages.ts";
import { LANG_NAMES, type Lang } from "./i18n.ts";
import { Link, ROUTE_PATHS, navigate } from "./router.tsx";
import { save } from "./store.ts";

/** Always the newest Android build (the "Android app" workflow publishes OpenCivic.apk on every release). */
const ANDROID_APK = "https://github.com/Benedict258/OpenCivic/releases/latest/download/OpenCivic.apk";
const LANGS = Object.keys(LANG_NAMES) as Lang[];
/** "Choose your language" in each language (the same drafts the app's first screen uses). */
const CHOOSE: Record<Lang, string> = { en: "Choose your language", ha: "Zaɓi harshenka", yo: "Yan èdè rẹ", ig: "Họrọ asụsụ gị" };

function startIn(lang: Lang) {
  save("oc_lang", lang);
  navigate(ROUTE_PATHS.ask);
}

export function Landing() {
  useEffect(() => {
    document.title = "OpenCivic: election questions, answered from official documents";
    document.documentElement.lang = "en";
  }, []);

  return (
    <div class="landing">
      <a class="skip" href="#main">Skip to content</a>
      <p class="strip"><span class="strip-tag">Prototype</span> Built for the #AI4Elections Hackathon. Not an INEC service.</p>
      <header class="bar">
        <a class="logo" href="/">OpenCivic<span class="logo-mark" aria-hidden="true" /></a>
        <Link class="btn btn-dark btn-sm" href={ROUTE_PATHS.ask}>Open app</Link>
      </header>

      <main id="main" tabIndex={-1}>
        <section class="hero" aria-labelledby="hero-h">
          <p class="eyebrow">Voter information assistant · Nigeria</p>
          <h1 id="hero-h" class="display">Election questions, answered from official documents</h1>
          <p class="lead">Ask how voting works, by typing or speaking, in English, Hausa, Yorùbá or Igbo. Every answer comes only from approved public documents and shows the exact passage it used.</p>
          <div class="hero-cta">
            <Link class="btn btn-dark btn-lg" href={ROUTE_PATHS.ask}>Open app <span aria-hidden="true">→</span></Link>
            <a class="btn btn-line btn-lg get-android" href={ANDROID_APK} rel="noopener noreferrer">Get the Android app</a>
          </div>
          <div class="hero-langs" role="group" aria-label="Start in your language">
            {LANGS.map((l) => (
              <button type="button" class="chip" key={l} lang={l} onClick={() => startIn(l)}>
                <span class="chip-name">{LANG_NAMES[l]}</span>
                <span class="chip-sub">{CHOOSE[l]}</span>
              </button>
            ))}
          </div>
          <div class="hero-tags" aria-hidden="true">
            <span class="tag"><b>Source</b> Electoral Act, 2026</span>
            <span class="tag"><b>Source</b> INEC Regulations and Guidelines, 2026</span>
            <span class="tag"><b>Accounts</b> None</span>
          </div>
        </section>

        <section class="block" aria-labelledby="how-h">
          <p class="eyebrow">How it works</p>
          <h2 id="how-h" class="heading">Three steps, no sign-up</h2>
          <ol class="steps">
            <li>
              <span class="step-n">01</span>
              <h3>Ask</h3>
              <p>Type your question, or tap the microphone and say it. Pick English, Hausa, Yorùbá or Igbo.</p>
            </li>
            <li>
              <span class="step-n">02</span>
              <h3>We search the official documents</h3>
              <p>OpenCivic looks only in the Electoral Act 2026, INEC's Regulations and Guidelines 2026 and INEC's election calendar.</p>
            </li>
            <li>
              <span class="step-n">03</span>
              <h3>Read or listen, and check the source</h3>
              <p>You get a short answer with the passage it came from. If the documents don't cover it, we say so instead of guessing.</p>
            </li>
          </ol>
        </section>

        <section class="block dark" aria-labelledby="promise-h">
          <p class="eyebrow">Our promise</p>
          <h2 id="promise-h" class="heading">Nonpartisan, and honest about its limits</h2>
          <ul class="cards">
            <li><h3>Never tells you who to vote for</h3><p>Questions about parties or candidates are politely refused.</p></li>
            <li><h3>No legal advice, no results</h3><p>It does not give legal advice or declare results, validity or fraud.</p></li>
            <li><h3>"Not confirmed, ask INEC"</h3><p>When the documents are silent or disagree, it tells you to check with INEC.</p></li>
          </ul>
        </section>

        <section class="block" aria-labelledby="lang-h">
          <p class="eyebrow">Languages</p>
          <h2 id="lang-h" class="heading">Your language, by text or voice</h2>
          <ul class="langs">
            {LANGS.map((l) => (
              <li key={l}>
                <button type="button" class="lang-tile" lang={l} onClick={() => startIn(l)}>
                  <span class="lang-name">{LANG_NAMES[l]}</span>
                  <span class="lang-go" aria-hidden="true">→</span>
                </button>
              </li>
            ))}
          </ul>
          <p class="note">Hausa, Yorùbá and Igbo text is a draft and has not yet been reviewed by native speakers. Spoken audio outside English is experimental.</p>
        </section>

        <section class="block soft" aria-labelledby="privacy-h">
          <p class="eyebrow">Privacy</p>
          <h2 id="privacy-h" class="heading">No accounts. Nothing about you.</h2>
          <ul class="ticks">
            <li>No sign-up and no login. Your browser keeps one random ID that contains nothing about you.</li>
            <li>Questions and answers are not stored, unless you report a problem and tick the box to include them.</li>
            <li>Voice recordings are sent once to be turned into text, and are not stored by OpenCivic.</li>
            <li>Questions with phone numbers, emails, ID or voter card numbers are refused before anything is sent.</li>
          </ul>
          <p class="note">Light enough for low-end phones and weak connections. You can add it to your home screen.</p>
        </section>

        <section class="cta" aria-labelledby="cta-h">
          <h2 id="cta-h" class="display">Ask your first question</h2>
          <Link class="btn btn-lime btn-lg" href={ROUTE_PATHS.ask}>Open app <span aria-hidden="true">→</span></Link>
        </section>
      </main>

      <footer class="site-foot">
        <p>OpenCivic is a prototype. It is not part of INEC, it is not an official ruling and it is not legal advice.</p>
        <p>
          Official channel: <a href={`https://${OFFICIAL_CHANNEL}`} rel="noopener noreferrer">{OFFICIAL_CHANNEL}</a>
          {" · "}
          <Link href={ROUTE_PATHS.privacy}>Privacy and limits</Link>
          {" · "}
          <a href="https://github.com/Benedict258/OpenCivic" rel="noopener noreferrer">Source code</a>
        </p>
      </footer>
    </div>
  );
}
