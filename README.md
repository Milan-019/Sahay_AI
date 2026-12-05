# Sahay-AI (सहाय-AI)

> **Empowering India's Grassroots & Rural Entrepreneurs with Hyper-Local AI Business Feasibility, Unit Economics & Break-Even Planning, Sovereign Scheme Matching, Copy-Proof ARN Dossiers, DigiLocker Sync, and Spatial Credit Navigation.**

[![FastAPI](https://img.shields.io/badge/Backend-FastAPI-009688?style=flat&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com)
[![Next.js](https://img.shields.io/badge/Frontend-Next.js_14-000000?style=flat&logo=next.js&logoColor=white)](https://nextjs.org)
[![PostGIS](https://img.shields.io/badge/Spatial-PostgreSQL_%2F_PostGIS-336791?style=flat&logo=postgresql&logoColor=white)](https://postgis.net)
[![Groq](https://img.shields.io/badge/LLM-Groq_%2F_Gemini_2.5-F55036?style=flat)](https://groq.com)
[![BHASHINI](https://img.shields.io/badge/Voice-Digital_India_BHASHINI-FF9933?style=flat)](https://bhashini.gov.in)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

---

## 📸 Platform UI Walkthrough (Evaluator Preview)

All screenshots below are captured directly from the live Sahay-AI web application ([frontend/public/](frontend/public)):

### 1. Multilingual Home Portal & Chhattisgarh Scheme Showcase
Clean, low-clutter landing interface with direct CSC Helpline (`14599`), 5-language switcher (**English, हिन्दी, छत्तीसगढ़ी, मराठी, தமிழ்**), and scheme highlights (*CG Udyam Kranti, PMMY Mudra, PMEGP, PM Vishwakarma, PM SVANidhi*).

<img src="frontend/public/UI%20(1).png" alt="Sahay-AI Home Portal and CG Udyam Kranti Banner" width="100%" />

---

### 2. Business Advisor — BHASHINI Voice Auto-Fill & Mode Selection
Borrowers or Bank Sakhis can speak naturally via **Digital India BHASHINI** ASR to auto-fill applicant name, capital margin, block, and trade, or switch between **Borrower Friendly View** and **Banker Credit Appraisal Slip**.

<img src="frontend/public/UI%20(7).png" alt="Business Advisor Voice Auto-Fill and Intake" width="100%" />

---

### 3. Engine 1 — Hyper-Local Market Feasibility, Live 5 km Map & Pricing Guidance
Grounds enterprise viability in **RGI Census 2011 Primary Census Abstracts**, **AIKosh District Udyam MSME Baselines**, live **OpenStreetMap (Overpass / Nominatim / Photon)** competitor lookup within 5 km, Google Maps routing, and localized pricing strategy.

<img src="frontend/public/UI%20(5).png" alt="Hyper-Local Feasibility Map and Pricing Guidance" width="100%" />

---

### 4. Deterministic Project Setup Cost, Target Pricing & Break-Even Simulator
Anchored in **KVIC PMEGP, MoFPI PMFME (ODOP) & NABARD Model DPR** norms: breaks total budget into Machinery (CAPEX) + Working Capital, shows competition-aware profit per unit, calculates daily Break-Even units & monthly investment payback, and lets users interactively simulate selling price and home-based (`₹0` rent) scenarios.

<img src="frontend/public/UI%20(6).png" alt="Project Setup Cost, Pricing and Break-Even Analysis" width="100%" />

---

### 5. Engine 2 — Sovereign Credit Matching & Institutional Underwriting
Applies the 10% margin equity multiplier, evaluates affirmative scheme precedence (**MMYSY Chhattisgarh, PMMY Mudra, PMEGP, Stand-Up India, PM Vishwakarma, PM SVANidhi, NSFDC**), stacks demographic rebates, and lists official scheme eligibility & documents.

<img src="frontend/public/UI%20(4).png" alt="Institutional Scheme Matching and Eligibility" width="100%" />

---

### 6. Chhattisgarhi (`छत्तीसगढ़ी`) UI — Branch Routing & Per-Scheme Document Readiness
Demonstrates full **Chhattisgarhi dialect support** (`hne`), automated spatial routing to the nearest solvent branch with active credit quota (with bypass audit trail & Bank Sakhi assignment), and per-scheme **Document Readiness** classifying each requirement as **Sync DigiLocker** or **Bank Verification Needed**.

<img src="frontend/public/UI%20(2).png" alt="Chhattisgarhi Branch Allocation and DigiLocker Document Readiness" width="100%" />

---

### 7. Sovereign ARN & Scannable QR Banker Credit Appraisal Slip
Generates a copy-proof **Application Reference Number (`SHY-CG409-BLBK4-AP0XX`)** and scannable QR code linked directly to the **Banker Verification Portal (`/banker`)**, consolidating CAPEX/WC setup cost, sanctioned loan, EMI, daily burden, Break-Even, `DSCR`, and document verification flags.

<img src="frontend/public/UI%20(3).png" alt="Banker Credit Appraisal Slip with QR and Sovereign ARN" width="100%" />

---

## 📌 Platform Focus: Rural Enterprise Empowerment

Sahay-AI integrates two critical, complementary capabilities into an end-to-end platform:
- **Enterprise Feasibility & Unit Economics:** Hyper-local market feasibility, live 5 km competitor density mapping, and deterministic KVIC/PMFME/NABARD setup cost, target pricing, DSCR, and break-even analysis.
- **Credit Navigation, DigiLocker Sync & ARN Dossiers:** Automated government scheme tiering, reducing-balance EMIs, consent-based DigiLocker/OCR document verification, spatial bank branch allocation, and a verifiable **Sovereign ARN + Banker Verification Desk (`/banker`)**.

Together, these modules guide a rural entrepreneur from **ideation** $\to$ **market & break-even validation** $\to$ **sovereign scheme matching** $\to$ **DigiLocker-verified bank dossier**.

---

## 🌟 The Core Problems & The Sahay-AI Solution

| Traditional Bottleneck | The Sahay-AI Solution |
| :--- | :--- |
| **Feasibility & Cost Blindspots:** Rural entrepreneurs launch ventures without competitor, CAPEX/WC, or break-even clarity. | **Engine 1 + Unit Economics (`unit_economics.py`):** Queries live OpenStreetMap Overpass/Nominatim for 5 km competitor counts, grounds SWOT in Census 2011 + AIKosh MSMEs, and computes deterministic CAPEX/WC split, price margins, Break-Even units/months, and Bank DSCR. |
| **Credit Scheme Confusion:** Fragmented schemes (PMMY, MMYSY, Stand-Up India, NSFDC, PMEGP, PM Vishwakarma, CG Udyam Kranti) with confusing margin slabs. | **Engine 2 (Mathematical Financier):** Applies strict 10% equity margin logic, handles affirmative precedence, stacks interest subventions, and calculates harvest-aligned EMIs. |
| **The "Branch Ping-Pong" Syndrome:** Entrepreneurs walk into banks only to be rejected due to exhausted quotas or distance constraints. | **Engine 3 (Spatial Router):** PostGIS GIST routing matches nearest solvent lending branches/NBFCs with remaining quotas and outputs a transparent bypass audit log. |
| **Documentation Deficits & Forgery Risk:** Missing certificates, name mismatches, and informal paper slips slow branch underwriting. | **DigiLocker Sync + Sovereign ARN (`dossiers.py`):** Consent-scoped DigiLocker PKCE verification + OCR cross-check encoded directly into a checksum-protected **ARN** (`SHY-DISTRICT-SERIAL-DOCFLAGS`) with QR verification on `/banker`. |
| **The Language & Formal Banking Barrier:** Intimidating bank jargon and lack of regional dialect access. | **BHASHINI Voice & Bank Slip Companion:** Real-time ASR/TTS & UI localization in **Hindi, Chhattisgarhi (`hne`), Marathi, Tamil, and English**, plus an A4 printable **Banker Credit Appraisal Slip**. |

---

## 🔐 Key Trust Features: Sovereign ARN & DigiLocker Sync

### 1. Copy-Proof Sovereign ARN (`services/dossier_service/` & `/api/v1/dossiers/*`)
Every matched credit application generates a tamper-evident **Application Reference Number (ARN)** persisted to PostgreSQL (or local SQLite fallback) and surfaced alongside a scannable **QR Code** on the Bank Slip.

- **Structured Format:** `SHY-[DISTRICT]-[SERIAL_5_CHARS]-[DOC_FLAGS_5_CHARS]`
  - Example: `SHY-CG409-8472K-APBCI` or `SHY-CG409-BLBK4-AP0XX`
- **Human-Friendly Checksummed Serial (5 chars):** Uses a 32-character alphabet omitting ambiguous glyphs (`0/O`, `1/I`) where character 5 is a deterministic polynomial check digit (`verify_serial_checksum`), catching manual transcription typos at bank counters.
- **5-Character Positional Document Verification Stamp:** Branch officers can read document readiness straight from the ARN suffix:
  - Pos 1: `A` = Aadhaar Verified (`0` = Pending)
  - Pos 2: `P` = PAN Verified (`0` = Pending)
  - Pos 3: `B` = Bank Passbook Verified (`0` = Pending)
  - Pos 4: `C` = Caste Certificate Verified (`X` = Exempt / N/A, `0` = Pending)
  - Pos 5: `I` = Income Certificate Verified (`X` = Exempt / N/A, `0` = Pending)
- **Dedicated Banker Verification Desk ([/banker](frontend/app/banker/page.jsx)):** Branch managers scan the QR code or enter the ARN (protected by an optional **Aadhaar last-4 security challenge** via `GET /api/v1/dossiers/{arn}?aadhaar_challenge=...`), inspect the 5-document positional breakdown, CAPEX/DSCR ratios, and update loan status (`PATCH /api/v1/dossiers/{arn}/status`).

---

### 2. DigiLocker Sync & Scheme-Specific Document Readiness (`/api/schemes/digilocker/*`)
Sahay-AI implements **OAuth 2.0 PKCE (`S256`)** document retrieval alongside an isolated hackathon sandbox so DigiLocker workflows run end-to-end with zero exposure of live citizen PII.

- **Dual Execution Modes (`DIGILOCKER_MODE`):**
  - `mock`: Loads realistic verified citizen personas (`services/mock_digilocker/personas.json`) through an interactive consent modal ([MockDigiLockerModal.jsx](frontend/components/MockDigiLockerModal.jsx)) where users choose which document types (`ADHAR`, `PANCR`, `CASTC`, `INCER`, `UDYAM`) to share.
  - `sandbox`: Connects to official MeriPehchaan / DigiLocker staging endpoints using PKCE challenge/verifier exchange.
- **Auto-Fill & Eligibility Linking:** Verified DigiLocker records automatically populate the applicant's full name and demographic eligibility hints (e.g., women entrepreneur / SC-ST certificate presence).
- **Per-Scheme Document Classification ([SchemeDocumentChecklist.jsx](frontend/components/SchemeDocumentChecklist.jsx)):** Rather than showing a generic template, the readiness card dynamically renders the exact documents required for the **currently selected scheme** and tags each line item cleanly:
  - **Sync DigiLocker:** Digital government credentials (`ADHAR`, `PANCR`, `CASTC`, `INCER`, `DOMCL`, `UDYAM`, `EDU`) synced directly via DigiLocker.
  - **Bank Verification Needed:** Non-DigiLocker artifacts (DPR / project report, machinery quotations, filled scheme forms, recent bank passbooks/statements — with local OCR passbook verification support via `/api/schemes/document-readiness`).

---

## 💰 Business Setup Cost, Target Pricing & Break-Even Feature

Unlike static calculators or unconstrained LLM estimates, Sahay-AI's deterministic unit-economics engine ([unit_economics.py](backend/engine/unit_economics.py) & `POST /api/advisory/unit-economics`) gives entrepreneurs and bank officers an auditable project-viability view across all 8 verified rural trades (`tailor`, `dairy`, `retail`, `vegetable_vendor`, `beauty_parlour`, `electronics_repair`, `carpentry`, `food_processing`):

1. **Itemized Total Business Setup Cost (`CAPEX` + `Working Capital`):**
   - Splits total capital outlay (`project_cost`) into **Fixed CAPEX** (machinery, tools, furniture, weighing scales, FSSAI/Udyam setup) and **Initial Working Capital** (1–2 months of raw materials/inventory, packaging, rent deposit, utilities), grounded in **KVIC PMEGP**, **MoFPI PMFME (ODOP)**, and **NABARD Model Unit Cost Norms**.
   - Automatically adjusts effective capital recovery when capital margin subsidies apply (`PMEGP` 35%/25%/15%, `PM_VISHWAKARMA` ₹15,000 toolkit grant, `CG_UDYAM_KRANTI` linked assistance).
2. **Competition-Aware Selling Price & Net Contribution Margin:**
   - Uses live 5 km OpenStreetMap `competitor_count` (`≤ 3` underserved, `4–10` balanced, `> 10` crowded) to place `recommended_price` within a `[floor_price, recommended_price, premium_price]` band.
   - Calculates real cash profitability (`Contribution Margin = Selling Price − Variable Input Cost`) and applies that net margin in both Break-Even calculations and [finance.py](backend/engine/finance.py)'s daily EMI output metric (`enrich_rural_emi_metrics`).
3. **Dual Break-Even Analysis, Conservative vs. Expected Scenarios & Bank DSCR:**
   - **Operating Break-Even (`units_per_day_with_emi` & `daily_break_even_revenue`):** Exact daily sales volume needed to cover direct raw material costs, monthly fixed OPEX (shop rent + utilities), and bank EMI (`26` or `30` working days/month).
   - **Setup Payback Horizon (Months):** Computes capital recovery time for both **Conservative (~72% lean season demand)** and **Expected steady demand**, guarding cleanly against non-viable pricing (`is_viable: false` instead of dividing by zero).
   - **Bankability (`DSCR`):** Computes `Monthly Net Surplus Before EMI / Monthly EMI` against the `1.25×` MSME appraisal benchmark (`strong ≥ 1.50×`, `bankable ≥ 1.25×`, `marginal < 1.25×`).
4. **Interactive What-If Simulator ([BusinessEconomicsCard.jsx](frontend/components/BusinessEconomicsCard.jsx)):**
   - Lets borrowers slide **Selling Price / Unit** or toggle **Operating from Home / Own Shed (`₹0` shop rent)** to watch daily Break-Even volume, Payback months, Monthly P&L, and `DSCR` recalculate live across Step 1, the printable **Banker Credit Appraisal Slip**, and the **Feasibility Report**.

---

## 🏛️ System Architecture

```
                                      ┌────────────────────────────────────────────────────────┐
                                      │              Next.js 14 Frontend Client                │
                                      │   (HI • HNE • EN • MR • TA • BHASHINI • Leaflet/Maps)  │
                                      └──────────────────────────┬─────────────────────────────┘
                                                                 │ HTTP / JSON
                                                                 ▼
                                      ┌────────────────────────────────────────────────────────┐
                                      │               FastAPI Gateway (Port 8000)              │
                                      │   (/api/advisory/*, /api/schemes/*, /api/v1/dossiers/*)│
                                      └──────┬───────────────────┬──────────────────────┬──────┘
                                             │                   │                      │
                   ┌─────────────────────────┴─────────┐         │         ┌────────────┴──────────────────────┐
                   │                                   │         │         │                                   │
                   ▼                                   ▼         │         ▼                                   ▼
        ┌─────────────────────┐             ┌────────────────────┤  ┌──────────────┐                 ┌───────────────────┐
        │ Engine 1 + UnitEcon │             │      Engine 2      │  │   Engine 3   │                 │ DigiLocker & ARN  │
        │ Feasibility & BEP   │             │ Scheme & Precedence│  │Spatial Router│                 │ Dossier Service   │
        └──────────┬──────────┘             └──────────┬─────────┘  └──────┬───────┘                 └─────────┬─────────┘
                   │                                   │                   │                                   │
      ┌────────────┴────────────┐             ┌────────┴────────┐   ┌──────┴──────┐                   ┌────────┴────────┐
      ▼                         ▼             ▼                 ▼   ▼             ▼                   ▼                 ▼
 ┌─────────┐              ┌───────────┐  ┌─────────┐      ┌────────┐┌─────┐   ┌───────┐           ┌─────────┐     ┌───────────┐
 │OpenStreet│             │Census 2011│  │Rule     │      │Harvest ││Post │   │Solven-│           │DigiLock-│     │Checksummed│
 │Map (OSM)│              │& AIKosh   │  │Engine   │      │EMI Calc││GIS  │   │cy &   │           │er PKCE  │     │ARN + QR   │
 │Overpass │              │& KVIC/DPR │  │(PMMY/SU)│      │Model   ││Index│   │Quota  │           │+ OCR    │     │(/banker)  │
 └─────────┘              └───────────┘  └─────────┘      └────────┘└─────┘   └───────┘           └─────────┘     └───────────┘
```

> 📖 **Deep Dive:** Detailed diagrams, sequence charts, and mathematical models are documented in [ARCHITECTURE.md](ARCHITECTURE.md).

---

## 📊 Verified Data Attribution & References

All data figures displayed on the platform are transparently sourced and cited in-app via [DataSourcesCard.jsx](frontend/components/DataSourcesCard.jsx) and [officialSources.js](frontend/lib/officialSources.js):
- **RGI Census of India 2011 (PCA):** Block/tehsil households, total/rural population, female population, literacy, SC/ST shares, and household industry worker baselines.
- **AIKosh (`aikosh.indiaai.gov.in`) & Ministry of MSME Udyam Registry:** District-level registered Udyam MSME density benchmarks (Durg: `40,117` / `11.12%`; Raipur: `74,910` / `20.78%`).
- **Make in India / CSIDC ODOP Chhattisgarh & MoFPI PMFME:** District ODOP specialization (*Tomato-based Processed Foods* in Durg; *Bakery & Agro Processing* in Raipur).
- **KVIC PMEGP, MoFPI PMFME & NABARD Model Unit Cost Norms:** Auditable CAPEX vs. Working Capital ratios, direct variable costs, Break-Even formulas, and RBI/SBI `DSCR >= 1.25×` norms.
- **OpenStreetMap Overpass / Nominatim / Photon:** Live 5 km local competitor proximity proxy (explicitly noting unorganized informal rural outlets caveat in the UI).
- **Digital India BHASHINI ULCA & RBI IFSC Directory:** Live Indic speech ASR/TTS (**including Chhattisgarhi `hne`**) and verified branch IFSC routing across banks and rural lending institutions.

---

## 🛠️ Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Backend API** | Python 3.10+, FastAPI, Pydantic v2, Uvicorn, HTTPX, python-dotenv |
| **Artificial Intelligence** | Groq API (`openai/gpt-oss-120b`), Google Gemini (`google-genai`), OpenStreetMap Overpass/Nominatim/Photon, Digital India BHASHINI |
| **Financial & DPR Math** | Deterministic Python engines (`finance.py`, `unit_economics.py`) |
| **Dossiers & Spatial DB** | PostgreSQL 15+ / PostGIS 3.3+, SQLite Dossier Fallback, Copy-Proof Checksummed ARN |
| **Computer Vision / OCR** | Tesseract OCR, PyTesseract, Pillow (PIL), OAuth 2.0 PKCE (`S256`) DigiLocker |
| **Frontend Framework** | Next.js 14 (App Router), React 18, Tailwind CSS, QRCode rendering, Web Speech / BHASHINI Audio |
| **Languages Supported** | Hindi (`hi`), Chhattisgarhi (`hne`), English (`en`), Marathi (`mr`), Tamil (`ta`) |

---

## 📂 Repository Structure

```
sahayAI/
├── ARCHITECTURE.md                   # System architecture & math specs
├── README.md                         # Project documentation & UI walkthrough
├── LICENSE                           # MIT License
├── backend/                          # FastAPI gateway service
│   ├── main.py                       # FastAPI entrypoint
│   ├── requirements.txt              # Backend dependencies
│   ├── engine/                       # Deterministic domain engines
│   │   ├── feasibility.py            # Engine 1: Overpass OSM + Census + AIKosh + LLM SWOT
│   │   ├── unit_economics.py         # CAPEX/WC setup cost, target pricing, BEP & DSCR
│   │   ├── finance.py                # Engine 2: Margin multiplier, scheme tiering & EMIs
│   │   ├── spatial.py                # Engine 3: PostGIS & in-memory spatial router
│   │   ├── document_readiness.py     # OCR extraction & identity cross-checking
│   │   ├── bhashini.py               # Digital India BHASHINI ASR/TTS integration
│   │   ├── scheme_metadata.py        # Multilingual scheme eligibility & required docs
│   │   └── rules.py                  # Eligibility aliases and regulatory constants
│   └── routers/
│       ├── advisory.py               # /api/advisory/* (Feasibility, Unit Economics, Full Report)
│       ├── schemes.py                # /api/schemes/* (Match, EMI, DigiLocker Sync, Docs)
│       ├── dossiers.py               # /api/v1/dossiers/* (ARN create, fetch, quick-status, update)
│       └── voice.py                  # /api/voice/* (BHASHINI TTS, ASR & intent parsing)
├── services/                         # Modular standalone services
│   ├── dossier_service/              # ARN checksum generator & PostgreSQL/SQLite persistence
│   └── mock_digilocker/              # Sandbox DigiLocker personas & consent catalog
├── frontend/                         # Next.js 14 frontend application
│   ├── public/                       # UI walkthrough screenshots (UI (1).png .. UI (7).png) & assets
│   ├── app/
│   │   ├── page.jsx                  # Landing page & scheme banner carousel
│   │   ├── business-advisor/         # Feasibility, Live 5km Map, Unit Economics & Bank Slip
│   │   ├── scheme-matcher/           # Credit calculator, DigiLocker sync & Document Readiness
│   │   ├── banker/                   # Institutional Banker Verification Desk (ARN / QR lookup)
│   │   └── faq/                      # Searchable FAQ & 14599 Helpline
│   ├── components/
│   │   ├── BusinessEconomicsCard.jsx # Interactive Setup Cost, Pricing & Break-Even simulator
│   │   ├── SchemeDocumentChecklist.jsx # Per-scheme DigiLocker vs Bank Verification checklist
│   │   ├── MockDigiLockerModal.jsx   # Consent-based DigiLocker OAuth PKCE / persona modal
│   │   ├── DataSourcesCard.jsx       # Verified Gov, AIKosh & Make in India attribution panel
│   │   ├── Navbar.jsx / Footer.jsx   # Multilingual navigation & 14599 CSC helpline
│   │   └── VoiceSummaryPlayer.jsx / VoiceInputButton.jsx # BHASHINI voice UX
│   └── lib/                          # Scheme translations, locations & official references
└── sample_data/                      # Test payloads, SQL seed scripts & API runner
```

---

## 🚀 Getting Started

### 1. Prerequisites
- **Python 3.10+**
- **Node.js 18+** & npm
- *(Optional)* **PostgreSQL + PostGIS** (falls back seamlessly to SQLite for dossiers and in-memory Haversine spatial routing if `DATABASE_URL` is unset)
- *(Optional)* **Tesseract OCR binary** on PATH for manual document OCR parsing

---

### 2. Backend Setup

```bash
cd backend
python -m venv venv

# Windows:
venv\Scripts\activate
# Linux/macOS:
source venv/bin/activate

pip install -r requirements.txt

# Run FastAPI backend (Port 8000)
uvicorn main:app --reload --port 8000
```
- API Root: `http://localhost:8000`
- Interactive OpenAPI Docs: `http://localhost:8000/docs`

*(Key environment variables in `backend/.env`: `GROQ_API_KEY`, `GEMINI_API_KEY`, `BHASHINI_API_KEY` / `BHASHINI_USER_ID`, `DIGILOCKER_MODE=mock`)*

---

### 3. Frontend Setup

In a second terminal window:

```bash
cd frontend
npm install
npm run dev
```
- Web Application: `http://localhost:3000`
- Banker ARN Verification Portal: `http://localhost:3000/banker`

---

## 🧪 Testing & Key API Endpoints

Sahay-AI comes with ready-to-run sample data and automated tests located in [sample_data/](sample_data/).

### Option A: Run the Automated Python Test Runner
With the backend running on port 8000:
```bash
python sample_data/run_tests.py
```
This tests:
1. Health check `/health`
2. Scheme matching `/api/schemes/match`
3. Reducing-balance EMI calculation `/api/schemes/match/{code}/emi`
4. DigiLocker PKCE generation `/api/schemes/digilocker/authorize`
5. Document readiness verification `/api/schemes/document-readiness`
6. Hyper-local feasibility `/api/advisory/feasibility`
7. End-to-end full advisory report `/api/advisory/full-report`

### Option B: Execute REST Requests
Use [sample_data/test_requests.http](sample_data/test_requests.http) inside VS Code (using REST Client) or import into Postman/Bruno.

---

## 🔌 API Reference Highlights

### `POST /api/schemes/match`
Evaluates applicant profile, computes project cost via 10% margin rule, and returns ranked scheme offers.

**Request Body:**
```json
{
  "available_margin": 14000.0,
  "is_women_entrepreneur": true,
  "is_sc_st": true,
  "is_greenfield": true,
  "annual_family_income": 220000.0,
  "is_rural": true,
  "trade_category": "tailor",
  "language": "hi"
}
```

**Response (Summary):**
```json
[
  {
    "scheme_code": "NSFDC_MAHILA_SAMRIDHI",
    "scheme_name": "NSFDC — Mahila Samridhi Yojana",
    "project_cost": 140000.0,
    "loan_amount": 126000.0,
    "margin_required": 14000.0,
    "effective_interest_rate": 0.04,
    "tenure_years": 3,
    "moratorium_months": 3,
    "is_affirmative_scheme": true,
    "rebates_applied": ["SC/ST Category", "Women Concessional Rate"]
  }
]
```

---

### `POST /api/advisory/feasibility`
Queries live OSM competitors, pulls Census demographic baselines, and generates a structured SWOT analysis.

**Request Body:**
```json
{
  "block_name": "patan",
  "latitude": 21.0366,
  "longitude": 81.5369,
  "trade_category": "tailor",
  "radius_meters": 5000,
  "language": "hi"
}
```

---

### `POST /api/advisory/full-report`
Executes the unified end-to-end flow: **Engine 1** (Feasibility) $\to$ **Engine 2** (Scheme Match) $\to$ **Engine 3** (Spatial Partner Allocation) $\to$ **Document Readiness Check**.

---

## 🏆 Key Innovations & Architecture Highlights

1. **Deterministic Rule Engine + Real Grounding:** Rather than asking an LLM to hallucinate government rules, our financial tiering and margin math run on deterministic, auditable Python logic with strict regulatory floors.
2. **Algorithmic Bypass Audit Trail:** When bank branches are skipped due to zero quota or high NPA stress, the system preserves an auditable record explaining why the entrepreneur was routed elsewhere.
3. **Inclusive Dialects & Voice-First Access:** Rural micro-entrepreneurs can listen to their market feasibility in their native dialect and carry a physical, auto-generated **Bank Manager Slip** to minimize branch intimidation.
4. **Zero-PII Dev Sandbox:** The MeriPehchaan / DigiLocker integration contains full PKCE cryptography alongside an isolated sandbox toggle, allowing end-to-end demonstrations without compromising citizen data.

---

## 📜 License

This project is licensed under the MIT License — see the [LICENSE](LICENSE) file for details.
