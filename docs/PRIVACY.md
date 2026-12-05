# Privacy note

OpenCivic is designed to need as little data as possible, in line with the Nigeria Data Protection Act 2023 (data minimisation, purpose limitation, storage limitation).

## What we collect, and why

| Data | Why | Where it goes | How long |
|---|---|---|---|
| A random ID made by your browser (no personal data in it) | To count users against the N-ATLaS licence limit | Kept in your browser. The server turns it into a scrambled code (keyed hash) and never stores or forwards the original | The scrambled code and the date last seen are kept up to 30 days, only while N-ATLaS is in use |
| Your question | To find the official passages and write the answer | Processed in memory and not stored. Sent to the model that writes the answer (see below) | Not kept by OpenCivic |
| Your voice recording | To turn speech into text | Sent once to N-ATLaS speech recognition through the OpenAtlas gateway; never written to disk by OpenCivic | Not kept by OpenCivic |
| A problem report | So a person can review a wrong answer | Stored on the OpenCivic server. Your question and the answer are included **only if you tick the box** | Deleted after 30 days, or earlier if you ask (using the report ID) |

We do not ask for or keep names, phone numbers, voter card numbers or locations. Questions that contain such details are refused before they are processed or sent anywhere. Server logs record only the request type and result code: no IP addresses, no questions.

## Who processes your question

- **N-ATLaS (primary).** Questions, the retrieved official passages and voice recordings go to N-ATLaS through the OpenAtlas gateway. [TO BE CONFIRMED: the gateway's own retention of requests.]
- **First fallback (only if N-ATLaS is unavailable or at capacity).** Your question and the retrieved official passages are sent to **Google**, which runs Gemma 4 (`gemma-4-26b-a4b-it`) through the Gemini API. Answers written this way are labelled with the model's name and host. Voice is never sent to a fallback.
- **Second fallback (only if the first fallback is also unavailable).** Your question and the retrieved passages are sent to **OpenRouter**, which passes them to the model's provider. For the model used (`google/gemma-4-31b-it:free`), OpenRouter lists one provider: **Google AI Studio**. Answers are labelled with the model and the host, e.g. "OpenRouter / Google AI Studio".
- **Checks.** After an answer is written, a model checks each sentence of the draft answer against the official passages, and is asked whether the answer addresses your question (yes/no). This sends the draft answer, the passages and your question to the same providers listed above.

### What the providers' own terms say (checked 2026-12-05)

Both fallbacks currently run on **free (unpaid) tiers**.

- **Google, Gemini API Additional Terms** (https://aistudio.google.com/docs/terms, effective 23 March 2026), for Unpaid Services: Google *"uses the content you submit to the Services and any generated responses to provide, improve, and develop Google products and services and machine learning technologies"*; *"human reviewers may read, annotate, and process your API input and output"* (after disconnecting it from the account and API key); and *"Do not submit sensitive, confidential, or personal information to the Unpaid Services."* Retention for Unpaid Services is not stated. On Paid Services, Google does not use prompts or responses to improve its products and logs them for a limited period only to detect abuse. The terms also say Google AI Studio and the Gemini API are *"for developers building with Google AI models for professional or business purposes, not for consumer use."*
- **OpenRouter privacy policy** (https://openrouter.ai/privacy, updated 2 December 2026): Inputs that include personal data are collected; retention is *"as long as is reasonably necessary to comply with our business and legal obligations"*; *"Some Model Providers may use your Inputs and Outputs for model training or improvement"*; OpenRouter does not sell personal data. Whether OpenRouter stores prompt text by default is not stated in the pages checked. Where OpenRouter cannot establish a provider's policy, it *"assume[s] that the endpoint both retains and trains on data."*
- **OpenRouter free-variant limits** (https://openrouter.ai/docs/api-reference/limits): 20 requests per minute and **50 requests per day** for accounts that have bought fewer than 10 credits (1,000 per day after at least 10). Each question can use up to four model calls (check, search restatement, answer, relevance check), so the second fallback covers roughly a dozen questions a day.

**What this means for users:** OpenCivic refuses questions that contain phone numbers, emails, ID numbers or voter card numbers before anything is sent, and never sends voice to a fallback. But when a fallback runs, the question text and the official passages may be read by Google reviewers and used to improve Google's products. [DECISION PENDING: move the Google fallback to a paid Gemini API project (billing), or keep the free tiers and state this to users in the app.]
- **Speech output.** Answer text is turned into audio by the speech engine named under the audio player (SoroTTS or Meta MMS-TTS, through the OpenAtlas gateway).
- **Problem reports about N-ATLaS answers.** If you tick the consent box, your question and the answer are also shared with the OpenAtlas correction dataset, used to improve the models.

## Your choices

- You can use OpenCivic without voice.
- You can report a problem without including your question.
- You can ask for a report to be deleted. [TO BE ADDED: complaints contact]

## What OpenCivic is not

Not an INEC service, not an official ruling, not legal advice. It never tells you who to vote for, never declares results, and never decides whether an election or vote is valid.
