# FlacronAI Report Agent — IBM Cloud Partner Center (watsonx Orchestrate native agent)

Listing type **Agent → Native agent**. Partner Center programmatic name **`flacronai-agent`**, display name
**FlacronAI Report Agent**. Same shape as Flacron Intel (PR #49 in Flacron-Intel) and FlacronLead.

## Pieces

| Piece | Where | Live URL |
|---|---|---|
| OSB v2.12 broker (HTTP Basic) | `backend/routes/ibmBroker.js`, `backend/services/ibmAgentService.js` | `https://api.flacronai.com/ibm-broker` |
| Tools OpenAPI | `backend/routes/orchestrate.js` | `https://api.flacronai.com/api/v1/orchestrate/openapi.json` |
| Account link page (dashboard_url target) | `frontend/src/pages/IbmConnect.jsx`, `backend/routes/ibm.js` | `https://flacronai.com/ibm/connect` (noindex) |
| Public setup guide (Documentation URL) | `frontend/src/pages/IbmOrchestrateDocs.jsx` | `https://flacronai.com/docs/ibm-watsonx-orchestrate` |
| EULA (no billing terms) | `frontend/src/pages/Eula.jsx` | `https://flacronai.com/eula` |
| Agent package source | `integrations/ibm-orchestrate/` | built zip: `integrations/ibm-orchestrate/dist/flacronai_agent-1.0.0.zip` (not built yet) |
| Broker secret | AWS Secrets Manager `flacronai/production/ibm` (JSON), mapped into the `flacronai-backend` task definition; `deploy-backend.yml` re-adds any missing reference | — |
| Secret helper | `scripts/ibm/create-broker-secret.sh` (`status`, `set-ids`, `reveal-credentials-to-file`) | — |

## Broker behaviour

- `GET /ibm-broker` → 200 `{"ok":true,"name":"flacronai-osb-broker","configured":<bool>}` (no auth).
- `/ibm-broker/v2/*` without or with wrong Basic credentials → 401 (once credentials exist in the secret).
- Valid credentials but empty `IBM_SERVICE_ID` / plan ids → 503 `{"configured":false}`.
- Catalog: one service `flacronai-agent` (`IBM_SERVICE_NAME`, default in code), `metadata.displayName`
  "FlacronAI Report Agent", plans `free` (and `starter` only if `IBM_STARTER_PLAN_ID` is set).
- Provision is idempotent (201 new, 200 same, 409 conflicting), records `ibmInstances/{id}` in Firestore and returns a
  signed `dashboard_url` → `/ibm/connect`; deprovision marks it deprovisioned and keeps the customer's data.

## Owner steps in Partner Center (after this is deployed)

1. Product details: programmatic name `flacronai-agent`, display name "FlacronAI Report Agent" (name review).
2. Brokers: URL `https://api.flacronai.com/ibm-broker`; username/password via
   `AWS_PROFILE=flacron-cloudadmin bash scripts/ibm/create-broker-secret.sh reveal-credentials-to-file <local file>`
   (delete the file afterwards).
3. Pricing: Free plan → link the broker. Copy the service id and the free plan id, then
   `IBM_SERVICE_ID=... IBM_FREE_PLAN_ID=... AWS_PROFILE=flacron-cloudadmin bash scripts/ibm/create-broker-secret.sh set-ids`
   and re-run "Build and Push FlacronAI Backend" (workflow_dispatch). `/ibm-broker` then says `configured:true`.
4. Agent: build the package (`integrations/ibm-orchestrate/README.md`, needs a watsonx Orchestrate API key), upload
   `dist/flacronai_agent-1.0.0.zip`, give validation credentials (a QA FlacronAI account's API key with the
   `reports:read`, `reports:generate`, `reports:export`, `crm:read` scopes + service URL `https://api.flacronai.com`).
   The QA account needs Professional+ (Agency+ for the CRM tools) or an IBM-linked instance.

A paid IBM-billed plan (Starter, metering) needs an owner pricing decision and IBM metric approval; not part of this.

## Deploy evidence — 2027-01-01 (PR #54, merge `74cd3a4`)

- GitHub: PR checks green; "Build and Push FlacronAI Backend" (run 53072687386) and "Deploy FlacronAI (Azure + IBM)"
  (run 53072687367: frontend lint + tests, backend tests, image scan, Azure, IBM) all success.
- Amplify `d3vae9bcin1ywn` main job 65 for `74cd3a4`: SUCCEED.
- ECS `flacronai-backend-service`: task definition `flacronai-backend:23`, PRIMARY rollout COMPLETED, running 1/1; all nine
  `IBM_*` secret references present (from `flacronai/production/ibm`; the new workflow guard reported nothing missing).
- Live curl results:
  - `GET https://api.flacronai.com/health` → 200, `version` = `74cd3a4011d81851a021ee1913d1a3b0372df448`, platform aws
  - `GET /ibm-broker` → 200 `{"ok":true,"name":"flacronai-osb-broker","configured":false}`
  - `GET /ibm-broker/v2/catalog` without credentials → 401 + `WWW-Authenticate: Basic realm="flacronai-osb-broker"`; with
    wrong credentials → 401; `PUT /v2/service_instances/x` without credentials → 401
  - `GET /ibm-broker/v2/catalog` with the real broker credentials → 503 `{"configured":false}` (Partner Center ids still empty)
  - `GET /api/v1/orchestrate/openapi.json` → 200, 7 paths, server `https://api.flacronai.com/api/v1`, `x-api-key` scheme
  - `GET /api/v1/reports` with an invalid `x-api-key` → 401 `INVALID_API_KEY`
  - `https://flacronai.com/docs/ibm-watsonx-orchestrate`, `/docs`, `/eula`, `/status`, `/sitemap.xml` → 200; the sitemap
    lists the new page; the live bundle serves the `IbmOrchestrateDocs` chunk
- CloudWatch `/ecs/flacronai-backend`, first ~25 min after the deploy: no `[ibmBroker]`, fatal or unhandled errors. One
  express-rate-limit `trust proxy` ValidationError at startup; the previous task logged the same one, so it was already there.
- Not done (needs IBM access): agent package build (`WXO_API_KEY`), Partner Center steps above.
