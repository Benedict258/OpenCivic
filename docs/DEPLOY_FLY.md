# Deploying OpenCivic on Fly.io (runbook, DRAFT)

**No longer the plan (decision D-038): see `docs/DEPLOY_RENDER.md`.** A test app was deployed (see below) and its machine is stopped. This is a step-by-step plan for putting the existing `Dockerfile` on Fly.io. It builds on `docs/DEPLOYMENT.md` (configuration, health, changing the N-ATLaS URL). Fly.io is the team lead's leaning, not a final choice.

Fly.io commands and `fly.toml` fields below follow Fly's documentation as read on 7 December 2026 ([configuration reference](https://fly.io/docs/reference/configuration/), [autostop/autostart](https://fly.io/docs/launch/autostop-autostart/), [volumes](https://docs.fly.io/launch/volume-storage)). Two things could not be confirmed from the pages checked, and are marked **CHECK**: the behaviour of `fly secrets` and who owns a mounted volume. Run `fly <command> --help` before relying on any command here.

**Command name on the development machine:** flyctl 0.5.27 was installed with `winget` (the package hash was verified by winget; the executable itself carries no Authenticode signature). The command it adds is `flyctl`, not `fly`; use `flyctl` wherever this page says `fly`, and open a new terminal so the updated PATH is picked up.

## Demo-day checklist
Run the commands in Git Bash from the repository root. Replace `flyctl` with its full path if the shell cannot find it. The Fly account must have a payment card, or the trial stops the machine on its own.

**1. Start the N-ATLaS gateway on Kaggle** [notebook name TO BE CONFIRMED]
- Open the gateway notebook, start a GPU session and run all cells, including the one that opens the Cloudflare tunnel.
- Copy the new `https://….trycloudflare.com` address. It changes every time. Keep the notebook session running for the whole demo.

**2. Give Fly the new address** (also update `OPENATLAS_BASE_URL` in the local `.env`)
```sh
read -rs URL     # paste the address, press Enter; it is not shown
flyctl secrets set OPENATLAS_BASE_URL="$URL" --app opencivic-ng
unset URL
```
Do not add `--stage`: staged values wait for the next deploy. If the gateway key changed too, set `OPENATLAS_API_KEY` the same way.

**3. Start the machine and check health**
```sh
flyctl machine start 857490a4991478 --app opencivic-ng
APP=https://opencivic-ng.fly.dev
curl -s "$APP/api/health"; echo
```
Expect `"ok":true`, library `4d5ab7b01f17`, 458 passages. Health does not test the gateway; step 4 does.

**4. One question per language** (each browser ID counts once against the licence cap)
```sh
curl -s "$APP/api/ask" -H "content-type: application/json" -H "x-oc-session: demo-check-session-0001" \
  --data-binary @- <<'JSON'
{"question": "What if my PVC is lost or damaged?", "language": "en", "detail": "simple"}
JSON
echo
curl -s "$APP/api/ask" -H "content-type: application/json" -H "x-oc-session: demo-check-session-0001" \
  --data-binary @- <<'JSON'
{"question": "Menene zan yi idan katin zaɓena (PVC) ya ɓace ko ya lalace?", "language": "ha", "detail": "simple"}
JSON
echo
curl -s "$APP/api/ask" -H "content-type: application/json" -H "x-oc-session: demo-check-session-0001" \
  --data-binary @- <<'JSON'
{"question": "Ki ni mo gbodọ̀ ṣe ti PVC mi ba sọnu tabi baje?", "language": "yo", "detail": "simple"}
JSON
echo
curl -s "$APP/api/ask" -H "content-type: application/json" -H "x-oc-session: demo-check-session-0001" \
  --data-binary @- <<'JSON'
{"question": "Gịnị ka m ga-eme ma ọ bụrụ na PVC m efuo ma ọ bụ mebie?", "language": "ig", "detail": "simple"}
JSON
echo
```
Look for `"status":"answered"` and `"natlas":true`. `fallback_model` or `retrieval_only` means N-ATLaS did not write it: check the gateway and `flyctl logs --app opencivic-ng`.

