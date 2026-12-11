# Deployment runbook

How to run OpenCivic on any host that can run a Docker container (a VPS, a container platform, or a laptop), or with Node directly. Render replaced Fly.io as the host: see `docs/DEPLOY_RENDER.md`. `docs/DEPLOY_FLY.md` is kept for the record.

**What one container holds:**
- the API, and the web app served from the same origin (the security policy expects that);
- the approved source library (`sources/index/library.json`).

**What it never holds:** keys, endpoint URLs or `.env` values. They are excluded by `.dockerignore` and read at run time from a `.env` file you mount.

## 1. Requirements
- Docker, or Node 22.18 or newer (Node runs the TypeScript sources directly).
- **HTTPS in front of it for any public use.** Browsers only allow the microphone on HTTPS pages (or `localhost`), so voice input needs HTTPS. Use any reverse proxy that terminates TLS (e.g. Caddy or nginx) or a platform that provides HTTPS.
- **One instance only.** The licence-cap counter (`var/cap.json`) and the rate limits live in that one process. Two replicas would each count separately and could exceed the N-ATLaS limit of 1,000 active users per 30 days.

## 2. Configuration: `.env`
1. Copy `.env.example` to `.env` on the host and fill it in. Never commit `.env`; it is git-ignored.
2. Set these for a deployment:

| Variable | Set to |
|---|---|
| `MODEL_MODE` | `auto` (N-ATLaS, then the fallbacks, then passages only). **Never `mock`**: it is for automated tests only. |
| `OPENATLAS_API_KEY`, `OPENATLAS_BASE_URL` | The N-ATLaS key and the current gateway URL. Section 4 covers changing the URL. |
| `FALLBACK_API_KEY`, `OPENROUTER_API_KEY` | Free-tier fallback keys (optional). If they're set, the privacy notice must stay as it is (`docs/PRIVACY.md`). |
| `SESSION_HASH_SECRET` | A long random value. **Required.** Without it, browser IDs are hashed with a per-process secret, so the licence-cap count restarts on every restart. |
| `TRUST_PROXY` | `true` only when a reverse proxy sits in front. Rate limits then apply per user, not per proxy. Leave `false` when the app is exposed directly. |
| `FIGURE_CHECK` | `on` (default). Deterministic check of times, dates and amounts of time in answers (D-036). |
| `NATLAS_TIMEOUT_MS`, `NATLAS_WRITE_TIMEOUT_MS`, `FALLBACK_TIMEOUT_MS`, `FALLBACK2_TIMEOUT_MS`, `SPEECH_TIMEOUT_MS`, `REQUEST_LIMIT_MS` | Longest waits for models (defaults 25000, 50000, 15000, 12000, 30000, 80000; D-037, D-061). If the Render service sets `REQUEST_LIMIT_MS=45000` or `NATLAS_TIMEOUT_MS` explicitly, remove or raise them: at 45 s most Hausa and Yoruba answers are cut off. |
| `CLAIM_CHECK` | `off` (default; see D-032). `on` checks every language; `en` checks English only. |
| `CLAIM_JUDGE` | `natlas` (default). `fallback` makes Gemma judge instead; only relevant if `CLAIM_CHECK=on`. |
| `TRANSLATE_MODE` | `off` (default). Don't enable it until Benedict decides. |

In the container, `HOST`, `PORT` and `DATA_DIR` are fixed by the image (`0.0.0.0`, `8787`, `/app/var`) and override the same names in `.env`.

## 3. Build and run with Docker
```sh
docker build -t opencivic .

docker run -d --name opencivic --init --restart unless-stopped \
  -p 127.0.0.1:8787:8787 \
  -v "$PWD/.env:/app/.env:ro" \
  -v opencivic-var:/app/var \
  opencivic
```
- `--init` lets the container stop cleanly on `docker stop`. The server has no signal handler of its own.
- `-p 127.0.0.1:8787:8787` keeps the port private to the host, for a reverse proxy on the same machine. Publish on all interfaces only if the platform adds HTTPS itself.
- The `opencivic-var` volume keeps the licence-cap counter and consented problem reports across restarts and upgrades. Reports are deleted after `FEEDBACK_RETENTION_DAYS` (30).

**Or, with Docker Compose** (`compose.yaml` on the host; not in the repo):
```yaml
services:
  opencivic:
    build: .
    init: true
    restart: unless-stopped
    ports: ["127.0.0.1:8787:8787"]
    volumes:
      - ./.env:/app/.env:ro
      - opencivic-var:/app/var
volumes:
  opencivic-var:
```

