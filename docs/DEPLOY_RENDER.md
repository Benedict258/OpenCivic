# OpenCivic on a Render free web service

> Since 13 December 2026 the app also runs on Azure Container Apps (`docs/DEPLOY_AZURE.md`). This Render service is kept running as a backup until the team lead decides to shut it down.

The team lead deployed the app on Render (free web service, built from the public GitHub repository with the `Dockerfile`). Render replaced Fly.io (decision D-038); `docs/DEPLOY_FLY.md` is kept for the record only. The live address is deliberately not written in this repository. **A push to `main` redeploys the live service** (add `[skip render]` to a commit message to avoid that for documentation-only commits).

**Checked from outside on 8 December 2026:** `/api/health` returned `ok`, mode `auto`, library `4d5ab7b01f17` with 458 passages, three providers and speech input and output; one English and one Hausa question and the three fixed topics returned replies; the rate-limit check in section 4 passed. N-ATLaS did not write any answer (the gateway was down). The dashboard settings themselves were not inspected.

Facts about Render below follow its documentation as read on 8 December 2026: [free instances](https://render.com/docs/free), [web services](https://render.com/docs/web-services), [Docker](https://render.com/docs/docker), [deploys](https://render.com/docs/deploys), [environment variables](https://render.com/docs/configure-environment-variables), [health checks](https://render.com/docs/health-checks), [regions](https://render.com/docs/regions).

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
- **Keep-alive pings:** the documentation and acceptable use policy read do not mention them either way. Render's terms let it suspend or limit a service at its discretion.

## 2. Service settings
Language **Docker**, branch `main`, Dockerfile path `./Dockerfile`, root directory and Docker command empty, instance type **Free**, health check path `/api/health`. Hosting location (region): **Frankfurt** (confirmed by the owner, 11 December 2026).

## 3. Environment variables (by name)
Set one by one under Environment. Do not use "Import from .env": it would also set `HOST=127.0.0.1`, which makes the service unreachable.

| Name | Value |
|---|---|
| `PORT` | `10000` (Render's default) |
| `CLIENT_IP_HEADER` | `cf-connecting-ip` |
| `TRUST_PROXY` | `false` |
| `MODEL_MODE` | `auto` |
| `FALLBACK_PROVIDER` | `gemini` |
| `FALLBACK_MODEL` | `gemma-4-26b-a4b-it` |
| `FALLBACK2_PROVIDER` | `openrouter` |
| `FALLBACK2_MODEL` | `google/gemma-4-31b-it:free` |
| `OPENATLAS_API_KEY` | secret, dashboard only |
| `OPENATLAS_BASE_URL` | secret, dashboard only; changes with every new gateway tunnel |
| `FALLBACK_API_KEY` | secret, dashboard only |
| `OPENROUTER_API_KEY` | secret, dashboard only |
| `SESSION_HASH_SECRET` | secret, dashboard only |

Do not set `HOST` or `DATA_DIR` (the image sets them), `TUNNEL_ACCESS_TOKEN`, or `MODEL_MODE=mock`.

## 4. Rate limits and the visitor's address
Render's documentation does **not** name the header that carries the visitor's address. Observed on the live service on 8 December 2026 (it is served through Cloudflare):

| Sent by the visitor | Result |
|---|---|
| a different `X-Forwarded-For` each time | count kept going down: no bypass |
| a different `true-client-ip` each time | count kept going down: no bypass |
| any `cf-connecting-ip` | HTTP 403 from the edge: cannot be spoofed |

To repeat the check:
```sh
APP=https://<service-name>.onrender.com
for i in 1 2 3 4; do
  curl -s -D - -o /dev/null "$APP/api/health" -H "x-forwarded-for: 198.51.100.$i" | grep -i '^HTTP\|x-ratelimit-remaining'
done
```
The number must go down with each request. **Not checked:** that two visitors on different networks get separate counts. Open `/api/health` from two networks and compare `x-ratelimit-remaining`; a shared count means `CLIENT_IP_HEADER` is missing, and everyone shares the limits (20 questions a minute in total).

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
- Environment → edit `OPENATLAS_BASE_URL` → **Save and deploy**. This restarts the service with the new value. A plain restart is not enough: Render's documentation says a restart does not pick up changed variables.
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

## 7. Temporary storage and other open points
- Problem reports and the licence-cap count are lost on every restart, redeploy or spin-down. The free service has no shell, so there is currently **no way to read reports** on this host.
- The app's own licence-cap counter cannot be relied on here, because it restarts from zero. The N-ATLaS limit of 1,000 active users per 30 days still applies.
- Hosting location: **Frankfurt** (confirmed by the owner, 11 December 2026). How Render handles request data: governed by Render's own policies, not independently verified (`docs/PRIVACY.md`).
- The safety conditions (named reviewers, complaints channel, native-speaker review) still apply.

## Anonymous counters (optional)

To collect them set `COUNTERS=on`. To read them, also set `COUNTERS_EXPORT_TOKEN` in the Render dashboard (a random value of at least 24 characters; never put it in a file in the repository), then:

    curl -H "Authorization: Bearer $COUNTERS_EXPORT_TOKEN" https://<your service address>/api/counters/export

**Counts reset on every restart, spin-down and redeploy** on the free tier, so export before you redeploy and treat the numbers as partial.
