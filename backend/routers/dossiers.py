"""
routers/dossiers.py
Sovereign Credit Dossier & Banker Verification Router
Delegates to the isolated services/dossier_service microservice engine.
"""

import sys
import os
import re
from fastapi import APIRouter, HTTPException, Query
from typing import Optional, List

# Ensure project root directory is in sys.path so 'services' can be imported
PROJECT_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
if PROJECT_ROOT not in sys.path:
    sys.path.insert(0, PROJECT_ROOT)

from services.dossier_service.models import (
    CreateDossierRequest,
    UpdateStatusRequest,
    DossierResponse,
)
from services.dossier_service.storage import (
    init_db,
    save_dossier,
    get_dossier_by_arn,
    update_dossier_status,
    list_recent_dossiers,
    seed_demo_dossiers,
    check_db_status,
)
from services.dossier_service.generator import parse_arn

router = APIRouter(prefix="/api/v1/dossiers", tags=["dossiers"])

# Ensure DB and seeds are ready
init_db()
seed_demo_dossiers()


@router.get("/health/db")
def get_database_status():
    """Reports whether dossiers are running on PostgreSQL or local SQLite."""
    return check_db_status()


def sanitize_arn(raw_arn: str) -> str:
    """Removes 'ARN:', 'ARN - ', whitespace, and normalizes to uppercase."""
    if not raw_arn:
        return ""
    cleaned = str(raw_arn).strip()
    cleaned = re.sub(r"^(?:ARN\s*[:\s-]\s*)+", "", cleaned, flags=re.IGNORECASE)
    return cleaned.strip().upper()


@router.post("/create", response_model=DossierResponse)
def create_new_dossier(req: CreateDossierRequest):
    dossier = save_dossier(req.dict())
    if not dossier:
        raise HTTPException(status_code=500, detail="Failed to persist dossier record.")
    return dossier


@router.get("/{arn}", response_model=DossierResponse)
def get_dossier(
    arn: str,
    aadhaar_challenge: Optional[str] = None,
):
    clean_arn = sanitize_arn(arn)
    dossier = get_dossier_by_arn(clean_arn)
    if not dossier:
        raise HTTPException(status_code=404, detail=f"No credit dossier found for ARN '{clean_arn}'")

    if aadhaar_challenge is not None and str(aadhaar_challenge).strip():
        if str(aadhaar_challenge).strip() != str(dossier.get("aadhaar_last4")):
            raise HTTPException(
                status_code=403,
                detail="Security Challenge Failed: The provided Aadhaar digits do not match the applicant on this dossier.",
            )

    return dossier


@router.get("/{arn}/quick-status")
def get_quick_status(arn: str):
    clean_arn = sanitize_arn(arn)
    parsed = parse_arn(clean_arn)
    dossier = get_dossier_by_arn(clean_arn)

    if not dossier:
        return {
            "arn": clean_arn,
            "exists": False,
            "is_valid_format": parsed.get("is_valid", False),
            "doc_flags": parsed.get("doc_flags"),
            "missing_documents": parsed.get("missing_documents", []),
        }

    return {
        "arn": clean_arn,
        "exists": True,
        "status": dossier["status"],
        "applicant_name": dossier["applicant_name"],
        "trade_category": dossier["trade_category"],
        "loan_amount": dossier["loan_amount"],
        "scheme_name": dossier["scheme_name"],
        "doc_flags": dossier["doc_flags"],
        "is_fully_verified": dossier["is_fully_verified"],
        "missing_documents": dossier["missing_documents"],
        "allocated_branch": dossier["allocated_branch_name"],
        "created_at": dossier["created_at"],
    }


@router.patch("/{arn}/status", response_model=DossierResponse)
def update_status(arn: str, req: UpdateStatusRequest):
    clean_arn = sanitize_arn(arn)
    updated = update_dossier_status(
        arn=clean_arn,
        status=req.status,
        officer_name=req.officer_name,
        officer_designation=req.officer_designation,
        notes=req.bank_notes,
    )
    if not updated:
        raise HTTPException(status_code=404, detail=f"Dossier '{clean_arn}' not found.")
    return updated


@router.get("", response_model=List[DossierResponse])
def list_dossiers(limit: int = 20):
    return list_recent_dossiers(limit=limit)