**5. Fixed topics** (these need no model for the text)
```sh
curl -s "$APP/api/ask" -H "content-type: application/json" -H "x-oc-session: demo-check-session-0001" \
  -d '{"question": "What time do polling units open and close?", "language": "en", "detail": "simple"}'; echo
curl -s "$APP/api/ask" -H "content-type: application/json" -H "x-oc-session: demo-check-session-0001" \
  -d '{"question": "How do I find my polling unit?", "language": "en", "detail": "simple"}'; echo
curl -s "$APP/api/ask" -H "content-type: application/json" -H "x-oc-session: demo-check-session-0001" \
  -d '{"question": "How do I transfer my registration to a new location?", "language": "en", "detail": "simple"}'; echo
```
Each returns `"reason":"contested"` with citations.

**6. Stop**
```sh
flyctl machine stop 857490a4991478 --app opencivic-ng
flyctl machine list --app opencivic-ng     # state: stopped
```
Then stop the Kaggle session.

## What happened at the first deploy (7 December 2026)
The test app `opencivic-ng` runs in Johannesburg (`jnb`), one machine, 256 MB, with the 1 GB volume `opencivic_var`. Results of the CHECK items:
- **`fly secrets set` restarts a running machine.** It updated the machine (a new launch event, machine updated and restarted). `--stage` only stores the values; they apply at the next deploy.
- **Volume is writable by the `node` user.** The volume is mounted with uid/gid 1000 (`node`); a test file was created, read back and removed as `node`. No Dockerfile change was needed.
- **Rate limits and the proxy.** With `TRUST_PROXY=true` alone, a client could send its own `X-Forwarded-For` and get a fresh limit each time. Fixed: `CLIENT_IP_HEADER=fly-client-ip` makes the limits key on the header Fly sets itself (a spoofed `Fly-Client-IP` and `X-Forwarded-For` no longer reset the count; tests in `tests/client-ip.test.ts`).
- **Dockerfile:** built first time, 87 MB image. **fly.toml:** added `CLIENT_IP_HEADER`.
- **Cold start:** the first boot took several minutes before the server listened; a later start was healthy in about 5 seconds. Not investigated further.
- A deploy of a stopped machine leaves it stopped ("machine was in a non-started state prior to the update"); start it with `flyctl machine start <id> --app opencivic-ng`.

