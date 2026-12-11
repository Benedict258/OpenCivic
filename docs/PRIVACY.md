# Privacy note

OpenCivic is designed to need as little data as possible, in line with the Nigeria Data Protection Act 2023 (data minimisation, purpose limitation, storage limitation).

## What we collect, and why

| Data | Why | Where it goes | How long |
|---|---|---|---|
| A random ID made by your browser (no personal data in it) | To count users against the N-ATLaS licence limit | Kept in your browser. The server turns it into a scrambled code (keyed hash) and never stores or forwards the original | The scrambled code and the date last seen are kept up to 30 days, only while N-ATLaS is in use |
| Your question | To find the official passages and write the answer | Processed in memory and not stored. Sent to the model that writes the answer (see below) | Not kept by OpenCivic |
| Your voice recording | To turn speech into text | Sent once to N-ATLaS speech recognition through the OpenAtlas gateway; never written to disk by OpenCivic | Not kept by OpenCivic |
| A problem report | So a person can review a wrong answer (the output reviewer is named in `docs/HUMAN_OVERSIGHT.md`; on the free host a report can be lost before anyone reads it, see below) | Stored on the OpenCivic server. Your question and the answer are included **only if you tick the box** | Deleted after 30 days, or earlier if you ask (using the report ID) |

We do not ask for or keep names, phone numbers, voter card numbers or locations. Questions that contain such details are refused before they are processed or sent anywhere. Server logs record only the request type and result code: no IP addresses, no questions. The note, question and answer text of a problem report are also stripped of such details before the report is stored.

**Lawful basis (NDPA 2023):** consent, for voluntary problem reports (question and answer text is stored only if you tick the consent box). Legitimate interest, for the minimal technical logs (request method, path and status) and for the keyed-hash browser ID, which is used to count users against the N-ATLaS licence limit. Rate limiting uses the network address supplied by the host, held in memory for the limit window and not written to OpenCivic's logs.

## Where OpenCivic runs

OpenCivic runs on a free web service from **Render** (which replaced Fly.io). Requests, including your network address, pass through Render's systems. The service runs in Render's **Frankfurt** region (confirmed by the project lead, 11 December 2026). What Render itself logs or keeps about requests is governed by Render's own policies and has not been independently verified.

Storage there is temporary. The scrambled ID codes and any problem reports are lost whenever the service restarts, is redeployed or goes to sleep, so a report may be gone before anyone reads it, and there is currently no way to read reports on that host. The periods in the table above are the longest OpenCivic keeps them, not a promise that they are kept that long.

## Who processes your question

- **N-ATLaS (primary).** Questions, the retrieved official passages and voice recordings go to N-ATLaS through the OpenAtlas gateway. How long the gateway keeps requests is not known: the provider does not document it.
- **First fallback (only if N-ATLaS is unavailable or at capacity).** Your question and the retrieved official passages are sent to **Google**, which runs Gemma 4 (`gemma-4-26b-a4b-it`) through the Gemini API. Answers written this way are labelled with the model's name and host. Voice is never sent to a fallback.
- **Second fallback (only if the first fallback is also unavailable).** Your question and the retrieved passages are sent to **OpenRouter**, which passes them to the model's provider. For the model used (`google/gemma-4-31b-it:free`), OpenRouter lists one provider: **Google AI Studio**. Answers are labelled with the model and the host, e.g. "OpenRouter / Google AI Studio".
- **Checks.** After an answer is written, a model is asked whether the answer addresses your question (yes/no). This sends the draft answer, the passages and your question to the same providers listed above. A further check, where a model reads each sentence of the draft against the passages, is built but off by default; if it is switched on it sends the same material to the same providers.

### What the providers' own terms say (checked 2026-12-05)

Both fallbacks currently run on **free (unpaid) tiers**.

