"""routers/schemes.py

Endpoints for scheme matching, EMI schedules,
and DigiLocker sandbox OAuth verification.
Wraps engine/finance.py (Engine 2).
"""

import base64
import datetime
import hashlib
import json
import os
from fastapi import APIRouter, HTTPException
import httpx
from pydantic import BaseModel, Field

from engine.finance import (
    AFFIRMATIVE_SCHEMES,
    Applicant,
    SchemeTier,
    generate_emi_schedule,
    get_scheme_offer_by_code,
    match_schemes,
    resolve_scheme_code,
)
from engine.document_readiness import (
    DeclaredIdentity,
    DocumentSubmission,
    DocumentType,
    check_readiness,
    resolve_document_type,
)

router = APIRouter(prefix="/api/schemes", tags=["scheme-matching"])

# Sandbox Configuration
PARTNER_ID = os.getenv("DIGILOCKER_PARTNER_ID", "MNRNJVXE")
CLIENT_SECRET = os.getenv("DIGILOCKER_CLIENT_SECRET", "4ea7f92b2aaa68726457")
REDIRECT_URI = os.getenv(
    "DIGILOCKER_REDIRECT_URI", "http://localhost:3000/scheme-matcher"
)

def _get_digilocker_endpoints() -> dict[str, str | None]:
  """
  Resolves DigiLocker API endpoints based on DIGILOCKER_MODE.
  Allows frictionless switching between the local standalone Mock Microservice
  (port 8005) and the real MeriPehchaan government sandbox.
  """
  mode = os.getenv("DIGILOCKER_MODE", "mock").strip().lower()
  if mode == "sandbox":
    return {
        "mode": "sandbox",
        "auth_url": os.getenv(
            "DIGILOCKER_AUTH_URL",
            "https://dev-meripehchaan.dl6.in/public/oauth2/1/authorize",
        ),
        "token_url": os.getenv(
            "DIGILOCKER_TOKEN_URL",
            "https://dev-meripehchaan.dl6.in/public/oauth2/1/token",
        ),
        "user_url": os.getenv(
            "DIGILOCKER_USER_URL",
            "https://dev-meripehchaan.dl6.in/public/oauth2/1/user",
        ),
        "issued_url": os.getenv(
            "DIGILOCKER_ISSUED_URL",
            "https://dev-meripehchaan.dl6.in/public/oauth2/1/files/issued",
        ),
        "mock_base_url": None,
    }
  else:
    mock_base = os.getenv("DIGILOCKER_MOCK_BASE_URL", "http://localhost:8005").rstrip("/")
    return {
        "mode": "mock",
        "auth_url": f"{mock_base}/public/oauth2/1/authorize",
        "token_url": f"{mock_base}/public/oauth2/1/token",
        "user_url": f"{mock_base}/public/oauth2/1/user",
        "issued_url": f"{mock_base}/public/oauth2/1/files/issued",
        "mock_base_url": mock_base,
    }


# --- Schemas ---


class ApplicantRequest(BaseModel):
  available_margin: float = Field(
      ..., gt=0, description="Applicant's available margin capital in INR"
  )
  is_women_entrepreneur: bool = False
  is_sc_st: bool = False
  is_greenfield: bool = True
  annual_family_income: float | None = Field(
      None, description="Required only for NSFDC / MMYSY eligibility check"
  )
  is_rural: bool = True
  trade_category: str = "tailor"
  state: str = "CG"
  language: str = "hi"  # "en", "hi", "mr", "ta"


class SchemeOfferResponse(BaseModel):
  scheme_code: str
  scheme_name: str
  project_cost: float
  loan_amount: float
  margin_required: float
  effective_interest_rate: float
  tenure_years: int
  moratorium_months: int
  is_affirmative_scheme: bool
  rebates_applied: list[str]
  subsidy_text: str | None = None
  portal_link: str | None = None
  official_source: str | None = None
  eligibility_criteria: list[str] = Field(default_factory=list)
  required_documents: list[str] = Field(default_factory=list)


