"""FlacronAI tools for the watsonx Orchestrate catalog agent (Partner Center accepts only Python tools).

Each tool is a thin wrapper over the public FlacronAI API (https://api.flacronai.com/api/v1, documented at
/api/v1/orchestrate/openapi.json) called with the user's own API key from the per-member connection. The API
enforces plan, API key scopes, monthly report limits and per-user data isolation; never re-implement those rules
here. Six tools only read data; generate_report creates a report *draft* in the user's own account and the agent
instructions require the user's confirmation first. No tool approves, shares, sends or deletes anything.
"""
from typing import Optional

import requests
from ibm_watsonx_orchestrate.agent_builder.connections import ConnectionType
from ibm_watsonx_orchestrate.agent_builder.tools import tool
from ibm_watsonx_orchestrate.run import connections

APP_ID = "flacronai"
DEFAULT_BASE_URL = "https://api.flacronai.com"
API_PREFIX = "/api/v1"
CREDENTIALS = [{"app_id": APP_ID, "type": ConnectionType.API_KEY_AUTH}]
TIMEOUT_SECONDS = 30
MAX_ITEMS = 20
ERRORS = {
    401: "The FlacronAI API key is missing or invalid. Create one under Settings > API Keys in FlacronAI and update the connection.",
    402: "This action needs a FlacronAI plan or more allowance.",
    403: "The API key lacks the scope for this tool, or the FlacronAI plan does not include this feature.",
    404: "Not found in this FlacronAI account.",
    409: "FlacronAI is already working on this request. Wait a moment and try again.",
    429: "The monthly report limit is reached or too many requests were sent. Wait, or upgrade the FlacronAI plan.",
}


def _quote(value: str) -> str:
    return requests.utils.quote(str(value).strip(), safe="")


def _call(method: str, path: str, json_body: Optional[dict] = None, params: Optional[dict] = None) -> dict:
    creds = connections.api_key_auth(APP_ID)
    base = (getattr(creds, "url", None) or DEFAULT_BASE_URL).rstrip("/")
    response = requests.request(
        method,
        f"{base}{API_PREFIX}{path}",
        headers={"x-api-key": creds.api_key, "Accept": "application/json"},
        json=json_body,
        params={k: v for k, v in (params or {}).items() if v not in (None, "")},
        timeout=TIMEOUT_SECONDS,
    )
    if response.status_code >= 400:
        detail = ""
        try:
            body = response.json()
            detail = body.get("error") or body.get("message") or ""
        except ValueError:
            pass
        message = ERRORS.get(response.status_code, f"FlacronAI returned HTTP {response.status_code}.")
        return {"error": True, "status": response.status_code, "message": f"{message} {detail}".strip()}
    if not response.content:
        return {"ok": True}
    data = response.json()
    if isinstance(data, dict):
        for key in ("data", "clients", "claims"):
            if isinstance(data.get(key), list):
                data[key] = data[key][:MAX_ITEMS]
    return data


@tool(expected_credentials=CREDENTIALS)
def list_reports(limit: int = 10, page: int = 1, status: str = "", loss_type: str = "", claim_number: str = "") -> dict:
    """List the user's recent FlacronAI inspection reports, newest first.

    Args:
        limit (int): Number of reports to return, 1 to 20.
        page (int): Page number, starting at 1.
        status (str): Optional report status filter, for example "draft", "approved" or "finalized". Leave empty for all.
        loss_type (str): Optional loss type filter, for example "Water". Leave empty for all.
        claim_number (str): Optional claim number to find its reports. Leave empty for all.

    Returns:
        dict: Reports (id, claim number, insured, loss type, status, dates) with total and paging fields.
    """
    return _call(
        "GET",
        "/reports",
        params={
            "limit": max(1, min(limit, MAX_ITEMS)),
            "page": max(1, page),
            "status": status.strip() or None,
            "lossType": loss_type.strip() or None,
            "claimNumber": claim_number.strip() or None,
        },
    )


@tool(expected_credentials=CREDENTIALS)
def get_report(report_id: str) -> dict:
    """Read one FlacronAI report by its id, including its drafted sections.

    Args:
        report_id (str): Report id from list_reports or generate_report.

    Returns:
        dict: The report with its claim details, status and generated content. The content is a draft for
        professional review.
    """
    return _call("GET", f"/reports/{_quote(report_id)}")


