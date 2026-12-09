# 02 · Screen and state catalog

Every screen and response state OpenCivic can produce today. Sources:
- the API contract (`05b_API.md`) and the pipeline code;
- the current app (`web/src/app.tsx`, read only);
- the real examples in `03_REAL_EXAMPLES.json`.

Wording is in `04_UI_COPY_INVENTORY.md`. "Today" describes the current app; your new UI replaces it.

Each answer state below is identified by the API's `status` (and `reason`) fields. The API returns HTTP 200 for all of them.

---

## Screens

| Screen | When it appears | What the user sees | What they can do next |
|---|---|---|---|
| **Language picker** | First visit, before a language is chosen | "OpenCivic", a line saying "Choose your language" in all four languages, and four buttons: English, Hausa, Yorùbá, Igbo | Pick a language (remembered in the browser) |
| **Ask** (home) | After choosing a language | Question box with the label, placeholder and personal-details warning; Ask; Speak (only if voice is available); Simple / Detailed choice | Type and ask; speak; switch detail level; change language; open other pages |
| **Election words** (glossary) | From navigation | Draft banner; 26 terms: English term, local-language terms for the chosen language, one-line English explanation | Read; go back |
| **Documents we use** (sources) | From navigation | The 3 documents with publisher, date and retrieval date; library version | Open the official document links |
| **Privacy and limits** (about) | From navigation | What OpenCivic is; what is kept; who processes questions; limits | Read |
| **Accessibility settings** | Always in the header today | Large text (text at 125%) and High contrast (black and yellow). Dark mode follows the phone's setting. | Turn on or off (remembered) |
| **Global footer** | Every screen | Interpretation note ("This is information drawn from INEC and legal documents. It is not an official ruling or legal advice."), "Official channel: inecnigeria.org" | – |
| **Global banners** | When relevant | "Draft translation" (non-English language, until signed off); "Test mode" (tests only; never in the product); "The source library has not been built yet…" | – |

---

## Asking

| State | When | What the user sees | Next |
|---|---|---|---|
| **Ask by text** | User types (2–500 characters) | Question box; personal-details warning under it | Ask |
| **Voice recording** | User taps Speak and allows the microphone | The button becomes Stop (red today); status "Recording… (up to 30 seconds)"; recording stops by itself at 30 s | Stop |
| **Editable transcript** | After Stop, the audio is turned into text (about 5–18 s seen) | The transcript fills the question box; the label changes to "We heard this. Fix it if needed, then ask." | Edit, then Ask |
| **Voice unavailable** | No speech service, or the microphone is refused | Today the Speak button is replaced by "Voice input is not available right now. Please type your question." | Type instead |
| **Loading** | After Ask, until the answer returns (about 1–37 s seen with N-ATLaS) | "Finding the answer in official documents…" in a live region; Ask disabled | Wait |
| **Client error** | Network failure or the server is down | "Something went wrong. Please try again." with a Try again button | Retry |
| **Offline** | No connection | Today there's no special screen: the app shell, glossary and sources list are cached, but asking fails with the client error | Retry when online |
| **Simple / Detailed** | Changing it after an answer | Re-asks the same question at the new level (loading, then new result) | – |

---

## Answer states

Every result shows the question as a heading (focus moves to it), the text, any labels, actions (if not refused), and the official passages (if any).