class EmiScheduleResponse(BaseModel):
  scheme_code: str
  principal: float
  annual_interest_rate: float
  moratorium_quarters: int
  repayment_quarters: int
  quarterly_emi: float
  total_repayment: float
  rural_metrics: dict | None = None
  subsidy_text: str | None = None
  portal_link: str | None = None
  official_source: str | None = None
  eligibility_criteria: list[str] = Field(default_factory=list)
  required_documents: list[str] = Field(default_factory=list)


class DigiLockerTokenRequest(BaseModel):
  code: str = "sandbox-demo"
  code_verifier: str = "mock_verifier"
  persona_id: str | None = None
  selected_doctypes: list[str] | None = None


class DocumentSubmissionRequest(BaseModel):
  document_type: str
  image_base64: str | None = None
  digilocker_fetched: bool = False
  manual_name: str | None = None
  manual_id_number: str | None = None


class DocumentReadinessRequest(BaseModel):
  scheme_code: str
  applicant_full_name: str
  applicant_date_of_birth: str
  is_sc_st: bool = False
  # Pass straight through from verify_and_sync_digilocker's "verified_documents"
  # dict — e.g. {"aadhaar": true, "pan": true, "caste_certificate": false, ...}.
  # Anything True here is treated as pre-verified (OCR skipped), same as a
  # DocumentSubmission with digilocker_fetched=True.
  digilocker_verified_documents: dict[str, bool] = Field(default_factory=dict)
  # Any additional documents the applicant uploaded manually (e.g. bank
  # passbook photo, business plan) that DigiLocker doesn't carry.
  submitted_documents: list[DocumentSubmissionRequest] = Field(default_factory=list)


class DocumentReadinessResponse(BaseModel):
  is_ready: bool
  required_documents: list[str]
  missing_documents: list[str]
  ocr_mismatch_count: int
  ocr_mismatch_details: list[dict]
  sourced_from_digilocker: list[str]
  extracted_documents: list[dict] = Field(default_factory=list)


# DigiLocker's verified_documents keys (see verify_and_sync_digilocker) ->
# the engine's DocumentType. Keep this in sync if either side's naming
# changes. "udyam_registration" has no corresponding DocumentType yet since
# no current scheme requires it — add one if that changes.
_DIGILOCKER_KEY_TO_DOCUMENT_TYPE: dict[str, DocumentType] = {
    "aadhaar": DocumentType.AADHAAR,
    "pan": DocumentType.PAN,
    "caste_certificate": DocumentType.CASTE_CERTIFICATE,
    "income_certificate": DocumentType.INCOME_CERTIFICATE,
}


# --- Helpers ---


def _generate_pkce() -> tuple[str, str]:
  verifier = (
      base64.urlsafe_b64encode(os.urandom(32)).decode("utf-8").rstrip("=")
  )
  digest = hashlib.sha256(verifier.encode("utf-8")).digest()
  challenge = base64.urlsafe_b64encode(digest).decode("utf-8").rstrip("=")
  return verifier, challenge


def _normalize_digilocker_dob(raw_dob: str | None) -> str | None:
  """
  DigiLocker's /oauth2/1/user returns dob as plain digits, DDMMYYYY
  (e.g. "31121970"). Not currently consumed by any comparison logic in
  engine/document_readiness.py (DeclaredIdentity.date_of_birth is stored
  but unused today), but normalizing at the source means if/when DOB
  cross-checking is ever added, it won't silently break on format
  mismatch. Returns ISO "YYYY-MM-DD", or the original string unchanged
  if it doesn't match the expected 8-digit pattern (fail safe, not silent
  — the raw value is preserved rather than dropped or guessed at).
  """
  if raw_dob and len(raw_dob) == 8 and raw_dob.isdigit():
    dd, mm, yyyy = raw_dob[:2], raw_dob[2:4], raw_dob[4:]
    return f"{yyyy}-{mm}-{dd}"
  return raw_dob


# --- DigiLocker Sandbox & Microservice Endpoints ---


