# FlacronAI Report Agent — IBM watsonx Orchestrate native-agent package

IBM Partner Center listing type **Agent → Native agent**, same route as the published Flacron AR AI Agent, the
FlacronLead Sales Agent (package passed validation) and the Flacron Intel pilot.

| Partner Center field | Value |
|---|---|
| Programmatic name | `flacronai-agent` (the broker's `/v2/catalog` service `name`; `IBM_SERVICE_NAME`, default in code) |
| Display name | FlacronAI Report Agent |
| Broker URL | `https://api.flacronai.com/ibm-broker` (HTTP Basic; credentials in AWS secret `flacronai/production/ibm`) |
| Documentation URL | https://flacronai.com/docs/ibm-watsonx-orchestrate |
| EULA | https://flacronai.com/eula |
| Tools OpenAPI (for developers) | https://api.flacronai.com/api/v1/orchestrate/openapi.json |

| Path | What |
|---|---|
| `product.yaml` | Product settings used by the two scripts (app id, offering, tags, links) |
| `agents/flacronai_agent.yaml` | Native agent: instructions, tools, starter prompts, related links |
| `connections/flacronai.yaml` | Per-member API-key connection (`x-api-key`, a FlacronAI API key from Settings > API Keys) |
| `tools/flacronai_tools.py` | 7 Python tools over `/api/v1` (Partner Center accepts only Python tools): 6 read-only, plus `generate_report`, which creates a report *draft* only after the user confirms |
| `evaluation.tsv` | Evaluation prompts uploaded with the agent |
| `icon.svg` | 96×96 icon built from `frontend/public/logo-mark.png` |
| `build-package.sh` | Imports into the Orchestrate instance, builds and finalizes `dist/flacronai_agent-1.0.0.zip` |
| `finalize_package.py` | Restores fields ADK 2.19.1 drops; `check` validates the zip offline |

API key access (server truth, `backend/config/tiers.js` + `requireApiAccess`): Professional, Agency and Enterprise
plans, or any plan once the user has linked an IBM Cloud instance (`/ibm/connect`). CRM tools need Agency+.

Build (needs an IBM Cloud API key for the account's watsonx Orchestrate instance; never commit or print it):

```
pip install ibm-watsonx-orchestrate==2.19.1 pyyaml
WXO_API_KEY=... WXO_URL=https://api.us-south.watson-orchestrate.cloud.ibm.com/instances/<id> bash integrations/ibm-orchestrate/build-package.sh
```

Not built yet: no watsonx Orchestrate API key is available in this environment.

After Partner Center shows the service and plan ids:
`IBM_SERVICE_ID=... IBM_FREE_PLAN_ID=... AWS_PROFILE=flacron-cloudadmin bash scripts/ibm/create-broker-secret.sh set-ids`,
then redeploy the backend (GitHub Actions → "Build and Push FlacronAI Backend" → Run workflow). `/ibm-broker` then
reports `{"configured":true}`.
