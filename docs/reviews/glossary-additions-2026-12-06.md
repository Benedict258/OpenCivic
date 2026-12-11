# Glossary additions for review (6 December 2026) — DRAFT

For native-speaker reviewers. These local-language phrases were added to `data/glossary.json` under `local_draft` so that five starter questions (FAQ-003, 007, 008, 016, 020) can find the right sections of the Act and the INEC guidelines. They are used for search only and are not shown to users. All of them come from the wording of the starter-file questions themselves, so they are untested on how other people phrase the same question.

**Status of every phrase below:**
- Yoruba and Igbo: **unreviewed, needs native speaker.**
- Hausa: **pending Benedict's approval.** Not marked "reviewed by Benedict" until he approves each one.

A phrase moves from `local_draft` into `local` only after its reviewer approves it, and its status is then recorded here and in `docs/reviews/` with the review report template.

For each phrase, a reviewer should answer: (1) is it natural and correct for this meaning? (2) would it match a question about something else (too broad)? (3) what other common ways of asking would it miss?

| Term | What it is meant to catch | Lang | Phrase | Status | Reviewer's decision (ok / change to … / remove) |
|---|---|---|---|---|---|
| `collect_pvc` (FAQ-003) | Asking how to get or collect the voter card | ha | karɓi katina | pending Benedict | |
| `collect_pvc` | | ha | karɓi katin | pending Benedict | |
| `collect_pvc` | | yo | gba káàdì | unreviewed, needs native speaker | |
| `collect_pvc` | | yo | gba kaadi | unreviewed, needs native speaker | |
| `collect_pvc` | | ig | nweta kaadị | unreviewed, needs native speaker | |
| `collect_pvc` | | ig | nweta kaadi | unreviewed, needs native speaker | |
| `find_polling_unit` (FAQ-007) | Asking how to find which polling unit is yours | ha | gano wajen da zan yi zaɓe | pending Benedict | |
| `find_polling_unit` | | yo | mọ ibùdó ìdibò | unreviewed, needs native speaker | |
| `find_polling_unit` | | ig | chọta ebe m ga-atụ vootu | unreviewed, needs native speaker | |
| `polling_unit` (existing term) | "Polling unit" in Igbo, as written in the FAQ-007 question | ig | ebe m ga-atụ vootu | unreviewed, needs native speaker | |
| `away_from_home` (FAQ-020) | Voting while away from the state where you registered | ha | waje da jahata | pending Benedict | |
| `away_from_home` | | ha | waje da jihata | pending Benedict | |
| `away_from_home` | | yo | ẹ̀yìn ìpínlẹ̀ mi | unreviewed, needs native speaker | |
| `away_from_home` | | yo | eyin ipinle mi | unreviewed, needs native speaker | |
| `away_from_home` | | ig | n'abụghị steeti m | unreviewed, needs native speaker | |
| `away_from_home` | | ig | nọ n'abụghị steeti | unreviewed, needs native speaker | |
| `where_official_info` (FAQ-016) | Asking where to find official election information | ha | samun ingantattun bayanai | pending Benedict | |
| `where_official_info` | | yo | rí àwọn ìpinnu àti ìroyn | unreviewed, needs native speaker | |
| `where_official_info` | | yo | ri awon ipinnu ati iroyn | unreviewed, needs native speaker | |
| `where_official_info` | | ig | achọta ezi ozi | unreviewed, needs native speaker | |
| `where_official_info` | | ig | achota ezi ozi | unreviewed, needs native speaker | |

Notes for reviewers:
- The Yoruba "ìroyn" in the FAQ-016 phrase is copied from the starter question as written. It may be a misspelling of "ìròyìn" (news, information); please check. The existing `official_info` term already lists "ìròyìn".
- "waje da jahata" (Hausa) copies the starter question's "jahata"; the glossary elsewhere lists "jaha", "jiha", "jahata". Please say which spelling people use.

English search words were also added (they carry no language risk and need no native review): `photo` gained `secrecy of the ballot`, `secret ballot`, `show ballot paper`, `ballot paper`; the new terms carry English trigger phrases (`match_en`) and English expansions. The full list is in `data/glossary.json`.

**The FAQ-016 and FAQ-020 gold sections are themselves unreviewed** (the source-library owner has not confirmed that s.2 and s.28, or s.13, s.55 and s.56, are the right sources for those questions). Approving the phrases above does not approve those gold sets.