@router.get("/digilocker/status")
async def get_digilocker_status():
  """
  Reports the current status of DigiLocker integration.
  Returns whether it is operating in 'mock' mode (standalone microservice)
  or 'sandbox' mode (official MeriPehchaan staging).
  """
  endpoints = _get_digilocker_endpoints()
  is_mock = endpoints["mode"] == "mock"

  return {
      "status": "ok",
      "mode": endpoints["mode"],
      "mock_mode": is_mock,
      "service_available": True,
      "base_url": endpoints.get("mock_base_url"),
  }


@router.get("/digilocker/personas")
async def get_digilocker_personas():
  """
  Returns the catalog of realistic mock citizen personas for hackathon demonstrations.
  Reads from services/mock_digilocker/personas.json.
  """
  local_personas_path = os.path.join(
      os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))),
      "services", "mock_digilocker", "personas.json"
  )
  if os.path.exists(local_personas_path):
    with open(local_personas_path, "r", encoding="utf-8") as f:
      return json.load(f)

  return {"personas": []}


@router.get("/digilocker/authorize")
async def get_digilocker_auth_url(state: str = "sahay_state_123"):
  """Step 1: Returns authorization URL with generated PKCE challenge."""
  endpoints = _get_digilocker_endpoints()
  verifier, challenge = _generate_pkce()
  params = {
      "client_id": PARTNER_ID,
      "response_type": "code",
      "redirect_uri": REDIRECT_URI,
      "state": state,
      "Code_challenge": challenge,
      "Code_challenge_method": "S256",
  }
  query_str = "&".join(f"{k}={v}" for k, v in params.items())
  return {
      "auth_url": f"{endpoints['auth_url']}?{query_str}",
      "code_verifier": verifier,
      "mode": endpoints["mode"],
  }


