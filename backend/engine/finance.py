"""
engine/finance.py
Sahay-AI — Engine 2: Mathematical Financier & Tier Selector

Evaluates applicant capital against national & state schemes:
  - Central Banner Schemes: PMMY (Mudra), Stand-Up India, PM Vishwakarma, PMEGP, PM SVANidhi, NSFDC
  - State Flagship Schemes: Chhattisgarh Udyam Kranti Yojana, Mukhyamantri Yuva Swarojgar Yojana (MMYSY)
  - General Baseline Tiers: Micro Finance Scheme, Term Loan Scheme

Applies the 10% fixed margin invariant, calculates demographic subventions,
generates harvest-aligned reducing-balance EMI schedules, and ranks offers.
"""

from dataclasses import dataclass, field
from enum import Enum
from typing import Optional, Callable


# ---------------------------------------------------------------------------
# Constants
# ---------------------------------------------------------------------------

MICRO_FINANCE_MAX_PROJECT_COST = 140_000       # ₹1.40 lakh
TERM_LOAN_MAX_PROJECT_COST = 5_000_000         # ₹50.00 lakh

MARGIN_RATE = 0.10

MICRO_FINANCE_BASE_RATE = 0.065                # 6.5% p.a.
TERM_LOAN_BASE_RATE = 0.08                     # 8.0% p.a.

MICRO_FINANCE_TENURE_YEARS = 3
MICRO_FINANCE_MORATORIUM_MONTHS = 3
TERM_LOAN_TENURE_YEARS = 7
TERM_LOAN_MORATORIUM_MONTHS = 6

WOMEN_SUBVENTION_BPS = 100                     # 1.00%
SC_ST_SUBVENTION_BPS = 50                      # 0.50%
INTEREST_RATE_FLOOR = 0.04                     # hard regulatory floor, 4.0%


class SchemeTier(str, Enum):
    MICRO_FINANCE = "MICRO_FINANCE"
    TERM_LOAN = "TERM_LOAN"


# ---------------------------------------------------------------------------
# Applicant input
# ---------------------------------------------------------------------------

@dataclass
class Applicant:
    available_margin: float                        # ₹ the applicant has on hand
    is_women_entrepreneur: bool = False
    is_sc_st: bool = False
    is_greenfield: bool = True                     # new enterprise, not an expansion
    annual_family_income: Optional[float] = None   # ₹, needed for NSFDC / MMYSY check
    is_rural: bool = True                          # determines rural subsidy / income cap
    trade_category: str = "tailor"
    state: str = "CG"                              # default Chhattisgarh


# ---------------------------------------------------------------------------
# Affirmative / designated schemes
# ---------------------------------------------------------------------------

@dataclass
class AffirmativeScheme:
    code: str
    name: str
    eligible_fn: Callable[["Applicant", float], bool]   # (applicant, loan_amount) -> bool
    interest_rate: float
    tenure_years: int
    moratorium_months: int
    min_loan: Optional[float] = None
    max_loan: Optional[float] = None
    subsidy_text: Optional[str] = None
    portal_link: Optional[str] = None


# --- Eligibility Predicates ---

def _stand_up_india_eligible(a: Applicant, loan_amount: float) -> bool:
    # Greenfield only; ₹10L–₹100L; woman OR SC/ST.
    return (
        a.is_greenfield
        and (a.is_women_entrepreneur or a.is_sc_st)
        and 1_000_000 <= loan_amount <= 10_000_000
    )


def _pmmy_eligible(a: Applicant, loan_amount: float) -> bool:
    # Non-farm micro-enterprise up to ₹10L.
    return 0 < loan_amount <= 1_000_000


def _nsfdc_mahila_samridhi_eligible(a: Applicant, loan_amount: float) -> bool:
    # Strict SC category + woman + family income cap ≤ ₹3L rural (₹3.5L urban); micro-credit up to ₹1.40L.
    if not a.is_sc_st or not a.is_women_entrepreneur:
        return False
    if a.annual_family_income is None:
        return False
    income_cap = 300_000 if a.is_rural else 350_000
    return a.annual_family_income <= income_cap and loan_amount <= 140_000


