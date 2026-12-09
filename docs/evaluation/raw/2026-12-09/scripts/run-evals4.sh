#!/usr/bin/env bash
# Four full evaluation runs on the real chain (2x2: claim check x translate mode), sequentially.
# Results land in var/eval/ (git-ignored); stdout/stderr per run in the scratchpad.
cd "/c/Users/NIHUB PC/Desktop/Benedict's Space/OpenCivic" || exit 1
S="$1"
for spec in "A off off" "B on off" "C off on" "D on on"; do
  set -- $spec
  echo "=== run $1: CLAIM_CHECK=$2 TRANSLATE_MODE=$3 start $(date -u +%H:%M:%S)"
  CLAIM_CHECK=$2 TRANSLATE_MODE=$3 node --env-file-if-exists=.env src/eval/cli.ts > "$S/eval4-$1.md" 2> "$S/eval4-$1.log"
  echo "=== run $1 exit $? end $(date -u +%H:%M:%S); report: $(ls -t var/eval/*.json | head -1)"
done
