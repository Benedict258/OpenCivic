#!/usr/bin/env bash
cd "/c/Users/NIHUB PC/Desktop/Benedict's Space/OpenCivic" || exit 1
S="$1"
echo "=== run E: claim check on, judge Gemma (fallback), translate off, glossary before additions; start $(date -u +%H:%M:%S)"
GLOSSARY_PATH="$S/glossary-before.json" CLAIM_CHECK=on CLAIM_JUDGE=fallback TRANSLATE_MODE=off node --env-file-if-exists=.env src/eval/cli.ts > "$S/runE.md" 2> "$S/runE.log"
echo "=== run E exit $? end $(date -u +%H:%M:%S); report: $(ls -t var/eval/*.json | head -1)"
echo "=== run A2 (repeat of A): all off, glossary before additions; start $(date -u +%H:%M:%S)"
GLOSSARY_PATH="$S/glossary-before.json" CLAIM_CHECK=off CLAIM_JUDGE=natlas TRANSLATE_MODE=off node --env-file-if-exists=.env src/eval/cli.ts > "$S/runA2.md" 2> "$S/runA2.log"
echo "=== run A2 exit $? end $(date -u +%H:%M:%S); report: $(ls -t var/eval/*.json | head -1)"