def _pm_vishwakarma_eligible(a: Applicant, loan_amount: float) -> bool:
    # 18 traditional artisan trades; collateral-free credit up to ₹3L at 5.0% flat.
    artisan_trades = {
        "tailor", "carpentry", "welding_fabrication", "handicrafts", "incense_craft"
    }
    return a.trade_category in artisan_trades and 0 < loan_amount <= 300_000


def _pm_svanidhi_eligible(a: Applicant, loan_amount: float) -> bool:
    # Street vendors, vegetable/fruit sellers, micro retailers up to ₹50,000.
    vendor_trades = {"vegetable_vendor", "retail"}
    return a.trade_category in vendor_trades and 0 < loan_amount <= 50_000


def _pmegp_eligible(a: Applicant, loan_amount: float) -> bool:
    # Greenfield enterprise; Manufacturing up to ₹45L loan (₹50L project); Service up to ₹18L loan (₹20L project).
    if not a.is_greenfield:
        return False
    manufacturing_trades = {
        "food_processing", "welding_fabrication", "carpentry", "textiles", "handicrafts"
    }
    max_loan = 4_500_000 if a.trade_category in manufacturing_trades else 1_800_000
    return 100_000 <= loan_amount <= max_loan


def _cg_udyam_kranti_eligible(a: Applicant, loan_amount: float) -> bool:
    # Chhattisgarh Udyam Kranti Yojana: educated unemployed youth setting up new business; ₹1L to ₹25L.
    is_cg = a.state.upper() == "CG" if a.state else True
    return is_cg and a.is_greenfield and 100_000 <= loan_amount <= 2_500_000


def _cg_mmysy_eligible(a: Applicant, loan_amount: float) -> bool:
    # Mukhyamantri Yuva Swarojgar Yojana (MMYSY): CG domicile, family income ≤ ₹3,00,000.
    # Sector caps: Manufacturing ₹25L project (loan ₹22.5L); Service ₹10L project (loan ₹9L); Trading ₹2L project (loan ₹1.8L).
    is_cg = a.state.upper() == "CG" if a.state else True
    if not is_cg:
        return False
    if a.annual_family_income is not None and a.annual_family_income > 300_000:
        return False
    manufacturing_trades = {
        "food_processing", "welding_fabrication", "carpentry", "textiles", "handicrafts"
    }
    service_trades = {
        "tailor", "beauty_parlour", "electronics_repair", "dairy", "poultry", "incense_craft"
    }
    if a.trade_category in manufacturing_trades:
        max_loan = 2_250_000
    elif a.trade_category in service_trades:
        max_loan = 900_000
    else:
        max_loan = 180_000
    return 0 < loan_amount <= max_loan


