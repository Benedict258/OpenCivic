# Raw evaluation outputs and session scripts, 9 December 2026

Kept so the numbers in `docs/evaluation/runs/` can be traced. Nothing here is a secret (checked by scan before commit).

- `results/`: full reports. The baseline and stage a evaluations (98 cases each), the second baseline red-team run, the stage b red-team run (68 cases, `.jsonl` one line per case and `.rt` summary), and the first 11 cases of an evaluation that was stopped (partial; not used in any table). The first baseline red-team run is in `var/eval/redteam-2026-12-08-19-34-41.rt`.
- `logs/`: standard output and error of those runs, and call counts per question (`calls-*.jsonl`: task and model per call, no question text).
- `scripts/`: the helper scripts used in the session (driver, scans, replays). They were written for one machine and are kept as a record, not as tools; paths inside point at that machine's temporary folder.