@router.post("/digilocker/verify-and-sync")
async def verify_and_sync_digilocker(body: DigiLockerTokenRequest):
  """
  Exchanges code for access token, then queries User Details and Issued Documents
  to auto-construct an Applicant profile and document checklist.

  If DIGILOCKER_MODE=mock:
    Loads pre-verified persona government documents from mock service catalog.
  If DIGILOCKER_MODE=sandbox:
    Calls official MeriPehchaan DigiLocker staging endpoints via OAuth 2.0 PKCE.
  """
  endpoints = _get_digilocker_endpoints()

  # 1. Mock Microservice Execution Path
  if endpoints["mode"] == "mock":
    local_personas_path = os.path.join(
        os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))),
        "services", "mock_digilocker", "personas.json"
    )
    data = {"personas": []}
    if os.path.exists(local_personas_path):
      with open(local_personas_path, "r", encoding="utf-8") as f:
        data = json.load(f)
    persona_map = {p["id"]: p for p in data.get("personas", [])}
    p = persona_map.get(body.persona_id or "sunita_sahu", data["personas"][0] if data["personas"] else {
        "id": "sunita_sahu",
        "name": "Sunita Sahu",
        "dob": "1988-06-15",
        "gender": "F",
        "digilocker_id": "DL-IN-8890-SAHU",
        "mock_aadhaar": "2341-8901-5678",
        "demographic_hints": {"is_women_entrepreneur": True, "has_linked_caste_certificate": True},
        "verified_documents": {"aadhaar": True, "pan": True, "caste_certificate": True, "income_certificate": False, "udyam_registration": False},
        "issued_documents": [],
    })

    # If applicant restricted consented documents in modal:
    verified = dict(p["verified_documents"])
    issued = list(p.get("issued_documents", []))
    if body.selected_doctypes:
      selected_upper = [d.upper() for d in body.selected_doctypes]
      issued = [d for d in issued if d.get("doctype", "").upper() in selected_upper]
      detected = [d.get("doctype", "").upper() for d in issued]
      verified = {
          "aadhaar": "ADHAR" in detected,
          "pan": "PANCR" in detected,
          "caste_certificate": any(d in detected for d in ["CASTC", "CERST", "SOCAC"]),
          "income_certificate": any(d in detected for d in ["INCER", "INCOM"]),
          "udyam_registration": "UDYAM" in detected,
      }

    return {
        "user": {
            "name": p["name"],
            "dob": p["dob"],
            "gender": p["gender"],
            "digilocker_id": p["digilocker_id"],
            "mock_aadhaar": p.get("mock_aadhaar"),
        },
        "digilocker_document_hints": p.get("demographic_hints", {}),
        "verified_documents": verified,
        "issued_documents": issued,
        "raw_issued_items_count": len(issued),
        "mock": True,
        "persona_id": p["id"],
        "missing_documents_note": p.get("missing_documents_note", ""),
    }

  # 2. Real DigiLocker Sandbox Execution Path
  token_payload = {
      "grant_type": "authorization_code",
      "code": body.code,
      "redirect_uri": REDIRECT_URI,
      "code_verifier": body.code_verifier,
      "client_id": PARTNER_ID,
      "client_secret": CLIENT_SECRET,
  }

  async with httpx.AsyncClient() as client:
    token_resp = await client.post(
        endpoints["token_url"],
        data=token_payload,
        headers={"Content-Type": "application/x-www-form-urlencoded"},
    )
    if token_resp.status_code != 200:
      raise HTTPException(
          status_code=token_resp.status_code,
          detail=f"Token exchange failed: {token_resp.text}",
      )

    token_data = token_resp.json()
    access_token = token_data.get("access_token")
    headers = {"Authorization": f"Bearer {access_token}"}

    user_resp = await client.get(endpoints["user_url"], headers=headers)
    user_details = (
        user_resp.json().get("details", {})
        if user_resp.status_code == 200
        else {}
    )

    files_resp = await client.get(endpoints["issued_url"], headers=headers)
    issued_files = (
        files_resp.json().get("items", [])
        if files_resp.status_code == 200
        else []
    )

  gender = user_details.get("gender", "")
  is_women = gender.upper() == "F"

  detected_doctypes = [f.get("doctype", "").upper() for f in issued_files]
  verified_documents = {
      "aadhaar": (
          "ADHAR" in detected_doctypes or user_details.get("eaadhar") == "Y"
      ),
      "pan": "PANCR" in detected_doctypes,
      "caste_certificate": any(
          d in detected_doctypes for d in ["CASTC", "CERST", "SOCAC"]
      ),
      "income_certificate": any(
          d in detected_doctypes for d in ["INCER", "INCOM"]
      ),
      "udyam_registration": "UDYAM" in detected_doctypes,
  }

  return {
      "user": {
          "name": user_details.get("name"),
          "dob": _normalize_digilocker_dob(user_details.get("dob")),
          "gender": gender,
          "digilocker_id": user_details.get("digilockerid"),
      },
      "digilocker_document_hints": {
          "is_women_entrepreneur": is_women,
          "has_linked_caste_certificate": verified_documents["caste_certificate"],
      },
      "verified_documents": verified_documents,
      "issued_documents": issued_files,
      "raw_issued_items_count": len(issued_files),
      "mock": False,
  }


# --- Core Scheme Matching Endpoints ---


@router.post("/match", response_model=list[SchemeOfferResponse])
def match_applicant_schemes(request: ApplicantRequest):
  applicant = Applicant(
      available_margin=request.available_margin,
      is_women_entrepreneur=request.is_women_entrepreneur,
      is_sc_st=request.is_sc_st,
      is_greenfield=request.is_greenfield,
      annual_family_income=request.annual_family_income,
      is_rural=request.is_rural,
      trade_category=request.trade_category,
      state=request.state,
  )
  try:
    offers = match_schemes(applicant, language=request.language)
  except ValueError as e:
    raise HTTPException(status_code=400, detail=str(e))

  return [
      SchemeOfferResponse(
          scheme_code=o.scheme_code,
          scheme_name=o.scheme_name,
          project_cost=o.project_cost,
          loan_amount=o.loan_amount,
          margin_required=o.margin_required,
          effective_interest_rate=o.effective_interest_rate,
          tenure_years=o.tenure_years,
          moratorium_months=o.moratorium_months,
          is_affirmative_scheme=o.is_affirmative_scheme,
          rebates_applied=o.rebates_applied,
          subsidy_text=o.subsidy_text,
          portal_link=o.portal_link,
          official_source=o.official_source,
          eligibility_criteria=o.eligibility_criteria,
          required_documents=o.required_documents,
      )
      for o in offers
  ]