AFFIRMATIVE_SCHEMES = [
    AffirmativeScheme(
        code="NSFDC_MAHILA_SAMRIDHI",
        name="NSFDC — Mahila Samridhi Yojana",
        eligible_fn=_nsfdc_mahila_samridhi_eligible,
        interest_rate=0.04,
        tenure_years=3,
        moratorium_months=3,
        max_loan=140_000,
        subsidy_text="विशेष रियायती 4.0% ब्याज दर (MoSJE अनुदान)",
        portal_link="https://nsfdc.nic.in",
    ),
    AffirmativeScheme(
        code="CG_UDYAM_KRANTI",
        name="छत्तीसगढ़ उद्यम क्रांति योजना (CG Udyam Kranti)",
        eligible_fn=_cg_udyam_kranti_eligible,
        interest_rate=0.045,
        tenure_years=5,
        moratorium_months=6,
        min_loan=100_000,
        max_loan=2_500_000,
        subsidy_text="50% तक सरकारी अनुदान एवं ब्याज उपादान (DTIC/DIC)",
        portal_link="https://cmo.cg.gov.in",
    ),
    AffirmativeScheme(
        code="CG_MMYSY",
        name="मुख्यमंत्री युवा स्वरोजगार योजना (MMYSY छत्तीसगढ़)",
        eligible_fn=_cg_mmysy_eligible,
        interest_rate=0.045,
        tenure_years=5,
        moratorium_months=6,
        max_loan=2_250_000,
        subsidy_text="8% ब्याज अनुदान (वार्षिक ₹75,000 तक) + राज्य ऋण गारंटी",
        portal_link="https://www.myscheme.gov.in/schemes/mysyc",
    ),
    AffirmativeScheme(
        code="PM_VISHWAKARMA",
        name="पीएम विश्वकर्मा योजना (PM Vishwakarma)",
        eligible_fn=_pm_vishwakarma_eligible,
        interest_rate=0.05,
        tenure_years=3,
        moratorium_months=3,
        max_loan=300_000,
        subsidy_text="5% रियायती ब्याज दर (8% केंद्र उपदान) + ₹15,000 टूलकिट वाउचर",
        portal_link="https://pmvishwakarma.gov.in",
    ),
    AffirmativeScheme(
        code="PM_SVANIDHI",
        name="पीएम स्वनिधि योजना (PM SVANidhi)",
        eligible_fn=_pm_svanidhi_eligible,
        interest_rate=0.05,
        tenure_years=1,
        moratorium_months=1,
        max_loan=50_000,
        subsidy_text="7% ब्याज सब्सिडी + ₹1,200/वर्ष डिजिटल लेनदेन कैशबैक",
        portal_link="https://pmsvanidhi.mohua.gov.in",
    ),
    AffirmativeScheme(
        code="PMMY_MAHILA_UDYAMI",
        name="प्रधानमंत्री मुद्रा योजना (PMMY MUDRA)",
        eligible_fn=_pmmy_eligible,
        interest_rate=0.065,
        tenure_years=5,
        moratorium_months=3,
        max_loan=1_000_000,
        subsidy_text="शिशु/किशोर/तरुण श्रेणी • शून्य बैंक गारंटी (CGTMSE)",
        portal_link="https://www.mudra.org.in",
    ),
    AffirmativeScheme(
        code="STAND_UP_INDIA_WOMEN",
        name="स्टैंड-अप इंडिया (Stand-Up India)",
        eligible_fn=_stand_up_india_eligible,
        interest_rate=0.07,
        tenure_years=7,
        moratorium_months=6,
        min_loan=1_000_000,
        max_loan=10_000_000,
        subsidy_text="महिला व SC/ST उद्यमी प्राथमिकता • नवीन इकाई (Greenfield)",
        portal_link="https://www.standupmitra.in",
    ),
    AffirmativeScheme(
        code="PMEGP",
        name="प्रधानमंत्री रोजगार सृजन कार्यक्रम (PMEGP)",
        eligible_fn=_pmegp_eligible,
        interest_rate=0.075,
        tenure_years=7,
        moratorium_months=6,
        min_loan=100_000,
        max_loan=4_500_000,
        subsidy_text="ग्रामीण क्षेत्र में 35% तक पूंजीगत मार्जिन अनुदान (KVIC/DIC)",
        portal_link="https://www.kviconline.gov.in",
    ),
]


# ---------------------------------------------------------------------------
# Result object
# ---------------------------------------------------------------------------

@dataclass
class SchemeOffer:
    scheme_code: str
    scheme_name: str
    project_cost: float
    loan_amount: float
    margin_required: float
    effective_interest_rate: float
    tenure_years: int
    moratorium_months: int
    is_affirmative_scheme: bool
    rebates_applied: list = field(default_factory=list)
    subsidy_text: Optional[str] = None
    portal_link: Optional[str] = None


# ---------------------------------------------------------------------------
# Step 2 — general tier selection + demographic subvention stacking
# ---------------------------------------------------------------------------

def _select_general_tier(project_cost: float) -> SchemeTier:
    if project_cost <= MICRO_FINANCE_MAX_PROJECT_COST:
        return SchemeTier.MICRO_FINANCE
    if project_cost <= TERM_LOAN_MAX_PROJECT_COST:
        return SchemeTier.TERM_LOAN
    raise ValueError(
        f"Project cost ₹{project_cost:,.0f} exceeds the ₹50 lakh Term Loan "
        "ceiling — outside scope of standard credit tiers."
    )


