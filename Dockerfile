# OpenCivic: one image that serves the API and the web app from the same origin.
# No keys, endpoint URLs or .env values are ever copied into the image (see .dockerignore).
# Configuration is read at run time from a .env file mounted read-only at /app/.env. See docs/DEPLOYMENT.md.

# 1. Build the web app (needs dev dependencies: Vite, Preact preset). The web app imports src/core/messages.ts.
FROM node:24-bookworm-slim AS web
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY tsconfig.json vite.config.ts ./
COPY src ./src
COPY web ./web
RUN npm run build

# 2. Production dependencies only.
FROM node:24-bookworm-slim AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev

# 3. Runtime. Node runs the TypeScript sources directly (type stripping, Node 22.18+).
FROM node:24-bookworm-slim
WORKDIR /app
# HOST/PORT/DATA_DIR set here take precedence over the same names in the mounted .env (Node's --env-file rule),
# so the server always listens on all interfaces inside the container and keeps its state in the volume.
ENV NODE_ENV=production HOST=0.0.0.0 PORT=8787 DATA_DIR=/app/var
# The test-tunnel access gate is never part of a deployment: forced off here (overrides any value in .env).
ENV TUNNEL_ACCESS_TOKEN=
COPY --from=deps /app/node_modules ./node_modules
COPY package.json ./
COPY src ./src
COPY data/contested.json data/glossary.json data/review-status.json data/topic-examples.json data/source-allowlist.json data/last-eval.json ./data/
COPY README.md ./README.md
COPY sources/manifest.json ./sources/manifest.json
COPY sources/index/library.json ./sources/index/library.json
COPY sources/index/embeddings.json ./sources/index/embeddings.json
COPY --from=web /app/dist/web ./dist/web
# var/ holds the licence-cap counter (hashed IDs, counts) and consented problem reports: keep it on a volume.
RUN mkdir -p /app/var && chown node:node /app/var
USER node
VOLUME ["/app/var"]
EXPOSE 8787
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:'+(process.env.PORT||8787)+'/api/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
CMD ["node", "--env-file-if-exists=.env", "src/server/index.ts"]