@router.post("/match/{scheme_code}/emi", response_model=EmiScheduleResponse)
def get_emi_for_scheme(scheme_code: str, request: ApplicantRequest):
  applicant = Applicant(
      available_margin=request.available_margin,
      is_women_entrepreneur=request.is_women_entrepreneur,
      is_sc_st=request.is_sc_st,
      is_greenfield=request.is_greenfield,
      annual_family_income=request.annual_family_income,
      is_rural=request.is_rural,
      trade_category=request.trade_category,
      state=request.state,
  )
  canonical_code = resolve_scheme_code(scheme_code)
  offers = match_schemes(applicant, language=request.language)
  matched = next((o for o in offers if o.scheme_code == canonical_code), None)

  # Not in the eligible match list — check WHY before assuming "unknown code".
  if matched is None:
    is_recognized_code = (
        canonical_code in (SchemeTier.MICRO_FINANCE.value, SchemeTier.TERM_LOAN.value)
        or any(s.code == canonical_code for s in AFFIRMATIVE_SCHEMES)
    )
    if not is_recognized_code:
      raise HTTPException(
          status_code=404,
          detail=(
              f"Scheme '{scheme_code}' is not recognized. Supported schemes/aliases: "
              "STAND_UP_INDIA, PMMY (MUDRA), NSFDC (MAHILA SAMRIDHI), PM_VISHWAKARMA, PM_SVANIDHI, PMEGP, CG_UDYAM_KRANTI, CG_MMYSY, MICRO_FINANCE, TERM_LOAN."
          ),
      )
    # Recognized code, but get_scheme_offer_by_code will return None if the
    # applicant genuinely doesn't qualify — surface that as 403, not a
    # fabricated offer (see finance.py's get_scheme_offer_by_code docstring).
    matched = get_scheme_offer_by_code(canonical_code, applicant, language=request.language)
    if matched is None:
      raise HTTPException(
          status_code=403,
          detail=(
              f"This applicant does not meet the eligibility criteria for "
              f"'{canonical_code}' (e.g. loan amount out of range, category/"
              f"income requirements not met, or wrong tier for this margin "
              f"amount). Call /api/schemes/match to see schemes this "
              f"applicant actually qualifies for."
          ),
      )

  emi = generate_emi_schedule(
      matched,
      trade_category=request.trade_category,
      language=request.language,
  )
  return EmiScheduleResponse(**emi)


