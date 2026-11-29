"""
services/dossier_service/models.py
Pydantic Schemas for Dossier Storage & Banker Verification (OCEN-Aligned)
"""

from typing import Optional, Dict, Any, List
from pydantic import BaseModel, Field


class CreateDossierRequest(BaseModel):
    applicant_name: str = Field(..., description="Full verified legal name of applicant")
    aadhaar_last4: str = Field("8921", description="Last 4 digits of Aadhaar for challenge authentication")
    district_code: str = Field("CG409", description="Census State & District code (e.g. CG409 for Durg)")
    block_name: str = Field("Patan", description="CD-Block Name")
    trade_category: str = Field("tailor", description="Enterprise trade category")
    loan_amount: float = Field(180000.0, description="Sanctioned loan requirement in INR")
    margin_amount: float = Field(20000.0, description="Applicant own contribution / margin in INR")
    scheme_code: str = Field("PMMY_KISHORE", description="Matched Sovereign Scheme Code")
    scheme_name: str = Field("Pradhan Mantri Mudra Yojana (PMMY) — Kishore Category")
    effective_interest_rate: float = Field(8.5, description="Effective annual rate after subventions")
    monthly_emi: float = Field(3680.0, description="Harvest-aligned reducing balance EMI")
    daily_burden_inr: float = Field(123.0, description="Daily debt servicing burden in INR")
    daily_units_description: str = Field("2 सिले हुए परिधान / दिन (2 Garments/Day)", description="Physical unit equivalent")
    
    # Document verification flags
    aadhaar_verified: bool = False
    pan_verified: bool = False
    passbook_verified: bool = False
    caste_verified: Optional[bool] = None     # None = Exempt / Not Applicable
    income_verified: Optional[bool] = None    # None = Exempt / Not Applicable
    
    # Audit & Spatial metadata
    digilocker_tx_id: Optional[str] = None
    competitor_count: int = 2
    census_score: float = 8.4
    allocated_branch_name: str = "State Bank of India — Patan Branch"
    allocated_branch_ifsc: str = "SBIN0004021"
    assigned_sakhi: str = "Sudha Verma (ID: BC-PATAN-104)"


class UpdateStatusRequest(BaseModel):
    status: str = Field(..., description="IN_PRINCIPLE_SANCTIONED, QUERY_RAISED, REJECTED, PENDING_REVIEW")
    officer_name: str = Field(..., description="Bank Branch Officer / AFO Name")
    officer_designation: str = Field("Agricultural Field Officer (AFO)")
    bank_notes: Optional[str] = Field(None, description="Internal remarks, sanction conditions, or requested documents")


class DocumentItem(BaseModel):
    code: str
    verified: bool
    exempt: bool = False
    name: str


class DossierResponse(BaseModel):
    arn: str
    is_valid: bool
    status: str
    applicant_name: str
    aadhaar_last4: str
    district_code: str
    block_name: str
    trade_category: str
    loan_amount: float
    margin_amount: float
    project_cost: float
    scheme_code: str
    scheme_name: str
    effective_interest_rate: float
    monthly_emi: float
    daily_burden_inr: float
    daily_units_description: str
    doc_flags: str
    is_fully_verified: bool
    missing_documents: List[str]
    documents: Dict[str, DocumentItem]
    digilocker_tx_id: Optional[str]
    competitor_count: int
    census_score: float
    allocated_branch_name: str
    allocated_branch_ifsc: str
    assigned_sakhi: str
    bank_notes: Optional[str]
    sanctioned_by: Optional[str]
    created_at: str
    updated_at: str
    qr_url: str
