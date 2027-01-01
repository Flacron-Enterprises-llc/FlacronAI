#!/usr/bin/env bash
# IBM Cloud catalog broker secret for FlacronAI. Prints key names and lengths only, never values.
#
# The production ECS task definition (flacronai-backend) already maps every IBM_* variable from
# flacronai/production/ibm (JSON keys), and deploy-backend.yml keeps those references on every deploy.
#
#   create   : creates flacronai/<env>/ibm with random broker credentials + link secret and empty Partner Center
#              ids. Does nothing if the secret exists (production's exists since 2026-11-10 with this layout).
#   set-ids  : stores IBM_SERVICE_ID and IBM_FREE_PLAN_ID (and IBM_STARTER_PLAN_ID if set) from env vars, keeping the
#              credentials. Then redeploy the backend so the new task picks them up.
#   status   : prints each key as set/EMPTY with its length.
#   reveal-credentials-to-file <path> : writes the broker username/password to a local file (mode 600) for pasting
#              into Partner Center → Brokers. Delete the file afterwards. Never commit it.
#
#   AWS_PROFILE=flacron-cloudadmin bash scripts/ibm/create-broker-secret.sh status
#   IBM_SERVICE_ID=... IBM_FREE_PLAN_ID=... AWS_PROFILE=flacron-cloudadmin bash scripts/ibm/create-broker-secret.sh set-ids
set -euo pipefail
mode="${1:?create|set-ids|status|reveal-credentials-to-file}"
envname="${ENV_NAME:-production}"
name="flacronai/${envname}/ibm"
region="${AWS_REGION:-us-east-1}"

acct="$(aws sts get-caller-identity --query Account --output text)"
[ "$acct" = "482881544977" ] || { echo "wrong AWS account ($acct)"; exit 1; }

KEYS='["IBM_BROKER_USERNAME","IBM_BROKER_PASSWORD","IBM_LINK_SECRET","IBM_SERVICE_ID","IBM_FREE_PLAN_ID","IBM_STARTER_PLAN_ID","IBM_GLOBAL_CATALOG_ID","IBM_METERING_MEASURE_ID","IBM_METERING_API_KEY"]'
print_status() { python -c 'import json,sys;d=json.load(sys.stdin);[print(f"  {k}: {\"set\" if d[k] else \"EMPTY\"} (len {len(d[k])})") for k in sorted(d)]'; }

case "$mode" in
  create)
    if aws secretsmanager describe-secret --region "$region" --secret-id "$name" >/dev/null 2>&1; then
      echo "$name already exists; not touching it"; exit 0
    fi
    body="$(KEYS="$KEYS" python -c 'import json,os,secrets
d={k:"" for k in json.loads(os.environ["KEYS"])}
d["IBM_BROKER_USERNAME"]="fai-ibm-"+secrets.token_hex(4)
d["IBM_BROKER_PASSWORD"]=secrets.token_urlsafe(32)
d["IBM_LINK_SECRET"]=secrets.token_hex(32)
print(json.dumps(d))')"
    aws secretsmanager create-secret --region "$region" --name "$name" --tags Key=app,Value=flacronai \
      --secret-string "$body" --query Name --output text
    echo "$body" | print_status
    ;;
  set-ids)
    : "${IBM_SERVICE_ID:?}"; : "${IBM_FREE_PLAN_ID:?}"
    cur="$(aws secretsmanager get-secret-value --region "$region" --secret-id "$name" --query SecretString --output text)"
    new="$(CUR="$cur" python -c 'import json,os
d=json.loads(os.environ["CUR"])
for k in ("IBM_SERVICE_ID","IBM_FREE_PLAN_ID","IBM_STARTER_PLAN_ID"):
    v=os.environ.get(k,"").strip()
    if v: d[k]=v
print(json.dumps(d))')"
    aws secretsmanager put-secret-value --region "$region" --secret-id "$name" --secret-string "$new" --query Name --output text
    echo "$new" | print_status
    ;;
  status)
    aws secretsmanager get-secret-value --region "$region" --secret-id "$name" --query SecretString --output text | print_status
    ;;
  reveal-credentials-to-file)
    out="${2:?path}"
    umask 077
    aws secretsmanager get-secret-value --region "$region" --secret-id "$name" --query SecretString --output text \
      | python -c 'import json,sys;d=json.load(sys.stdin);print("username: "+d["IBM_BROKER_USERNAME"]);print("password: "+d["IBM_BROKER_PASSWORD"])' > "$out"
    echo "wrote broker credentials to $out (delete it after pasting into Partner Center)"
    ;;
  *) echo "unknown mode $mode"; exit 1 ;;
esac