## What you need first (the team lead does these)
- A Fly.io account and `flyctl` installed on your machine ([install guide](https://fly.io/docs/flyctl/install/)). Fly may ask for a payment method; that is entered by you on Fly's site, never by a tool. [TO BE CONFIRMED: plan and cost; not estimated here.]
- The values for `.env` on hand (N-ATLaS key and current gateway URL, fallback keys). They go to Fly as **secrets** (step 4), never into `fly.toml`, the repo, chat or logs.
- Decide the region (step 2).

## 1. Log in
```sh
fly auth login
```

## 2. Create the app without deploying
Run from the repository root. Pick an app name and a region.
```sh
fly platform regions                 # list regions; pick the nearest to users
fly launch --no-deploy --name <app-name> --region <region> --dockerfile Dockerfile
```
When `fly launch` offers to set up a database, Redis or similar, say no. If it offers to overwrite or generate a `fly.toml`, use the one in step 3.

## 3. `fly.toml` (keep it out of git unless the team wants it in; it holds no secrets)
```toml
app = "<app-name>"
primary_region = "<region>"

[build]
  dockerfile = "Dockerfile"

[env]
  # Not secrets. HOST, PORT and DATA_DIR are already set by the image: do not set them here or in secrets.
  MODEL_MODE = "auto"
  TRUST_PROXY = "true"      # Fly's proxy forwards the client address; rate limits then count per user
  CLAIM_CHECK = "off"       # final default, docs/DECISIONS.md D-032
  TRANSLATE_MODE = "off"

[http_service]
  internal_port = 8787
  force_https = true        # the microphone only works on HTTPS pages
  auto_stop_machines = "off"   # one machine, always on: the licence-cap counter and rate limits live in memory
  auto_start_machines = false
  min_machines_running = 1

  [[http_service.checks]]
    method = "GET"
    path = "/api/health"
    interval = "30s"
    timeout = "5s"
    grace_period = "20s"

[mounts]
  source = "opencivic_var"
  destination = "/app/var"
```
Why these settings:
- **One machine only.** The licence-cap counter (`var/cap.json`) and the rate limits live in one process. Two machines would each count separately and could exceed the N-ATLaS limit of 1,000 active users per 30 days. Never scale above 1 (step 7).
- **`auto_stop_machines = "off"`**: Fly's default is off; stated here so nobody turns it on. Auto-stop would stop the machine when idle and restart it on a request.
- **The mount** keeps the cap counter and consented problem reports across restarts and deploys. Reports are deleted after 30 days.

## 4. Create the volume and set secrets
```sh
fly volumes create opencivic_var --region <region> --size 1
```
The volume must be in the same region as the machine, and one volume goes with one machine.

Set only the settings the app needs, by name. Type or paste each value yourself; do not echo it, and do not put it in a file in the repo. The names are in `.env.example`.
```sh
fly secrets set \
  OPENATLAS_API_KEY=... OPENATLAS_BASE_URL=... \
  SESSION_HASH_SECRET=<long random value> \
  FALLBACK_PROVIDER=gemini FALLBACK_API_KEY=... OPENROUTER_API_KEY=...
```
(Use the exact variable names from `.env.example`; the fallback names above are examples.)
- **Do not** run `fly secrets import` with the whole local `.env`. It would also set `HOST`, `PORT`, `DATA_DIR` and any local test settings, and a value set as a secret overrides the image's own. `HOST=127.0.0.1` would make the server unreachable.
- **Never set** `TUNNEL_ACCESS_TOKEN` (the image forces it off) or `MODEL_MODE=mock`.
- **CHECK:** whether `fly secrets set` restarts the machine by itself (it normally stages and deploys the change). Read the command's own output.
- `SESSION_HASH_SECRET` is required: without it the licence-cap count restarts on every restart.

## 5. Deploy (when you decide to)
```sh
fly deploy
```
This builds the image on Fly's builder, so it is also the first real test of the `Dockerfile` (it has not been built anywhere yet: Docker is not installed on the development machine).

## 6. Check it works
1. `fly status` shows one machine, started, checks passing. `fly logs` shows the server start and no stack traces.
2. `https://<app-name>.fly.dev/api/health`: `ok`, library version `4d5ab7b01f17`, 458 passages, `providers` listing N-ATLaS and the fallbacks you set.
3. **Volume writable (CHECK).** The container runs as the non-root user `node`; Fly volumes may be mounted owned by root. Run:
   ```sh
   fly ssh console -C "sh -c 'ls -ld /app/var && touch /app/var/.w && rm /app/var/.w && echo writable'"
   ```
   If it fails, the cap counter and reports cannot be saved. The fix is a small `Dockerfile` change (start as root, `chown` the mount, then drop to `node`); tell the developer rather than working around it.
4. Ask a question the way `docs/DEPLOYMENT.md` section 4, step 3 does (this counts as one user against the licence cap), with the N-ATLaS check: `"natlas":true` means N-ATLaS answered.
5. Open the web app over HTTPS and try the microphone.
6. **Rate limits per user (CHECK):** from two different networks, confirm each is limited separately. If everyone shares one limit, `TRUST_PROXY` is not seeing the client address.
7. Run the claim and safety spot checks you care about, then keep the licence-cap counter in mind: every distinct browser ID counts.

## 7. Day-to-day
- **N-ATLaS tunnel URL changed:** `fly secrets set OPENATLAS_BASE_URL=<new URL>`, then repeat check 4 above. Never paste the URL into chat, issues or commits.
- **New app version or source library:** pull the new commit and `fly deploy`. The library is baked into the image; check `library.version` in `/api/health` afterwards.
- **Logs:** `fly logs`. They record method, path, status and timing, never questions, bodies or IP addresses.
- **Keep it at one machine:** `fly scale count 1`. Do not add machines or regions.
- **Reviewing problem reports:** `fly ssh console`, then `node src/server/review-cli.ts list` (see `docs/HUMAN_OVERSIGHT.md`).
- **Stop it** (for example after the hackathon): `fly scale count 0`, or `fly apps destroy <app-name>`, which also deletes the volume and the reports on it.

## 8. Before the public sees it
- The privacy notice (`docs/PRIVACY.md` and the in-app text) must name the host: [TO BE CONFIRMED: Fly.io, region <region>, as the place where the service and consented reports are stored].
- N-ATLaS terms: non-commercial use, 1,000 active users per 30 days, "Powered by Awarri" on N-ATLaS output (already in the app).
- The N-ATLaS gateway is temporary, so a stable URL is needed before real use; until then the fallbacks answer, labelled with their own names.
- The conditions in `docs/submission/SAFETY_AND_LIMITATIONS.md` section 5 (reviewers named, complaints channel, native-speaker review) apply before any public testing.