- **Google, Gemini API Additional Terms** (https://aistudio.google.com/docs/terms, effective 23 March 2026), for Unpaid Services: Google *"uses the content you submit to the Services and any generated responses to provide, improve, and develop Google products and services and machine learning technologies"*; *"human reviewers may read, annotate, and process your API input and output"* (after disconnecting it from the account and API key); and *"Do not submit sensitive, confidential, or personal information to the Unpaid Services."* Retention for Unpaid Services is not stated. On Paid Services, Google does not use prompts or responses to improve its products and logs them for a limited period only to detect abuse. The terms also say Google AI Studio and the Gemini API are *"for developers building with Google AI models for professional or business purposes, not for consumer use."*
- **OpenRouter privacy policy** (https://openrouter.ai/privacy, updated 2 December 2026): Inputs that include personal data are collected; retention is *"as long as is reasonably necessary to comply with our business and legal obligations"*; *"Some Model Providers may use your Inputs and Outputs for model training or improvement"*; OpenRouter does not sell personal data. Whether OpenRouter stores prompt text by default is not stated in the pages checked. Where OpenRouter cannot establish a provider's policy, it *"assume[s] that the endpoint both retains and trains on data."*
- **OpenRouter free-variant limits** (https://openrouter.ai/docs/api-reference/limits): 20 requests per minute and **50 requests per day** for accounts that have bought fewer than 10 credits (1,000 per day after at least 10). Each question can use up to four model calls (check, search restatement, answer, relevance check), so the second fallback covers roughly a dozen questions a day.

**What this means for users:** OpenCivic refuses questions that contain phone numbers, emails, ID numbers or voter card numbers before anything is sent, and never sends voice to a fallback. N-ATLaS answers first. Only when N-ATLaS is unavailable or at capacity does a fallback run, and then your question text, the official passages and the draft answer go to Google's Gemini API on its free (unpaid) tier or, if that is also unavailable, through OpenRouter to Google AI Studio (also free). Under Google's terms for unpaid services (quoted above), human reviewers may read that input and output, and Google may use it to improve its products and machine-learning technologies. The team lead has decided to stay on the free tiers, so this applies to those fallback answers. Users must be told this where they use the app: the app's current "Privacy and limits" page names the Google (Gemini API) fallback but does not mention OpenRouter, human reviewers or use for improving Google's products. [NEEDS BENEDICT: the design side must add this statement to the in-app privacy text before release]. A fallback answer is labelled with the model's name and host.
- **Speech output.** Answer text is turned into audio by the speech engine named under the audio player (SoroTTS or Meta MMS-TTS, through the OpenAtlas gateway).
- **Problem reports about N-ATLaS answers.** If you tick the consent box, your question and the answer are also shared with the OpenAtlas correction dataset, used to improve the models.

## Your choices

- You can use OpenCivic without voice.
- You can report a problem without including your question.
- You can ask for a report to be deleted. Contact: Benedict Isaac, [NEEDS BENEDICT: contact email]. A report can be deleted with its report ID (`DELETE /api/feedback/:id`, `docs/API.md`), while it is still stored (reports on the free host can be lost on restart).

## What OpenCivic is not

Not an INEC service, not an official ruling, not legal advice. It never tells you who to vote for, never declares results, and never decides whether an election or vote is valid.

## Optional search features (off)

If `HYBRID_RETRIEVAL` or `SEMANTIC_ROUTING` is switched on, question text that passes the personal-data screen is sent to **Google's Gemini embedding API** (free tier), also when N-ATLaS is working. Both are off. This notice must change before either is switched on.

## Optional features (off)

- **Counters (`COUNTERS`):** how often each topic, language and outcome occurs. No question text, IP address or session ID.
- **Follow-up questions (`AGENT`):** the previous question is sent back by your browser with the next one, screened for personal data the same way, and not stored by the server.
- **Source freshness (`SOURCE_FRESHNESS`):** the server may fetch an official page through Firecrawl. No question text or user data is sent.
