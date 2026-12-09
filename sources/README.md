# Approved source library

Answers come only from the documents listed in `manifest.json`. Each is a **public** document from its official publisher, downloaded **once, by hand**. Nothing in OpenCivic crawls, probes or queries INEC, NASS or any other institution's systems.

| Document | Official source | Retrieved (UTC) | SHA-256 of downloaded file |
|---|---|---|---|
| Electoral Act, 2026 (Official Gazette No. 40, 2 March 2026) | https://nass.gov.ng/documents/download/11248 | 2026-12-04 08:39 | `dee5a37b62b920c9cfaf009b7dc1dcf5ccb5cbbeff807f5487eac868ce882fd6` |
| INEC Regulations and Guidelines for the Conduct of Elections, 2026 | https://inecnigeria.org/documents/guidelines/REGULATIONS-AND-GUIDELINES-FOR-2026.pdf | 2026-12-04 08:45 | `658cb09b5163a8a8767ceaa9863414f04239959dda6d70de5479fd7635f2a7c0` |
| INEC Full Election Calendar & Timetable (web page) | https://inecnigeria.org/elections/calendar | 2026-12-04 08:41 | `e7b484a894e71ac46b69ded92c06a3cd696c8c1a3274ed6d2f180daee1857a81` |

INEC publishes no timetable PDF on its website (the timetable page returns 404); the calendar page is INEC's official "Full Election Calendar & Timetable".

## Layout

- `raw/`: the downloaded files (committed on 2026-12-09 at the owner's instruction; they are copies of public official documents that OpenCivic does not relicense. They can also be re-downloaded from the URLs above and checked against the SHA-256).
- `text/`: the extracted text that ingestion reads (committed).
- `index/library.json`: the built library (`npm run ingest`); its version hash is reported with every answer.

## How each text was made

- **Electoral Act:** `node src/ingest/pdf.ts raw/electoral-act-2026.nass.pdf text/electoral-act-2026.txt` (PDF text layer).
- **INEC Guidelines:** scanned PDF with no text layer; OCR with Windows' built-in engine: `powershell -ExecutionPolicy Bypass -File scripts/ocr-pdf-windows.ps1 -Pdf sources/raw/inec-regulations-guidelines-2026.pdf -Out sources/text/inec-regulations-guidelines-2026.ocr.txt`. Passages are flagged as OCR and cited by page. **OCR text must be checked against the PDF page by page by the source library owner.**
- **Calendar page:** the calendar rows and the "Election Day Directives" paragraph copied verbatim from the page.

## Adding or updating a document

1. Download it from the publisher's official site; record URL, UTC time and SHA-256.
2. Extract text (as above) and check it against the original.
3. Add a manifest entry (see existing entries for `startAt`, `dropLines`, `sections`, `weights`, `ocr`).
4. `npm run ingest`, `npm test`, `npm run eval`.
5. The source library owner (see `docs/HUMAN_OVERSIGHT.md`) approves; the change is logged in `Development.md`.
