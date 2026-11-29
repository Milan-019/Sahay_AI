"""
services/dossier_service/main.py
Sahay-AI — Standalone Dossier & Banker Verification Microservice
Port: 8004
"""

import os
import sys
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from typing import Optional, List

# Ensure parent directory is importable
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))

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
)
from services.dossier_service.generator import parse_arn

app = FastAPI(
    title="Sahay-AI Dossier & Banker Verification Gateway",
    description="Stand-alone microservice for generating copy-proof ARNs, document verification flags, and institutional banker underwriting.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def on_startup():
    init_db()
    seed_demo_dossiers()
    print("✅ Sahay-AI Dossier Microservice initialized with sample data on port 8004.")


@app.get("/health")
def health():
    return {
        "status": "healthy",
        "service": "dossier_verification_microservice",
        "port": 8004,
        "standard": "OCEN / OpenAPI 3.1",
    }


@app.post("/api/v1/dossiers/create", response_model=DossierResponse)
def create_new_dossier(req: CreateDossierRequest):
    """
    Called when an applicant completes their advisory/scheme check.
    Generates a copy-proof ARN (with 5-character doc flag) and persists the dossier.
    """
    dossier = save_dossier(req.dict())
    if not dossier:
        raise HTTPException(status_code=500, detail="Failed to persist dossier record.")
    return dossier


@app.get("/api/v1/dossiers/{arn}", response_model=DossierResponse)
def get_dossier(
    arn: str,
    aadhaar_challenge: Optional[str] = None,
):
    """
    Banker Underwriting Lookup:
    Retrieves full dossier snapshot by ARN. If aadhaar_challenge is provided,
    cross-checks against the stored Aadhaar last-4 digits to prevent identity fraud.
    """
    clean_arn = arn.strip().upper()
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


@app.get("/api/v1/dossiers/{arn}/quick-status")
def get_quick_status(arn: str):
    """
    Lightweight public status check for QR code scanning and mobile widgets.
    """
    clean_arn = arn.strip().upper()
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


@app.patch("/api/v1/dossiers/{arn}/status", response_model=DossierResponse)
def update_status(arn: str, req: UpdateStatusRequest):
    """
    Bank Officer Action:
    Approves (IN_PRINCIPLE_SANCTIONED), raises query (QUERY_RAISED), or rejects application.
    """
    clean_arn = arn.strip().upper()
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


@app.get("/api/v1/dossiers", response_model=List[DossierResponse])
def list_dossiers(limit: int = 20):
    """
    Banker Queue / Inbox:
    Returns the most recent application dossiers submitted in the district.
    """
    return list_recent_dossiers(limit=limit)


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8004, reload=True)
