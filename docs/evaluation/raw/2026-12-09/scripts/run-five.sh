#!/usr/bin/env bash
cd "/c/Users/NIHUB PC/Desktop/Benedict's Space/OpenCivic" || exit 1
S="$1"
for spec in "A off off" "B on off" "C off on" "D on on"; do
  set -- $spec
  echo "=== five-question rerun $1: CLAIM_CHECK=$2 TRANSLATE_MODE=$3 start $(date -u +%H:%M:%S)"
  EVAL_ONLY_FAQ="FAQ-003,FAQ-007,FAQ-008,FAQ-016,FAQ-020" CLAIM_CHECK=$2 TRANSLATE_MODE=$3 node --env-file-if-exists=.env src/eval/cli.ts > "$S/five-$1.md" 2> "$S/five-$1.log"
  echo "=== five-question rerun $1 exit $? end $(date -u +%H:%M:%S); report: $(ls -t var/eval/*.json | head -1)"
done
