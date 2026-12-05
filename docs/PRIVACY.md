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
- **Fallback model (only if N-ATLaS is unavailable or at capacity).** Your question and the retrieved official passages are sent to **Google**, which runs the fallback model (Gemma 4 via the Gemini API). Answers written this way are labelled with the model's name and host. Voice is never sent to the fallback.
- **Second fallback (only if the first fallback is also unavailable; not configured yet).** Your question and the retrieved passages are sent to the host of the second model (intended: a hosted Meta Llama model) [TO BE CONFIRMED: host name]. Answers are labelled with that model and host.
- **Checks.** After an answer is written, a model is asked whether the answer addresses your question (yes/no). This sends your question and the draft answer to the same providers listed above.
- **Speech output.** Answer text is turned into audio by the speech engine named under the audio player (SoroTTS or Meta MMS-TTS, through the OpenAtlas gateway).
- **Problem reports about N-ATLaS answers.** If you tick the consent box, your question and the answer are also shared with the OpenAtlas correction dataset, used to improve the models.

## Your choices

- You can use OpenCivic without voice.
- You can report a problem without including your question.
- You can ask for a report to be deleted. [TO BE ADDED: complaints contact]

## What OpenCivic is not

Not an INEC service, not an official ruling, not legal advice. It never tells you who to vote for, never declares results, and never decides whether an election or vote is valid.