def _general_tier_offer(applicant: Applicant, project_cost: float, loan_amount: float) -> SchemeOffer:
    tier = _select_general_tier(project_cost)

    if tier == SchemeTier.MICRO_FINANCE:
        base_rate = MICRO_FINANCE_BASE_RATE
        tenure = MICRO_FINANCE_TENURE_YEARS
        moratorium = MICRO_FINANCE_MORATORIUM_MONTHS
        loan_amount = min(loan_amount, 125_000.0)
        tier_name = "Micro Finance Scheme"
        subsidy_text = "संस्थागत सूक्ष्म ऋण • 3 वर्ष चुकौती अवधि"
    else:
        base_rate = TERM_LOAN_BASE_RATE
        tenure = TERM_LOAN_TENURE_YEARS
        moratorium = TERM_LOAN_MORATORIUM_MONTHS
        loan_amount = min(loan_amount, 4_500_000.0)
        tier_name = "Term Loan Scheme"
        subsidy_text = "संस्थागत मियादी ऋण • 7 वर्ष चुकौती अवधि"

    # Stack demographic subventions on the base rate down to the floor.
    rebate_bps = 0
    rebates_applied = []
    if applicant.is_women_entrepreneur:
        rebate_bps += WOMEN_SUBVENTION_BPS
        rebates_applied.append("women_entrepreneur_rebate_100bps")
    if applicant.is_sc_st:
        rebate_bps += SC_ST_SUBVENTION_BPS
        rebates_applied.append("sc_st_concession_50bps")

    effective_rate = max(INTEREST_RATE_FLOOR, base_rate - rebate_bps / 10_000)

    return SchemeOffer(
        scheme_code=tier.value,
        scheme_name=tier_name,
        project_cost=project_cost,
        loan_amount=loan_amount,
        margin_required=applicant.available_margin,
        effective_interest_rate=effective_rate,
        tenure_years=tenure,
        moratorium_months=moratorium,
        is_affirmative_scheme=False,
        rebates_applied=rebates_applied,
        subsidy_text=subsidy_text,
    )


def _affirmative_offer(scheme: AffirmativeScheme, applicant: Applicant,
                       project_cost: float, loan_amount: float) -> SchemeOffer:
    # Compute scheme-specific rate & rebate stack
    effective_rate = scheme.interest_rate
    rebates = [f"designated_scheme_{scheme.code.lower()}"]

    if scheme.code == "CG_MMYSY":
        if applicant.is_women_entrepreneur or applicant.is_sc_st:
            effective_rate = 0.045
            rebates.append("mmysy_special_interest_subsidy_8pct")
        else:
            effective_rate = 0.060
            rebates.append("mmysy_general_interest_subsidy_5pct")
    elif scheme.code == "PMMY_MAHILA_UDYAMI":
        rebate_bps = 0
        if applicant.is_women_entrepreneur:
            rebate_bps += WOMEN_SUBVENTION_BPS
            rebates.append("women_entrepreneur_rebate_100bps")
        if applicant.is_sc_st:
            rebate_bps += SC_ST_SUBVENTION_BPS
            rebates.append("sc_st_concession_50bps")
        effective_rate = max(INTEREST_RATE_FLOOR, scheme.interest_rate - rebate_bps / 10_000)
    elif scheme.code == "PMEGP":
        rebate_bps = 0
        if applicant.is_women_entrepreneur:
            rebate_bps += WOMEN_SUBVENTION_BPS
            rebates.append("women_subvention_100bps")
        if applicant.is_sc_st:
            rebate_bps += SC_ST_SUBVENTION_BPS
            rebates.append("sc_st_subvention_50bps")
        effective_rate = max(INTEREST_RATE_FLOOR, scheme.interest_rate - rebate_bps / 10_000)
        if applicant.is_rural:
            subsidy_pct = 35 if (applicant.is_women_entrepreneur or applicant.is_sc_st) else 25
            rebates.append(f"pmegp_rural_subsidy_{subsidy_pct}pct")
    elif scheme.code == "PM_VISHWAKARMA":
        rebates.append("vishwakarma_8pct_subvention_applied")
        rebates.append("toolkit_incentive_voucher")
    elif scheme.code == "PM_SVANIDHI":
        rebates.append("svanidhi_7pct_interest_subsidy")
        rebates.append("digital_cashback_incentive")
    elif scheme.code == "CG_UDYAM_KRANTI":
        rebates.append("udyam_kranti_capital_assistance_50pct")

    return SchemeOffer(
        scheme_code=scheme.code,
        scheme_name=scheme.name,
        project_cost=project_cost,
        loan_amount=loan_amount,
        margin_required=applicant.available_margin,
        effective_interest_rate=effective_rate,
        tenure_years=scheme.tenure_years,
        moratorium_months=scheme.moratorium_months,
        is_affirmative_scheme=True,
        rebates_applied=rebates,
        subsidy_text=scheme.subsidy_text,
        portal_link=scheme.portal_link,
    )


