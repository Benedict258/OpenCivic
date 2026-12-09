#!/usr/bin/env bash
cd "/c/Users/NIHUB PC/Desktop/Benedict's Space/OpenCivic" || exit 1
S="$1"
echo "=== live regression (Gemma judge) start $(date -u +%H:%M:%S)"
CLAIM_JUDGE=fallback node --env-file-if-exists=.env src/eval/claims-regression.ts > "$S/en-regression.txt" 2>&1; echo "exit $?"
echo "=== E-en: claim check English only, judge Gemma; 20 English questions start $(date -u +%H:%M:%S)"
EVAL_ONLY_LANG=en CLAIM_CHECK=en CLAIM_JUDGE=fallback TRANSLATE_MODE=off node --env-file-if-exists=.env src/eval/cli.ts > "$S/runEen.md" 2> "$S/runEen.log"
echo "=== E-en exit $? end $(date -u +%H:%M:%S); report: $(ls -t var/eval/*.json | head -1)"
echo "=== A-en: config A, same 20 English questions start $(date -u +%H:%M:%S)"
EVAL_ONLY_LANG=en CLAIM_CHECK=off CLAIM_JUDGE=natlas TRANSLATE_MODE=off node --env-file-if-exists=.env src/eval/cli.ts > "$S/runAen.md" 2> "$S/runAen.log"
echo "=== A-en exit $? end $(date -u +%H:%M:%S); report: $(ls -t var/eval/*.json | head -1)"
