"""
services/dossier_service/generator.py
Sovereign Application Reference Number (ARN) Generator & Checksum Validator

Format:
  SHY-[DISTRICT]-[SERIAL_5_CHARS]-[DOC_FLAGS_5_CHARS]

Examples:
  SHY-CG409-8472K-APBCI  (All 5 documents verified, 100% complete)
  SHY-CG409-8472K-AP0C0  (Aadhaar, PAN & Caste verified; Passbook & Income pending)
  SHY-CG409-8472K-APBIX  (Aadhaar, PAN, Passbook, Income verified; Caste exempt)
"""

import hashlib
import random
import time
from typing import Optional

# Base32 alphabet omitting confusing glyphs (0/O, 1/I) for unambiguous manual transcription
CHARSET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ"
CHARSET_LEN = len(CHARSET)


def compute_checksum_char(seed_str: str) -> str:
    """
    Computes a deterministic mathematical check character using a weighted
    polynomial hash over the input seed string.
    """
    weight_sum = 0
    for idx, char in enumerate(seed_str):
        weight = idx + 3
        weight_sum = (weight_sum + ord(char) * weight) % CHARSET_LEN
    return CHARSET[weight_sum]


def generate_unique_serial(applicant_name: str, seed_number: Optional[int] = None) -> str:
    """
    Generates a 5-character copy-proof serial:
    - 4 alphanumeric characters (timestamp & applicant entropy)
    - 1 mathematical check character at position 5
    """
    if seed_number is None:
        seed_number = int(time.time() * 1000) % 1_000_000

    # Create 4-character base32 token
    name_clean = "".join(c for c in applicant_name.upper() if c.isalnum()) or "USER"
    raw_hash = hashlib.sha256(f"{name_clean}:{seed_number}".encode("utf-8")).hexdigest()
    
    char1 = CHARSET[int(raw_hash[0:2], 16) % CHARSET_LEN]
    char2 = CHARSET[int(raw_hash[2:4], 16) % CHARSET_LEN]
    char3 = CHARSET[int(raw_hash[4:6], 16) % CHARSET_LEN]
    char4 = CHARSET[int(raw_hash[6:8], 16) % CHARSET_LEN]
    core_serial = f"{char1}{char2}{char3}{char4}"
    
    # Calculate check character
    check_char = compute_checksum_char(core_serial)
    return f"{core_serial}{check_char}"


def verify_serial_checksum(serial: str) -> bool:
    """
    Validates if position 5 of the serial matches the mathematical check
    character of the first 4 characters.
    """
    if not serial or len(serial) != 5:
        return False
    core_serial = serial[:4]
    expected_check = compute_checksum_char(core_serial)
    return serial[4].upper() == expected_check


def generate_doc_flags(
    aadhaar_verified: bool = False,
    pan_verified: bool = False,
    passbook_verified: bool = False,
    caste_verified: Optional[bool] = None,   # None = Exempt / Not Applicable
    income_verified: Optional[bool] = None,  # None = Exempt / Not Applicable
) -> str:
    """
    Generates the 5-character Positional Document Flag:
    Pos 1: 'A' if Aadhaar verified, else '0'
    Pos 2: 'P' if PAN verified, else '0'
    Pos 3: 'B' if Bank passbook verified, else '0'
    Pos 4: 'C' if Caste verified, 'X' if Exempt, else '0'
    Pos 5: 'I' if Income verified, 'X' if Exempt, else '0'
    """
    p1 = "A" if aadhaar_verified else "0"
    p2 = "P" if pan_verified else "0"
    p3 = "B" if passbook_verified else "0"
    
    if caste_verified is None:
        p4 = "X"
    else:
        p4 = "C" if caste_verified else "0"

    if income_verified is None:
        p5 = "X"
    else:
        p5 = "I" if income_verified else "0"

    return f"{p1}{p2}{p3}{p4}{p5}"


def create_arn(
    district_code: str,
    applicant_name: str,
    aadhaar_verified: bool = False,
    pan_verified: bool = False,
    passbook_verified: bool = False,
    caste_verified: Optional[bool] = None,
    income_verified: Optional[bool] = None,
    seed_number: Optional[int] = None,
) -> str:
    """
    Assembles the complete copy-proof Sovereign ARN.
    Example output: SHY-CG409-8472K-AP0C0
    """
    dist = district_code.upper().replace("-", "").strip() or "CG409"
    serial = generate_unique_serial(applicant_name, seed_number=seed_number)
    doc_flags = generate_doc_flags(
        aadhaar_verified=aadhaar_verified,
        pan_verified=pan_verified,
        passbook_verified=passbook_verified,
        caste_verified=caste_verified,
        income_verified=income_verified,
    )
    return f"SHY-{dist}-{serial}-{doc_flags}"


def parse_arn(arn: str) -> dict:
    """
    Parses and verifies an ARN string, returning breakdown of documents,
    serial validity, and district code.
    """
    clean_arn = arn.strip().upper()
    parts = clean_arn.split("-")
    
    if len(parts) != 4 or parts[0] != "SHY":
        return {
            "is_valid": False,
            "error": "Invalid ARN format. Must follow SHY-[DIST]-[SERIAL]-[DOC_FLAGS]",
            "arn": clean_arn,
        }

    dist_code = parts[1]
    serial = parts[2]
    doc_flags = parts[3]

    is_checksum_valid = verify_serial_checksum(serial)
    
    # Parse document flags
    if len(doc_flags) != 5:
        return {
            "is_valid": False,
            "error": "Document flag segment must be exactly 5 characters.",
            "arn": clean_arn,
        }

    flags_parsed = {
        "aadhaar": {
            "code": doc_flags[0],
            "verified": doc_flags[0] == "A",
            "name": "आधार ई-केवाईसी (Aadhaar UIDAI)",
        },
        "pan": {
            "code": doc_flags[1],
            "verified": doc_flags[1] == "P",
            "name": "स्थायी खाता संख्या (PAN NSDL)",
        },
        "passbook": {
            "code": doc_flags[2],
            "verified": doc_flags[2] == "B",
            "name": "बैंक पासबुक (Active Bank Passbook)",
        },
        "caste": {
            "code": doc_flags[3],
            "verified": doc_flags[3] == "C",
            "exempt": doc_flags[3] == "X",
            "name": "जाति प्रमाण पत्र (Caste / Category Certificate)",
        },
        "income": {
            "code": doc_flags[4],
            "verified": doc_flags[4] == "I",
            "exempt": doc_flags[4] == "X",
            "name": "आय / मशीनरी कोटेशन (Income / Machinery Quotation)",
        },
    }

    # Calculate overall readiness
    missing = []
    if not flags_parsed["aadhaar"]["verified"]:
        missing.append("Aadhaar")
    if not flags_parsed["pan"]["verified"]:
        missing.append("PAN")
    if not flags_parsed["passbook"]["verified"]:
        missing.append("Bank Passbook")
    if not flags_parsed["caste"]["verified"] and not flags_parsed["caste"]["exempt"]:
        missing.append("Caste Certificate")
    if not flags_parsed["income"]["verified"] and not flags_parsed["income"]["exempt"]:
        missing.append("Income / Quotation")

    is_fully_verified = len(missing) == 0

    return {
        "is_valid": is_checksum_valid,
        "is_checksum_valid": is_checksum_valid,
        "arn": clean_arn,
        "district_code": dist_code,
        "serial": serial,
        "doc_flags": doc_flags,
        "is_fully_verified": is_fully_verified,
        "missing_documents": missing,
        "documents": flags_parsed,
    }
