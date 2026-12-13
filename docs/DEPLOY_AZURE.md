# OpenCivic on Azure Container Apps

Since 13 December 2026 the app also runs on Microsoft Azure, on the team lead's "Azure for Students" subscription. The Render service (`docs/DEPLOY_RENDER.md`) is kept running as a backup until the team lead decides to shut it down. As with Render, the live address is not written in this repository.

## 1. What runs where

| Item | Value |
|---|---|
| Service | Azure Container Apps, consumption plan (the environment was created as an "express" environment, which Azure bills at the consumption rates) |
| Region | South Africa North (`southafricanorth`). The subscription's policy allows only Switzerland North, Spain Central, Germany West Central, South Africa North and Italy North |
| Resource group | `opencivic-rg` |
| Environment / app | `opencivic-env` / `opencivic` |
| Image registry | Azure Container Registry `opencivicacr`, Basic tier, repository `opencivic`, tagged with the short commit hash |
| Size | 0.25 vCPU, 0.5 GiB memory, 1 to 2 replicas (`min-replicas 1`, so there is no cold start) |
| Port | 8787 (`PORT=8787`), external HTTPS ingress |
| Logs | No Log Analytics workspace (express environments do not support one) |

The image is the one the `Dockerfile` describes. ACR Tasks (`az acr build`) are not permitted on this subscription, so the first image was assembled on the team's build machine from the same files and pushed to the registry; later images are built by GitHub Actions with `docker build` (section 4). The registry admin account is on, because express environments do not support pulling with a managed identity; the app holds its password as a secret.

## 2. Settings

Plain values: `PORT=8787`, `MODEL_MODE=auto`, `FALLBACK_PROVIDER=gemini`, `FALLBACK_MODEL=gemma-4-26b-a4b-it`, `FALLBACK2_PROVIDER=openrouter`, `FALLBACK2_MODEL=google/gemma-4-31b-it:free`, `TRUST_PROXY=1`. `CLIENT_IP_HEADER` is not set.

Secrets (Container Apps secrets, referenced with `secretref:`): `session-hash-secret` → `SESSION_HASH_SECRET` (a new random value, not the Render one) and `openatlas-base-url` → `OPENATLAS_BASE_URL`. The keys `OPENATLAS_API_KEY`, `FALLBACK_API_KEY` and `OPENROUTER_API_KEY` are entered by the team lead (Azure portal → Container App `opencivic` → Settings → Secrets, then Containers → Environment variables, "Reference a secret"). Render's API returns variable names only, so the values could not be copied across.

When the N-ATLaS gateway address changes, update the `openatlas-base-url` secret and restart the revision.

**Client address.** Checked on 13 December 2026 with a test container: the ingress keeps any `X-Forwarded-For` the visitor sends and appends the real address as the last entry, through one proxy hop. `TRUST_PROXY=true` would take the first (visitor-set) entry, so `TRUST_PROXY` now also accepts a hop count; `1` makes the rate limits key on the address the ingress appended (`tests/client-ip.test.ts`).

## 3. Checked on 13 December 2026

`/api/health` 200 (library `4d5ab7b01f17`, 458 passages); `/`, `/app`, `/app/words`, `/.well-known/assetlinks.json` and `/manifest.webmanifest` 200; `POST /api/ask` (English) 200. The first GitHub Actions deploy (commit `c1c857d`) succeeded and passed its health check. With no model keys set yet, the answer was `retrieval_only` (official passages, no written answer). Answers written by a model, and voice, are not yet checked on Azure.

## 4. Deploys

`.github/workflows/deploy-azure.yml` builds the image, pushes it to `opencivicacr`, updates the container app and waits for `/api/health`, on every push to `main` that changes more than `docs/`, `android/` or Markdown files. `[skip azure]` in a commit message skips it; it can also be started by hand (workflow_dispatch). Sign-in is OpenID Connect: app registration `opencivic-github-deploy` with federated credentials for the main branch (GitHub sends this repository's subject in its ID form, `repo:Benedict258@169953461/OpenCivic@1482353629:ref:refs/heads/main`; a credential for `repo:Benedict258/OpenCivic:ref:refs/heads/main` also exists) and the Contributor role on `opencivic-rg` only. GitHub secrets: `AZURE_CLIENT_ID`, `AZURE_TENANT_ID`, `AZURE_SUBSCRIPTION_ID`.

## 5. Cost (estimate)

At Azure's published consumption list rates (vCPU $0.000024 a second active and $0.000003 idle, memory $0.000003 per GiB-second, after the monthly free grant of 180,000 vCPU-seconds and 360,000 GiB-seconds), one always-on 0.25 vCPU / 0.5 GiB replica comes to about $4 a month when mostly idle and at most about $14 a month if busy all the time. The Basic registry adds about $5 a month. Roughly $9 to $19 a month in total, so the $100 credit lasts several months. Rates in South Africa North may differ slightly; check Cost Management in the portal. After Demo Day, `min-replicas 0` lowers the compute cost further (the first request after an idle period then waits for a start).

## 6. Limits

- `var/` (licence-cap counter, problem reports) is on the container's own disk and is lost on every restart or new revision, as on Render.
- With two replicas, the rate limits and the cap counter are per replica.