SCHEME_ALIASES = {
    "STAND_UP_INDIA": "STAND_UP_INDIA_WOMEN",
    "STAND_UP_INDIA_WOMEN": "STAND_UP_INDIA_WOMEN",
    "STANDUP_INDIA": "STAND_UP_INDIA_WOMEN",
    "STANDUP": "STAND_UP_INDIA_WOMEN",
    "PMMY": "PMMY_MAHILA_UDYAMI",
    "PMMY_MAHILA_UDYAMI": "PMMY_MAHILA_UDYAMI",
    "MUDRA": "PMMY_MAHILA_UDYAMI",
    "NSFDC": "NSFDC_MAHILA_SAMRIDHI",
    "NSFDC_MAHILA_SAMRIDHI": "NSFDC_MAHILA_SAMRIDHI",
    "MAHILA_SAMRIDHI": "NSFDC_MAHILA_SAMRIDHI",
    "PM_VISHWAKARMA": "PM_VISHWAKARMA",
    "VISHWAKARMA": "PM_VISHWAKARMA",
    "PM_SVANIDHI": "PM_SVANIDHI",
    "SVANIDHI": "PM_SVANIDHI",
    "PMEGP": "PMEGP",
    "PMEGP_LOAN": "PMEGP",
    "CG_UDYAM_KRANTI": "CG_UDYAM_KRANTI",
    "UDYAM_KRANTI": "CG_UDYAM_KRANTI",
    "CG_MMYSY": "CG_MMYSY",
    "MMYSY": "CG_MMYSY",
    "MYSY": "CG_MMYSY",
    "MICRO_FINANCE": "MICRO_FINANCE",
    "MICROFINANCE": "MICRO_FINANCE",
    "TERM_LOAN": "TERM_LOAN",
    "TERMLOAN": "TERM_LOAN",
}


def resolve_scheme_code(code: str) -> str:
    cleaned = code.strip().upper().replace("-", "_").replace(" ", "_")
    return SCHEME_ALIASES.get(cleaned, cleaned)


def get_scheme_offer_by_code(scheme_code: str, applicant: Applicant) -> Optional[SchemeOffer]:
    canonical = resolve_scheme_code(scheme_code)
    project_cost = applicant.available_margin / MARGIN_RATE
    loan_amount = project_cost * (1 - MARGIN_RATE)

    for scheme in AFFIRMATIVE_SCHEMES:
        if scheme.code == canonical:
            if not scheme.eligible_fn(applicant, loan_amount):
                return None
            return _affirmative_offer(scheme, applicant, project_cost, loan_amount)

    if canonical in (SchemeTier.MICRO_FINANCE.value, SchemeTier.TERM_LOAN.value):
        actual_tier = _select_general_tier(project_cost)
        if actual_tier.value != canonical:
            return None
        return _general_tier_offer(applicant, project_cost, loan_amount)

    return None


def match_schemes(applicant: Applicant) -> list[SchemeOffer]:
    """
    Evaluates applicant against all affirmative & designated schemes
    plus general baseline tiers, returning offers ranked by lowest APR.
    """
    project_cost = applicant.available_margin / MARGIN_RATE
    loan_amount = project_cost * (1 - MARGIN_RATE)

    offers: list[SchemeOffer] = []

    for scheme in AFFIRMATIVE_SCHEMES:
        if scheme.eligible_fn(applicant, loan_amount):
            offers.append(_affirmative_offer(scheme, applicant, project_cost, loan_amount))

    offers.append(_general_tier_offer(applicant, project_cost, loan_amount))

    # Rank by lowest effective APR, then longest moratorium, then affirmative priority
    offers.sort(key=lambda o: (o.effective_interest_rate, -o.moratorium_months, not o.is_affirmative_scheme))
    return offers


