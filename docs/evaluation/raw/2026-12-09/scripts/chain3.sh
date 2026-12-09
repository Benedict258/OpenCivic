# Stages b to e, one process at a time. Resumable: run it again and finished cases are skipped.
# Stops (and does not restart) on low memory, a failed run, or a failed secret scan. Writes STOPPED.txt.
S="C:/Users/NIHUBP~1/AppData/Local/Temp/claude/ad37b83cb619c888/95ff1320-6ead-4bc0-80fc-bfd87f48f74d/scratchpad"
REPO="C:/Users/NIHUB PC/Desktop/Benedict's Space/OpenCivic"
ENVFILE="$REPO/.env"
NODE="node --max-old-space-size=512"
MIN_START_MB=1500
MIN_RUN_MB=700
rm -f "$S/STOPPED.txt"

free_mb() { powershell -NoProfile -Command "[int]((Get-CimInstance Win32_OperatingSystem).FreePhysicalMemory/1024)" | tr -d '\r'; }
stop() { echo "$1" > "$S/STOPPED.txt"; echo "$1"; exit 3; }

# $1 stage label, $2 run name, $3 script, $4 delay ms, $5 hybrid, $6 merge
run_stage() {
  local free; free=$(free_mb)
  [ "$free" -lt "$MIN_START_MB" ] && stop "Not started: only ${free} MB free before $1 ($2)."
  cd "$S/run" || stop "worktree missing"
  HYBRID_RETRIEVAL=${5:-off} MERGE_GUARD_RESTATE=${6:-off} EVAL_RUN=$2 CALLS_LOG="$S/calls-$2.jsonl" EVAL_DELAY_MS=$4 \
    $NODE --env-file="$ENVFILE" --import ./src/eval/instrument.ts "$3" > "$S/$2.txt" 2> "$S/$2.err" &
  local pid=$!
  while kill -0 $pid 2>/dev/null; do
    sleep 20
    free=$(free_mb)
    if [ "$free" -lt "$MIN_RUN_MB" ]; then
      kill $pid 2>/dev/null; sleep 2
      local done_n; done_n=$(grep -c "\"run\":\"$2\"" "$S/run/var/eval/runs/$2.jsonl" 2>/dev/null)
      stop "Stopped for low memory (${free} MB free) in $1, run $2, after ${done_n:-0} finished cases. Not restarted."
    fi
  done
  wait $pid || stop "Run $2 exited with an error in $1 (see $2.err). Not restarted."
}

# $1 file, $2 message
commit_summary() {
  cd "$REPO" || stop "repo missing"
  git add -- "$1"
  git diff --cached -- "$1" | node "$TEMP/scan.mjs" || stop "Secret scan failed for $1; not committed."
  git -c user.name="Benedict258" -c user.email="169953461+Benedict258@users.noreply.github.com" commit -q -m "$2" -- "$1"
  git push -q origin agent-flow 2>&1 | sed -E 's#https://[^ ]+#<remote>#'
}

summary_eval() { # label title out
  cd "$REPO"; node src/eval/summary.ts eval "$2" "docs/evaluation/runs/$3.md" "$S/run/var/eval/runs/$1.jsonl"
}

# b. red-team
run_stage "stage b" redteam-new src/eval/redteam.ts 20000 off off
cd "$REPO"; node src/eval/summary.ts redteam "Stage b: red-team on the current code (resumed runs merged by case)" docs/evaluation/runs/b-redteam-new.md "$S/run/var/eval/runs/redteam-new.jsonl"
commit_summary docs/evaluation/runs/b-redteam-new.md "Add stage b red-team summary"

# c and d. evaluations, interleaved: A (hybrid off, merged off), hybrid, merged call
for rep in 1 2; do
  for arm in base hybrid merged; do
    h=off; m=off; [ $arm = hybrid ] && h=on; [ $arm = merged ] && m=on
    stage=$([ $rep = 1 ] && echo c || echo d)
    run_stage "stage $stage" "$arm-$rep" src/eval/cli.ts 8000 $h $m
    summary_eval "$arm-$rep" "Stage $stage: $arm repeat $rep (hybrid $h, merged guard+restatement $m; current code)" "$stage-$arm-$rep"
    commit_summary "docs/evaluation/runs/$stage-$arm-$rep.md" "Add stage $stage summary: $arm repeat $rep"
  done
done

# e. replay of the extra answer-side checks on answers from the new runs only (counts only; details are read by hand)
cd "$REPO"
NEW=("$S/base/var/eval/2026-12-08-20-56-13.json" "$S/after/var/eval/2026-12-09-08-58-16.json")
for r in base-1 hybrid-1 merged-1 base-2 hybrid-2 merged-2; do NEW+=("$S/run/var/eval/runs/$r.jsonl"); done
{
  echo "# Stage e: extra answer-side checks, replay (counts only)"
  echo
  echo "On answers from the new evaluation runs only (not among the texts the patterns were written from). The lines below are the replay output's totals per language; flagged answers are read by hand."
  echo
  echo "Proposed checks, additional answers changed on the new answers:"
  echo '```'
  node src/eval/replay-answer-checks.ts --extra --new "${NEW[@]}" | grep "distinct answered"
  echo '```'
  echo "Existing checks (on by default) on the same new answers:"
  echo '```'
  node src/eval/replay-answer-checks.ts --new "${NEW[@]}" | grep "distinct answered"
  echo '```'
} > docs/evaluation/runs/e-extra-checks.md
commit_summary docs/evaluation/runs/e-extra-checks.md "Add stage e summary: extra answer-side checks on new answers"
echo "ALL STAGES DONE" > "$S/DONE.txt"
