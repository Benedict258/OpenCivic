# 07 · Sources list

The approved source library: the only documents OpenCivic answers from. Taken from `sources/manifest.json`, `sources/README.md` and `LICENSE`. The library is built as version `4d5ab7b01f17`, with 458 passages.

| Document | Publisher | Published | Retrieved (UTC) | Official link | How the text was made | Passages |
|---|---|---|---|---|---|---|
| Electoral Act, 2026 (Official Gazette No. 40) | Federal Republic of Nigeria, Official Gazette No. 40 (National Assembly) | 2 March 2026 | 4 Dec 2026, 08:39 | https://nass.gov.ng/documents/download/11248 | PDF text layer | 346 (all 156 sections with official titles, and the schedules) |
| Regulations and Guidelines for the Conduct of Elections, 2026 | Independent National Electoral Commission (INEC) | 30 April 2026 (date on the foreword) | 4 Dec 2026, 08:45 | https://inecnigeria.org/documents/guidelines/REGULATIONS-AND-GUIDELINES-FOR-2026.pdf | OCR of a scanned PDF; cited by page; **OCR text not yet checked page by page** | 109 (PDF pages 7–40) |
| INEC Full Election Calendar & Timetable (web page) | Independent National Electoral Commission (INEC) | as retrieved 4 Dec 2026 | 4 Dec 2026, 08:41 | https://inecnigeria.org/elections/calendar | Calendar rows and "Election Day Directives" copied verbatim | 3 |

These URLs are public official addresses, not OpenCivic endpoints. SHA-256 hashes of the downloaded files are in `sources/manifest.json`.

## Notes for the design
- **Show the retrieval date** for the calendar page: it is a web page that can change. It was re-checked on 5 Dec 2026 and was unchanged.
- **Mark OCR passages** (`citations[].ocr = true`): "Text read by OCR from a scanned document. Check the original page before relying on exact wording or numbers."
- INEC publishes no timetable PDF (its timetable page returned "not found"), so the calendar page is the timetable source.

## Licence notes (`LICENSE`, part 3)
- **The official documents are not relicensed.** They are public documents of the National Assembly of Nigeria and INEC. OpenCivic does not own them and grants no licence to them. The extracted text in the repo exists only so the app can quote them.
- OpenCivic's code is MIT; its documentation and authored content (glossary, contested-topic texts) are CC BY 4.0.
- The hackathon template material remains under its authors' terms.
