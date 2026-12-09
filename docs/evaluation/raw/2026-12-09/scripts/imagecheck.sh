# Stands in for "docker build" (Docker is not installed): same inputs, same steps, then the same start command.
set -u
REPO="C:/Users/NIHUB PC/Desktop/Benedict's Space/OpenCivic"
W="$TEMP/oc-image-check"
rm -rf "$W"; mkdir -p "$W/ctx" "$W/app"
cd "$REPO"
# 1. The build context is the committed files, minus .dockerignore.
git archive agent-flow | tar -x -C "$W/ctx"
cd "$W/ctx"
rm -rf docs notebooks tests eval tools scripts sources/raw sources/text data/synthetic .git
echo "== context files: $(find . -type f | wc -l)"
# 2. Every COPY source in the Dockerfile must exist in that context.
missing=0
for src in $(grep -E "^COPY " Dockerfile | grep -v -- "--from" | sed -E 's/^COPY //' | awk '{for(i=1;i<NF;i++)print $i}'); do
  [ -e "$src" ] || { echo "MISSING in build context: $src"; missing=1; }
done
echo "== COPY sources present: $([ $missing = 0 ] && echo yes || echo NO)"
# 3. Stage 1 (web): all dependencies, then the web build.
npm ci --no-audit --no-fund --loglevel=error 2>&1 | tail -2
npm run build 2>&1 | tail -4
test -f dist/web/index.html && echo "== web build: index.html present" || echo "== web build: FAILED"
# 4. Stage 2 and 3: production dependencies only, then the runtime layout.
mkdir -p "$W/app/data" "$W/app/sources/index" "$W/prod"
cp package.json package-lock.json "$W/prod/" && (cd "$W/prod" && npm ci --omit=dev --no-audit --no-fund --loglevel=error 2>&1 | tail -2)
cp -r "$W/prod/node_modules" "$W/app/node_modules"
cp package.json "$W/app/"; cp -r src "$W/app/src"
cp data/contested.json data/glossary.json data/review-status.json data/topic-examples.json data/source-allowlist.json "$W/app/data/"
cp README.md "$W/app/"; cp sources/manifest.json "$W/app/sources/"; cp sources/index/library.json sources/index/embeddings.json "$W/app/sources/index/"
cp -r dist "$W/app/dist"
echo "== runtime image size (files): $(du -sm "$W/app" | cut -f1) MB"
echo DONE
