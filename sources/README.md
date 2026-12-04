# Approved source library

Only documents listed in `manifest.json` are used to answer questions. Each one is a **public** document, downloaded **once, by hand**, and stored here as plain text. The pipeline never crawls, probes or queries INEC or any other institution's systems.

The list is pending approval. Proposed documents:
- Electoral Act 2026
- INEC revised timetable and schedule of activities for the 2027 general elections
- INEC Regulations and Guidelines for the Conduct of Elections 2026

## Adding a document

1. Download the official PDF from the publisher's website.
2. Convert it to text with page breaks kept as form feeds, e.g. `pdftotext -layout act.pdf electoral-act-2026.txt`. Check the text against the PDF, especially section numbers.
3. Add an entry to `manifest.json`:

```json
{
  "id": "electoral-act-2026",
  "title": "Electoral Act 2026",
  "publisher": "National Assembly of Nigeria",
  "url": "<official URL of the PDF>",
  "version": "2026",
  "family": "electoral-act",
  "publishedOn": "YYYY-MM-DD",
  "language": "en",
  "file": "electoral-act-2026.txt"
}
```

Documents that are versions of each other share a `family` (e.g. `electoral-act` for 2022 and 2026). When retrieved passages from different versions disagree, the answer shows both and is marked "not confirmed".

4. Run `npm run ingest`. The output `index/library.json` carries a version hash that every answer reports.

## Updates
Whoever owns the source library (to be named) reviews new or changed documents before they are added. Every change is logged in `Development.md`.