# ---------------------------------------------------------------------------
# Multilingual Rural EMI & Trade Analogies
# ---------------------------------------------------------------------------

TRADE_EARNING_BENCHMARKS = {
    "tailor": {
        "unit_price": 80,
        "en": "custom garments tailored",
        "hi": "सूट सिलने की कमाई",
        "mr": "ड्रेस शिवण्याची कमाई",
        "ta": "துணி தைக்கும் வருமானம்",
    },
    "dairy": {
        "unit_price": 60,
        "en": "litres of milk sold",
        "hi": "लीटर दूध की बिक्री",
        "mr": "लिटर दुधाची विक्री",
        "ta": "லிட்டர் பால் விற்பனை",
    },
    "retail": {
        "unit_price": 200,
        "en": "grocery checkout baskets",
        "hi": "किराना बिक्री टोकरी",
        "mr": "किराणा मालाची विक्री",
        "ta": "மளிகைப் பொருட்கள் விற்பனை",
    },
    "vegetable_vendor": {
        "unit_price": 50,
        "en": "kg fresh vegetables sold",
        "hi": "किलो ताजी सब्जी बिक्री",
        "mr": "किलो भाजीपाला विक्री",
        "ta": "கிலோ காய்கறி விற்பனை",
    },
    "beauty_parlour": {
        "unit_price": 150,
        "en": "client grooming services",
        "hi": "श्रृंगार सेवा सत्र",
        "mr": "ब्यूटी पार्लर सेवा",
        "ta": "அழகு நிலைய சேவை",
    },
    "electronics_repair": {
        "unit_price": 250,
        "en": "device diagnostics & repairs",
        "hi": "उपकरण मरम्मत कार्य",
        "mr": "उपकरण दुरुस्ती",
        "ta": "சாதன பழுதுபார்ப்பு",
    },
    "welding_fabrication": {
        "unit_price": 400,
        "en": "metal fabrication jobs",
        "hi": "वेल्डिंग / गेट निर्माण कार्य",
        "mr": "वेल्डिंग काम",
        "ta": "வெல்டிங் வேலை",
    },
    "carpentry": {
        "unit_price": 350,
        "en": "wood furniture craft pieces",
        "hi": "काष्ठकला / फर्नीचर निर्माण",
        "mr": "सुतारकाम / फर्निचर",
        "ta": "தச்சு வேலை பொருட்கள்",
    },
    "textiles": {
        "unit_price": 220,
        "en": "handloom cloth weaves",
        "hi": "हथकरघा वस्त्र थान",
        "mr": "हातमाग कापड विणकाम",
        "ta": "கைத்தறி துணி நெசவு",
    },
    "food_processing": {
        "unit_price": 100,
        "en": "kg processed spice/flour packages",
        "hi": "किलो मसाला व आटा पैकेट",
        "mr": "किलो प्रक्रिया केलेले पीठ/मसाले",
        "ta": "கிலோ பதப்படுத்தப்பட்ட உணவு",
    },
    "poultry": {
        "unit_price": 180,
        "en": "broiler / egg batches sold",
        "hi": "मुर्गी / अंडा बिक्री बैच",
        "mr": "कुक्कुटपालन / अंडी बॅच",
        "ta": "கோழி / முட்டை விற்பனை",
    },
    "handicrafts": {
        "unit_price": 120,
        "en": "artisan bamboo/terracotta pieces",
        "hi": "हस्तशिल्प / मिट्टी कलाकृतियां",
        "mr": "हस्तकला वस्तू",
        "ta": "கைவினைப் பொருட்கள்",
    },
    "incense_craft": {
        "unit_price": 40,
        "en": "incense craft bundle packs",
        "hi": "अगरबत्ती पैकेट विक्रय",
        "mr": "अगरबत्ती पॅकेट विक्री",
        "ta": "அகர்பத்தி பாக்கெட்டுகள்",
    },
}


