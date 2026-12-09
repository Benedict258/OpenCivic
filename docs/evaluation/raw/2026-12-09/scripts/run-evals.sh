#!/usr/bin/env bash
# Three full evaluation runs on the real chain, sequentially. Results land in var/eval/ (git-ignored).
cd "/c/Users/NIHUB PC/Desktop/Benedict's Space/OpenCivic" || exit 1
S="$1"
for spec in "A off off" "B on off" "C on on"; do
  set -- $spec
  echo "=== run $1: CLAIM_CHECK=$2 TRANSLATE_MODE=$3 start $(date -u +%H:%M:%S)"
  CLAIM_CHECK=$2 TRANSLATE_MODE=$3 node --env-file-if-exists=.env src/eval/cli.ts > "$S/eval-$1.md" 2> "$S/eval-$1.log"
  echo "=== run $1 exit $? end $(date -u +%H:%M:%S); newest: $(ls -t var/eval/*.json | head -1)"
done
