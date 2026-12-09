# Runs after chain.sh: hybrid on/off and merged guard+restatement, two repeats each, interleaved.
S="C:/Users/NIHUBP~1/AppData/Local/Temp/claude/ad37b83cb619c888/95ff1320-6ead-4bc0-80fc-bfd87f48f74d/scratchpad"
ENVFILE="C:/Users/NIHUB PC/Desktop/Benedict's Space/OpenCivic/.env"
until grep -q '"summary"' "$S/redteam-after.txt" 2>/dev/null; do sleep 60; done
run() { # name hybrid merge
  cd "$S/head" && HYBRID_RETRIEVAL=$2 MERGE_GUARD_RESTATE=$3 CALLS_LOG="$S/calls-$1.jsonl" EVAL_DELAY_MS=8000 \
    node --env-file="$ENVFILE" --import ./src/eval/instrument.ts src/eval/cli.ts > "$S/$1.txt" 2> "$S/$1.err"
  echo "$1 finished, exit $?"
  cp "$(ls -t var/eval/*.json | head -1)" "$S/$1.rows.json"
}
for rep in 1 2; do
  run base-$rep off off
  run hybrid-$rep on off
  run merged-$rep off on
done