@tool(expected_credentials=CREDENTIALS)
def get_report_status(report_id: str) -> dict:
    """Check whether a FlacronAI report draft has finished generating.

    Args:
        report_id (str): Report id returned by generate_report or list_reports.

    Returns:
        dict: Generation and photo-analysis progress for the report.
    """
    return _call("GET", f"/reports/{_quote(report_id)}/analysis-status")


@tool(expected_credentials=CREDENTIALS)
def generate_report(
    claim_number: str,
    insured_name: str,
    insured_email: str,
    property_address: str,
    loss_date: str,
    loss_type: str,
    loss_description: str = "",
    damages_observed: str = "",
    recommendations: str = "",
    insurance_company: str = "",
    policy_number: str = "",
    inspection_date: str = "",
    inspector_name: str = "",
) -> dict:
    """Create a new FlacronAI inspection report draft from claim details. Only call after the user confirms the details.

    Uses one report from the user's monthly FlacronAI allowance. Generation runs in the background: call
    get_report_status with the returned id until it is done. The result is a draft that a qualified
    professional must review and approve in FlacronAI.

    Args:
        claim_number (str): Insurance claim number.
        insured_name (str): Full name of the insured person.
        insured_email (str): Email address of the insured person.
        property_address (str): Full property address.
        loss_date (str): Date of loss, YYYY-MM-DD.
        loss_type (str): Type of loss, for example Water, Fire, Wind, Hail, Mold, Theft or Flood.
        loss_description (str): What happened, in the user's words.
        damages_observed (str): Damage the inspector observed.
        recommendations (str): Recommended repairs or next steps.
        insurance_company (str): Insurance company name.
        policy_number (str): Policy number.
        inspection_date (str): Inspection date, YYYY-MM-DD.
        inspector_name (str): Inspector name.

    Returns:
        dict: The new report id and its initial status, or an error (for example the monthly limit is reached).
    """
    body = {
        "claimNumber": claim_number,
        "insuredName": insured_name,
        "insuredEmail": insured_email,
        "propertyAddress": property_address,
        "lossDate": loss_date,
        "lossType": loss_type,
        "lossDescription": loss_description,
        "damagesObserved": damages_observed,
        "recommendations": recommendations,
        "insuranceCompany": insurance_company,
        "policyNumber": policy_number,
        "inspectionDate": inspection_date,
        "inspectorName": inspector_name,
    }
    return _call("POST", "/reports/generate", json_body={k: v.strip() for k, v in body.items() if v and v.strip()})


@tool(expected_credentials=CREDENTIALS)
def export_report(report_id: str, export_format: str = "pdf", include_images: bool = True) -> dict:
    """Get a short-lived download link for a FlacronAI report as PDF, DOCX or HTML.

    Args:
        report_id (str): Report id from list_reports.
        export_format (str): "pdf", "docx" or "html". DOCX and HTML need a plan that includes them.
        include_images (bool): Include the report's photos.

    Returns:
        dict: downloadUrl, expiresAt, format and filename.
    """
    fmt = export_format.strip().lower() if export_format.strip().lower() in ("pdf", "docx", "html") else "pdf"
    return _call("POST", f"/reports/{_quote(report_id)}/export", json_body={"format": fmt, "includeImages": bool(include_images)})


@tool(expected_credentials=CREDENTIALS)
def list_clients(search: str = "", limit: int = 10, page: int = 1) -> dict:
    """List the user's FlacronAI CRM clients (Agency plan and above).

    Args:
        search (str): Optional text to match client names, emails or companies.
        limit (int): Number of clients to return, 1 to 20.
        page (int): Page number, starting at 1.

    Returns:
        dict: Clients with their contact fields, plus paging fields.
    """
    return _call("GET", "/crm/clients", params={"search": search.strip() or None, "limit": max(1, min(limit, MAX_ITEMS)), "page": max(1, page)})


@tool(expected_credentials=CREDENTIALS)
def list_claims(status: str = "", search: str = "", limit: int = 10, page: int = 1) -> dict:
    """List the user's FlacronAI CRM claims (Agency plan and above).

    Args:
        status (str): Optional status: open, in-progress, pending-review or closed. Leave empty for all.
        search (str): Optional text to match claim numbers, addresses or descriptions.
        limit (int): Number of claims to return, 1 to 20.
        page (int): Page number, starting at 1.

    Returns:
        dict: Claims with loss type, claim number, status, dates and linked client, plus paging fields.
    """
    return _call(
        "GET",
        "/crm/claims",
        params={"status": status.strip() or None, "search": search.strip() or None, "limit": max(1, min(limit, MAX_ITEMS)), "page": max(1, page)},
    )