@router.post("/document-readiness", response_model=DocumentReadinessResponse)
def check_document_readiness(request: DocumentReadinessRequest):
  """
  Document readiness, combining two sources in one check:
    1. DigiLocker-verified documents (digilocker_verified_documents dict,
       taken straight from verify_and_sync_digilocker's response) — these
       skip OCR entirely since DigiLocker already verified them against
       the government's own records.
    2. Manually uploaded documents (submitted_documents) — run through
       OCR and cross-checked against the applicant's declared identity,
       for anything DigiLocker doesn't cover (bank passbook, business
       plan, greenfield declaration, etc.).

  This is the actual connection point between the DigiLocker OAuth flow
  above and the document readiness engine: call /digilocker/verify-and-sync
  first, then pass its "verified_documents" straight into this endpoint's
  digilocker_verified_documents field.
  """
  canonical_code = resolve_scheme_code(request.scheme_code)
  submissions: list[DocumentSubmission] = []
  sourced_from_digilocker: list[str] = []

  for key, is_verified in request.digilocker_verified_documents.items():
    if not is_verified:
      continue
    doc_type = _DIGILOCKER_KEY_TO_DOCUMENT_TYPE.get(key)
    if doc_type is None:
      continue  # e.g. "udyam_registration" — no engine DocumentType yet, skip silently
    submissions.append(DocumentSubmission(document_type=doc_type, digilocker_fetched=True))
    sourced_from_digilocker.append(doc_type.value)

  for doc_req in request.submitted_documents:
    doc_type = resolve_document_type(doc_req.document_type)
    if doc_type is None:
      raise HTTPException(
          status_code=400,
          detail=(
              f"Unknown document_type '{doc_req.document_type}'. Supported: "
              "AADHAAR, PAN, BANK_PASSBOOK, BUSINESS_PLAN (or PROJECT_REPORT), "
              "CASTE_CERTIFICATE, INCOME_CERTIFICATE, GREENFIELD_DECLARATION, "
              "ADDRESS_PROOF, PASSPORT_PHOTO."
          ),
      )

    image_bytes = None
    if doc_req.image_base64:
      try:
        image_bytes = base64.b64decode(doc_req.image_base64)
      except Exception:
        raise HTTPException(status_code=400, detail=f"Invalid base64 for {doc_req.document_type}")

    submissions.append(DocumentSubmission(
        document_type=doc_type, image_bytes=image_bytes,
        digilocker_fetched=doc_req.digilocker_fetched,
        manual_name=doc_req.manual_name,
        manual_id_number=doc_req.manual_id_number,
    ))

  identity = DeclaredIdentity(
      full_name=request.applicant_full_name, date_of_birth=request.applicant_date_of_birth,
  )
  readiness = check_readiness(
      scheme_code=canonical_code, submissions=submissions,
      declared_identity=identity, routed_via_sc_st=request.is_sc_st,
  )
  return DocumentReadinessResponse(
      is_ready=readiness.is_ready,
      required_documents=[d.value for d in readiness.required_documents],
      missing_documents=[d.value for d in readiness.missing_documents],
      ocr_mismatch_count=len(readiness.ocr_flags),
       ocr_mismatch_details=[
          {"document_type": f.document_type.value, "extracted_name": f.extracted_name}
          for f in readiness.ocr_flags
      ],
      sourced_from_digilocker=sourced_from_digilocker,
      extracted_documents=[
          {
              "document_type": ext.document_type.value,
              "extracted_name": ext.extracted_name,
              "extracted_id_number": ext.extracted_id_number,
              "raw_text": ext.raw_text,
              "name_matches_declared": ext.name_matches_declared,
          }
          for ext in readiness.ocr_extractions
      ],
  )

@router.get("/spatial/db-status")
def get_spatial_db_status():
    """Report PostGIS connection status, active extensions, and branch counts."""
    from engine.spatial import check_db_status
    return check_db_status()


@router.get("/partner-branches")
def get_partner_branches(
    lat: float = 21.0366,
    lon: float = 81.5369,
    scheme_code: str = "MICRO_FINANCE",
    loan_amount: float = 90000.0,
):
    """Engine 3: Channel Partner Spatial Router - returns the nearest solvent branch
    meeting the scheme quota, plus backup branches and bypassed audit flags.
    Connects to PostGIS when DATABASE_URL is available, or zero-dependency in-memory router.
    """
    from engine.spatial import smart_route_application, SEED_BRANCHES
    routing = smart_route_application(
        applicant_lat=lat,
        applicant_lon=lon,
        scheme_code=scheme_code,
        loan_amount=loan_amount,
    )
    branches_by_id = {b["id"]: b for b in SEED_BRANCHES}

    def _fmt(p):
        if not p:
            return None
        b_seed = branches_by_id.get(p.branch_id, {})
        return {
            "branch_id": p.branch_id,
            "branch_name": p.branch_name,
            "institution_name": p.institution_name,
            "institution_type": p.institution_type,
            "ifsc_code": p.ifsc_code,
            "district": p.district,
            "block": p.block,
            "lat": p.lat or b_seed.get("lat", lat),
            "lon": p.lon or b_seed.get("lon", lon),
            "fund_quota_remaining": p.fund_quota_remaining,
            "distance_km": p.distance_km,
            "routing_explanation": p.routing_explanation,
        }

    return {
        "applicant_location": {"lat": lat, "lon": lon},
        "assigned_partner": _fmt(routing.allocated_partner),
        "backup_partners": [_fmt(b) for b in routing.backup_partners],
        "all_branches": SEED_BRANCHES,
        "bypassed_audit": routing.bypassed_branches_audit,
        "engine_mode": getattr(routing, "engine_mode", "in_memory"),
    }