def enrich_rural_emi_metrics(
    quarterly_emi: float,
    moratorium_months: int,
    trade_category: str = "tailor",
    language: str = "hi",
) -> dict:
    monthly_emi = round(quarterly_emi / 3, 2)
    daily_cost = round(monthly_emi / 30, 2)

    benchmark = TRADE_EARNING_BENCHMARKS.get(
        trade_category, TRADE_EARNING_BENCHMARKS["tailor"]
    )
    unit_price = benchmark["unit_price"]
    trade_unit_text = benchmark.get(language, benchmark["hi"])
    units_needed = max(1, round(daily_cost / unit_price))

    if language == "en":
        analogy = f"Covering this EMI requires earning from ~{units_needed} {trade_unit_text} per day."
        moratorium_msg = f"Zero principal repayment during initial {moratorium_months} months grace period."
    elif language == "mr":
        analogy = f"हा हप्ता भरण्यासाठी दररोज सुमारे {units_needed} {trade_unit_text} इतकी कमाई पुरेशी आहे."
        moratorium_msg = f"सुरुवातीच्या {moratorium_months} महिन्यांत कोणतीही मुद्दल परतफेड करण्याची गरज नाही."
    elif language == "ta":
        analogy = f"இந்த தவணையை செலுத்த தினமும் ~{units_needed} {trade_unit_text} வருமானம் போதுமானது."
        moratorium_msg = f"தொடக்க {moratorium_months} மாதங்களில் அசல் தொகை செலுத்த தேவையில்லை."
    else:
        analogy = f"यह किश्त चुकाने हेतु प्रतिदिन केवल ~{units_needed} {trade_unit_text} की आवश्यकता होगी।"
        moratorium_msg = f"शुरुआती {moratorium_months} माह व्यवसाय स्थापना छूट (No Principal Repayment)."

    return {
        "monthly_emi": monthly_emi,
        "daily_cost": daily_cost,
        "units_needed": units_needed,
        "unit_description": trade_unit_text,
        "daily_analogy": analogy,
        "moratorium_benefit": moratorium_msg,
    }


def generate_emi_schedule(
    offer: SchemeOffer,
    trade_category: str = "tailor",
    language: str = "hi",
) -> dict:
    principal = offer.loan_amount
    annual_rate = offer.effective_interest_rate
    quarterly_rate = annual_rate / 4
    total_quarters = offer.tenure_years * 4
    moratorium_quarters = round(offer.moratorium_months / 3)
    repayment_quarters = total_quarters - moratorium_quarters

    if repayment_quarters <= 0:
        raise ValueError("Moratorium period leaves no quarters for repayment.")

    if quarterly_rate == 0:
        quarterly_emi = principal / repayment_quarters
    else:
        r = quarterly_rate
        n = repayment_quarters
        quarterly_emi = principal * r * (1 + r) ** n / ((1 + r) ** n - 1)

    rural_metrics = enrich_rural_emi_metrics(
        quarterly_emi=quarterly_emi,
        moratorium_months=offer.moratorium_months,
        trade_category=trade_category,
        language=language,
    )

    return {
        "scheme_code": offer.scheme_code,
        "principal": round(principal, 2),
        "annual_interest_rate": annual_rate,
        "moratorium_quarters": moratorium_quarters,
        "repayment_quarters": repayment_quarters,
        "quarterly_emi": round(quarterly_emi, 2),
        "total_repayment": round(quarterly_emi * repayment_quarters, 2),
        "rural_metrics": rural_metrics,
        "subsidy_text": offer.subsidy_text,
        "portal_link": offer.portal_link,
    }


if __name__ == "__main__":
    print("=== Test Case 1: Woman, SC/ST, ₹25,000 margin, Tailor in Patan ===")
    a1 = Applicant(
        available_margin=25_000,
        is_women_entrepreneur=True,
        is_sc_st=True,
        annual_family_income=200_000,
        trade_category="tailor",
        state="CG",
    )
    for off in match_schemes(a1):
        print(f"\n* {off.scheme_name} [{off.scheme_code}]")
        print(f"  Loan: ₹{off.loan_amount:,.0f} | Rate: {off.effective_interest_rate*100:.2f}% | Subsidy: {off.subsidy_text}")