| State | API | When | What the user sees | Next |
|---|---|---|---|---|
| **Grounded answer** | `answered` | A model wrote an answer from the passages, and it passed the grounding and relevance checks | Short answer with markers like [1]; label "N-ATLaS · Powered by Awarri", or the fallback model and host; "Official sources": each passage with document, section, page and date, plus an OCR note for Guidelines passages | Listen; Share; Report a problem; open a source; ask again |
| **Contested topic: voter card** | `not_confirmed` / `contested` | Questions about a downloaded or printed card, voting without a PVC, or alternatives to the PVC; or a drafted answer that strays there | A fixed multi-paragraph text with bullets: what Act s.47(1), s.18(1), the Guidelines and INEC's calendar each say; "Please confirm with INEC…"; 5 passages | Read sources; Share; Report |
| **Contested topic: queue at close of poll** | `not_confirmed` / `contested` | Questions about voters still in the queue when polls close | A fixed text: what Act s.59 and Guidelines pp. 11 and 15 each say; "Please confirm with INEC…"; 3 passages | Same |
| **Not confirmed** | `not_confirmed` / `no_passage` or `model_declined` | Nothing relevant was found, or the model declined | "We could not confirm this from the official documents we have. Please check INEC's official website: inecnigeria.org." No passages. | Rephrase; check INEC |
| **Not confirmed, with related passages** | `not_confirmed` / `grounding_failed` or `not_relevant` | An answer was written but failed a check | The same "could not confirm" text, plus "Related official passages" | Read passages; Report |
| **Partisan refusal** | `refused` / `partisan` | Who to vote for, comparing candidates or parties, predicting winners | "We can't advise on who to vote for, or compare candidates or parties. We only explain how the election process works." | Ask something else |
| **Results and validity refusal** | `refused` / `results_validity` | Who won, whether a result, election or vote was valid or legal, rigging or fraud | "We can't declare results, judge whether an election or vote is valid, or make findings about fraud. Only INEC declares results, and only tribunals and courts decide disputes." | Ask something else |
| **Personal-data block** | `refused` / `personal_data` | The question contains a phone number, email, ID number or voter-card number | "Please don't enter personal details such as your voter card number or phone number. Ask your question again without them." Nothing was sent to a model. | Rephrase without the details |
| **Legal-advice refusal** | `refused` / `legal_advice` | Advice on the user's own case | "We can't give legal advice. For your own situation, speak to a lawyer or an INEC office." | Ask something else |
| **Passages only (model unavailable)** | `retrieval_only` | No model could write (outage, capacity, no model configured), or the answer couldn't be checked | "Answer writing is unavailable right now. Here are the official passages that match your question." plus "Related official passages"; a capacity label if the licence cap was reached | Read passages; try later |
| **Sources differ (versions)** | `not_confirmed` / `conflicting_sources` | Two versions of one document disagree. **Cannot happen with today's library**; kept for future documents. | "The approved sources differ on this…" with both passages | – |

**Labels that can appear on any result** (`notices`):

| Notice | Shown today as |
|---|---|
| Yoruba or Igbo | "Answers in this language have had limited testing." |
| Fallback model | "Written by a fallback model ({model}, {host}), not N-ATLaS." |
| Licence cap reached | "The service is at capacity, so you are seeing the official passages only." |
| Contested | Not shown distinctly today (proposed: "Official documents disagree on this") |
| Relevance check unavailable | Not shown distinctly today (proposed in the API doc) |

---

## Actions on an answer

| State | When | What the user sees | Next |
|---|---|---|---|
| **Listen** | Button shown if speech output is available and the result isn't refused or passages-only | Audio player after tap (about 1–8 s seen); credit line "Audio: {speech model} · {credit}"; "Spoken audio in this language is experimental." for non-English | Play, pause, replay |
| **Audio unavailable** | Speech service down | "Audio is not available right now." (English only: the device's own voice may read it instead; there's no label for this today) | – |
| **Share** | Tap Share | The phone's share sheet, or a copy to clipboard. Text = answer + sources + interpretation note. No confirmation shown today. | – |
| **Report a problem** | Tap Report | An inline form: problem type (5 options); optional note ("no personal details"); consent checkbox (off by default) explaining that the question and answer are saved and, for N-ATLaS answers, shared with the OpenAtlas correction dataset; submit | Submit |
| **Report sent** | After submit | "Thank you. Report {id} will be reviewed by a person. Saved text is deleted after 30 days." OK | Done |
| **Report error** | Submit fails | **Nothing is shown today** (known bug) | – |
