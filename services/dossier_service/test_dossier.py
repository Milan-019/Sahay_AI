"""
services/dossier_service/test_dossier.py
Comprehensive Test Suite for Sovereign ARN Generator, Storage, and Microservice Logic
"""

import sys
import os

# Ensure root workspace is in sys.path
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))

from services.dossier_service.generator import (
    create_arn,
    parse_arn,
    verify_serial_checksum,
    generate_doc_flags,
)
from services.dossier_service.storage import (
    init_db,
    save_dossier,
    get_dossier_by_arn,
    update_dossier_status,
    list_recent_dossiers,
    seed_demo_dossiers,
)
from services.dossier_service.models import CreateDossierRequest, UpdateStatusRequest
from services.dossier_service.main import create_new_dossier, get_dossier, update_status, get_quick_status


def test_generator_rules():
    print("--- 1. Testing ARN Generator Rules ---")
    
    # 1. Fully verified: Aadhaar, PAN, Passbook, Caste, Income
    full_flags = generate_doc_flags(True, True, True, True, True)
    assert full_flags == "APBCI", f"Expected APBCI, got {full_flags}"

    # 2. Partial verification: Passbook missing, Income missing
    part_flags = generate_doc_flags(True, True, False, True, False)
    assert part_flags == "AP0C0", f"Expected AP0C0, got {part_flags}"

    # 3. General category: Caste exempt (None)
    gen_flags = generate_doc_flags(True, True, True, None, True)
    assert gen_flags == "APBXA" or gen_flags == "APBXI", f"Got {gen_flags}"

    # 4. Nothing verified
    zero_flags = generate_doc_flags(False, False, False, False, False)
    assert zero_flags == "00000", f"Expected 00000, got {zero_flags}"

    # 5. Full ARN creation and checksum
    arn = create_arn("CG409", "Rekha Sahu", True, True, True, True, True)
    parsed = parse_arn(arn)
    assert parsed["is_valid"] is True
    assert parsed["is_fully_verified"] is True
    assert len(parsed["missing_documents"]) == 0
    print(f"  ✓ Full Verified ARN: {arn} (Checksum Valid)")

    # 6. Tamper detection: alter serial
    parts = arn.split("-")
    tampered_arn = f"SHY-{parts[1]}-{parts[2][:-1]}X-{parts[3]}"
    tampered_parsed = parse_arn(tampered_arn)
    assert tampered_parsed["is_valid"] is False
    print(f"  ✓ Tamper resistance verified: altered serial flagged as invalid.")


def test_storage_and_api_handlers():
    print("--- 2. Testing Database Storage & API Handlers ---")
    init_db()
    seed_demo_dossiers()

    # Test creating a new dossier via endpoint handler
    req = CreateDossierRequest(
        applicant_name="सुनीता पटेल (Sunita Patel)",
        aadhaar_last4="7890",
        district_code="CG409",
        block_name="पाटन (Patan)",
        trade_category="tailor",
        loan_amount=150000.0,
        margin_amount=15000.0,
        scheme_code="PMMY_MAHILA_UDYAMI",
        scheme_name="PMMY Mahila Udyami",
        effective_interest_rate=7.5,
        monthly_emi=3050.0,
        daily_burden_inr=102.0,
        daily_units_description="2 वस्त्र / दिन",
        aadhaar_verified=True,
        pan_verified=True,
        passbook_verified=False,
        caste_verified=True,
        income_verified=None, # Exempt
    )

    created = create_new_dossier(req)
    arn = created["arn"]
    print(f"  ✓ Created Dossier ARN: {arn}")
    assert arn.endswith("AP0CX")
    assert created["applicant_name"] == "सुनीता पटेल (Sunita Patel)"

    # Test retrieval
    fetched = get_dossier(arn)
    assert fetched["arn"] == arn

    # Test Aadhaar Challenge check
    valid_fetch = get_dossier(arn, aadhaar_challenge="7890")
    assert valid_fetch["applicant_name"] == "सुनीता पटेल (Sunita Patel)"
    print("  ✓ Aadhaar Challenge passed with correct last 4 digits.")

    try:
        get_dossier(arn, aadhaar_challenge="0000")
        assert False, "Should have raised 403 on invalid Aadhaar challenge!"
    except Exception as e:
        assert getattr(e, "status_code", None) == 403
        print("  ✓ Security Challenge successfully blocked unauthorized Aadhaar digits (403).")

    # Test Underwriting status update
    update_req = UpdateStatusRequest(
        status="IN_PRINCIPLE_SANCTIONED",
        officer_name="विक्रम सिंह",
        officer_designation="शाखा प्रबंधक (Branch Manager)",
        bank_notes="ऋण ₹1,50,000 सैद्धांतिक रूप से स्वीकृत। प्राथमिकता क्षेत्र ऋण (PSL) कोटा आवंटित।",
    )
    updated = update_status(arn, update_req)
    assert updated["status"] == "IN_PRINCIPLE_SANCTIONED"
    assert "विक्रम सिंह" in updated["sanctioned_by"]
    print(f"  ✓ Underwriting status updated to: {updated['status']} by {updated['sanctioned_by']}")

    # Test Quick Status
    quick = get_quick_status(arn)
    assert quick["exists"] is True
    assert quick["status"] == "IN_PRINCIPLE_SANCTIONED"
    print("  ✓ Quick Status API response verified.")


if __name__ == "__main__":
    test_generator_rules()
    test_storage_and_api_handlers()
    print("\n🎉 ALL SOVEREIGN DOSSIER & BANKER TESTS PASSED WITH 100% SUCCESS!")
