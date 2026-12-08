# Deploying OpenCivic on a Render free web service (runbook, DRAFT)

**Nothing has been created or deployed on Render.** The team lead does the dashboard steps. Render replaces Fly.io (decision D-038); `docs/DEPLOY_FLY.md` is kept for the record only.

Facts about Render below follow its documentation as read on 8 December 2026: [free instances](https://render.com/docs/free), [web services](https://render.com/docs/web-services), [Docker](https://render.com/docs/docker), [deploys](https://render.com/docs/deploys), [environment variables](https://render.com/docs/configure-environment-variables), [health checks](https://render.com/docs/health-checks), [regions](https://render.com/docs/regions). Dashboard labels can change; follow the dashboard if it differs.

## 1. What the free service gives, and its limits

| Item | What Render's docs say |
|---|---|
| Size | 512 MB RAM, 0.1 CPU |
| Hours | 750 free instance hours per workspace per calendar month; when they run out, free services are suspended until the next month |
| Idle | Spins down after 15 minutes without inbound traffic; the next request starts it again, which takes about one minute |
| Disk | Temporary: files are lost on every redeploy, restart or spin-down. No persistent disk on free |
| Restarts | Render may restart a free service at any time |
| Traffic | Outbound bandwidth and build minutes are limited (amounts are on the account's billing page). A service that itself sends an unusually high volume of public traffic may be suspended |
| Regions | Oregon, Ohio, Virginia, Frankfurt, Singapore. None in Africa. The region cannot be changed later |

- One service running all month fits within 750 hours. Any other free service in the same workspace uses the same hours.
- **Card:** the docs do not say a card is needed to create a free service. This is not confirmed. If the dashboard asks for one, stop.
- **Keep-alive pings:** the docs and acceptable use policy read do not mention them either way. Render's terms let it suspend or limit a service at its discretion.

## 2. Create the web service
1. Sign in to the Render dashboard.
2. **New → Web Service**.
3. Source: **Public Git Repository**, `https://github.com/Benedict258/OpenCivic`. With this option Render does not deploy on new commits; you deploy by hand.
4. Settings:

| Field | Value |
|---|---|
| Name | your choice; it becomes `https://<name>.onrender.com` |
| Language | **Docker** |
| Branch | `main` |
| Region | Frankfurt (suggested; hosting location TO BE CONFIRMED) |
| Root Directory | leave empty |
| Dockerfile Path | `./Dockerfile` |
| Docker Command | leave empty |
| Instance type | **Free** |
| Health Check Path | `/api/health` (also under Settings → Health Checks) |

## 3. Environment variables
Add them **one by one** (Environment → Add variable). **Do not use "Import from .env"**: it would also set `HOST=127.0.0.1`, which makes the service unreachable.

**Plain settings: type these values**

| Name | Value |
|---|---|
| `PORT` | `10000` |
| `CLIENT_IP_HEADER` | `cf-connecting-ip` |
| `TRUST_PROXY` | `false` |
| `MODEL_MODE` | `auto` |
| `FALLBACK_PROVIDER` | `gemini` |
| `FALLBACK_MODEL` | `gemma-4-26b-a4b-it` |
| `FALLBACK2_PROVIDER` | `openrouter` |
| `FALLBACK2_MODEL` | `google/gemma-4-31b-it:free` |

**Secrets: copy each from your local `.env` into the dashboard only.** Never put them in a file in the repository, a commit or a chat.

| Name | Where the value comes from |
|---|---|
| `OPENATLAS_API_KEY` | `.env` |
| `OPENATLAS_BASE_URL` | the current gateway address (it changes with every new tunnel) |
| `FALLBACK_API_KEY` | `.env` (Gemini API key) |
| `OPENROUTER_API_KEY` | `.env` |
| `SESSION_HASH_SECRET` | `.env` |

Do not set `HOST` or `DATA_DIR` (the image sets them), `TUNNEL_ACCESS_TOKEN`, or `MODEL_MODE=mock`. Everything else keeps its default.

## 4. First deploy and checks
Click **Create Web Service** (or **Manual Deploy** later). The image has built on Fly.io but has not been built on Render; read the build and runtime logs.

Run in Git Bash:
```sh
APP=https://<name>.onrender.com
curl -s "$APP/api/health"; echo
```
Expect `"ok":true`, library `4d5ab7b01f17`, 458 passages, and `providers` listing `openatlas` and the fallbacks.

### Required: check that rate limits cannot be dodged
Render's documentation does **not** say which header carries the visitor's address. `cf-connecting-ip` is the header Cloudflare documents setting itself; that Render's proxy passes it on, and replaces any value a visitor sends, is **not confirmed**. Check it on the live service:
```sh
for i in 1 2 3 4; do
  curl -s -D - -o /dev/null "$APP/api/health" -H "cf-connecting-ip: 203.0.113.$i" -H "x-forwarded-for: 198.51.100.$i" -H "true-client-ip: 192.0.2.$i" \
    | grep -i '^HTTP\|x-ratelimit-remaining'
done
```
- **Pass:** the remaining number goes down with each request, or the requests are rejected outright.
- **Fail:** the number stays at 59. A visitor can then pick their own address: remove `CLIENT_IP_HEADER`, keep `TRUST_PROXY=false`, deploy, and tell the developer.

Then open `$APP/api/health` from two different networks (for example Wi-Fi and mobile data) and look at `x-ratelimit-remaining` in the browser's network tools. Each should have its own count. If they share one, the header is not arriving: everyone then shares the limits (20 questions a minute in total). That is safe against dodging but tighter for users.

## 5. Keep-alive pinger
The service sleeps after 15 minutes without traffic. A free pinger such as [cron-job.org](https://cron-job.org) (free, with failure emails; whether it asks for a card was not stated on the pages read) can keep it awake:
1. Create an account and a new cronjob.
2. URL: `https://<name>.onrender.com/api/health`, method GET, **every 10 minutes**.
3. No headers, body or credentials.
4. Turn on the failure and "disabled" email notifications.

Call **only** `/api/health`: it uses no model and does not count against the N-ATLaS licence cap. cron-job.org gives up after 30 seconds and disables a job after more than 25 failures in a row, so a ping that finds the service asleep may be reported as failed while still waking it.

## 6. Demo-day checklist
**1. Start the N-ATLaS gateway on Kaggle** [notebook name TO BE CONFIRMED]
- Start a GPU session, run all cells including the tunnel cell, and copy the new address. Keep the session running for the whole demo.

**2. Update the address on Render**
- Environment → edit `OPENATLAS_BASE_URL` → **Save and deploy**. "Save only" does not apply it, and a plain restart does not either.
- Update `OPENATLAS_BASE_URL` in the local `.env` too.

**3. Wait for the deploy to show as live, then check health**
```sh
APP=https://<name>.onrender.com
curl -s "$APP/api/health"; echo
```
Health does not test the gateway; the next step does.

**4. One question per language** (each browser ID counts once against the licence cap)
```sh
ask() { curl -s "$APP/api/ask" -H "content-type: application/json" -H "x-oc-session: demo-check-session-0001" --data-binary @-; echo; }
ask <<'JSON'
{"question": "What if my PVC is lost or damaged?", "language": "en", "detail": "simple"}
JSON
ask <<'JSON'
{"question": "Menene zan yi idan katin zaɓena (PVC) ya ɓace ko ya lalace?", "language": "ha", "detail": "simple"}
JSON
ask <<'JSON'
{"question": "Ki ni mo gbodọ̀ ṣe ti PVC mi ba sọnu tabi baje?", "language": "yo", "detail": "simple"}
JSON
ask <<'JSON'
{"question": "Gịnị ka m ga-eme ma ọ bụrụ na PVC m efuo ma ọ bụ mebie?", "language": "ig", "detail": "simple"}
JSON
```
Look for `"status":"answered"` and `"natlas":true`. `fallback_model` or `retrieval_only` means N-ATLaS did not write it: check the gateway and the service logs.

**5. Three fixed topics**
```sh
for q in "What time do polling units open and close?" "How do I find my polling unit?" "How do I transfer my registration to a new location?"; do
  printf '{"question": "%s", "language": "en", "detail": "simple"}' "$q" | ask
done
```
Each returns `"reason":"contested"` with citations.

**6. Afterwards**
- Disable the pinger job, and suspend the service in its Settings if it should not stay public.
- Stop the Kaggle session.

## 7. Before the public sees it
- Hosting location and how Render handles request data: **TO BE CONFIRMED** (`docs/PRIVACY.md`).
- Storage is temporary: problem reports and the licence-cap count are lost on restart, redeploy or spin-down. Read any reports before they are lost; the free service has no shell, so there is currently **no way to read them** on this host.
- The app's own licence-cap counter cannot be relied on here, because it restarts from zero. The N-ATLaS limit of 1,000 active users per 30 days still applies.
- The conditions in `docs/DEPLOYMENT.md` and the safety conditions (named reviewers, complaints channel, native-speaker review) still apply.
