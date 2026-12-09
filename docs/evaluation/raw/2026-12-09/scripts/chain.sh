# Runs after the baseline rerun: normal eval on the old code, then normal eval and red-team on the new code.
S="C:/Users/NIHUBP~1/AppData/Local/Temp/claude/ad37b83cb619c888/95ff1320-6ead-4bc0-80fc-bfd87f48f74d/scratchpad"
ENVFILE="C:/Users/NIHUB PC/Desktop/Benedict's Space/OpenCivic/.env"
until grep -q '"summary"' "$S/baseline-rerun.txt" 2>/dev/null; do sleep 30; done
echo "baseline rerun finished"
run() { # dir script name delay
  cd "$S/$1" && CALLS_LOG="$S/calls-$3.jsonl" EVAL_DELAY_MS=$4 node --env-file="$ENVFILE" --import ./src/eval/instrument.ts "$2" > "$S/$3.txt" 2> "$S/$3.err"
  echo "$3 finished, exit $?"
}
run base src/eval/cli.ts eval-before 8000
run after src/eval/cli.ts eval-after 8000
run after src/eval/redteam.ts redteam-after 20000