**Reverse proxy example** (Caddy; it obtains the certificate itself):
```
<your-domain> {
  reverse_proxy 127.0.0.1:8787
}
```
Then set `TRUST_PROXY=true` and restart.

## 4. When the N-ATLaS tunnel URL changes
The N-ATLaS gateway currently runs behind a temporary tunnel, so its URL can change. The URL lives only in `.env`. It is never in the code, the image or the repo.

1. On the host, edit `.env` and set `OPENATLAS_BASE_URL=<new URL>`. A trailing `/v1` is fine: the app strips it.
2. Restart so the server reads `.env` again:
   - Docker: `docker restart opencivic`. The mounted `.env` is re-read, so no rebuild is needed.
   - Compose: `docker compose restart`.
   - Node: stop the process and run `npm start` again.
3. Check that N-ATLaS is answering (this counts as one user against the licence cap):
   ```sh
   curl -s -X POST http://127.0.0.1:8787/api/ask \
     -H "Content-Type: application/json" \
     -H "X-OC-Session: $(uuidgen)" \
     -d '{"question":"What time do polling units open and close?","language":"en","detail":"simple"}' \
     | grep -o '"natlas":[a-z]*'
   ```
   `"natlas":true` means N-ATLaS wrote the answer. `"natlas":false` means a fallback answered or N-ATLaS is unreachable. Check the URL, then look in `docker logs opencivic` for lines starting `N-ATLaS chat unavailable`. They give the HTTP status, or "connection failed" or "timed out", never the URL. HTTP 404 usually means a stale or mistyped URL; 401 or 403 means a wrong key.
4. Don't paste the URL into chat, issues, commits or logs you share.

**While the tunnel is down,** the app keeps working: answers come from the fallback models (labelled with their real names), or as official passages only. Voice input and audio need N-ATLaS and are hidden until it's back (`/api/health` → `speech`).

## 5. Temporary test tunnels (not a deployment)
For short test sessions (e.g. letting a UI tool call the live API through ngrok), start the server with a test access token **in the process environment only**, never in `.env` or any other file:
```sh
TUNNEL_ACCESS_TOKEN=<random, at least 24 characters> TRUST_PROXY=true PORT=8790 npm start
```
Requests that arrive through a tunnel or proxy (they carry forwarding headers) must then send `X-OC-Access: <token>`, or get HTTP 401. Requests made on the machine itself are not affected. The server prints a "TEST ACCESS GATE ON" warning at startup. The gate is off when the variable is empty, and the Docker image forces it empty, so it cannot be on in a deployment. Stop the tunnel when the session ends.

## 6. Run without Docker (Node)
```sh
npm ci
npm run build              # builds the web app into dist/web
npm start                  # reads .env; serves API and web app
```
`npm start` listens on `HOST`/`PORT` from `.env` (default `127.0.0.1:8787`). Put the same reverse proxy in front.

## 7. Health and updates
- **Health:** `GET /api/health` returns `ok`, the library version and passage count, providers, speech availability, the cap band and draft-translation status. The Docker image has a built-in healthcheck on it.
- **Updating the app or the source library:** pull the new commit, then `docker build -t opencivic .` and run it again with the same volume. The source library is baked into the image, so a new library means a new image. Check `library.version` in `/api/health` afterwards.
- **Reviewing problem reports:** on the host, `npm run review -- list` (Docker: `docker exec -it opencivic node src/server/review-cli.ts list`, with `DATA_DIR=/app/var` already set by the image). `show <id>`, `summary`, and `mark <id> <confirmed|wrong|unclear|needs_native_speaker> --by <name or role> [--note "text"]` work the same way. There is no web endpoint for this. See `docs/HUMAN_OVERSIGHT.md`; no reviewer is named yet.
- **Logs** record each request's method, path, status and timing. They do not record question text, bodies, headers or IP addresses. Model-failure lines name the provider and the cause, never keys or URLs.

## 8. Verified, and not verified
- **Verified on 5 Dec 2026 without Docker:** a clean copy holding exactly the runtime files, installed with `npm ci --omit=dev`, starts and passes these checks:
  - `/api/health` reports the full library: 3 documents, 458 passages;
  - the web app is served with the security policy header;
  - `/api/ask` answers (passages only, with no model configured).
- **Not verified:** `docker build` itself. Docker isn't installed on the development machine. Build the image once on the chosen host, then repeat section 4, step 3.
