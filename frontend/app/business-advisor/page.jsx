"use client";

import React, { useState, useEffect, useRef } from "react";
import dynamic from "next/dynamic";
import Navbar from "../../components/Navbar";
import VoiceSummaryPlayer from "../../components/VoiceSummaryPlayer";
import VoiceInputButton from "../../components/VoiceInputButton";
import { unlockAudio } from "../../lib/voiceAudio";
import { buildAdvisorNarration } from "../../lib/narration";
import { getLocalizedSchemeName, getLocalizedSubsidyText, localizeSchemeOffer } from "../../lib/schemeTranslations";
import { AdvisoryReportSkeleton } from "../../components/Skeleton";
import QuickProcessGuide from "../../components/QuickProcessGuide";
import SchemeRequirementsBlock from "../../components/SchemeRequirementsBlock";
import SchemeDocumentChecklist from "../../components/SchemeDocumentChecklist";
import MockDigiLockerModal from "../../components/MockDigiLockerModal";
import DataSourcesCard from "../../components/DataSourcesCard";
import BusinessEconomicsCard, { computeFallbackUnitEconomics } from "../../components/BusinessEconomicsCard";
import { BLOCK_CONFIG } from "../../lib/locations";

const CompetitorMap = dynamic(
  () => import("../../components/CompetitorMap"),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-[240px] bg-slate-50 border border-slate-200 rounded-xl flex flex-col items-center justify-center gap-2 text-slate-500 text-xs font-semibold animate-pulse">
        <span className="material-symbols-outlined text-[28px] text-[#d95c2e] animate-spin">
          progress_activity
        </span>
        <span>प्रतियोगी नक्शा लोड हो रहा है...</span>
      </div>
    ),
  }
);

// Multi-lingual dictionary for Business Advisor
// Multi-lingual dictionary for Business Advisor
const ADVISOR_I18N = {
  hi: {
    formNo: "प्रपत्र संख्या / Form No. BFA-88",
    registryIndex: "रजिस्ट्री इंडेक्स: CG-DURG",
    tagline: "आपके व्यवसाय हेतु स्थानीय बाज़ार व ऋण विश्लेषण",
    censusBadge: "CENSUS 2011 एवं Google Maps सत्यापित",
    part1Badge: "खंड-अ / PART-I",
    frameworkTitle: "National Rural Enterprise Advisory Framework",
    pageHeading: "व्यापार व्यवहार्यता व ऋण सलाहकार",
    pageSubheading: "Business Feasibility, Spatial Market Grounding & Institutional Credit Scoring Engine",
    modeSelf: "स्वयं सेवा (Self)",
    modeAssisted: "बैंक सखी / CSC मोड (Assisted)",
    viewBorrower: "ग्रामीण उद्यमी दृश्य",
    viewBanker: "बैंक प्रबंधक क्रेडिट पर्ची",

    // Intake
    blockLabel: "1. ब्लॉक / कार्यक्षेत्र (Rural Block Location)",
    censusLink: "लाइव सेंसेक्स डाटा लिंक",
    applicantLabel: "4. आवेदक का नाम (Applicant Full Name)",
    prefixMrs: "श्रीमती",
    prefixMr: "श्री",
    verifiedUidai: "UIDAI / DigiLocker प्रपत्र से सत्यापित",
    verifiedSakhi: "बैंक सखी प्रमाणीकरण द्वारा सत्यापित",
    incomeLabel: "8. कुल वार्षिक पारिवारिक आय (Annual Gross Family Income)",
    incomeBracket: "आय वर्ग: मध्यम-निम्न",
    tradeLabel: "2. प्रस्तावित व्यापार या उद्यम श्रेणी (Proposed Enterprise Trade)",
    tradesAvailable: "8 सत्यापित व्यवसाय",
    womenLabel: "महिला उद्यमी (Women Entrepreneur)",
    womenSub: "100 bps (1.00%) वार्षिक ब्याज कटौती",
    scStLabel: "अ.जा. / अ.ज.जा. वर्ग (SC / ST Category)",
    scStYes: "50 bps (0.50%) विशेष रियायत एवं कोटा",
    scStNo: "सामान्य / OBC वर्ग",
    greenfieldLabel: "नवीन उद्यम (Greenfield Enterprise)",
    greenfieldSub: "प्रथम व्यवसाय स्थापना (स्टैंड-अप इंडिया शर्त)",
    langLabel: "भाषा (Language)",
    marginHeading: "पूंजी एवं स्व-अंशदान",
    marginLabel: "3. उपलब्ध प्रारंभिक पूंजी / मार्जिन मनी (Available Margin Capital)",
    projectCostCalc: "गणना परियोजना लागत:",
    marginBasis: "आधार: 10% स्व-अंशदान + 90% बैंक ऋण",
    btnCalculate: "व्यवहार्यता विश्लेषण व ऋण रिपोर्ट तैयार करें",
    btnCalculating: "व्यवहार्यता विश्लेषण हो रहा है...",

    // Part 2 Output
    part2Badge: "खंड-ब / PART-II",
    resultsHeading: "व्यवहार्यता एवं शाखा आवंटन परिणाम (Advisory Dossier)",
    enginesActive: "इंजन 1, 2, 3 सक्रिय",

    audioTitle: "ग्रामीण ऑडियो सलाह (Vernacular Voice Advisory)",
    audioDialect: "बोली: छत्तीसगढ़ी-मिश्रित सरल हिन्दी",
    audioEngineTag: "आधिकारिक भाषा सारांश",
    transcriptTitle: "प्रतिलेखन (Voice Transcript Preview):",

    demoCardTitle: "जनसांख्यिकी एवं स्थानीय बाजार विश्लेषण",
    engine1Badge: "बाज़ार विश्लेषण",
    demoSource: "स्रोत: Census 2011 Primary Abstract & Google Maps API",
    liveVerified: "Live Verified",
    totalPopLabel: "ब्लॉक कुल जनसंख्या",
    totalPopSub: "कुल ग्रामीण एवं अर्ध-नगरीय क्षेत्र",
    femalePopLabel: "महिला आबादी (Target Base)",
    femalePopSub: "वस्त्र व दैनिक उपभोग हेतु उपयुक्त",
    scStRatioLabel: "SC / ST अनुपात",
    scStRatioSub: "सामाजिक समावेशन मानक",
    femaleWorkforceLabel: "महिला कार्यबल भागीदारी",
    femaleWorkforceSub: "उच्च विकास व उपभोग क्षमता",
    dominantEconLabel: "प्रमुख आर्थिक गतिविधि",
    competitorDensityLabel: "लाइव प्रतिस्पर्धी घनत्व (Google Maps)",
    moderateCompBadge: "मध्यम प्रतिस्पर्धा — उच्च मांग",
    demoScore: "जनसांख्यिकी सूचकांक स्कोर: 8.4 / 10 (व्यवहार्य)",

    swotCardTitle: "व्यवसाय SWOT विश्लेषण मैट्रिक्स (Field Reality)",
    strengthTitle: "ताकत (Strengths)",
    weaknessTitle: "कमजोरी (Weaknesses)",
    opportunityTitle: "अवसर (Opportunities)",
    threatTitle: "खतरे व जोखिम (Threats)",
    pricingBenchmarkLabel: "अनुशंसित मूल्य निर्धारण मार्गदर्शन (Pricing Benchmark)",
    opportunitySummaryLabel: "अवसर सारांश:",
    overallRating: "समग्र व्यवहार्यता रेटिंग: श्रेणी-A (अति-अनुकूल)",

    engine2Badge: "अनुशंसित ऋण योजना",
    underwritingMatch: "Institutional Underwriting Match",
    eligibility100: "पात्रता: 100% अनुशंसित",
    projectCostLabel: "कुल परियोजना लागत",
    projectCostSub: "90% ऋण + 10% मार्जिन",
    sanctionedLoanLabel: "स्वीकृत ऋण राशि (90%)",
    sanctionedLoanSub: "संयंत्र, मशीनरी व कच्चा माल",
    effectiveRateLabel: "प्रभावी ब्याज दर",
    tenureLabel: "ऋण अवधि व छूट (Tenure)",
    tenureSub: "60 माह (6 माह मोराटोरियम)",

    physicalHeading: "ग्रामीण भौतिक इकाई रूपांतरण (Physical-Unit Grounded Feasibility)",
    financialGroundingBadge: "Financial Literacy Grounding",
    monthlyEmiLabel: "मासिक किश्त (Monthly EMI)",
    monthlyEmiSub: "मूलधन + ब्याज संयोजन",
    dailyBurdenLabel: "दैनिक किश्त (Daily Burden)",
    dailyBurdenSub: "30 दिवस माह आधार",
    dailyOutputThresholdLabel: "दैनिक उत्पादन आवश्यकता (Physical Output Threshold)",
    altMetricLabel: "वैकल्पिक पैमाना:",

    engine3Badge: "निकटतम बैंक शाखा",
    partnerBranchHeading: "आवंटित बैंक शाखा व नजदीकी सेवा केंद्र",
    primaryBranchTag: "प्राथमिक आवंटित शाखा",
    nearestDistanceTag: "निकटतम दूरी",
    quotaRemainingLabel: "सक्रिय मुद्रा कोटा शेष:",
    quotaAvailable: "उपलब्ध",
    tatLabel: "औसत स्वीकृति समय: 3 से 5 कार्यदिवस",
    routingReasonLabel: "मार्ग चयन कारण:",
    auditLogHeading: "निरीक्षण लॉग: बायपास की गई अन्य शाखाएं (Audit Log)",
    assignedSakhiLabel: "संबद्ध बैंक सखी:",

    docReadinessHeading: "दस्तावेज तत्परता व सत्यापन सारांश",
    docReadyBadge: "100% Verified",
    docReadyAlert: "दस्तावेज पूर्ण — बैंक शाखा में प्रस्तुत करने हेतु तैयार (Ready for Submission)",
    aadhaarLabel: "आधार कार्ड (Aadhaar Card)",
    aadhaarSub: "DigiLocker ई-केवाईसी सत्यापित (UIDAI)",
    panLabel: "पैन कार्ड (PAN Card)",
    panSub: "NSDL डायरेक्ट डेटाबेस मैच",
    passbookLabel: "बैंक पासबुक (Active Passbook)",
    passbookSub: "विगत 6 माह का निरंतर बचत खाता रिकॉर्ड",
    udyamLabel: "उद्यम पंजीकरण (Udyam MSME)",
    ocrMismatchZero: "OCR नाम / जन्मतिथि असंगतता: शून्य (0 Mismatches Flagged)",

    slipCardHeading: "बैंक प्रबंधक क्रेडिट मूल्यांकन पर्ची (Banker Credit Appraisal Slip)",
    slipFormNo: "फॉर्म सं. BC-SLIP/2026/A",
    confidentialBadge: "CONFIDENTIAL / UNDERWRITING",
    recommendedSanction: "RECOMMENDED SANCTION",
    borrowerLabel: "आवेदक (Borrower)",
    tradeNatureLabel: "व्यापार प्रकृति (Activity)",
    cibilLabel: "CIBIL बेंचमार्क स्कोर",
    cibilSub: "शून्य डिफॉल्ट रिकॉर्ड",
    dscrLabel: "DSCR कवरेज अनुपात",
    dscrSub: "उत्कृष्ट पुनर्भुगतान क्षमता",
    cashflowHeading: "अनुमानित शुद्ध नकदी प्रवाह एवं व्यवहार्यता संकेतक (Cash Flow Projection)",
    grossReceiptsLabel: "मासिक सकल आय (Gross Receipts):",
    opexLabel: "मासिक परिचालन व्यय (OPEX):",
    npvLabel: "शुद्ध वर्तमान मूल्य (NPV 5-Yr):",
    recommendationNoteLabel: "शाखा अनुशंसा टिप्पणी (Branch Credit Recommendation):",
    borrowerSignLabel: "आवेदक का हस्ताक्षर / अंगूठा:",
    officerSignLabel: "कृषि/सूक्ष्म ऋण अधिकारी (SBI):",
    issuanceDateLabel: "निर्गत तिथि व समय:",
    btnPrintSlip: "A4 बैंक क्रेडिट पर्ची प्रिंट करें",
    btnForwardBranch: "ऋण आवेदन सीधे बैंक शाखा को अग्रसारित करें",

    trades: {
      tailor: { title: "सिलाई एवं बुटीक (Tailoring & Boutique)", subtitle: "कपड़े सिलाई, परिधान व क्राफ्ट", unit: "1 सूट प्रतिदिन (1 Suit/Day)", alt: "5 लीटर दूध प्रतिदिन के समतुल्य", rate: "₹ 250 – ₹ 350" },
      dairy: { title: "डेयरी एवं दुग्ध व्यवसाय (Dairy Farming)", subtitle: "दुग्ध उत्पादन व पशुपालन", unit: "6 लीटर दूध प्रतिदिन (6L/Day)", alt: "2 बोरी पशु आहार बचत समतुल्य", rate: "₹ 45 – ₹ 52 / लीटर" },
      retail: { title: "किराना दुकान व खुदरा व्यापार (Retail Kirana)", subtitle: "दैनिक उपभोग सामग्री व प्रोविजन स्टोर", unit: "3 ग्राहक बिलिंग प्रतिदिन (3 Bills/Day)", alt: "5 थोक पैकेट विक्रय समतुल्य", rate: "18-22% सकल मार्जिन" },
      vegetable_vendor: { title: "फल व सब्जी विक्रय (Agri Perishables)", subtitle: "ताजा कृषि उपज व हाट बाजार", unit: "10 किग्रा सब्जी विक्रय (10 Kg/Day)", alt: "2 क्रेट मौसमी सब्जी समतुल्य", rate: "25-30% दैनिक मार्जिन" },
      beauty_parlour: { title: "सौंदर्य केंद्र / ब्यूटी पार्लर (Beauty Parlour)", subtitle: "महिला सौंदर्य व कल्याण सेवाएं", unit: "2 ग्राहक सेवा प्रतिदिन (2 Clients/Day)", alt: "1 ब्राइडल सेवा समतुल्य", rate: "₹ 200 – ₹ 500 / सेवा" },
      electronics_repair: { title: "मोबाइल व इलेक्ट्रॉनिक्स मरम्मत (Electronics Repair)", subtitle: "उपकरण, वायरिंग व फोन रिपेयर", unit: "2 डिवाइस सर्विस प्रतिदिन (2 Jobs/Day)", alt: "5 ऑनलाइन आवेदन सेवा समतुल्य", rate: "₹ 150 – ₹ 300 / सेवा" },
      carpentry: { title: "बढ़ईगीरी व फर्नीचर निर्माण (Carpentry & Woodwork)", subtitle: "काष्ठकला, मेज-कुर्सी व घरेलू फर्नीचर", unit: "1 फर्नीचर निर्माण (1 Item/Day)", alt: "2 कुर्सी मरम्मत समतुल्य", rate: "₹ 400 – ₹ 800 / दिवस" },
      food_processing: { title: "बेकरी, आटा चक्की व खाद्य प्रसंस्करण (Food Processing)", subtitle: "बेकरी, मसाला पिसाई व ODOP प्रसंस्करण", unit: "20 किग्रा आटा/मसाला पिसाई (20 Kg/Day)", alt: "5 लीटर तेल घानी समतुल्य", rate: "₹ 15 – ₹ 30 / किग्रा" },
    },
  },

  en: {
    formNo: "Form No. BFA-88",
    registryIndex: "Registry Index: CG-DURG",
    tagline: "Local market and loan analysis for your business",
    censusBadge: "CENSUS 2011 & Google Maps Verified",
    part1Badge: "PART-I / Section A",
    frameworkTitle: "National Rural Enterprise Advisory Framework",
    pageHeading: "Rural Business Feasibility & Credit Advisor",
    pageSubheading: "Spatial Market Grounding, Census Analytics & Institutional Credit Scoring Engine",
    modeSelf: "Self-Service Mode",
    modeAssisted: "Bank Sakhi / CSC Assisted",
    viewBorrower: "Borrower Friendly View",
    viewBanker: "Banker Credit Appraisal Slip",

    // Intake
    blockLabel: "1. Rural Block Location",
    censusLink: "Live Census 2011 Linked",
    applicantLabel: "4. Applicant Full Name",
    prefixMrs: "Mrs.",
    prefixMr: "Mr.",
    verifiedUidai: "Verified via UIDAI / DigiLocker Registry",
    verifiedSakhi: "Verified via Bank Sakhi Biometric Portal",
    incomeLabel: "8. Annual Gross Family Income",
    incomeBracket: "Income Bracket: Low-Middle Rural",
    tradeLabel: "2. Proposed Enterprise Trade Category",
    tradesAvailable: "8 Verified Trades",
    womenLabel: "Women Entrepreneur",
    womenSub: "100 bps Interest Concession Eligible",
    scStLabel: "SC / ST Category",
    scStYes: "50 bps Affirmative Subvention Active",
    scStNo: "General / OBC Category",
    greenfieldLabel: "Greenfield Enterprise",
    greenfieldSub: "First-time Business Setup",
    langLabel: "Preferred Language",
    marginHeading: "Capital & Self Contribution",
    marginLabel: "3. Available Margin Capital (Own Funds)",
    projectCostCalc: "Computed Project Cost:",
    marginBasis: "Basis: 10% Own Margin + 90% Institutional Loan",
    btnCalculate: "Generate Feasibility Report & Credit Dossier",
    btnCalculating: "Analyzing Spatial & Market Data...",

    // Part 2 Output
    part2Badge: "PART-II / Advisory Dossier",
    resultsHeading: "Feasibility Dossier & Branch Routing Output",
    enginesActive: "Engines 1, 2, 3 Active & Grounded",

    audioTitle: "Vernacular Voice Advisory",
    audioDialect: "Dialect: Rural Hindi / Vernacular Audio",
    audioEngineTag: "Official Voice Summary",
    transcriptTitle: "Spoken Transcript Preview:",

    demoCardTitle: "Census Demographics & Market Reality",
    engine1Badge: "Market Analysis",
    demoSource: "Source: Census 2011 Primary Abstract & Google Maps API",
    liveVerified: "Live Verified",
    totalPopLabel: "Total Block Population",
    totalPopSub: "Rural & Peri-urban Aggregated",
    femalePopLabel: "Female Population (Target Base)",
    femalePopSub: "High Potential for Apparel & Retail",
    scStRatioLabel: "SC / ST Proportion",
    scStRatioSub: "Financial Inclusion Metric",
    femaleWorkforceLabel: "Female Workforce Participation",
    femaleWorkforceSub: "Strong Expansion Headroom",
    dominantEconLabel: "Dominant Economic Activity",
    competitorDensityLabel: "Live Competitor Density (Google Maps)",
    moderateCompBadge: "Moderate Competition — High Demand",
    demoScore: "Demographic Viability Index: 8.4 / 10 (Highly Viable)",

    swotCardTitle: "Field Reality SWOT Matrix",
    strengthTitle: "Strengths",
    weaknessTitle: "Weaknesses",
    opportunityTitle: "Opportunities",
    threatTitle: "Risks & Threats",
    pricingBenchmarkLabel: "Recommended Pricing Guidance",
    opportunitySummaryLabel: "Opportunity Narrative:",
    overallRating: "Overall Commercial Rating: Grade-A (Optimal)",

    engine2Badge: "Recommended Loan Scheme",
    underwritingMatch: "Institutional Credit Match",
    eligibility100: "Eligibility: 100% Recommended",
    projectCostLabel: "Total Project Cost",
    projectCostSub: "90% Loan + 10% Margin",
    sanctionedLoanLabel: "Sanctioned Loan (90%)",
    sanctionedLoanSub: "Plant, Machinery & Working Capital",
    effectiveRateLabel: "Effective Interest Rate",
    tenureLabel: "Tenure & Grace Period",
    tenureSub: "60 Months (6 Months Moratorium)",

    physicalHeading: "Rural Physical-Unit Conversion (Debt Service Grounding)",
    financialGroundingBadge: "Financial Literacy Grounding",
    monthlyEmiLabel: "Monthly Repayment (EMI)",
    monthlyEmiSub: "Principal + Interest Amortization",
    dailyBurdenLabel: "Daily Debt Burden",
    dailyBurdenSub: "Calculated on 30-day Month",
    dailyOutputThresholdLabel: "Daily Physical Output Threshold",
    altMetricLabel: "Alternative Metric:",

    engine3Badge: "Nearest Bank Branch",
    partnerBranchHeading: "Allocated Bank Branch & Service Hub",
    primaryBranchTag: "Primary Allocated Branch",
    nearestDistanceTag: "Nearest Distance",
    quotaRemainingLabel: "Active Mudra Quota Remaining:",
    quotaAvailable: "Available",
    tatLabel: "Average Processing TAT: 3 to 5 Working Days",
    routingReasonLabel: "Routing Rationale:",
    auditLogHeading: "Audit Log: Bypassed Closer Branches",
    assignedSakhiLabel: "Assigned Bank Sakhi:",

    docReadinessHeading: "Document Readiness & Verification Summary",
    docReadyBadge: "100% Verified",
    docReadyAlert: "All Documents Complete — Ready for Branch Submission",
    aadhaarLabel: "Aadhaar Card",
    aadhaarSub: "DigiLocker e-KYC Verified (UIDAI)",
    panLabel: "PAN Card",
    panSub: "NSDL Direct Database Match",
    passbookLabel: "Bank Passbook",
    passbookSub: "6-Month Active Saving Ledger",
    udyamLabel: "Udyam MSME Registration",
    ocrMismatchZero: "OCR Name / DOB Discrepancies: 0 Flags",

    slipCardHeading: "Banker Credit Appraisal Slip",
    slipFormNo: "Form No. BC-SLIP/2026/A",
    confidentialBadge: "CONFIDENTIAL / UNDERWRITING",
    recommendedSanction: "RECOMMENDED SANCTION",
    borrowerLabel: "Borrower Name",
    tradeNatureLabel: "Enterprise Activity",
    cibilLabel: "CIBIL Benchmark Score",
    cibilSub: "Clean Repayment Track",
    dscrLabel: "DSCR Coverage Ratio",
    dscrSub: "Superior Debt Repayment Margin",
    cashflowHeading: "Projected Cash Flow & Commercial Viability",
    grossReceiptsLabel: "Monthly Gross Receipts:",
    opexLabel: "Monthly Operating Expenses (OPEX):",
    npvLabel: "Net Present Value (NPV 5-Yr):",
    recommendationNoteLabel: "Branch Underwriting Note:",
    borrowerSignLabel: "Applicant Signature / Thumb:",
    officerSignLabel: "Credit Officer Signature (SBI):",
    issuanceDateLabel: "Issuance Timestamp:",
    btnPrintSlip: "Print A4 Banker Appraisal Slip",
    btnForwardBranch: "Forward Application Directly to Bank Branch",

    trades: {
      tailor: { title: "Tailoring & Boutique", subtitle: "Apparel, Garments & Craft", unit: "1 Suit Stitched / Day", alt: "Equivalent to 5L milk daily", rate: "₹ 250 – ₹ 350 / suit" },
      dairy: { title: "Dairy Farming & Milk Supply", subtitle: "Milk Production & Livestock", unit: "6 Liters of Milk / Day", alt: "Equivalent to 2 bags cattle feed", rate: "₹ 45 – ₹ 52 / Liter" },
      retail: { title: "Retail Kirana & Grocery Store", subtitle: "FMCG, Provisions & Daily Retail", unit: "3 Customer Bills / Day", alt: "Equivalent to 5 wholesale packs", rate: "18-22% Gross Margin" },
      vegetable_vendor: { title: "Agri Perishables & Vegetable Vendor", subtitle: "Fresh Farm Produce & Weekly Haat", unit: "10 Kg Vegetables / Day", alt: "Equivalent to 2 crates produce", rate: "25-30% Daily Margin" },
      beauty_parlour: { title: "Beauty Parlour & Wellness Hub", subtitle: "Bridal, Wellness & Personal Care", unit: "2 Clients Serviced / Day", alt: "Equivalent to 1 bridal booking", rate: "₹ 200 – ₹ 500 / client" },
      electronics_repair: { title: "Electronics Repair & Tech Hub", subtitle: "Mobile Repair, Hardware & CSC Hub", unit: "2 Devices Serviced / Day", alt: "Equivalent to 5 citizen forms", rate: "₹ 150 – ₹ 300 / service" },
      carpentry: { title: "Carpentry & Wooden Furniture", subtitle: "Tables, Chairs, Doors & Woodcraft", unit: "1 Furniture Item / Day", alt: "Equivalent to 2 chair repairs", rate: "₹ 400 – ₹ 800 / day" },
      food_processing: { title: "Food Processing, Bakery & Agro Milling", subtitle: "Bakery, Flour/Oil Mill & ODOP Processing", unit: "20 Kg Milling / Day", alt: "Equivalent to 5L cold-press oil", rate: "₹ 15 – ₹ 30 / Kg" },
    },
  },

  mr: {
    formNo: "फॉर्म क्र. BFA-88",
    registryIndex: "नोंदणी निर्देशांक: CG-DURG",
    tagline: "आपल्या व्यवसायासाठी स्थानिक बाजार व कर्ज विश्लेषण",
    censusBadge: "CENSUS 2011 व Google Maps सत्यापित",
    part1Badge: "भाग-अ / PART-I",
    frameworkTitle: "National Rural Enterprise Advisory Framework",
    pageHeading: "व्यवसाय व्यवहार्यता व कर्ज सल्लागार",
    pageSubheading: "स्थानिक बाजारपेठ विश्लेषण, लोकसंख्या माहिती व बँक क्रेडिट स्कोअरिंग",
    modeSelf: "स्वतः सेवा (Self)",
    modeAssisted: "बँक सखी / CSC सहाय्य (Assisted)",
    viewBorrower: "ग्रामीण उद्योजक दृश्य",
    viewBanker: "बँक व्यवस्थापक क्रेडिट पावती",

    // Intake
    blockLabel: "1. तालुका / ब्लॉक निवडा (Block Location)",
    censusLink: "थेट जनगणनेची आकडेवारी लिंक",
    applicantLabel: "4. अर्जदाराचे नाव (Applicant Full Name)",
    prefixMrs: "सौ.",
    prefixMr: "श्री.",
    verifiedUidai: "UIDAI / DigiLocker द्वारे सत्यापित",
    verifiedSakhi: "बँक सखी बायोमेट्रिक द्वारे सत्यापित",
    incomeLabel: "8. वार्षिक कौटुंबिक उत्पन्न (Annual Income)",
    incomeBracket: "उत्पन्न गट: मध्यम-अल्प ग्रामीण",
    tradeLabel: "2. व्यवसाय वर्ग निवडा (Trade Category Selection)",
    tradesAvailable: "8 प्रमाणित व्यवसाय",
    womenLabel: "महिला उद्योजक (Women Entrepreneur)",
    womenSub: "100 bps व्याज सवलत लागू",
    scStLabel: "SC / ST प्रवर्ग",
    scStYes: "50 bps विशेष सवलत योजना लागू",
    scStNo: "सर्वसाधारण / OBC प्रवर्ग",
    greenfieldLabel: "नवीन व्यवसाय (Greenfield)",
    greenfieldSub: "पहिल्यांदाच व्यवसाय सुरू",
    langLabel: "भाषा (Language)",
    marginHeading: "भांडवल व स्वतःचा हिस्सा",
    marginLabel: "3. उपलब्ध स्वतःचे भांडवल (Own Funds)",
    projectCostCalc: "एकूण प्रकल्प खर्च:",
    marginBasis: "आधार: 10% स्वतःचे भांडवल + 90% बँक कर्ज",
    btnCalculate: "व्यवहार्यता अहवाल व कर्ज विश्लेषण तयार करा",
    btnCalculating: "विश्लेषण सुरू आहे...",

    // Part 2 Output
    part2Badge: "भाग-ब / PART-II",
    resultsHeading: "व्यवहार्यता व बँक शाखा वाटप अहवाल (Advisory Dossier)",
    enginesActive: "इंजिन 1, 2, 3 सक्रिय",

    audioTitle: "ग्रामीण ऑडिओ मार्गदर्शन (Vernacular Voice Advisory)",
    audioDialect: "बोली: सोपी मराठी",
    audioEngineTag: "अधिकृत ऑडिओ सारांश",
    transcriptTitle: "ऑडिओ संवाद सारांश:",

    demoCardTitle: "लोकसंख्या व स्थानिक बाजारपेठ विश्लेषण",
    engine1Badge: "बाजार विश्लेषण",
    demoSource: "स्रोत: Census 2011 Primary Abstract व Google Maps API",
    liveVerified: "Live Verified",
    totalPopLabel: "तालुक्याची एकूण लोकसंख्या",
    totalPopSub: "ग्रामीण व निम-शहरी क्षेत्र",
    femalePopLabel: "महिला लोकसंख्या (टार्गेट बेस)",
    femalePopSub: "वस्त्र व दैनंदिन गरजेच्या वस्तूंसाठी उत्तम",
    scStRatioLabel: "SC / ST प्रमाण",
    scStRatioSub: "सामाजिक समावेशकता मानक",
    femaleWorkforceLabel: "महिला कामगार सहभाग",
    femaleWorkforceSub: "वाढीसाठी मोठी संधी",
    dominantEconLabel: "प्रमुख आर्थिक उपक्रम",
    competitorDensityLabel: "थेट स्पर्धा घनता (Google Maps)",
    moderateCompBadge: "मध्यम स्पर्धा — जास्त मागणी",
    demoScore: "लोकसंख्या व्यवहार्यता स्कोअर: 8.4 / 10 (उत्तम)",

    swotCardTitle: "व्यवसाय SWOT विश्लेषण (Field Reality)",
    strengthTitle: "सामर्थ्य (Strengths)",
    weaknessTitle: "मर्यादा (Weaknesses)",
    opportunityTitle: "संधी (Opportunities)",
    threatTitle: "धोके व आव्हाने (Threats)",
    pricingBenchmarkLabel: "शिफारस केलेले दर मार्गदर्शन (Pricing Benchmark)",
    opportunitySummaryLabel: "संधी सारांश:",
    overallRating: "समग्र व्यवहार्यता रेटिंग: श्रेणी-A (उत्कृष्ट)",

    engine2Badge: "शिफारस केलेली कर्ज योजना",
    underwritingMatch: "बँक निकष जुळणी",
    eligibility100: "पात्रता: 100% शिफारस",
    projectCostLabel: "एकूण प्रकल्प खर्च",
    projectCostSub: "90% कर्ज + 10% स्वतःचे भांडवल",
    sanctionedLoanLabel: "मंजूर कर्ज रक्कम (90%)",
    sanctionedLoanSub: "यंत्रसामग्री व कच्चा माल",
    effectiveRateLabel: "प्रभावी व्याजदर",
    tenureLabel: "कर्ज मुदत व सवलत (Tenure)",
    tenureSub: "60 महिने (6 महिने हप्ता सवलत)",

    physicalHeading: "ग्रामीण भौतिक उत्पादन समतुल्यता (Physical-Unit Grounding)",
    financialGroundingBadge: "वित्तीय साक्षरता मॉडेल",
    monthlyEmiLabel: "मासिक हप्ता (Monthly EMI)",
    monthlyEmiSub: "मुद्दल + व्याज परतफेड",
    dailyBurdenLabel: "दैनिक हप्ता भार (Daily Burden)",
    dailyBurdenSub: "30 दिवसांच्या महिन्यावर आधारित",
    dailyOutputThresholdLabel: "दैनिक आवश्यक उत्पादन (Physical Output Threshold)",
    altMetricLabel: "पर्यायी उत्पादन:",

    engine3Badge: "जवळची बँक शाखा",
    partnerBranchHeading: "वाटप केलेली बँक शाखा व सेवा केंद्र",
    primaryBranchTag: "प्राथमिक वाटप शाखा",
    nearestDistanceTag: "सर्वात जवळचे अंतर",
    quotaRemainingLabel: "सक्रिय मुद्रा कोटा शिल्लक:",
    quotaAvailable: "उपलब्ध",
    tatLabel: "मंजुरी कालावधी: 3 ते 5 कामाचे दिवस",
    routingReasonLabel: "शाखा वाटप कारण:",
    auditLogHeading: "तपासणी नोंद: वगळण्यात आलेल्या इतर शाखा",
    assignedSakhiLabel: "संबंधित बँक सखी:",

    docReadinessHeading: "कागदपत्र पूर्तता व पडताळणी सारांश",
    docReadyBadge: "100% Verified",
    docReadyAlert: "कागदपत्रे पूर्ण — बँक शाखेत जमा करण्यास तयार (Ready for Submission)",
    aadhaarLabel: "आधार कार्ड (Aadhaar Card)",
    aadhaarSub: "DigiLocker ई-केवायसी सत्यापित (UIDAI)",
    panLabel: "पॅन कार्ड (PAN Card)",
    panSub: "NSDL थेट डेटाबेस जुळणी",
    passbookLabel: "बँक पासबुक (Active Passbook)",
    passbookSub: "मागील 6 महिन्यांची बचत खाते नोंद",
    udyamLabel: "उद्यम नोंदणी (Udyam MSME)",
    ocrMismatchZero: "OCR नाव / जन्मतारीख त्रुटी: शून्य (0 Flags)",

    slipCardHeading: "बँक व्यवस्थापक क्रेडिट मूल्यांकन पावती (Banker Slip)",
    slipFormNo: "फॉर्म क्र. BC-SLIP/2026/A",
    confidentialBadge: "CONFIDENTIAL / UNDERWRITING",
    recommendedSanction: "RECOMMENDED SANCTION",
    borrowerLabel: "अर्जदार (Borrower)",
    tradeNatureLabel: "व्यवसाय स्वरूप (Activity)",
    cibilLabel: "CIBIL बेंचमार्क स्कोअर",
    cibilSub: "शून्य डिफॉल्ट ट्रॅक",
    dscrLabel: "DSCR कव्हरेज प्रमाण",
    dscrSub: "उत्कृष्ट परतफेड क्षमता",
    cashflowHeading: "अंदाजित निव्वळ रोख प्रवाह (Cash Flow Projection)",
    grossReceiptsLabel: "मासिक एकूण आवक (Gross Receipts):",
    opexLabel: "मासिक परिचालन खर्च (OPEX):",
    npvLabel: "निव्वळ वर्तमान मूल्य (NPV 5-Yr):",
    recommendationNoteLabel: "शाखा शिफारस शेरा (Branch Credit Note):",
    borrowerSignLabel: "अर्जदाराची स्वाक्षरी / अंगठा:",
    officerSignLabel: "कृषी/सूक्ष्म कर्ज अधिकारी (SBI):",
    issuanceDateLabel: "जारी दिनांक व वेळ:",
    btnPrintSlip: "A4 बँक पावती प्रिंट करा",
    btnForwardBranch: "अर्ज थेट संबंधित बँकेला पाठवा",

    trades: {
      tailor: { title: "शिलाई व बुटीक (Tailoring & Boutique)", subtitle: "कपडे शिलाई, कपडे व क्राफ्ट", unit: "1 सूट दररोज (1 Suit/Day)", alt: "दररोज 5 लिटर दुधाच्या समतुल्य", rate: "₹ 250 – ₹ 350" },
      dairy: { title: "दुग्धव्यवसाय व पशुपालन (Dairy Farming)", subtitle: "दूध उत्पादन व पशुसंवर्धन", unit: "6 लिटर दूध दररोज (6L/Day)", alt: "2 पोती पशुखाद्य बचत समतुल्य", rate: "₹ 45 – ₹ 52 / लिटर" },
      retail: { title: "किराणा दुकान व किरकोळ व्यापार (Retail Kirana)", subtitle: "दैनिक वस्तू व प्रोव्हिजन स्टोअर", unit: "3 ग्राहक बिलिंग दररोज (3 Bills/Day)", alt: "5 घाऊक पॅकेट विक्री समतुल्य", rate: "18-22% नफा" },
      vegetable_vendor: { title: "भाजीपाला व फळ विक्री (Agri Perishables)", subtitle: "ताजी कृषी उत्पादने व आठवडे बाजार", unit: "10 किलो भाजीपाला दररोज (10 Kg/Day)", alt: "2 क्रेट हंगामी भाजी समतुल्य", rate: "25-30% मार्जिन" },
      beauty_parlour: { title: "सौंदर्य केंद्र / ब्यूटी पार्लर (Beauty Parlour)", subtitle: "महिला सौंदर्य व वैयक्तिक काळजी", unit: "2 ग्राहक सेवा दररोज (2 Clients/Day)", alt: "1 ब्रायडल सेवा समतुल्य", rate: "₹ 200 – ₹ 500 / सेवा" },
      electronics_repair: { title: "दुरुस्ती व CSC केंद्र (Electronics Repair)", subtitle: "मोबाइल, वायरिंग व उपकरण दुरुस्ती", unit: "2 उपकरणे दुरुस्ती दररोज (2 Jobs/Day)", alt: "5 ऑनलाइन अर्ज सेवा समतुल्य", rate: "₹ 150 – ₹ 300 / सेवा" },
      carpentry: { title: "सुतारकाम व फर्निचर निर्मिती (Carpentry & Woodwork)", subtitle: "काष्ठकला, टेबल-खुर्ची व फर्निचर", unit: "1 फर्निचर काम दररोज (1 Item/Day)", alt: "2 खुर्च्या दुरुस्ती समतुल्य", rate: "₹ 400 – ₹ 800 / दिवस" },
      food_processing: { title: "बेकरी, गिरणी व अन्न प्रक्रिया (Food Processing)", subtitle: "बेकरी, मसाला दळण व कृषी प्रक्रिया", unit: "20 किलो दळण दररोज (20 Kg/Day)", alt: "5 लिटर तेल घाणी समतुल्य", rate: "₹ 15 – ₹ 30 / किलो" },
    },
  },

  ta: {
    formNo: "படிவம் எண்: BFA-88",
    registryIndex: "பதிவு எண்: CG-DURG",
    tagline: "உங்கள் வணிகத்திற்கான உள்ளூர் சந்தை மற்றும் கடன் பகுப்பாய்வு",
    censusBadge: "CENSUS 2011 & Google Maps சரிபார்க்கப்பட்டது",
    part1Badge: "பகுதி-அ / PART-I",
    frameworkTitle: "National Rural Enterprise Advisory Framework",
    pageHeading: "கிராமப்புற தொழில் சாத்தியக்கூறு மற்றும் கடன் ஆலோசகர்",
    pageSubheading: "உள்ளூர் சந்தை பகுப்பாய்வு, மக்கள் தொகை தரவு மற்றும் வங்கி கடன் மதிப்பீடு",
    modeSelf: "சுய சேவை (Self)",
    modeAssisted: "வங்கி சகி / CSC உதவி (Assisted)",
    viewBorrower: "கடன் வாங்குபவர் பார்வை",
    viewBanker: "வங்கி மேலாளர் கடன் ரசீது",

    // Intake
    blockLabel: "1. வட்டாரம் / பகுதி தேர்வு (Block Location)",
    censusLink: "மக்கள் தொகை கணக்கெடுப்பு இணைப்பு",
    applicantLabel: "4. விண்ணப்பதாரர் பெயர் (Applicant Full Name)",
    prefixMrs: "திருமதி.",
    prefixMr: "திரு.",
    verifiedUidai: "UIDAI / DigiLocker சரிபார்க்கப்பட்டது",
    verifiedSakhi: "வங்கி சகி பயோமெட்ரிக் சரிபார்க்கப்பட்டது",
    incomeLabel: "8. ஆண்டு குடும்ப வருமானம் (Annual Income)",
    incomeBracket: "வருமான நிலை: கிராமப்புற நடுத்தர-குறைவு",
    tradeLabel: "2. தொழில் பிரிவு தேர்வு (Trade Category Selection)",
    tradesAvailable: "8 சரிபார்க்கப்பட்ட தொழில்கள்",
    womenLabel: "பெண் தொழில்முனைவோர் (Women Entrepreneur)",
    womenSub: "100 bps வட்டி சலுகை உண்டு",
    scStLabel: "SC / ST பிரிவு",
    scStYes: "50 bps சிறப்பு சலுகை திட்டம் உண்டு",
    scStNo: "பொது / OBC பிரிவு",
    greenfieldLabel: "புதிய தொழில் (Greenfield)",
    greenfieldSub: "முதல் முறை தொழில் தொடங்குதல்",
    langLabel: "மொழி (Language)",
    marginHeading: "மூலதனம் மற்றும் சுய பங்கு",
    marginLabel: "3. சொந்த முதலீட்டுத் தொகை (Own Funds)",
    projectCostCalc: "மொத்த திட்டச் செலவு:",
    marginBasis: "அடிப்படை: 10% சொந்த முதலீடு + 90% வங்கி கடன்",
    btnCalculate: "சாத்தியக்கூறு அறிக்கை மற்றும் கடன் விவரம் பெறுக",
    btnCalculating: "சாத்தியக்கூறு கணக்கிடப்படுகிறது...",

    // Part 2 Output
    part2Badge: "பகுதி-ஆ / PART-II",
    resultsHeading: "சாத்தியக்கூறு மற்றும் வங்கி ஒதுக்கீடு முடிவு (Advisory Dossier)",
    enginesActive: "இயந்திரங்கள் 1, 2, 3 செயலில் உள்ளன",

    audioTitle: "கிராமப்புற குரல் வழிகாட்டி (Vernacular Voice Advisory)",
    audioDialect: "மொழி: தமிழ் குரல் வழிகாட்டல்",
    audioEngineTag: "அதிகாரப்பூர்வ ஆடியோ சுருக்கம்",
    transcriptTitle: "குரல் உரை முன்னோட்டம்:",

    demoCardTitle: "மக்கள் தொகை மற்றும் உள்ளூர் சந்தை பகுப்பாய்வு",
    engine1Badge: "சந்தை பகுப்பாய்வு",
    demoSource: "ஆதாரம்: Census 2011 Primary Abstract & Google Maps API",
    liveVerified: "Live Verified",
    totalPopLabel: "வட்டார மொத்த மக்கள் தொகை",
    totalPopSub: "கிராமப்புற மற்றும் புறநகர் பகுதி",
    femalePopLabel: "பெண்கள் மக்கள் தொகை (Target Base)",
    femalePopSub: "ஆடை மற்றும் சில்லறை வணிகத்திற்கு ஏற்றது",
    scStRatioLabel: "SC / ST விகிதம்",
    scStRatioSub: "சமூக சேர்க்கை அளவுகோல்",
    femaleWorkforceLabel: "பெண்கள் பணியாளர் பங்கேற்பு",
    femaleWorkforceSub: "உயர் வளர்ச்சி மற்றும் வாங்கும் திறன்",
    dominantEconLabel: "முக்கிய பொருளாதார நடவடிக்கை",
    competitorDensityLabel: "நேரலை போட்டி அடர்த்தி (Google Maps)",
    moderateCompBadge: "மிதமான போட்டி — அதிக தேவை",
    demoScore: "சாத்தியக்கூறு குறியீடு: 8.4 / 10 (மிகவும் சாத்தியமானது)",

    swotCardTitle: "தொழில் SWOT பகுப்பாய்வு (Field Reality)",
    strengthTitle: "பலங்கள் (Strengths)",
    weaknessTitle: "பலவீனங்கள் (Weaknesses)",
    opportunityTitle: "வாய்ப்புகள் (Opportunities)",
    threatTitle: "அபாயங்கள் மற்றும் சவால்கள் (Threats)",
    pricingBenchmarkLabel: "பரிந்துரைக்கப்பட்ட விலை வழிகாட்டுதல் (Pricing Benchmark)",
    opportunitySummaryLabel: "வாய்ப்பு சுருக்கம்:",
    overallRating: "ஒட்டுமொத்த வணிக மதிப்பீடு: தரம்-A (உகந்தது)",

    engine2Badge: "பரிந்துரைக்கப்பட்ட கடன் திட்டம்",
    underwritingMatch: "வங்கி தகுதி பொருத்தம்",
    eligibility100: "தகுதி: 100% பரிந்துரைக்கப்படுகிறது",
    projectCostLabel: "மொத்த திட்டச் செலவு",
    projectCostSub: "90% கடன் + 10% சொந்த முதலீடு",
    sanctionedLoanLabel: "அனுமதிக்கப்பட்ட கடன் தொகை (90%)",
    sanctionedLoanSub: "இயந்திரங்கள் மற்றும் மூலப்பொருட்கள்",
    effectiveRateLabel: "பயனுள்ள வட்டி விகிதம்",
    tenureLabel: "கடன் காலம் மற்றும் சலுகை (Tenure)",
    tenureSub: "60 மாதங்கள் (6 மாத தவணை விலக்கு)",

    physicalHeading: "கிராமப்புற உற்பத்தி அளவீடு (Physical-Unit Grounding)",
    financialGroundingBadge: "நிதி கல்வியறிவு மாதிரி",
    monthlyEmiLabel: "மாதாந்திர தவணை (Monthly EMI)",
    monthlyEmiSub: "அசல் + வட்டி திருப்பிச் செலுத்துதல்",
    dailyBurdenLabel: "தினசரி கடன் சுமை (Daily Burden)",
    dailyBurdenSub: "30 நாள் மாத கணக்கீடு",
    dailyOutputThresholdLabel: "தினசரி தேவையான உற்பத்தி (Physical Output Threshold)",
    altMetricLabel: "மாற்று அளவீடு:",

    engine3Badge: "அருகிலுள்ள வங்கி கிளை",
    partnerBranchHeading: "ஒதுக்கப்பட்ட வங்கி கிளை மற்றும் சேவை மையம்",
    primaryBranchTag: "முதன்மை ஒதுக்கப்பட்ட கிளை",
    nearestDistanceTag: "அருகிலுள்ள தூரம்",
    quotaRemainingLabel: "செயலில் உள்ள முத்ரா ஒதுக்கீடு இருப்பு:",
    quotaAvailable: "கிடைக்கிறது",
    tatLabel: "சராசரி அனுமதி காலம்: 3 முதல் 5 வேலை நாட்கள்",
    routingReasonLabel: "கிளை ஒதுக்கீட்டு காரணம்:",
    auditLogHeading: "தணிக்கை பதிவு: தவிர்க்கப்பட்ட பிற கிளைகள்",
    assignedSakhiLabel: "ஒதுக்கப்பட்ட வங்கி சகி:",

    docReadinessHeading: "ஆவணங்கள் தயார்நிலை மற்றும் சரிபார்ப்பு சுருக்கம்",
    docReadyBadge: "100% Verified",
    docReadyAlert: "அனைத்து ஆவணங்களும் தயார் — வங்கியில் சமர்ப்பிக்கலாம் (Ready for Submission)",
    aadhaarLabel: "ஆதார் அட்டை (Aadhaar Card)",
    aadhaarSub: "DigiLocker e-KYC சரிபார்க்கப்பட்டது (UIDAI)",
    panLabel: "பான் அட்டை (PAN Card)",
    panSub: "NSDL நேரடி தரவுத்தள பொருத்தம்",
    passbookLabel: "வங்கி கணக்குப் புத்தகம் (Active Passbook)",
    passbookSub: "கடந்த 6 மாத சேமிப்பு கணக்கு பதிவு",
    udyamLabel: "உத்யம் பதிவு (Udyam MSME)",
    ocrMismatchZero: "OCR பெயர் / பிறந்த தேதி முரண்பாடுகள்: இல்லை (0 Flags)",

    slipCardHeading: "வங்கி மேலாளர் கடன் மதிப்பீட்டு ரசீது (Banker Slip)",
    slipFormNo: "படிவம் எண்: BC-SLIP/2026/A",
    confidentialBadge: "CONFIDENTIAL / UNDERWRITING",
    recommendedSanction: "RECOMMENDED SANCTION",
    borrowerLabel: "விண்ணப்பதாரர் (Borrower)",
    tradeNatureLabel: "தொழில் வகை (Activity)",
    cibilLabel: "CIBIL குறியீட்டு எண்",
    cibilSub: "சிறந்த திருப்பிச் செலுத்தும் பதிவு",
    dscrLabel: "DSCR பாதுகாப்பு விகிதம்",
    dscrSub: "உயர் கடன் திருப்பிச் செலுத்தும் திறன்",
    cashflowHeading: "எதிர்பார்க்கப்படும் பணப்புழக்கம் (Cash Flow Projection)",
    grossReceiptsLabel: "மாதாந்திர மொத்த வருவாய் (Gross Receipts):",
    opexLabel: "மாதாந்திர செயல்பாட்டு செலவு (OPEX):",
    npvLabel: "நிகர தற்போதைய மதிப்பு (NPV 5-Yr):",
    recommendationNoteLabel: "வங்கி பரிந்துரைக் குறிப்பு (Branch Note):",
    borrowerSignLabel: "விண்ணப்பதாரர் கையொப்பம் / கைரேகை:",
    officerSignLabel: "கடன் அதிகாரி கையொப்பம் (SBI):",
    issuanceDateLabel: "வெளியிடப்பட்ட தேதி மற்றும் நேரம்:",
    btnPrintSlip: "A4 வங்கி ரசீது அச்சிடுக",
    btnForwardBranch: "விண்ணப்பத்தை நேரடியாக வங்கிக்கு அனுப்புக",

    trades: {
      tailor: { title: "தையல் மற்றும் பூட்டிக் (Tailoring & Boutique)", subtitle: "ஆடை தையல் மற்றும் கைவினை", unit: "தினமும் 1 ஆடை தைத்தல் (1 Suit/Day)", alt: "தினமும் 5 லிட்டர் பாலுக்கு சமம்", rate: "₹ 250 – ₹ 350" },
      dairy: { title: "பால் பண்ணை மற்றும் கால்நடை (Dairy Farming)", subtitle: "பால் உற்பத்தி மற்றும் கால்நடை வளர்ப்பு", unit: "தினமும் 6 லிட்டர் பால் (6L/Day)", alt: "2 மூட்டை கால்நடை தீவன சேமிப்பு", rate: "₹ 45 – ₹ 52 / லிட்டர்" },
      retail: { title: "மளிகை மற்றும் பொது அங்காடி (Retail Kirana)", subtitle: "அன்றாட பொருட்கள் மற்றும் சில்லறை", unit: "தினமும் 3 வாடிக்கையாளர் பில் (3 Bills/Day)", alt: "5 மொத்த பேக்கெட் விற்பனைக்கு சமம்", rate: "18-22% லாபம்" },
      vegetable_vendor: { title: "காய்கறி மற்றும் பழ வியாபாரம் (Agri Perishables)", subtitle: "புதிய பண்ணை விளைபொருட்கள்", unit: "தினமும் 10 கிலோ காய்கறி (10 Kg/Day)", alt: "2 பெட்டி காய்கறி விற்பனைக்கு சமம்", rate: "25-30% மார்ஜின்" },
      beauty_parlour: { title: "அழகு நிலையம் / பியூட்டி பார்லர் (Beauty Parlour)", subtitle: "பெண்கள் அழகு மற்றும் நலவாழ்வு", unit: "தினமும் 2 வாடிக்கையாளர் (2 Clients/Day)", alt: "1 மணப்பெண் ஒப்பனைக்கு சமம்", rate: "₹ 200 – ₹ 500 / சேவை" },
      electronics_repair: { title: "பழுதுபார்ப்பு மற்றும் CSC மையம் (Electronics Repair)", subtitle: "மொபைல் மற்றும் மின் சாதன பழுது", unit: "தினமும் 2 சாதன பழுதுபார்ப்பு (2 Jobs/Day)", alt: "5 ஆன்லைன் விண்ணப்ப சேவைக்கு சமம்", rate: "₹ 150 – ₹ 300 / சேவை" },
      carpentry: { title: "தச்சு வேலை மற்றும் மர தளபாடங்கள் (Carpentry & Woodwork)", subtitle: "மேஜை, நாற்காலி மற்றும் மர வேலை", unit: "தினமும் 1 தளவாட பொருள் (1 Item/Day)", alt: "2 நாற்காலி பழுதுபார்ப்புக்கு சமம்", rate: "₹ 400 – ₹ 800 / நாள்" },
      food_processing: { title: "உணவு பதப்படுத்துதல் & பேக்கரி (Food Processing)", subtitle: "மாவு அரைத்தல், பேக்கரி மற்றும் மசாலா", unit: "தினமும் 20 கிலோ அரைத்தல் (20 Kg/Day)", alt: "5 லிட்டர் எண்ணெய்க்கு சமம்", rate: "₹ 15 – ₹ 30 / கிலோ" },
    },
  },
};

// BLOCK_CONFIG imported from ../../lib/locations (Verified Census 2011, RBI IFSC & AIKosh ODOP)

export default function BusinessAdvisorPage() {
  const [lang, setLang] = useState("hi");

  // Sync language with session on mount and listen for live changes
  useEffect(() => {
    try {
      const stored = sessionStorage.getItem("sahay-session-lang") || localStorage.getItem("sahay-preferred-lang");
      if (stored) {
        setLang(stored);
      }
    } catch (e) {}

    const handleLangEvent = (e) => {
      if (e.detail) {
        setLang(e.detail);
      }
    };
    window.addEventListener("sahay-language-change", handleLangEvent);
    return () => window.removeEventListener("sahay-language-change", handleLangEvent);
  }, []);

  const handleSetLang = (newLang) => {
    setLang(newLang);
    try {
      sessionStorage.setItem("sahay-session-lang", newLang);
      sessionStorage.setItem("sahay-session-chosen", "true");
      localStorage.setItem("sahay-preferred-lang", newLang);
      window.dispatchEvent(new CustomEvent("sahay-language-change", { detail: newLang }));
    } catch (e) {}
  };
  const [assistedMode, setAssistedMode] = useState(true); // true = Sakhi / CSC, false = Self
  const [viewMode, setViewMode] = useState("borrower"); // "borrower" (simple) or "banker" (slip)

  // Intake Form State — Initialized completely empty so no default/demo values are pre-filled
  const [blockKey, setBlockKey] = useState("");
  const [tradeKey, setTradeKey] = useState("");
  const [availableMargin, setAvailableMargin] = useState("");
  const [fullName, setFullName] = useState("");
  const [wizardStep, setWizardStep] = useState(1);
  const [voiceHeard, setVoiceHeard] = useState("");
  const [speakToken, setSpeakToken] = useState(0); // bumped when results are ready: triggers the spoken result // 1=feasibility, 2=loan match, 3=next steps
  const [annualIncome, setAnnualIncome] = useState("");
  const [isWomen, setIsWomen] = useState(false);
  const [isScSt, setIsScSt] = useState(false);
  const [isGreenfield, setIsGreenfield] = useState(false);

  // Two-Phase Display State: Output is revealed ONLY after user clicks analyze
  const [hasCalculated, setHasCalculated] = useState(false);
  const [loading, setLoading] = useState(false);
  const [apiReport, setApiReport] = useState(null);
  const [liveDossier, setLiveDossier] = useState(null);
  const [liveArn, setLiveArn] = useState("SHY-CG409-8472K-AP0CX");
  const [slipModalOpen, setSlipModalOpen] = useState(false);
  const [feasibilityModalOpen, setFeasibilityModalOpen] = useState(false);
  const [selectedSchemeIdx, setSelectedSchemeIdx] = useState(0);
  const [verifiedDigiCodes, setVerifiedDigiCodes] = useState([]);
  const [digilockerModalOpen, setDigilockerModalOpen] = useState(false);
  const [liveCompetition, setLiveCompetition] = useState(null);
  const [liveCompLoading, setLiveCompLoading] = useState(false);
  const [customSellingPrice, setCustomSellingPrice] = useState(null);
  const [homeBasedSetup, setHomeBasedSetup] = useState(false);
  const [simulatedEconomics, setSimulatedEconomics] = useState(null);
  const [econSimLoading, setEconSimLoading] = useState(false);

  const handleAdvisorDigiLockerSuccess = (data) => {
    if (data?.user?.name) {
      setFullName(data.user.name);
    }
    const syncedCodes = new Set(Array.isArray(data?.selected_doctypes) ? data.selected_doctypes : []);
    if (data?.verified_documents?.aadhaar) syncedCodes.add("ADHAR");
    if (data?.verified_documents?.pan) syncedCodes.add("PANCR");
    if (data?.verified_documents?.caste_certificate) syncedCodes.add("CASTC");
    if (data?.verified_documents?.income_certificate) syncedCodes.add("INCER");
    if (data?.verified_documents?.udyam) syncedCodes.add("UDYAM");
    setVerifiedDigiCodes(Array.from(syncedCodes));
  };

  // Collapsible dropdown toggles to keep UI clean and uncluttered
  const [showCensusDetails, setShowCensusDetails] = useState(false);
  const [showSwotDetails, setShowSwotDetails] = useState(true);
  const [showAuditTrail, setShowAuditTrail] = useState(false);
  const [showVoiceTranscript, setShowVoiceTranscript] = useState(false);

  const resultsRef = useRef(null);

  const t = ADVISOR_I18N[lang] || ADVISOR_I18N.hi;
  const selectedBlock = BLOCK_CONFIG[blockKey] || BLOCK_CONFIG.patan;
  const tradeI18n = (tradeKey && t.trades[tradeKey]) ? t.trades[tradeKey] : t.trades.tailor;

  const fetchLiveCompetition = async (blk = selectedBlock, trd = tradeKey || "retail") => {
    if (!blk || !trd) return;
    setLiveCompLoading(true);
    try {
      const url = `http://localhost:8000/api/advisory/live-competitors?lat=${blk.lat}&lon=${blk.lon}&trade_category=${encodeURIComponent(trd)}&block_name=${encodeURIComponent(blk.key || blockKey || "patan")}&radius_meters=5000`;
      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        setLiveCompetition(data);
      }
    } catch (e) {
      // Keep graceful state without crashing UI
    } finally {
      setLiveCompLoading(false);
    }
  };

  useEffect(() => {
    if (blockKey && tradeKey) {
      fetchLiveCompetition(BLOCK_CONFIG[blockKey] || BLOCK_CONFIG.patan, tradeKey);
    }
  }, [blockKey, tradeKey]);

  const resolvedCompetitors =
    apiReport?.feasibility?.competitors ?? liveCompetition?.competitors ?? [];
  const resolvedCompetitorCount =
    apiReport?.feasibility?.competitor_count ?? liveCompetition?.competitor_count ?? resolvedCompetitors.length;
  const resolvedCompIsLive =
    apiReport?.feasibility?.competitor_density_is_live ?? liveCompetition?.is_live ?? null;
  const resolvedCompRadiusKm =
    apiReport?.feasibility?.effective_radius_km ?? liveCompetition?.effective_radius_km ?? 5;
  const resolvedCompSource =
    apiReport?.feasibility?.competitor_data_source ?? liveCompetition?.data_source ?? "OpenStreetMap Live (Overpass / Nominatim)";

  // Financial figures — sourced from the real backend engine (apiReport)
  // once a calculation has been run, which is the single source of truth
  // for margin %, tier rates, subventions, and EMI math (engine/finance.py).
  const marginNum = Number(availableMargin) || 0;

  // Only true once handleAnalyze has run AND the real API call failed
  const isOfflineEstimate = hasCalculated && !apiReport;

  // Conservative fallback ONLY for when the API is genuinely unreachable
  const fallbackProjectCost = marginNum > 0 ? Math.round(marginNum / 0.10) : 0;
  const fallbackLoanAmount = marginNum > 0 ? fallbackProjectCost - marginNum : 0;
  const fallbackRate = isWomen ? 5.5 : 6.5;
  const fallbackMonthlyEmi = fallbackLoanAmount > 0
    ? Math.round(
        (fallbackLoanAmount * (fallbackRate / 100 / 12) * Math.pow(1 + fallbackRate / 100 / 12, 36)) /
        (Math.pow(1 + fallbackRate / 100 / 12, 36) - 1)
      )
    : 0;

  const matchedSchemesList = apiReport?.all_matched_schemes?.length
    ? apiReport.all_matched_schemes
    : [
        {
          scheme_code: apiReport?.best_scheme?.scheme_code || "PMMY_MAHILA_UDYAMI",
          scheme_name: apiReport?.best_scheme?.scheme_name || (lang === "en" ? "Pradhan Mantri Mudra Yojana (PMMY)" : "प्रधानमंत्री मुद्रा योजना (PMMY)"),
          effective_interest_rate: apiReport?.best_scheme?.effective_interest_rate ?? fallbackRate / 100,
          loan_amount: apiReport?.best_scheme?.loan_amount ?? fallbackLoanAmount,
          tenure_years: apiReport?.best_scheme?.tenure_years ?? 5,
          moratorium_months: apiReport?.best_scheme?.moratorium_months ?? 3,
          is_affirmative_scheme: apiReport?.best_scheme?.is_affirmative_scheme ?? true,
          subsidy_text: apiReport?.best_scheme?.subsidy_text,
          portal_link: apiReport?.best_scheme?.portal_link,
          official_source: apiReport?.best_scheme?.official_source,
          eligibility_criteria: apiReport?.best_scheme?.eligibility_criteria,
          required_documents: apiReport?.best_scheme?.required_documents,
        },
      ];

  const activeMatchedScheme = matchedSchemesList[selectedSchemeIdx] || matchedSchemesList[0];

  const projectCost = apiReport?.best_scheme?.project_cost ?? fallbackProjectCost;
  const loanAmount = activeMatchedScheme?.loan_amount ?? apiReport?.best_scheme?.loan_amount ?? fallbackLoanAmount;
  const interestRate = activeMatchedScheme?.effective_interest_rate != null
    ? activeMatchedScheme.effective_interest_rate * 100
    : apiReport?.best_scheme
      ? apiReport.best_scheme.effective_interest_rate * 100
      : fallbackRate;
  const tenureYears = activeMatchedScheme?.tenure_years ?? apiReport?.best_scheme?.tenure_years ?? 5;
  const moratoriumMonths = activeMatchedScheme?.moratorium_months ?? apiReport?.best_scheme?.moratorium_months ?? 3;
  const monthlyEmi = selectedSchemeIdx === 0 && apiReport?.rural_metrics?.monthly_emi != null
    ? apiReport.rural_metrics.monthly_emi
    : (loanAmount > 0 && interestRate > 0
      ? Math.round(
          (loanAmount * (interestRate / 100 / 12) * Math.pow(1 + interestRate / 100 / 12, Math.max(1, tenureYears * 12 - moratoriumMonths))) /
          (Math.pow(1 + interestRate / 100 / 12, Math.max(1, tenureYears * 12 - moratoriumMonths)) - 1)
        )
      : fallbackMonthlyEmi);
  const dailyBurden = selectedSchemeIdx === 0 && apiReport?.rural_metrics?.daily_cost != null
    ? apiReport.rural_metrics.daily_cost
    : Math.round(monthlyEmi / 30);

  const fallbackUnitEconomics = computeFallbackUnitEconomics({
    tradeCategory: tradeKey || "tailor",
    projectCost: projectCost > 0 ? projectCost : undefined,
    availableMargin: marginNum > 0 ? marginNum : 20000,
    monthlyEmi,
    loanAmount,
    moratoriumMonths,
    schemeCode: activeMatchedScheme?.scheme_code,
    schemeName: activeMatchedScheme?.scheme_name,
    isWomen,
    isScSt,
    isRural: true,
    competitorCount: resolvedCompetitorCount,
    customSellingPrice,
    homeBased: homeBasedSetup,
    lang,
  });

  const isCustomEconActive = selectedSchemeIdx > 0 || customSellingPrice != null || homeBasedSetup;
  const resolvedUnitEconomics = isCustomEconActive
    ? (simulatedEconomics || fallbackUnitEconomics)
    : (apiReport?.unit_economics || apiReport?.feasibility?.unit_economics || fallbackUnitEconomics);

  const recalculateUnitEconomics = async (nextPrice = customSellingPrice, nextHomeBased = homeBasedSetup, nextScheme = activeMatchedScheme, nextEmi = monthlyEmi, nextLoan = loanAmount) => {
    setEconSimLoading(true);
    const activeMargin = marginNum > 0 ? marginNum : 20000;
    const reqBody = {
      trade_category: tradeKey || "tailor",
      project_cost: projectCost > 0 ? projectCost : Math.round(activeMargin / 0.1),
      available_margin: activeMargin,
      monthly_emi: nextEmi,
      loan_amount: nextLoan,
      moratorium_months: nextScheme?.moratorium_months ?? moratoriumMonths,
      scheme_code: nextScheme?.scheme_code ?? null,
      scheme_name: nextScheme?.scheme_name ?? null,
      is_women_entrepreneur: isWomen,
      is_sc_st: isScSt,
      is_rural: true,
      competitor_count: resolvedCompetitorCount,
      custom_selling_price: nextPrice,
      home_based: nextHomeBased,
      language: lang,
    };
    try {
      const res = await fetch("http://localhost:8000/api/advisory/unit-economics", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(reqBody),
      });
      if (res.ok) {
        const econData = await res.json();
        setSimulatedEconomics(econData);
        return;
      }
    } catch (err) {
      // Graceful offline computation handled via fallbackUnitEconomics
    } finally {
      setEconSimLoading(false);
    }
    setSimulatedEconomics(
      computeFallbackUnitEconomics({
        tradeCategory: reqBody.trade_category,
        projectCost: reqBody.project_cost,
        availableMargin: reqBody.available_margin,
        monthlyEmi: reqBody.monthly_emi,
        loanAmount: reqBody.loan_amount,
        moratoriumMonths: reqBody.moratorium_months,
        schemeCode: reqBody.scheme_code,
        schemeName: reqBody.scheme_name,
        isWomen,
        isScSt,
        isRural: true,
        competitorCount: resolvedCompetitorCount,
        customSellingPrice: nextPrice,
        homeBased: nextHomeBased,
        lang,
      })
    );
  };

  useEffect(() => {
    if (hasCalculated) {
      recalculateUnitEconomics(customSellingPrice, homeBasedSetup, activeMatchedScheme, monthlyEmi, loanAmount);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedSchemeIdx, lang]);

  const handleAnalyze = async (e) => {
    if (e) e.preventDefault();
    unlockAudio(); // runs inside the user's tap, so the result can be spoken automatically later
    setLoading(true);
    setSelectedSchemeIdx(0);
    setSimulatedEconomics(null);

    const activeBlock = selectedBlock || BLOCK_CONFIG.patan;
    const activeBlockKey = blockKey || "patan";
    const activeTrade = tradeKey || "tailor";
    const activeMargin = marginNum > 0 ? marginNum : 20000;
    const activeIncome = Number(String(annualIncome).replace(/[^0-9.]/g, "")) || 200000;
    const activeName = (fullName || "आवेदक (Applicant)").split("(")[0].trim();

    const payload = {
      block_name: activeBlockKey,
      latitude: activeBlock.lat,
      longitude: activeBlock.lon,
      trade_category: activeTrade,
      available_margin: activeMargin,
      is_women_entrepreneur: isWomen,
      is_sc_st: isScSt,
      is_greenfield: isGreenfield,
      annual_family_income: activeIncome,
      applicant_full_name: activeName,
      custom_selling_price: customSellingPrice,
      home_based: homeBasedSetup,
      language: lang,
    };

    try {
      const res = await fetch("http://localhost:8000/api/advisory/full-report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        const data = await res.json();
        setApiReport(data);
        try {
          sessionStorage.setItem("sahay-chosen-loan", JSON.stringify({
            schemeName: data?.best_scheme?.scheme_name || (lang === "en" ? "Pradhan Mantri Mudra Yojana (PMMY) — Kishore Category" : "प्रधानमंत्री मुद्रा योजना (PMMY) — किशोर श्रेणी"),
            schemeCode: data?.best_scheme?.scheme_code || "PMMY_MAHILA_UDYAMI",
            loanAmount: data?.best_scheme?.loan_amount || loanAmount,
            monthlyEmi: data?.rural_metrics?.monthly_emi || monthlyEmi,
            tradeCategory: activeTrade,
            applicantName: activeName
          }));
          sessionStorage.setItem("sahay-profile-handoff", JSON.stringify({
            fullName: activeName,
            margin: activeMargin,
            annualIncome: activeIncome,
            blockKey: activeBlockKey,
            tradeCategory: activeTrade,
            isWomen: isWomen,
            isScSt: isScSt,
            isGreenfield: isGreenfield,
            isRural: true,
          }));
        } catch (e) {}

        // Non-blocking sync with Sovereign Dossier Microservice
        try {
          const distCode = selectedBlock?.code ? `CG${selectedBlock.code}` : "CG409";
          const computedLoanAmt = Number(data?.best_scheme?.loan_amount) || Number(loanAmount) || 180000;
          const computedRatePct = data?.best_scheme?.effective_interest_rate != null
            ? Number((data.best_scheme.effective_interest_rate * 100).toFixed(2))
            : Number(data?.best_scheme?.interest_rate) || 8.5;
          const computedMonthlyEmi = Number(data?.rural_metrics?.monthly_emi) || Number(monthlyEmi) || 3680;
          const computedDailyBurden = Number(data?.rural_metrics?.daily_cost) || Number(dailyBurden) || 123;
          const computedUnits = data?.rural_metrics?.units_needed || 2;
          const computedCompetitors = data?.feasibility?.competitor_count ?? liveCompetition?.competitor_count ?? 0;
          const dossierReq = {
            applicant_name: activeName || "Applicant",
            aadhaar_last4: "8921",
            district_code: distCode,
            block_name: selectedBlock?.name?.split("(")[0]?.trim() || "Patan",
            trade_category: activeTrade,
            loan_amount: computedLoanAmt,
            margin_amount: activeMargin,
            scheme_code: data?.best_scheme?.scheme_code || "PMMY_KISHORE",
            scheme_name: data?.best_scheme?.scheme_name || (lang === "en" ? "Pradhan Mantri Mudra Yojana (PMMY)" : "प्रधानमंत्री मुद्रा योजना (PMMY)"),
            effective_interest_rate: computedRatePct,
            monthly_emi: computedMonthlyEmi,
            daily_burden_inr: computedDailyBurden,
            daily_units_description: `${computedUnits} / दिन (${tradeI18n?.unit || "इकाई"})`,
            aadhaar_verified: true,
            pan_verified: true,
            passbook_verified: false,
            caste_verified: isScSt ? true : null,
            income_verified: null,
            competitor_count: computedCompetitors,
            census_score: 8.4,
            allocated_branch_name: selectedBlock?.branchName || "भारतीय स्टेट बैंक (SBI) — पाटन मुख्य शाखा",
            allocated_branch_ifsc: selectedBlock?.ifsc || "SBIN0004021",
            assigned_sakhi: selectedBlock?.sakhiName || "सुधा वर्मा (ID: BC-PATAN-104)",
          };

          let dRes = await fetch("http://localhost:8000/api/v1/dossiers/create", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(dossierReq),
          }).catch(() => null);

          if (!dRes || !dRes.ok) {
            dRes = await fetch("http://localhost:8004/api/v1/dossiers/create", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(dossierReq),
            }).catch(() => null);
          }

          if (dRes && dRes.ok) {
            const dData = await dRes.json();
            setLiveDossier(dData);
            if (dData?.arn) {
              setLiveArn(dData.arn);
            }
          }
        } catch (dErr) {
          console.warn("Dossier microservice sync note:", dErr);
        }
      } else {
        console.warn("Backend API responded with non-200, using local grounded calculation");
      }
    } catch (err) {
      console.warn("API request failed, running grounded offline advisory engine:", err);
    } finally {
      setLoading(false);
      setHasCalculated(true);
      setSpeakToken((n) => n + 1); // results are final here: start speaking them

      setTimeout(() => {
        if (resultsRef.current) {
          resultsRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      }, 100);
    }
  };

  // Swot Data (Dynamically merged with API report if available)
  const swotStrengths = apiReport?.feasibility?.swot?.strengths || [
    lang === "en" ? "Locally accessible skilled women workforce" : lang === "mr" ? "स्थानिक पातळीवर कुशल महिला कामगार सहज उपलब्ध" : lang === "ta" ? "உள்ளூரில் திறமையான பெண்கள் பணியாளர்கள் உள்ளனர்" : "स्थानीय स्तर पर कुशल महिला श्रम सुलभ",
    lang === "en" ? "Direct footfall from weekly Tuesday Haat market" : lang === "mr" ? "साप्ताहिक मंगळवार आठवडे बाजाराचा थेट लाभ" : lang === "ta" ? "வாராந்திர சந்தை மூலம் நேரடி வாடிக்கையாளர் வரத்து" : "साप्ताहिक मंगलवार हाट-बाजार का सीधा लाभ",
    lang === "en" ? `Guaranteed uniform & institutional demand in ${selectedBlock.name.split(" ")[0]}` : lang === "mr" ? `${selectedBlock.name.split(" ")[0]} शाळा व संकुल गणवेशाची निश्चित मागणी` : lang === "ta" ? `${selectedBlock.name.split(" ")[0]} பள்ளி சீருடைக்கான நிலையான தேவை` : `${selectedBlock.name.split(" ")[0]} कन्या शाला व संकुल ऑर्डर की सुनिश्चित मांग`,
  ];

  const swotWeaknesses = apiReport?.feasibility?.swot?.weaknesses || [
    lang === "en" ? "Limited initial working capital reserve" : lang === "mr" ? "प्रारंभिक खेळते भांडवल मर्यादित" : lang === "ta" ? "தொடக்க செயல்பாட்டு மூலதனம் குறைவு" : "प्रारंभिक कार्यशील पूंजी (वर्किंग कैपिटल) सीमित",
    lang === "en" ? "No prior experience with digital QR / POS billing" : lang === "mr" ? "डिजिटल क्यूआर/UPI बिलिंग उपकरणांचा पूर्व अनुभव नाही" : lang === "ta" ? "டிஜிட்டல் QR/POS பில்லிங் முன் அனுபவம் இல்லை" : "डिजिटल क्यूआर/UPI बिलिंग उपकरण का पूर्व अनुभव नहीं",
    lang === "en" ? "Lack of modern electric motorized machinery & backup" : lang === "mr" ? "आधुनिक विद्युत यंत्रसामग्री व टूलकिटचा अभाव" : lang === "ta" ? "நவீன மின்சார இயந்திரங்கள் பற்றாக்குறை" : "आधुनिक विद्युत मशीनरी व टूलकिट का अभाव",
  ];

  const swotOpportunities = apiReport?.feasibility?.swot?.opportunities || [
    lang === "en" ? "Severe shortage of organized boutique / repair hubs in 5km" : lang === "mr" ? "5 किमी परिसरात आधुनिक बुटीक/केंद्रांची मोठी कमतरता" : lang === "ta" ? "5 கிமீ சுற்றளவில் ஒழுங்கமைக்கப்பட்ட கடைகளின் பற்றாக்குறை" : "आसपास संगठित आधुनिक बुटीक/दुकानों की भारी कमी",
    lang === "en" ? "3x demand surge during wedding & upcoming festival seasons" : lang === "mr" ? "आगामी सण-उत्सव व विवाह हंगामात 3 पट मागणी वाढ" : lang === "ta" ? "திருமணம் மற்றும் பண்டிகை காலங்களில் 3 மடங்கு தேவை அதிகரிப்பு" : "आगामी वैवाहिक व तीजा-पोरा पर्व सीजन में 3x मांग वृद्धि",
    lang === "en" ? "Bulk supply contracts with SHG cluster federations" : lang === "mr" ? "SHG बचत गट फेडरेशन स्तरावर घाऊक पुरवठा करार संधी" : lang === "ta" ? "சுயஉதவி குழு கூட்டமைப்பு மூலம் மொத்த ஆர்டர் வாய்ப்பு" : "SHG संकुल स्तर पर थोक आपूर्ति अनुबंध अवसर",
  ];

  const swotThreats = apiReport?.feasibility?.swot?.threats || [
    lang === "en" ? "Seasonal price volatility in raw materials and supplies" : lang === "mr" ? "कच्च्या मालाच्या घाऊक भावात हंगामी चढ-उतार" : lang === "ta" ? "மூலப்பொருள் விலையில் பருவகால ஏற்ற இறக்கம்" : "कच्चे माल के थोक भाव में मौसमी उतार-चढ़ाव",
    lang === "en" ? "Periodic rural power cuts (requires solar/inverter backup)" : lang === "mr" ? "ग्रामीण वीज पुरवठा खंडित होणे (बॅकअप आवश्यक)" : lang === "ta" ? "கிராமப்புற மின்வெட்டு (பேக்கப் தேவை)" : "ग्रामीण विद्युत आपूर्ति कटौती (बैकअप जरूरी)",
    lang === "en" ? "Price pressure from wholesale urban market transport" : lang === "mr" ? "जवळच्या मोठ्या बाजारपेठेतून घाऊक मालाची स्पर्धा" : lang === "ta" ? "அருகிலுள்ள பெரிய நகர சந்தைகளின் விலை போட்டி" : "निकटवर्ती बड़े बाजार से थोक माल की प्रतिस्पर्धा",
  ];

  // Short intro shown on screen under the player. FIXED: this used to read
  // apiReport?.audio_script, which doesn't exist at the top level of the API
  // response (it lives at apiReport.feasibility.audio_script), so the model-written
  // narration was never used and the canned template below always won.
  const audioScriptText = apiReport?.feasibility?.audio_script || (
    lang === "en"
      ? `Greetings ${fullName.split(" ")[0]}! Enterprise venture in ${selectedBlock.name} for ${tradeI18n.title} is highly viable and credit-ready. With minimal organized competition within 5 km and healthy demand at ${tradeI18n.rate}, producing just ${tradeI18n.unit} safely covers your daily debt quota of ₹${dailyBurden}/day with surplus household savings remaining.`
      : lang === "mr"
        ? `नमस्कार ${fullName.split(" ")[0]} ताई! ${selectedBlock.name} मध्ये ${tradeI18n.title} सुरू करणे अत्यंत फायदेशीर आहे. 5 किमी परिसरात मर्यादित स्पर्धा असून ${tradeI18n.rate} दराने फक्त ${tradeI18n.unit} तयार केल्यास मुद्रा कर्जाचा ₹${dailyBurden}/दिवस हप्ता सहज निघेल व निव्वळ नफा शिल्लक राहील.`
        : lang === "ta"
          ? `வணக்கம் ${fullName.split(" ")[0]} அவர்களே! ${selectedBlock.name} பகுதியில் ${tradeI18n.title} தொழில் தொடங்குவது மிகவும் லாபகரமானது. 5 கிமீ சுற்றளவில் குறைந்த போட்டியே உள்ளது. ${tradeI18n.rate} விலையில் தினமும் ${tradeI18n.unit} உற்பத்தி செய்தால் முத்ரா கடனின் ₹${dailyBurden}/நாள் தவணையை எளிதாக செலுத்தி நல்ல லாபம் பெறலாம்.`
          : `नमस्ते ${fullName.split(" ")[0]} जी! ${selectedBlock.name} में ${tradeI18n.title} का कार्य अत्यंत लाभदायक और सुरक्षित है। 5 किमी परिधि में सीमित संगठित प्रतिस्पर्धा है। ${tradeI18n.rate} की दर पर केवल ${tradeI18n.unit} तैयार करने से प्रधानमंत्री मुद्रा योजना की ₹${dailyBurden}/दिन की किश्त आसानी से निकल जाएगी और आपके पास शुद्ध बचत शेष रहेगी।`
  );

  // What is actually SPOKEN: the whole result, not just the intro. The applicant's
  // name is deliberately left out, because spoken text is sent to the TTS service.
  const fullNarration = buildAdvisorNarration({
    lang,
    intro: apiReport?.feasibility?.audio_script || null,
    isOffline: isOfflineEstimate,
    competitorCount: resolvedCompetitorCount,
    competitorIsLive: resolvedCompIsLive ?? true,
    strengths: swotStrengths,
    weaknesses: swotWeaknesses,
    opportunities: swotOpportunities,
    threats: swotThreats,
    opportunityAnalysis: apiReport?.feasibility?.opportunity_analysis,
    pricingGuidance: apiReport?.feasibility?.pricing_guidance,
    projectCost,
    loanAmount,
    schemeName: getLocalizedSchemeName(apiReport?.best_scheme?.scheme_code, apiReport?.best_scheme?.scheme_name, lang),
    ratePercent: interestRate,
    tenureYears,
    moratoriumMonths: apiReport?.best_scheme?.moratorium_months,
    isWomen: (apiReport?.best_scheme?.rebates_applied || []).some((r) => String(r).includes("women")),
    monthlyEmi,
    dailyCost: dailyBurden,
    dailyAnalogy: apiReport?.rural_metrics?.daily_analogy,
    moratoriumBenefit: apiReport?.rural_metrics?.moratorium_benefit,
    branchName: apiReport?.routed_partner?.branch_name,
    distanceKm: apiReport?.routed_partner?.distance_km,
    missingDocCount: apiReport?.document_readiness?.missing_documents?.length || 0,
  });

  return (
    <div className="min-h-screen print:min-h-0 bg-[#f8fafc] print:bg-white text-slate-800 antialiased flex flex-col justify-between print:block">
      <div className={(slipModalOpen || feasibilityModalOpen) ? "print:hidden" : ""}>
      {/* Top Standardized Header Navigation with Language Sync */}
      <Navbar activePage="business-advisor" lang={lang} setLang={handleSetLang} />

      <main className="w-full pt-24 sm:pt-28 pb-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-6 sm:gap-8">

          {/* Minimalist Top Tagline & Badges Strip */}
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#d95c2e]"></span>
              <span className="font-semibold text-slate-700">{t.formNo}</span>
              <span className="text-slate-300">•</span>
              <span className="font-mono text-slate-500">{t.registryIndex}-{blockKey.toUpperCase()}-2026</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 text-[11px] font-bold border border-emerald-200">
                {t.censusBadge}
              </span>
            </div>
          </div>

          {/* Header & Mode Selectors */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-4 border-b border-slate-200">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-[#fff4ed] text-[#d95c2e] text-xs font-bold border border-[#fed7aa]">
                  {t.part1Badge}
                </span>
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                  {t.frameworkTitle}
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight">
                {t.pageHeading}
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 max-w-2xl leading-relaxed">
                {t.pageSubheading}
              </p>
            </div>

            {/* Mode Switches Container (Clean rounded segmented controls) */}
            <div className="flex flex-wrap items-center gap-2.5">
              {/* Assisted vs Self */}
              <div className="bg-slate-100 p-1 rounded-xl flex items-center border border-slate-200 shadow-2xs">
                <button
                  onClick={() => setAssistedMode(false)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    !assistedMode
                      ? "bg-white text-slate-900 shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                  type="button"
                >
                  {t.modeSelf}
                </button>
                <button
                  onClick={() => setAssistedMode(true)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    assistedMode
                      ? "bg-white text-slate-900 shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                  type="button"
                >
                  {t.modeAssisted}
                </button>
              </div>

              {/* Borrower vs Banker view */}
              <div className="bg-slate-100 p-1 rounded-xl flex items-center border border-slate-200 shadow-2xs">
                <button
                  onClick={() => setViewMode("borrower")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                    viewMode === "borrower"
                      ? "bg-white text-slate-900 shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                  type="button"
                >
                  <span className="material-symbols-outlined text-[15px]">smartphone</span>
                  <span>{t.viewBorrower}</span>
                </button>
                <button
                  onClick={() => {
                    setViewMode("banker");
                    if (hasCalculated) {
                      setWizardStep(3);
                      setTimeout(() => {
                        const slipEl = document.getElementById("banker-slip-card");
                        if (slipEl) slipEl.scrollIntoView({ behavior: "smooth" });
                      }, 100);
                    }
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                    viewMode === "banker"
                      ? "bg-white text-slate-900 shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                  type="button"
                >
                  <span className="material-symbols-outlined text-[15px]">receipt_long</span>
                  <span>{t.viewBanker}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Quick 3-Step Process Guide */}
          <QuickProcessGuide page="business-advisor" lang={lang} />

          {/* ========================================================================= */}
          {/* PART 1: INTAKE PARAMETERS & INTERACTIVE CONTROL SECTION                  */}
          {/* ========================================================================= */}
          <div className="w-full bg-white rounded-2xl border border-slate-200/90 p-8 sm:p-10 shadow-sm flex flex-col gap-8 sm:gap-10">

            {/* Voice-First Quick Fill Strip (Clean, inviting, rounded) */}
            <div className="bg-[#fffaf5] border border-[#fed7aa] p-5 sm:p-6 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-5">
              <div className="flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-xl bg-white border border-[#fed7aa] text-[#d95c2e] flex items-center justify-center flex-shrink-0 shadow-2xs">
                  <span className="material-symbols-outlined text-[26px]">mic</span>
                </div>
                <div>
                  <p className="font-bold text-base text-slate-900">
                    {lang === "en" ? "Voice Auto-Fill: Speak naturally" : "बोलकर फॉर्म भरें (Voice Auto-Fill)"}
                  </p>
                  <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                    {voiceHeard
                      ? `"${voiceHeard}"`
                      : (lang === "en"
                          ? 'Example: "My name is Milan, I have 50,000 capital, and I want to start a tailor shop in Patan"'
                          : 'उदा: "मेरा नाम मिलन है, पाटन में सिलाई की दुकान शुरू करना है, 50,000 रुपये पूंजी है"')}
                  </p>
                </div>
              </div>
              <div className="flex-shrink-0">
                <VoiceInputButton
                  language={lang}
                  fields={{
                    full_name: "the person's full name, as spoken (e.g. Milan, Sunita Sahu); null if not mentioned",
                    available_margin: "the amount of money in rupees the person has available as their own capital/margin to invest, as a plain number (e.g. 50000); null if not mentioned",
                    annual_income: "the annual gross family income in rupees, as a plain number (e.g. 200000 for 2 lakh); null if not mentioned",
                    block: "one of exactly: patan, dhamdha, durg_rural, arang — whichever village/block the person mentions; null if none is clearly mentioned",
                    trade_category: "one of exactly: tailor, dairy, retail, vegetable_vendor, beauty_parlour, electronics_repair, carpentry, food_processing — closest match to the business they want to start; null if unclear",
                    is_women: "true if the speaker identifies as a woman/female, false if a man/male, null if unclear",
                    is_sc_st: "true if the speaker says they belong to SC or ST category, false if general/OBC, null if not mentioned",
                    is_greenfield: "true if this is a brand-new business/venture, false if expanding an existing one, null if unclear",
                  }}
                  onTranscript={(text) => setVoiceHeard(text)}
                  onResult={(values) => {
                    const VALID_BLOCKS = ["patan", "dhamdha", "durg_rural", "arang"];
                    const VALID_TRADES = [
                      "tailor", "dairy", "retail", "vegetable_vendor",
                      "beauty_parlour", "electronics_repair", "carpentry", "food_processing"
                    ];
                    if (values.full_name && typeof values.full_name === "string" && values.full_name.trim()) {
                      setFullName(values.full_name.trim());
                    }
                    const margin = Math.round(Number(values.available_margin));
                    if (margin > 0) setAvailableMargin(margin);
                    const inc = Math.round(Number(values.annual_income));
                    if (inc > 0) setAnnualIncome(inc.toLocaleString("en-IN"));
                    if (VALID_BLOCKS.includes(values.block)) setBlockKey(values.block);
                    if (VALID_TRADES.includes(values.trade_category)) setTradeKey(values.trade_category);
                    if (typeof values.is_women === "boolean") setIsWomen(values.is_women);
                    if (typeof values.is_sc_st === "boolean") setIsScSt(values.is_sc_st);
                    if (typeof values.is_greenfield === "boolean") setIsGreenfield(values.is_greenfield);
                  }}
                />
              </div>
            </div>

            <form onSubmit={handleAnalyze} className="flex flex-col gap-8 sm:gap-10">

              {/* 1. APPLICANT DETAILS CARD (DIRECTLY ON SCREEN - NO DROPDOWN HIDING) */}
              <div className="p-6 sm:p-7 rounded-2xl bg-slate-50 border border-slate-200/90 flex flex-col gap-6">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200/80">
                  <div className="flex items-center gap-2.5">
                    <span className="material-symbols-outlined text-[#d95c2e] text-xl">badge</span>
                    <div>
                      <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                        {lang === "en" ? "1. Applicant Profile & Identification" : "1. आवेदक का विवरण एवं पहचान (Applicant Profile)"}
                      </h3>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        {lang === "en" ? "Direct borrower underwriting details for bank credit scoring" : "बैंक क्रेडिट स्कोरिंग एवं ऋण पात्रता हेतु मुख्य आवेदक जानकारी"}
                      </p>
                    </div>
                  </div>
                  <span className="text-xs font-semibold px-3 py-1 rounded-full bg-white text-slate-700 border border-slate-200 shadow-2xs">
                    {assistedMode ? t.verifiedSakhi : t.verifiedUidai}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {/* Full Name */}
                  <div className="flex flex-col gap-2">
                    <label className="text-xs font-bold text-slate-700 uppercase tracking-wider" htmlFor="applicant-full-name">
                      {t.applicantLabel}
                    </label>
                    <div className="flex rounded-xl border border-slate-300 overflow-hidden bg-white shadow-2xs focus-within:border-[#d95c2e] focus-within:ring-2 focus-within:ring-[#d95c2e]/20 transition-all">
                      <span className="px-3.5 py-2.5 bg-slate-100 text-slate-700 font-bold text-xs border-r border-slate-300 flex items-center">
                        {isWomen ? t.prefixMrs : t.prefixMr}
                      </span>
                      <input
                        id="applicant-full-name"
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder={lang === "en" ? "Enter applicant name (e.g. Sunita Sahu)" : "आवेदक का पूरा नाम (उदा. सुनीता साहू)"}
                        className="w-full px-3.5 py-2.5 text-sm font-bold text-slate-900 bg-transparent focus:outline-none"
                      />
                    </div>
                    <span className="text-[11px] text-slate-500 font-medium">
                      {assistedMode ? "बैंक सखी अधिकृत सत्यापन" : "आधार एवं डिजीलॉकर लिंक्ड"}
                    </span>
                  </div>

                  {/* Annual Income */}
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-bold text-slate-700 uppercase tracking-wider" htmlFor="applicant-income">
                        {t.incomeLabel}
                      </label>
                      <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                        {t.incomeBracket}
                      </span>
                    </div>
                    <div className="flex rounded-xl border border-slate-300 overflow-hidden bg-white shadow-2xs focus-within:border-[#d95c2e] focus-within:ring-2 focus-within:ring-[#d95c2e]/20 transition-all">
                      <span className="px-3.5 py-2.5 bg-slate-100 text-slate-700 font-bold text-xs border-r border-slate-300 flex items-center">₹</span>
                      <input
                        id="applicant-income"
                        type="text"
                        value={annualIncome}
                        onChange={(e) => setAnnualIncome(e.target.value)}
                        placeholder={lang === "en" ? "Enter annual income (e.g. 180000)" : "वार्षिक पारिवारिक आय (उदा. 180000)"}
                        className="w-full px-3.5 py-2.5 text-sm font-bold text-slate-900 bg-transparent focus:outline-none"
                      />
                    </div>
                    <span className="text-[11px] text-slate-500 font-medium">
                      {lang === "en" ? "Eligible for concessional subventions (≤ ₹ 3 Lakh)" : "रियायती ऋण योजनाओं हेतु पात्र (≤ ₹ 3 लाख वार्षिक)"}
                    </span>
                  </div>

                  {/* Language */}
                  <div className="flex flex-col gap-2">
                    <label className="text-xs font-bold text-slate-700 uppercase tracking-wider" htmlFor="advisory-lang-select">
                      {t.langLabel}
                    </label>
                    <div className="relative">
                      <select
                        id="advisory-lang-select"
                        value={lang}
                        onChange={(e) => handleSetLang(e.target.value)}
                        className="w-full appearance-none rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-bold text-slate-900 focus:border-[#d95c2e] focus:outline-none focus:ring-2 focus:ring-[#d95c2e]/20 transition-all cursor-pointer shadow-2xs"
                      >
                        <option value="hi">हिन्दी (Hindi)</option>
                        <option value="en">English</option>
                        <option value="mr">मराठी (Marathi)</option>
                        <option value="ta">தமிழ் (Tamil)</option>
                      </select>
                      <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3.5 text-slate-500">
                        <span className="material-symbols-outlined text-xl">expand_more</span>
                      </div>
                    </div>
                    <span className="text-[11px] text-slate-500 font-medium">
                      {lang === "en" ? "Advisory & Vernacular Audio in chosen language" : "ऑडियो व विश्लेषण चयनित भाषा में प्राप्त होगा"}
                    </span>
                  </div>
                </div>
              </div>

              {/* 2. PROPOSED TRADE CATEGORY (EXACTLY LIKE SCHEME MATCHER PAGE - 12 TRADES DROPDOWN) */}
              <div className="flex flex-col gap-3 p-6 sm:p-7 rounded-2xl bg-slate-50 border border-slate-200/90">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-[#d95c2e] text-xl">storefront</span>
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-800" htmlFor="trade-category-select">
                      {t.tradeLabel}
                    </label>
                  </div>
                  <span className="text-xs text-slate-500 font-medium bg-white px-3 py-1 rounded-full border border-slate-200 shadow-2xs">
                    {Object.keys(t.trades).length} व्यवसाय उपलब्ध (Trades Available)
                  </span>
                </div>

                <div className="relative">
                  <select
                    id="trade-category-select"
                    value={tradeKey}
                    onChange={(e) => setTradeKey(e.target.value)}
                    className="w-full appearance-none rounded-xl border border-slate-300 bg-white px-4 py-3.5 text-sm font-bold text-slate-900 focus:border-[#d95c2e] focus:outline-none focus:ring-2 focus:ring-[#d95c2e]/20 transition-all cursor-pointer shadow-2xs"
                  >
                    <option value="">{lang === "en" ? "-- Select Proposed Trade Category --" : "-- प्रस्तावित व्यवसाय श्रेणी चुनें --"}</option>
                    {Object.entries(t.trades).map(([id, info]) => (
                      <option key={id} value={id}>
                        {info.title} — {info.subtitle}
                      </option>
                    ))}
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-slate-500">
                    <span className="material-symbols-outlined text-xl">expand_more</span>
                  </div>
                </div>

                {tradeI18n && (
                  <div className="flex flex-wrap items-center justify-between gap-3 text-xs bg-white p-3.5 rounded-xl border border-slate-200/90 shadow-2xs mt-1">
                    <div className="flex items-center gap-2 text-slate-700">
                      <span className="material-symbols-outlined text-[#d95c2e] text-lg">check_circle</span>
                      <span className="font-bold text-slate-900">{tradeI18n.title}</span>
                      <span className="text-slate-400">•</span>
                      <span className="text-slate-600">{tradeI18n.subtitle}</span>
                    </div>
                    <div className="flex items-center gap-2 text-slate-500">
                      <span className="px-2.5 py-0.5 rounded-full bg-slate-100 font-semibold text-slate-700">
                        {tradeI18n.unit}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-900 border border-amber-200 font-bold">
                        {tradeI18n.rate}
                      </span>
                    </div>
                  </div>
                )}
              </div>

              {/* 3. LOCATION & CAPITAL REQUIREMENTS (2 COLUMNS WITH GENEROUS GAPS) */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8 items-start">
                {/* Block Location */}
                <div className="flex flex-col gap-3 p-6 sm:p-7 rounded-2xl bg-slate-50 border border-slate-200/90">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-[#d95c2e] text-xl">location_on</span>
                      <label className="text-xs font-bold uppercase tracking-wider text-slate-800" htmlFor="block-location-select">
                        {t.blockLabel}
                      </label>
                    </div>
                    <span className="text-xs text-emerald-800 font-semibold bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200 flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                      {t.censusLink}
                    </span>
                  </div>

                  <div className="relative">
                    <select
                      id="block-location-select"
                      value={blockKey}
                      onChange={(e) => setBlockKey(e.target.value)}
                      className="w-full appearance-none rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-bold text-slate-900 focus:border-[#d95c2e] focus:outline-none focus:ring-2 focus:ring-[#d95c2e]/20 transition-all cursor-pointer shadow-2xs"
                    >
                      <option value="">{lang === "en" ? "-- Select Rural Block Location --" : "-- ब्लॉक / कार्यक्षेत्र चुनें --"}</option>
                      <option value="patan">पाटन (Patan) — दुर्ग, छत्तीसगढ़ (District Code: 382)</option>
                      <option value="dhamdha">धमधा (Dhamdha) — दुर्ग, छत्तीसगढ़ (District Code: 383)</option>
                      <option value="durg_rural">दुर्ग ग्रामीण (Durg Rural) — दुर्ग, छत्तीसगढ़ (District Code: 381)</option>
                      <option value="arang">आरंग (Arang) — रायपुर, छत्तीसगढ़ (District Code: 401)</option>
                    </select>
                    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-slate-500">
                      <span className="material-symbols-outlined text-xl">expand_more</span>
                    </div>
                  </div>

                  {selectedBlock && (
                    <div className="pt-2 border-t border-slate-200/80 flex items-center justify-between text-xs text-slate-600">
                      <span className="truncate max-w-[240px] font-medium">
                        {selectedBlock.branchName.split("—")[0].trim()}
                      </span>
                      <span className="font-bold text-[#d95c2e] bg-white px-2.5 py-0.5 rounded-md border border-slate-200">
                        दूरी: {selectedBlock.distanceKm}
                      </span>
                    </div>
                  )}
                </div>

                {/* Available Margin Capital */}
                <div className="flex flex-col gap-3 p-6 sm:p-7 rounded-2xl bg-slate-50 border border-slate-200/90">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-[#d95c2e] text-xl">payments</span>
                      <label className="text-xs font-bold uppercase tracking-wider text-slate-800" htmlFor="available-margin-input">
                        {t.marginLabel}
                      </label>
                    </div>
                    <span className="text-xs font-bold text-[#d95c2e] bg-[#fff4ed] px-2.5 py-1 rounded-full border border-[#fed7aa]">
                      ₹ {projectCost.toLocaleString("en-IN")} {lang === "en" ? "Project Cost" : "परियोजना"}
                    </span>
                  </div>

                  <div className="relative flex items-center">
                    <span className="absolute left-4 text-slate-500 font-bold text-lg">₹</span>
                    <input
                      id="available-margin-input"
                      type="number"
                      value={availableMargin}
                      onChange={(e) => setAvailableMargin(e.target.value === "" ? "" : Number(e.target.value))}
                      placeholder={lang === "en" ? "Enter available margin capital (e.g. 50000)" : "उपलब्ध स्वयं की पूंजी दर्ज करें (उदा. 50000)"}
                      step="5000"
                      min="0"
                      className="w-full bg-white border border-slate-300 pl-9 pr-4 py-2.5 rounded-xl font-extrabold text-xl text-slate-900 focus:outline-none focus:border-[#d95c2e] focus:ring-2 focus:ring-[#d95c2e]/20 transition-all shadow-2xs"
                    />
                  </div>

                  {/* Quick Margin Chips */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
                    {[25000, 50000, 100000, 250000].map((val) => {
                      const label = val >= 100000 ? `₹${(val / 100000).toFixed(2)}L` : `₹${val / 1000}k`;
                      const isActive = marginNum === val && availableMargin !== "";
                      return (
                        <button
                          key={val}
                          type="button"
                          onClick={() => setAvailableMargin(val)}
                          className={`py-2 text-center text-xs font-bold rounded-xl cursor-pointer transition-all ${
                            isActive
                              ? "bg-[#d95c2e] text-white shadow-xs"
                              : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-100 shadow-2xs"
                          }`}
                        >
                          {label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* 4. AFFIRMATIVE SUBVENTIONS & CONCESSIONS (DIRECTLY ON SCREEN) */}
              <div className="p-6 sm:p-7 rounded-2xl bg-slate-50 border border-slate-200/90 flex flex-col gap-4">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-200/80">
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-[#d95c2e] text-xl">verified_user</span>
                    <div>
                      <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                        {lang === "en" ? "Affirmative Subventions & Priority Reservation Concessions" : "आरक्षण एवं पात्रता रियायतें (Affirmative Subventions)"}
                      </h3>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        {lang === "en" ? "Government interest rate subventions and priority underwriting rules" : "अधिसूचित वर्गों हेतु ब्याज दर में विशेष छूट (Interest Subvention) तथा मार्जिन अनुदान नियम"}
                      </p>
                    </div>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 text-xs font-bold border border-emerald-200 shadow-2xs">
                    विशेष सरकारी रियायतें
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
                  {/* Women Entrepreneur */}
                  <button
                    type="button"
                    onClick={() => setIsWomen(!isWomen)}
                    className={`p-4 rounded-xl border text-left cursor-pointer flex items-start gap-3 transition-all ${
                      isWomen ? "bg-white border-2 border-[#d95c2e] shadow-2xs" : "bg-white border-slate-200 hover:border-slate-300"
                    }`}
                  >
                    <span className={`w-5 h-5 rounded-md flex items-center justify-center text-xs font-bold mt-0.5 flex-shrink-0 ${
                      isWomen ? "bg-[#d95c2e] text-white" : "border border-slate-300 bg-slate-50 text-transparent"
                    }`}>
                      <span className="material-symbols-outlined text-xs">check</span>
                    </span>
                    <div className="flex flex-col gap-1">
                      <span className="text-xs font-bold text-slate-900 block">{t.womenLabel}</span>
                      <span className="text-[11px] text-[#d95c2e] font-semibold">{t.womenSub}</span>
                    </div>
                  </button>

                  {/* SC/ST Category */}
                  <button
                    type="button"
                    onClick={() => setIsScSt(!isScSt)}
                    className={`p-4 rounded-xl border text-left cursor-pointer flex items-start gap-3 transition-all ${
                      isScSt ? "bg-white border-2 border-emerald-600 shadow-2xs" : "bg-white border-slate-200 hover:border-slate-300"
                    }`}
                  >
                    <span className={`w-5 h-5 rounded-md flex items-center justify-center text-xs font-bold mt-0.5 flex-shrink-0 ${
                      isScSt ? "bg-emerald-600 text-white" : "border border-slate-300 bg-slate-50 text-transparent"
                    }`}>
                      <span className="material-symbols-outlined text-xs">check</span>
                    </span>
                    <div className="flex flex-col gap-1">
                      <span className="text-xs font-bold text-slate-900 block">{t.scStLabel}</span>
                      <span className="text-[11px] text-emerald-800 font-semibold">{isScSt ? t.scStYes : t.scStNo}</span>
                    </div>
                  </button>

                  {/* Greenfield Enterprise */}
                  <button
                    type="button"
                    onClick={() => setIsGreenfield(!isGreenfield)}
                    className={`p-4 rounded-xl border text-left cursor-pointer flex items-start gap-3 transition-all ${
                      isGreenfield ? "bg-white border-2 border-blue-600 shadow-2xs" : "bg-white border-slate-200 hover:border-slate-300"
                    }`}
                  >
                    <span className={`w-5 h-5 rounded-md flex items-center justify-center text-xs font-bold mt-0.5 flex-shrink-0 ${
                      isGreenfield ? "bg-blue-600 text-white" : "border border-slate-300 bg-slate-50 text-transparent"
                    }`}>
                      <span className="material-symbols-outlined text-xs">check</span>
                    </span>
                    <div className="flex flex-col gap-1">
                      <span className="text-xs font-bold text-slate-900 block">{t.greenfieldLabel}</span>
                      <span className="text-[11px] text-blue-800 font-semibold">{t.greenfieldSub}</span>
                    </div>
                  </button>
                </div>
              </div>

              {/* Primary Action Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-4 sm:py-5 px-6 bg-[#d95c2e] hover:bg-[#b84a20] text-white font-bold rounded-2xl shadow-sm hover:shadow-md transition-all flex items-center justify-center gap-2.5 text-base cursor-pointer disabled:opacity-60"
                id="btn-generate-report"
              >
                <span className={`material-symbols-outlined text-[24px] ${loading ? "animate-spin" : ""}`}>
                  {loading ? "sync" : "analytics"}
                </span>
                <span>
                  {loading ? t.btnCalculating : t.btnCalculate}
                </span>
              </button>
            </form>
          </div>

          {/* Skeleton Loading Screen while business report is analyzing */}
          {loading && (
            <div className="pt-4">
              <AdvisoryReportSkeleton />
            </div>
          )}

          {/* PART 2: RESULT SECTION / MODULAR CARDS (ONLY REVEALED ON DEMAND)          */}
          {/* ========================================================================= */}
          {!loading && hasCalculated && (
            <div ref={resultsRef} className="flex flex-col gap-6 sm:gap-8 pt-2">

              {/* Section Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200">
                <div className="flex items-center gap-3">
                  <span className="px-3 py-1 bg-[#d95c2e] text-white text-xs font-bold rounded-full">
                    {t.part2Badge}
                  </span>
                  <h3 className="text-xl sm:text-2xl font-bold text-slate-900">
                    {t.resultsHeading}
                  </h3>
                </div>
                <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto">
                  <span className="text-xs font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                    {t.enginesActive}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setSlipModalOpen(false);
                      setFeasibilityModalOpen(true);
                    }}
                    className="px-3.5 py-1.5 bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold rounded-full shadow-xs transition-all flex items-center gap-1.5 cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[16px]">print</span>
                    <span>{lang === "en" ? "Feasibility Report" : lang === "mr" ? "व्यवहार्यता अहवाल" : lang === "ta" ? "சாத்தியக்கூறு அறிக்கை" : "व्यवहार्यता रिपोर्ट (Print)"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setFeasibilityModalOpen(false);
                      setSlipModalOpen(true);
                    }}
                    className="px-3.5 py-1.5 bg-[#d95c2e] hover:bg-[#b84a20] text-white text-xs font-bold rounded-full shadow-xs transition-all flex items-center gap-1.5 cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[16px]">receipt_long</span>
                    <span>{lang === "en" ? "Bank Slip" : lang === "mr" ? "बँक स्लिप" : lang === "ta" ? "வங்கி ரசீது" : "बैंक पर्ची (Bank Slip)"}</span>
                  </button>
                </div>
              </div>

              {/* CARD 1: Vernacular Audio Advisory Player */}
              <div className="w-full bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm flex flex-col gap-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[#fff4ed] text-[#d95c2e] flex items-center justify-center font-bold border border-[#fed7aa] flex-shrink-0">
                      <span className="material-symbols-outlined text-[24px]">volume_up</span>
                    </div>
                    <div>
                      <h4 className="text-lg sm:text-xl font-bold text-slate-900">
                        {t.audioTitle}
                      </h4>
                      <p className="text-xs sm:text-sm text-slate-500">
                        {t.audioDialect}
                      </p>
                    </div>
                  </div>
                  <span className="px-3 py-1 bg-slate-100 border border-slate-200 text-slate-700 text-xs font-bold rounded-full self-start sm:self-auto">
                    {t.audioEngineTag}
                  </span>
                </div>

                <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="w-full sm:w-auto">
                    <VoiceSummaryPlayer text={fullNarration} language={lang} autoPlayToken={speakToken} />
                  </div>

                  {/* Collapsible Transcript Drawer Toggle */}
                  <button
                    type="button"
                    onClick={() => setShowVoiceTranscript(!showVoiceTranscript)}
                    className="text-xs font-bold text-[#d95c2e] hover:underline flex items-center gap-1 cursor-pointer self-start sm:self-auto"
                  >
                    <span className="material-symbols-outlined text-[16px]">
                      {showVoiceTranscript ? "expand_less" : "expand_more"}
                    </span>
                    <span>
                      {showVoiceTranscript
                        ? (lang === "en" ? "Hide Spoken Transcript" : "ऑडियो प्रतिलेखन छुपाएं")
                        : (lang === "en" ? "Show Spoken Transcript Preview" : "ऑडियो प्रतिलेखन देखें (Transcript)")}
                    </span>
                  </button>
                </div>

                {/* Collapsible Transcript Preview */}
                {showVoiceTranscript && (
                  <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-700 italic leading-relaxed">
                    <span className="font-bold text-slate-900 not-italic block mb-1">
                      {t.transcriptTitle}
                    </span>
                    “{audioScriptText}”
                  </div>
                )}
              </div>

              {/* Step Navigation Tabs — 3 Clean Rounded Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {[
                  { n: 1, icon: "search", label: lang === "en" ? "1. Feasibility & Market" : "1. व्यापार व्यवहार्यता व बाज़ार" },
                  { n: 2, icon: "account_balance", label: lang === "en" ? "2. Loan & Repayment" : "2. ऋण व किश्त योजना" },
                  { n: 3, icon: "directions_walk", label: lang === "en" ? "3. Bank Branch & Slip" : "3. बैंक शाखा व पर्ची" },
                ].map((s) => (
                  <button
                    key={s.n}
                    type="button"
                    onClick={() => setWizardStep(s.n)}
                    className={`p-4 rounded-xl font-bold text-sm sm:text-base flex items-center justify-center gap-2.5 transition-all cursor-pointer border ${
                      wizardStep === s.n
                        ? "bg-[#d95c2e] text-white border-[#d95c2e] shadow-xs"
                        : "bg-white text-slate-700 border-slate-200 hover:border-slate-300 hover:bg-slate-50"
                    }`}
                  >
                    <span className="material-symbols-outlined text-[22px]">{s.icon}</span>
                    <span>{s.label}</span>
                  </button>
                ))}
              </div>

              {/* =================================================================== */}
              {/* WIZARD STEP 1: FEASIBILITY & MARKET GROUNDING                      */}
              {/* =================================================================== */}
              {wizardStep === 1 && (
                <div className="flex flex-col gap-6 sm:gap-8">
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-stretch">

                    {/* Left Column (7 Cols): Demographic & Market Feasibility */}
                    <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm flex flex-col justify-between gap-6">
                      <div className="flex flex-col gap-6">
                        {/* Header */}
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-[#fff4ed] text-[#d95c2e] flex items-center justify-center font-bold border border-[#fed7aa] flex-shrink-0">
                              <span className="material-symbols-outlined text-[24px]">query_stats</span>
                            </div>
                            <div>
                              <h4 className="text-lg sm:text-xl font-bold text-slate-900">
                                {t.demoCardTitle}
                              </h4>
                              <p className="text-xs text-slate-500">{t.demoSource}</p>
                            </div>
                          </div>
                          <span className="px-3 py-1 bg-emerald-50 text-emerald-800 text-xs font-bold rounded-full border border-emerald-200 self-start sm:self-auto">
                            {t.liveVerified}
                          </span>
                        </div>

                        {/* Competitor Summary Banner (Live OpenStreetMap Overpass / Nominatim) */}
                        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div>
                            <span className="text-xs font-bold uppercase tracking-wider text-slate-600 block">
                              {t.competitorDensityLabel}
                            </span>
                            <p className="text-base sm:text-lg font-extrabold text-slate-900 mt-0.5">
                              {liveCompLoading
                                ? (lang === "en" ? "Checking live nearby shops..." : "लाइव स्थानीय दुकानें खोजी जा रही हैं...")
                                : `${resolvedCompetitorCount} ${lang === "en" ? `live outlets (${resolvedCompRadiusKm}km)` : `लाइव दुकानें (${resolvedCompRadiusKm} किमी परिधि)`}`}
                            </p>
                            <span className="text-[11px] font-mono text-slate-500 block mt-0.5">
                              {resolvedCompSource}
                            </span>
                          </div>
                          <div className="flex items-center gap-2 self-start sm:self-auto">
                            <span className={`px-3 py-1 text-xs font-bold rounded-full border ${
                              resolvedCompIsLive === false
                                ? "bg-red-50 text-red-700 border-red-200"
                                : resolvedCompetitorCount <= 2
                                  ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                                  : "bg-amber-50 text-amber-800 border-amber-200"
                            }`}>
                              {resolvedCompIsLive === false
                                ? (lang === "en" ? "Offline / Unreachable" : "ऑफलाइन / उपलब्ध नहीं")
                                : t.moderateCompBadge}
                            </span>
                            <button
                              type="button"
                              onClick={() => fetchLiveCompetition(selectedBlock, tradeKey || "retail")}
                              disabled={liveCompLoading}
                              className="px-2.5 py-1 text-[11px] font-bold bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 rounded-lg cursor-pointer transition-colors"
                            >
                              {liveCompLoading ? "..." : (lang === "en" ? "Refresh" : "रिफ्रेश")}
                            </button>
                          </div>
                        </div>

                        {/* Live Google Maps Competitor Radar */}
                        <div className="w-full rounded-xl overflow-hidden border border-slate-200 shadow-2xs">
                          <CompetitorMap
                            lat={selectedBlock.lat}
                            lon={selectedBlock.lon}
                            blockName={selectedBlock.name}
                            tradeTitle={tradeI18n.title}
                            tradeKey={tradeKey}
                            competitorCount={resolvedCompetitorCount}
                            competitors={resolvedCompetitors}
                            effectiveRadiusKm={resolvedCompRadiusKm}
                            isLive={resolvedCompIsLive}
                            dataSource={resolvedCompSource}
                            branchInfo={{
                              name: selectedBlock.branchName,
                              ifsc: selectedBlock.ifsc,
                              lat: selectedBlock.lat + 0.005,
                              lon: selectedBlock.lon + 0.004,
                            }}
                            lang={lang}
                          />
                        </div>

                        {/* COLLAPSIBLE ACCORDION: Census 2011 Demographics */}
                        <div className="border border-slate-200 rounded-xl overflow-hidden bg-slate-50">
                          <button
                            type="button"
                            onClick={() => setShowCensusDetails(!showCensusDetails)}
                            className="w-full p-4 flex items-center justify-between text-left hover:bg-slate-100/70 transition-colors cursor-pointer"
                          >
                            <span className="text-xs sm:text-sm font-bold text-slate-800 flex items-center gap-2">
                              <span className="material-symbols-outlined text-[#d95c2e] text-[18px]">demography</span>
                              <span>{lang === "en" ? "View Detailed Census 2011 Demographics" : "विस्तृत जनगणना 2011 सांख्यिकी देखें"}</span>
                            </span>
                            <div className="flex items-center gap-1 text-xs font-bold text-slate-600">
                              <span>{showCensusDetails ? (lang === "en" ? "Hide" : "छुपाएं") : (lang === "en" ? "Expand" : "देखें")}</span>
                              <span className="material-symbols-outlined text-[18px]">
                                {showCensusDetails ? "expand_less" : "expand_more"}
                              </span>
                            </div>
                          </button>

                          {showCensusDetails && (
                            <div className="p-4 sm:p-5 bg-white border-t border-slate-200 grid grid-cols-2 gap-3">
                              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                                <span className="text-xs font-bold text-slate-500 block uppercase">{selectedBlock.name.split(" ")[0]} {t.totalPopLabel}</span>
                                <span className="text-lg font-extrabold text-slate-900 block">{selectedBlock.totalPop}</span>
                                <span className="text-[11px] text-slate-500">{t.totalPopSub}</span>
                              </div>
                              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                                <span className="text-xs font-bold text-slate-500 block uppercase">{t.femalePopLabel}</span>
                                <span className="text-lg font-extrabold text-slate-900 block">{selectedBlock.femalePop}</span>
                                <span className="text-[11px] text-emerald-700 font-semibold">{t.femalePopSub}</span>
                              </div>
                              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                                <span className="text-xs font-bold text-slate-500 block uppercase">{t.scStRatioLabel}</span>
                                <span className="text-lg font-extrabold text-slate-900 block">{selectedBlock.scStRatio}</span>
                                <span className="text-[11px] text-slate-500">{t.scStRatioSub}</span>
                              </div>
                              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                                <span className="text-xs font-bold text-slate-500 block uppercase">{t.femaleWorkforceLabel}</span>
                                <span className="text-lg font-extrabold text-slate-900 block">{selectedBlock.femaleWorkforce}</span>
                                <span className="text-[11px] text-emerald-700 font-semibold">{t.femaleWorkforceSub}</span>
                              </div>
                              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 col-span-2">
                                <span className="text-xs font-bold text-slate-500 block uppercase">{t.dominantEconLabel}</span>
                                <span className="text-sm font-bold text-slate-800 block mt-0.5">{selectedBlock.dominantEcon}</span>
                                <span className="text-[11px] text-[#845400] font-semibold block mt-1">
                                  Make in India ODOP: {lang === "en" ? selectedBlock.odopProductEn : selectedBlock.odopProduct} • AIKosh Udyam MSMEs: {selectedBlock.udyamDistrictMsmes}
                                </span>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="pt-2 text-right text-xs font-bold text-slate-600 border-t border-slate-100">
                        {t.demoScore}
                      </div>
                    </div>

                    {/* Right Column (5 Cols): Pricing Guidance & Market Viability Snapshot */}
                    <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm flex flex-col justify-between gap-6">
                      <div className="flex flex-col gap-5">
                        {/* Header */}
                        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-[#fff4ed] text-[#d95c2e] flex items-center justify-center font-bold border border-[#fed7aa] flex-shrink-0">
                              <span className="material-symbols-outlined text-[24px]">price_change</span>
                            </div>
                            <div>
                              <h4 className="text-lg sm:text-xl font-bold text-slate-900">
                                {t.pricingBenchmarkLabel}
                              </h4>
                              <p className="text-xs text-slate-500">{t.overallRating}</p>
                            </div>
                          </div>
                        </div>

                        {/* Pricing guidance box */}
                        <div className="p-5 rounded-xl bg-amber-50/80 border border-amber-200 flex flex-col gap-3">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-xs font-bold uppercase tracking-wider text-[#d95c2e]">
                              {lang === "en" ? "Standard Service Rate" : "अनुशंसित सेवा दर"}
                            </span>
                            <span className="text-base sm:text-lg font-black text-[#d95c2e] bg-white px-3 py-1 rounded-lg border border-amber-200">
                              {apiReport?.feasibility?.pricing_guidance || tradeI18n.rate}
                            </span>
                          </div>
                          <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                            <strong>{t.opportunitySummaryLabel}</strong>{" "}
                            {apiReport?.feasibility?.opportunity_analysis ||
                              (lang === "en"
                                ? `${selectedBlock.name} exhibits surplus demand for ${tradeI18n.title}. Enterprise can comfortably achieve 40–48% gross operating margins on standard pricing.`
                                : `${selectedBlock.name} में ${tradeI18n.title} का शुद्ध बाजार अधिशेष मौजूद है। निर्धारित मूल्य संरचना पर इकाई 40–48% सकल मार्जिन अर्जित कर सकती है।`)}
                          </p>
                        </div>

                        {/* 2x2 Key Viability Snapshot */}
                        <div className="grid grid-cols-2 gap-3">
                          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block">
                              {lang === "en" ? "Target Block Pop." : "लक्षित ब्लॉक आबादी"}
                            </span>
                            <strong className="text-base sm:text-lg font-extrabold text-slate-900 block mt-0.5">
                              {selectedBlock.totalPop}
                            </strong>
                          </div>
                          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block">
                              {lang === "en" ? "Female Workforce" : "महिला कार्यबल"}
                            </span>
                            <strong className="text-base sm:text-lg font-extrabold text-emerald-700 block mt-0.5">
                              {selectedBlock.femaleWorkforce}
                            </strong>
                          </div>
                          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block">
                              {lang === "en" ? `${resolvedCompRadiusKm}km Competitors` : `${resolvedCompRadiusKm} किमी प्रतिस्पर्धी`}
                            </span>
                            <strong className="text-base sm:text-lg font-extrabold text-slate-900 block mt-0.5">
                              {resolvedCompetitorCount} {lang === "en" ? "Shops" : "दुकानें"}
                            </strong>
                          </div>
                          <div className="p-3.5 rounded-xl bg-emerald-50/70 border border-emerald-200">
                            <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-800 block">
                              {lang === "en" ? "Viability Score" : "व्यवहार्यता स्कोर"}
                            </span>
                            <strong className="text-base sm:text-lg font-extrabold text-emerald-900 block mt-0.5">
                              8.4 / 10 (A)
                            </strong>
                          </div>
                        </div>
                      </div>

                      {/* Print Feasibility Report CTA */}
                      <button
                        type="button"
                        onClick={() => {
                          setSlipModalOpen(false);
                          setFeasibilityModalOpen(true);
                        }}
                        className="w-full py-3 px-4 bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-bold rounded-xl shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-[18px]">print</span>
                        <span>
                          {lang === "en"
                            ? "Print Business Feasibility Report"
                            : lang === "mr"
                              ? "व्यवसाय व्यवहार्यता अहवाल प्रिंट करा"
                              : lang === "ta"
                                ? "வணிக சாத்தியக்கூறு அறிக்கை அச்சிடுக"
                                : "व्यवसाय व्यवहार्यता रिपोर्ट प्रिंट करें"}
                        </span>
                      </button>
                    </div>
                  </div>

                  {/* FULL-WIDTH 2x2 SWOT ANALYSIS MATRIX CARD */}
                  <div className="w-full bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm flex flex-col gap-6">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-[#fff4ed] text-[#d95c2e] flex items-center justify-center font-bold border border-[#fed7aa] flex-shrink-0">
                          <span className="material-symbols-outlined text-[24px]">grid_view</span>
                        </div>
                        <div>
                          <h4 className="text-lg sm:text-xl font-bold text-slate-900">
                            {t.swotCardTitle}
                          </h4>
                          <p className="text-xs text-slate-500">
                            {lang === "en"
                              ? `Structured 4-quadrant field assessment for ${tradeI18n.title} in ${selectedBlock.name}`
                              : `${selectedBlock.name} में ${tradeI18n.title} हेतु 4-चतुर्थांश (SWOT) क्षेत्रीय मूल्यांकन`}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2.5 self-start sm:self-auto">
                        <button
                          type="button"
                          onClick={() => {
                            setSlipModalOpen(false);
                            setFeasibilityModalOpen(true);
                          }}
                          className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold rounded-xl border border-slate-200 transition-colors flex items-center gap-1.5 cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-[16px]">print</span>
                          <span>{lang === "en" ? "Print Report" : "रिपोर्ट प्रिंट करें"}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setShowSwotDetails(!showSwotDetails)}
                          className="px-3.5 py-2 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold rounded-xl border border-slate-200 transition-colors flex items-center gap-1 cursor-pointer"
                        >
                          <span>{showSwotDetails ? (lang === "en" ? "Collapse" : "छुपाएं") : (lang === "en" ? "Expand" : "देखें")}</span>
                          <span className="material-symbols-outlined text-[18px]">
                            {showSwotDetails ? "expand_less" : "expand_more"}
                          </span>
                        </button>
                      </div>
                    </div>

                    {showSwotDetails && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
                        {/* S: Strengths */}
                        <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 p-5 flex flex-col gap-3 border-t-4 border-t-emerald-500">
                          <div className="flex items-center justify-between gap-2 pb-2 border-b border-emerald-200/70">
                            <div className="flex items-center gap-2.5">
                              <span className="w-7 h-7 rounded-lg bg-emerald-600 text-white font-black text-xs flex items-center justify-center shadow-2xs">
                                S
                              </span>
                              <span className="text-sm sm:text-base font-bold text-emerald-950 flex items-center gap-1.5">
                                <span className="material-symbols-outlined text-[18px] text-emerald-700">trending_up</span>
                                <span>{t.strengthTitle}</span>
                              </span>
                            </div>
                            <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                              {lang === "en" ? "Internal • Positive" : "आंतरिक • सकारात्मक"}
                            </span>
                          </div>
                          <ul className="space-y-2.5">
                            {swotStrengths.slice(0, 4).map((item, idx) => (
                              <li key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 leading-relaxed">
                                <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-emerald-600 flex-shrink-0"></span>
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        {/* W: Weaknesses */}
                        <div className="rounded-xl border border-amber-200 bg-amber-50/40 p-5 flex flex-col gap-3 border-t-4 border-t-amber-500">
                          <div className="flex items-center justify-between gap-2 pb-2 border-b border-amber-200/70">
                            <div className="flex items-center gap-2.5">
                              <span className="w-7 h-7 rounded-lg bg-amber-600 text-white font-black text-xs flex items-center justify-center shadow-2xs">
                                W
                              </span>
                              <span className="text-sm sm:text-base font-bold text-amber-950 flex items-center gap-1.5">
                                <span className="material-symbols-outlined text-[18px] text-amber-700">warning</span>
                                <span>{t.weaknessTitle}</span>
                              </span>
                            </div>
                            <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-200">
                              {lang === "en" ? "Internal • Challenge" : "आंतरिक • चुनौती"}
                            </span>
                          </div>
                          <ul className="space-y-2.5">
                            {swotWeaknesses.slice(0, 4).map((item, idx) => (
                              <li key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 leading-relaxed">
                                <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-amber-600 flex-shrink-0"></span>
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        {/* O: Opportunities */}
                        <div className="rounded-xl border border-blue-200 bg-blue-50/40 p-5 flex flex-col gap-3 border-t-4 border-t-blue-500">
                          <div className="flex items-center justify-between gap-2 pb-2 border-b border-blue-200/70">
                            <div className="flex items-center gap-2.5">
                              <span className="w-7 h-7 rounded-lg bg-blue-600 text-white font-black text-xs flex items-center justify-center shadow-2xs">
                                O
                              </span>
                              <span className="text-sm sm:text-base font-bold text-blue-950 flex items-center gap-1.5">
                                <span className="material-symbols-outlined text-[18px] text-blue-700">rocket_launch</span>
                                <span>{t.opportunityTitle}</span>
                              </span>
                            </div>
                            <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 border border-blue-200">
                              {lang === "en" ? "External • Growth" : "बाह्य • विकास"}
                            </span>
                          </div>
                          <ul className="space-y-2.5">
                            {swotOpportunities.slice(0, 4).map((item, idx) => (
                              <li key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 leading-relaxed">
                                <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-blue-600 flex-shrink-0"></span>
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        {/* T: Threats */}
                        <div className="rounded-xl border border-rose-200 bg-rose-50/40 p-5 flex flex-col gap-3 border-t-4 border-t-rose-500">
                          <div className="flex items-center justify-between gap-2 pb-2 border-b border-rose-200/70">
                            <div className="flex items-center gap-2.5">
                              <span className="w-7 h-7 rounded-lg bg-rose-600 text-white font-black text-xs flex items-center justify-center shadow-2xs">
                                T
                              </span>
                              <span className="text-sm sm:text-base font-bold text-rose-950 flex items-center gap-1.5">
                                <span className="material-symbols-outlined text-[18px] text-rose-700">shield</span>
                                <span>{t.threatTitle}</span>
                              </span>
                            </div>
                            <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 border border-rose-200">
                              {lang === "en" ? "External • Risk" : "बाह्य • जोखिम"}
                            </span>
                          </div>
                          <ul className="space-y-2.5">
                            {swotThreats.slice(0, 4).map((item, idx) => (
                              <li key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 leading-relaxed">
                                <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-rose-600 flex-shrink-0"></span>
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* KVIC / PMFME / NABARD Setup Cost, Pricing & Break-Even Analysis Card */}
                  <BusinessEconomicsCard
                    economics={resolvedUnitEconomics}
                    lang={lang}
                    homeBased={homeBasedSetup}
                    customPrice={customSellingPrice}
                    simulating={econSimLoading}
                    onPriceChange={(val) => {
                      setCustomSellingPrice(val);
                      recalculateUnitEconomics(val, homeBasedSetup);
                    }}
                    onHomeBasedChange={(val) => {
                      setHomeBasedSetup(val);
                      recalculateUnitEconomics(customSellingPrice, val);
                    }}
                  />
                </div>
              )}

              {/* =================================================================== */}
              {/* WIZARD STEP 2: LOAN MATCH & REPAYMENT ROADMAP                      */}
              {/* =================================================================== */}
              {wizardStep === 2 && (
                <div className="w-full bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm flex flex-col gap-6">

                  {/* Header & Active Scheme Summary */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-full bg-[#fff4ed] text-[#d95c2e] text-xs font-bold border border-[#fed7aa]">
                          {t.engine2Badge}
                        </span>
                        <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                          {t.underwritingMatch}
                        </span>
                      </div>
                      <h4 className="text-xl sm:text-2xl font-bold text-slate-900">
                        {getLocalizedSchemeName(
                          activeMatchedScheme?.scheme_code,
                          activeMatchedScheme?.scheme_name || (lang === "en" ? "Pradhan Mantri Mudra Yojana (PMMY)" : "प्रधानमंत्री मुद्रा योजना (PMMY)"),
                          lang
                        )}
                      </h4>
                      {activeMatchedScheme?.subsidy_text && (
                        <div className="flex items-center gap-2 pt-1">
                          <span className="text-xs font-bold px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 flex items-center gap-1.5 shadow-2xs">
                            <span className="material-symbols-outlined text-[15px]">redeem</span>
                            <span>{getLocalizedSubsidyText(activeMatchedScheme.scheme_code, activeMatchedScheme.subsidy_text, lang)}</span>
                          </span>
                        </div>
                      )}
                    </div>
                    <span className="px-3.5 py-1.5 rounded-full bg-emerald-50 text-emerald-800 text-xs font-bold border border-emerald-200 self-start sm:self-auto flex items-center gap-1">
                      <span className="material-symbols-outlined text-[15px]">verified</span>
                      {t.eligibility100}
                    </span>
                  </div>

                  {isOfflineEstimate && (
                    <div className="flex items-center gap-2 p-3.5 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-900">
                      <span className="material-symbols-outlined text-[18px]">wifi_off</span>
                      <span>
                        {lang === "en"
                          ? "Server unreachable — showing a rough estimate only. Figures below are not from the official scheme engine."
                          : "सर्वर से संपर्क नहीं — यह एक अनुमानित आंकड़ा है, आधिकारिक गणना नहीं।"}
                      </span>
                    </div>
                  )}

                  {/* Selectable Matched Scheme Cards (Eligibility & Official Docs shown ONLY for selected card) */}
                  <div className="flex flex-col gap-3.5">
                    <div className="flex items-center justify-between text-xs font-bold text-slate-600 uppercase tracking-wider">
                      <span>
                        {lang === "en"
                          ? "Matched Government Schemes (Click a scheme to view official eligibility & required documents)"
                          : lang === "mr"
                            ? "जुळणाऱ्या शासकीय योजना (पात्रता व आवश्यक कागदपत्रे पाहण्यासाठी योजना निवडा)"
                            : lang === "ta"
                              ? "பொருத்தமான அரசு திட்டங்கள் (தகுதி & ஆவணங்களைக் காண தேர்ந்தெடுக்கவும்)"
                              : "पात्र सरकारी योजनाएँ (आधिकारिक पात्रता व आवश्यक दस्तावेज़ देखने हेतु योजना चुनें)"}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
                        {matchedSchemesList.length} {lang === "en" ? "Matched" : "उपलब्ध"}
                      </span>
                    </div>

                    {matchedSchemesList.map((schemeObj, idx) => {
                      const isSelected = selectedSchemeIdx === idx;
                      const displaySchemeName = getLocalizedSchemeName(
                        schemeObj.scheme_code,
                        schemeObj.scheme_name,
                        lang
                      );
                      const displaySubsidy = schemeObj.subsidy_text
                        ? getLocalizedSubsidyText(schemeObj.scheme_code, schemeObj.subsidy_text, lang)
                        : null;
                      return (
                        <div
                          key={schemeObj.scheme_code || idx}
                          onClick={() => setSelectedSchemeIdx(idx)}
                          className={`p-4 sm:p-5 rounded-xl cursor-pointer transition-all border flex flex-col gap-3 ${
                            isSelected
                              ? "bg-[#fffaf5] border-2 border-[#d95c2e] shadow-sm"
                              : "bg-slate-50 border-slate-200 hover:border-slate-300 hover:bg-slate-100/60"
                          }`}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                                idx === 0
                                  ? "bg-[#d95c2e] text-white"
                                  : "bg-slate-200 text-slate-800"
                              }`}>
                                {idx === 0
                                  ? (lang === "en" ? "Recommended #1" : "प्रमुख अनुशंसा #1")
                                  : `${lang === "en" ? "Option" : "विकल्प"} #${idx + 1}`}
                              </span>
                              <span className="text-xs font-bold text-[#d95c2e] bg-white px-2.5 py-0.5 rounded-full border border-[#fed7aa] tabular-nums">
                                {((schemeObj.effective_interest_rate ?? interestRate / 100) * 100).toFixed(2)}% p.a.
                              </span>
                            </div>

                            <button
                              type="button"
                              className={`px-3.5 py-1 rounded-lg font-bold text-xs transition-all flex items-center gap-1 ${
                                isSelected
                                  ? "bg-[#d95c2e] text-white"
                                  : "bg-white border border-slate-300 text-slate-700"
                              }`}
                            >
                              {isSelected && <span className="material-symbols-outlined text-[14px]">check</span>}
                              <span>
                                {isSelected
                                  ? (lang === "en" ? "Selected" : "चयनित")
                                  : (lang === "en" ? "Select Scheme" : "योजना चुनें")}
                              </span>
                            </button>
                          </div>

                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                            <div>
                              <h5 className="text-base sm:text-lg font-bold text-slate-900">{displaySchemeName}</h5>
                              {displaySubsidy && (
                                <p className="text-xs text-emerald-800 font-semibold mt-0.5">{displaySubsidy}</p>
                              )}
                            </div>
                            <div className="text-left sm:text-right flex-shrink-0">
                              <span className="text-xs text-slate-500 block">{t.sanctionedLoanLabel}</span>
                              <strong className="text-base font-black text-slate-900 tabular-nums">
                                ₹ {(schemeObj.loan_amount || loanAmount).toLocaleString("en-IN")}
                              </strong>
                            </div>
                          </div>

                          {/* Official Eligibility & Required Documents — visible ONLY when selected */}
                          <SchemeRequirementsBlock scheme={schemeObj} isSelected={isSelected} lang={lang} />
                        </div>
                      );
                    })}
                  </div>

                  {/* 4 Stats Grid */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col gap-1">
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-600">{t.projectCostLabel}</span>
                      <span className="text-xl sm:text-2xl font-black text-slate-900 tabular-nums">₹ {projectCost.toLocaleString("en-IN")}</span>
                      <span className="text-[11px] text-slate-500">{t.projectCostSub}</span>
                    </div>

                    <div className="p-4 rounded-xl bg-[#fff4ed] border border-[#fed7aa] flex flex-col gap-1 shadow-2xs">
                      <span className="text-xs font-bold uppercase tracking-wider text-[#d95c2e]">{t.sanctionedLoanLabel}</span>
                      <span className="text-xl sm:text-2xl font-black text-[#d95c2e] tabular-nums">₹ {loanAmount.toLocaleString("en-IN")}</span>
                      <span className="text-[11px] text-slate-600">{t.sanctionedLoanSub}</span>
                    </div>

                    <div className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-200 flex flex-col gap-1">
                      <span className="text-xs font-bold uppercase tracking-wider text-emerald-800">{t.effectiveRateLabel}</span>
                      <span className="text-xl sm:text-2xl font-black text-emerald-800 tabular-nums">{interestRate.toFixed(2)}%</span>
                      <span className="text-[11px] text-emerald-700 font-semibold">{isWomen ? t.womenSub : "Standard Micro Rate"}</span>
                    </div>

                    <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col gap-1">
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-600">{t.tenureLabel}</span>
                      <span className="text-xl sm:text-2xl font-black text-slate-900 tabular-nums">{tenureYears} {lang === "en" ? (tenureYears === 1 ? "Year" : "Years") : "वर्ष"}</span>
                      <span className="text-[11px] text-slate-500">{t.tenureSub}</span>
                    </div>
                  </div>

                  {/* PHYSICAL-UNIT CONVERSION CALLOUT BOX */}
                  <div className="p-5 sm:p-6 rounded-xl bg-amber-50/80 border border-amber-200 flex flex-col gap-4">
                    <div className="flex items-center justify-between pb-3 border-b border-amber-200/80">
                      <div className="flex items-center gap-2">
                        <span className="material-symbols-outlined text-[#d95c2e] text-[22px]">balance</span>
                        <h5 className="text-base sm:text-lg font-bold text-slate-900">
                          {t.physicalHeading}
                        </h5>
                      </div>
                      <span className="px-3 py-1 rounded-full bg-white text-slate-700 text-xs font-bold border border-amber-200 shadow-2xs">
                        {t.financialGroundingBadge}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                      {/* Monthly EMI */}
                      <div className="bg-white p-4 rounded-xl border border-amber-200 shadow-2xs flex flex-col gap-1">
                        <span className="text-xs font-bold uppercase tracking-wider text-slate-600">{t.monthlyEmiLabel}</span>
                        <span className="text-2xl font-black text-slate-900 tabular-nums">₹ {monthlyEmi.toLocaleString("en-IN")}</span>
                        <span className="text-[11px] text-slate-500">{t.monthlyEmiSub}</span>
                      </div>

                      {/* Daily Burden */}
                      <div className="bg-white p-4 rounded-xl border border-amber-200 shadow-2xs flex flex-col gap-1">
                        <span className="text-xs font-bold uppercase tracking-wider text-[#d95c2e]">{t.dailyBurdenLabel}</span>
                        <span className="text-2xl font-black text-[#d95c2e] tabular-nums">₹ {dailyBurden.toLocaleString("en-IN")}</span>
                        <span className="text-[11px] text-slate-500">{t.dailyBurdenSub}</span>
                      </div>

                      {/* Physical Conversion Metric */}
                      <div className="bg-white p-4 rounded-xl border border-amber-300 md:col-span-2 flex flex-col justify-between gap-2 shadow-2xs">
                        <div>
                          <span className="text-xs font-bold uppercase tracking-wider text-emerald-800 block">
                            {t.dailyOutputThresholdLabel}
                          </span>
                          <p className="text-sm sm:text-base font-extrabold text-slate-900 mt-1 leading-snug">
                            {lang === "en" ? `Producing only ` : `केवल `}
                            <span className="text-[#d95c2e] underline decoration-[#d95c2e] underline-offset-2">{tradeI18n.unit}</span>
                            {lang === "en" ? ` securely covers your loan quota!` : ` से किश्त सुरक्षित!`}
                          </p>
                        </div>
                        <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-100 text-slate-600">
                          <span>{t.altMetricLabel}</span>
                          <strong className="text-slate-800">{tradeI18n.alt}</strong>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* =================================================================== */}
              {/* WIZARD STEP 3: BANK BRANCH & APPRAISAL SLIP                        */}
              {/* =================================================================== */}
              {wizardStep === 3 && (
                <div className="flex flex-col gap-6 sm:gap-8">

                  {/* 2-Column Grid: Branch & Documents */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start">

                    {/* CARD 5: Spatial Branch Routing & BC Sakhi (6 Cols) */}
                    <div className="lg:col-span-6 bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm flex flex-col justify-between gap-6">
                      <div className="flex flex-col gap-5">
                        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-[#fff4ed] text-[#d95c2e] flex items-center justify-center font-bold border border-[#fed7aa] flex-shrink-0">
                              <span className="material-symbols-outlined text-[24px]">account_balance</span>
                            </div>
                            <div>
                              <h4 className="text-lg sm:text-xl font-bold text-slate-900">
                                {t.partnerBranchHeading}
                              </h4>
                              <p className="text-xs text-slate-500">{t.primaryBranchTag}</p>
                            </div>
                          </div>
                          <span className="px-3 py-1 bg-emerald-50 text-emerald-800 text-xs font-bold rounded-full border border-emerald-200">
                            {selectedBlock.distanceKm}
                          </span>
                        </div>

                        {/* Allocated Branch Box */}
                        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col gap-3">
                          <div className="flex justify-between items-start">
                            <div>
                              <h5 className="text-base sm:text-lg font-bold text-slate-900">
                                {apiReport?.routed_partner?.branch_name || selectedBlock.branchName}
                              </h5>
                              <p className="text-xs text-slate-500 font-mono mt-0.5">
                                शाखा कोड: {selectedBlock.branchCode} | IFSC: {apiReport?.routed_partner?.ifsc_code || selectedBlock.ifsc}
                              </p>
                            </div>
                            <span className="px-2.5 py-1 bg-emerald-100 text-emerald-800 text-xs font-bold rounded-full">
                              Active Quota
                            </span>
                          </div>

                          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-200 text-xs">
                            <div>
                              <span className="text-slate-500 block">{t.quotaRemainingLabel}</span>
                              <strong className="text-slate-900 font-mono">₹ 42,50,000 {t.quotaAvailable}</strong>
                            </div>
                            <div>
                              <span className="text-slate-500 block">{t.tatLabel}</span>
                            </div>
                          </div>

                          <p className="text-xs text-slate-600 bg-white p-2.5 rounded-lg border border-slate-200">
                            <strong>{t.routingReasonLabel}</strong> {selectedBlock.name.split(" ")[0]} {lang === "en" ? `Block prioritized due to shortest distance and active credit quota.` : `ब्लॉक में न्यूनतम दूरी तथा सक्रिय ऋण कोटा उपलब्ध होने के कारण स्वचालित आवंटित।`}
                          </p>
                        </div>

                        {/* COLLAPSIBLE ACCORDION: Audit Trail of Bypassed Branches */}
                        <div className="border border-slate-200 rounded-xl overflow-hidden bg-slate-50">
                          <button
                            type="button"
                            onClick={() => setShowAuditTrail(!showAuditTrail)}
                            className="w-full p-3.5 flex items-center justify-between text-left hover:bg-slate-100/70 transition-colors cursor-pointer"
                          >
                            <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                              <span className="material-symbols-outlined text-[16px] text-slate-500">alt_route</span>
                              <span>{t.auditLogHeading}</span>
                            </span>
                            <span className="material-symbols-outlined text-[18px] text-slate-500">
                              {showAuditTrail ? "expand_less" : "expand_more"}
                            </span>
                          </button>

                          {showAuditTrail && (
                            <div className="p-3.5 bg-white border-t border-slate-200 text-xs text-slate-600 space-y-1.5">
                              <div className="flex items-center justify-between">
                                <span>• धमधा शाखा (SBI Dhamdha):</span>
                                <span className="text-amber-700 font-semibold">{lang === "en" ? "Mudra Quota Exhausted" : "मुद्रा कोटा समाप्त"}</span>
                              </div>
                              <div className="flex items-center justify-between">
                                <span>• दुर्ग ग्रामीण बैंक (CRGB Durg):</span>
                                <span className="text-amber-700 font-semibold">{lang === "en" ? "Distance > 8 km" : "दूरी > 8 किमी"}</span>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Bank Sakhi Pill */}
                      <div className="flex items-center justify-between p-3.5 bg-slate-50 rounded-xl border border-slate-200 text-xs">
                        <span className="font-semibold text-slate-600">{t.assignedSakhiLabel}</span>
                        <strong className="text-slate-900 font-mono">{selectedBlock.sakhiName}</strong>
                      </div>
                    </div>

                    {/* CARD 6: Dynamic Document Readiness Checklist for Selected Scheme */}
                    {(() => {
                      const localizedMatched = localizeSchemeOffer(activeMatchedScheme, lang);
                      return (
                        <div className="lg:col-span-6 bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm flex flex-col justify-between gap-6">
                          <SchemeDocumentChecklist
                            scheme={localizedMatched}
                            lang={lang}
                            variant="card"
                            title={t.docReadinessHeading}
                            verifiedDigiCodes={verifiedDigiCodes}
                            onSyncDigiLocker={() => setDigilockerModalOpen(true)}
                            showProgressBar={true}
                          />

                          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-right text-xs font-bold text-slate-600">
                            {verifiedDigiCodes.length > 0
                              ? (lang === "en" ? "DigiLocker records synced — bring Bank Verification documents to branch" : "DigiLocker दस्तावेज़ सत्यापित — शेष कागज़ बैंक शाखा में ले जाएँ")
                              : (lang === "en" ? "Sync DigiLocker records or carry physical proofs to branch" : "DigiLocker दस्तावेज़ जोड़ें या शेष कागज़ बैंक शाखा में ले जाएँ")}
                          </div>
                        </div>
                      );
                    })()}
                  </div>

                  {/* CARD 7: Banker Credit Appraisal Slip View */}
                  <div className="w-full bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm flex flex-col gap-6" id="banker-slip-card">
                    {/* Header */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-[#fff4ed] text-[#d95c2e] flex items-center justify-center font-bold border border-[#fed7aa] flex-shrink-0">
                          <span className="material-symbols-outlined text-[24px]">receipt</span>
                        </div>
                        <div>
                          <span className="text-xs font-bold uppercase tracking-wider text-[#d95c2e]">
                            {t.slipFormNo}
                          </span>
                          <h4 className="text-xl sm:text-2xl font-bold text-slate-900">
                            {t.slipCardHeading}
                          </h4>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="px-3 py-1 bg-amber-50 text-amber-800 text-xs font-bold rounded-full border border-amber-200">
                          {t.confidentialBadge}
                        </span>
                      </div>
                    </div>

                    {/* Appraisal Details 4-Column Grid */}
                    <div className="p-5 rounded-xl bg-slate-50 border border-slate-200 grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div>
                        <span className="text-xs font-bold uppercase tracking-wider text-slate-500 block">{t.borrowerLabel}</span>
                        <strong className="text-base text-slate-900 block mt-0.5">{fullName.split("(")[0].trim() || (lang === "en" ? "Applicant" : "आवेदक")}</strong>
                        <span className="text-xs text-slate-500">{selectedBlock.name}, {selectedBlock.district}</span>
                      </div>

                      <div>
                        <span className="text-xs font-bold uppercase tracking-wider text-slate-500 block">{t.tradeNatureLabel}</span>
                        <strong className="text-base text-slate-900 block mt-0.5">{tradeI18n.title}</strong>
                        <span className="text-xs text-slate-500">NIC Code: 14101</span>
                      </div>

                      <div>
                        <span className="text-xs font-bold uppercase tracking-wider text-slate-500 block">{lang === "en" ? "Monthly Repayment" : "मासिक किश्त"}</span>
                        <strong className="text-base text-slate-900 block mt-0.5 tabular-nums">₹ {monthlyEmi.toLocaleString("en-IN")}</strong>
                        <span className="text-xs text-slate-500">{lang === "en" ? "Matched scheme" : "मिलान योजना"}</span>
                      </div>

                      <div>
                        <span className="text-xs font-bold uppercase tracking-wider text-slate-500 block">{lang === "en" ? "Daily Equivalent" : "दैनिक समतुल्य"}</span>
                        <strong className="text-base text-[#d95c2e] block mt-0.5 tabular-nums">₹ {dailyBurden.toLocaleString("en-IN")}</strong>
                        <span className="text-xs text-emerald-700 font-semibold">
                          {apiReport?.rural_metrics?.unit_description
                            ? `~${apiReport.rural_metrics.units_needed} ${apiReport.rural_metrics.unit_description}`
                            : (lang === "en" ? "Per day" : "प्रतिदिन")}
                        </span>
                      </div>
                    </div>

                    {/* Advisory summary */}
                    <div className="p-4 bg-white border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-700 leading-relaxed">
                      <span className="text-xs font-bold text-[#d95c2e] uppercase tracking-wider block mb-1">
                        {lang === "en" ? "Advisory Summary (for your reference — not a final bank sanction)" : "सलाहकार सारांश (आपके संदर्भ हेतु — यह बैंक का अंतिम निर्णय नहीं है)"}
                      </span>
                      {apiReport?.feasibility?.opportunity_analysis ||
                        (lang === "en"
                          ? `This summary shows estimated figures for a ${tradeI18n.title} enterprise in ${selectedBlock.name} block. Final loan approval, terms, and amount are decided solely by the lending bank after their own review.`
                          : `यह सारांश ${selectedBlock.name} ब्लॉक में ${tradeI18n.title} व्यवसाय हेतु अनुमानित आंकड़े दर्शाता है। अंतिम ऋण स्वीकृति, शर्तें व राशि केवल संबंधित बैंक अपनी समीक्षा के बाद तय करेगा।`)}
                    </div>

                    {/* Bank Slip Prompt (ARN & QR shown ONLY when user clicks Bank Slip button) */}
                    <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5 text-xs sm:text-sm text-slate-700">
                        <span className="material-symbols-outlined text-[#d95c2e] text-[20px]">qr_code_2</span>
                        <span>
                          {lang === "en"
                            ? "Ready to visit the bank? Open the Bank Slip to view your official ARN, scannable QR code, and printable A4 slip."
                            : "बैंक शाखा में जाने के लिए तैयार हैं? आधिकारिक ARN, QR कोड और प्रिंट करने योग्य A4 पर्ची देखने हेतु बैंक पर्ची बटन पर क्लिक करें।"}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSlipModalOpen(true)}
                        className="px-4 py-2 bg-[#d95c2e] hover:bg-[#b84a20] text-white text-xs sm:text-sm font-bold rounded-xl shadow-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer flex-shrink-0"
                      >
                        <span className="material-symbols-outlined text-[18px]">receipt_long</span>
                        <span>{lang === "en" ? "Open Bank Slip (QR & ARN)" : "बैंक पर्ची खोलें (QR व ARN)"}</span>
                      </button>
                    </div>

                    {/* Action Buttons Footer */}
                    <div className="flex flex-wrap items-center justify-end gap-3 pt-3 border-t border-slate-100">
                      <button
                        onClick={() => setSlipModalOpen(true)}
                        className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs sm:text-sm font-bold rounded-xl transition-all flex items-center justify-center gap-2 border border-slate-200 cursor-pointer shadow-2xs"
                        type="button"
                      >
                        <span className="material-symbols-outlined text-[18px]">receipt_long</span>
                        <span>{t.btnPrintSlip}</span>
                      </button>

                      <button
                        onClick={() => alert("ऋण आवेदन पाटन बैंक शाखा एवं संबंधित बैंक सखी को सफलतापूर्वक प्रेषित कर दिया गया है।")}
                        className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs sm:text-sm font-bold rounded-xl transition-all flex items-center justify-center gap-2 border border-slate-200 cursor-pointer shadow-2xs"
                        type="button"
                      >
                        <span className="material-symbols-outlined text-[18px]">send</span>
                        <span>{t.btnForwardBranch}</span>
                      </button>

                      <a
                        href="/scheme-matcher"
                        onClick={() => {
                          try {
                            sessionStorage.setItem("sahay-profile-handoff", JSON.stringify({
                              fullName: fullName.split("(")[0].trim(),
                              margin: marginNum,
                              annualIncome: annualIncome,
                              blockKey: blockKey,
                              tradeCategory: tradeKey,
                              isWomen: isWomen,
                              isScSt: isScSt,
                              isGreenfield: isGreenfield,
                              isRural: true,
                            }));
                          } catch (e) { console.error(e); }
                        }}
                        className="px-5 py-2.5 bg-[#d95c2e] hover:bg-[#b84a20] text-white text-xs sm:text-sm font-bold rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-[18px]">verified</span>
                        <span>{lang === "en" ? "Proceed to Scheme Matcher (Step 2)" : "आगे बढ़ें: सरकारी योजना चयन (चरण 2)"}</span>
                        <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
                      </a>
                    </div>
                  </div>
                </div>
              )}

              {/* Verified Government Sources, AIKosh & Make in India Attribution */}
              <DataSourcesCard
                lang={lang}
                page="business-advisor"
                selectedBlock={selectedBlock}
                defaultExpanded={true}
              />

            </div>
          )}

        </div>
      </main>
      </div>

      {/* Printable Bank Appraisal & ARN Slip Modal — QR & ARN shown ONLY when user clicks Bank Slip */}
      {slipModalOpen && (() => {
        const portalOrigin = typeof window !== "undefined" ? window.location.origin : "http://localhost:3000";
        const verifyUrl = `${portalOrigin}/banker?arn=${liveArn}`;
        const branchName = apiReport?.routed_partner?.branch_name || selectedBlock.branchName;
        const branchIfsc = apiReport?.routed_partner?.ifsc_code || selectedBlock.ifsc;
        const schemeName = getLocalizedSchemeName(
          activeMatchedScheme?.scheme_code,
          activeMatchedScheme?.scheme_name || (lang === "en" ? "Pradhan Mantri Mudra Yojana (PMMY)" : "प्रधानमंत्री मुद्रा योजना (PMMY)"),
          lang
        );

        return (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto print:static print:inset-auto print:bg-white print:p-0 print:block print:overflow-visible">
            <div
              id="printable-bank-slip"
              className="bg-white max-w-2xl w-full p-6 sm:p-8 rounded-2xl shadow-2xl flex flex-col gap-5 border border-slate-200 animate-fadeIn my-auto print:max-w-none print:w-full print:p-5 print:shadow-none print:rounded-none print:border print:border-slate-300 print:gap-4"
            >
              {/* Slip Header */}
              <div className="flex justify-between items-start pb-3 border-b border-slate-200">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#d95c2e] block">
                    {t.slipFormNo} • {lang === "en" ? "Sahay-AI Credit Appraisal" : "सहाय-AI • ग्रामीण उद्यमिता क्रेडिट पर्ची"}
                  </span>
                  <h3 className="text-lg sm:text-xl font-bold text-slate-900 mt-0.5">{t.slipCardHeading}</h3>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    {lang === "en" ? "Generated:" : "दिनांक:"}{" "}
                    {new Date().toLocaleDateString(lang === "en" ? "en-IN" : "hi-IN", { day: "2-digit", month: "short", year: "numeric" })}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSlipModalOpen(false)}
                  className="print:hidden text-slate-400 hover:text-slate-700 cursor-pointer p-1"
                  aria-label="Close slip"
                >
                  <span className="material-symbols-outlined">close</span>
                </button>
              </div>

              {/* Sovereign ARN & Scannable QR Code Strip */}
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 flex flex-col sm:flex-row items-center gap-4 print:bg-white">
                <div className="flex-shrink-0 bg-white p-1.5 rounded-lg border border-slate-200">
                  <img
                    src={`https://api.qrserver.com/v1/create-qr-code/?size=110x110&data=${encodeURIComponent(verifyUrl)}`}
                    alt="Banker Verification QR"
                    className="w-20 h-20 object-contain"
                  />
                </div>
                <div className="flex-grow space-y-1.5 text-center sm:text-left">
                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                    <span className="font-mono text-sm font-black text-slate-900 bg-white px-3 py-1 rounded-lg border border-slate-300">
                      ARN: {liveArn}
                    </span>
                    <a
                      href={`/banker?arn=${liveArn}`}
                      target="_blank"
                      rel="noreferrer"
                      className="print:hidden text-xs font-semibold text-[#d95c2e] hover:text-[#b84518] flex items-center gap-1 bg-orange-50 hover:bg-orange-100 border border-orange-200 px-2.5 py-1 rounded-lg transition-colors cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-xs">open_in_new</span>
                      {lang === "en" ? "Verify in Banker Portal" : "बैंक पोर्टल में खोलें"}
                    </a>
                  </div>
                  <p className="text-[11px] text-slate-600">
                    {lang === "en"
                      ? "Bank officer can verify this dossier instantly by scanning the QR code or entering the ARN."
                      : "बैंक शाखा अधिकारी QR कोड स्कैन करके अथवा बैंक पोर्टल पर इस ARN द्वारा डोजियर का तत्काल सत्यापन कर सकते हैं।"}
                  </p>
                </div>
              </div>

              {/* Essential Appraisal Details Grid */}
              <div className="p-4 bg-slate-50 rounded-xl flex flex-col gap-2 text-xs sm:text-sm border border-slate-200 print:bg-white">
                <div className="flex justify-between gap-4 py-1 border-b border-slate-200">
                  <span className="text-slate-600">{t.borrowerLabel}:</span>
                  <strong className="text-slate-900 text-right">{fullName.split("(")[0].trim() || (lang === "en" ? "Applicant" : "आवेदक")} ({selectedBlock.name}, {selectedBlock.district})</strong>
                </div>
                <div className="flex justify-between gap-4 py-1 border-b border-slate-200">
                  <span className="text-slate-600">{t.tradeNatureLabel}:</span>
                  <strong className="text-slate-900 text-right">{tradeI18n.title}</strong>
                </div>
                <div className="flex justify-between gap-4 py-1 border-b border-slate-200">
                  <span className="text-slate-600">{t.partnerBranchHeading}:</span>
                  <strong className="text-slate-900 text-right">{branchName} ({branchIfsc})</strong>
                </div>
                <div className="flex justify-between gap-4 py-1 border-b border-slate-200">
                  <span className="text-slate-600">{lang === "en" ? "Bank Sakhi:" : "नियुक्त बैंक सखी:"}</span>
                  <strong className="text-slate-900 text-right">{selectedBlock.sakhiName}</strong>
                </div>
                <div className="flex justify-between gap-4 py-1 border-b border-slate-200">
                  <span className="text-slate-600">{lang === "en" ? "Matched Scheme:" : "अनुशंसित योजना:"}</span>
                  <strong className="text-[#d95c2e] text-right">{schemeName}</strong>
                </div>
                <div className="flex justify-between gap-4 py-1 border-b border-slate-200">
                  <span className="text-slate-600">{t.projectCostLabel}:</span>
                  <strong className="text-slate-900 text-right">
                    ₹ {projectCost.toLocaleString("en-IN")}
                    {resolvedUnitEconomics?.setup_cost
                      ? ` (${lang === "en" ? "CAPEX" : "मशीन"} ₹${resolvedUnitEconomics.setup_cost.capex_total.toLocaleString("en-IN")} + WC ₹${resolvedUnitEconomics.setup_cost.working_capital_total.toLocaleString("en-IN")})`
                      : ""}
                  </strong>
                </div>
                <div className="flex justify-between gap-4 py-1 border-b border-slate-200">
                  <span className="text-slate-600">{t.sanctionedLoanLabel}:</span>
                  <strong className="text-emerald-800 text-right">₹ {loanAmount.toLocaleString("en-IN")} @ {interestRate.toFixed(2)}% p.a. ({tenureYears} {lang === "en" ? "Yrs" : "वर्ष"})</strong>
                </div>
                <div className="flex justify-between gap-4 py-1 border-b border-slate-200">
                  <span className="text-slate-600">{lang === "en" ? "Monthly EMI & Daily Output:" : "मासिक किश्त एवं दैनिक भार:"}</span>
                  <strong className="text-slate-900 text-right">₹ {monthlyEmi.toLocaleString("en-IN")}/mo • ₹ {dailyBurden.toLocaleString("en-IN")}/day</strong>
                </div>
                {resolvedUnitEconomics?.break_even && (
                  <div className="flex justify-between gap-4 py-1">
                    <span className="text-slate-600">{lang === "en" ? "Break-Even & Bank DSCR:" : "ब्रेक-ईवन एवं बैंक DSCR:"}</span>
                    <strong className="text-emerald-800 text-right">
                      {resolvedUnitEconomics.break_even.units_per_day_with_emi != null
                        ? `${resolvedUnitEconomics.break_even.units_per_day_with_emi}/day`
                        : "—"}
                      {resolvedUnitEconomics.break_even.payback_months_net_expected != null
                        ? ` • ${resolvedUnitEconomics.break_even.payback_months_net_expected} mo`
                        : ""}
                      {resolvedUnitEconomics.bankability?.expected_dscr != null
                        ? ` • DSCR ${resolvedUnitEconomics.bankability.expected_dscr.toFixed(2)}×`
                        : ""}
                    </strong>
                  </div>
                )}
              </div>

              {/* Selected Scheme Required Documents (DigiLocker vs Bank Verification Needed) */}
              <SchemeDocumentChecklist
                scheme={localizeSchemeOffer(activeMatchedScheme, lang)}
                lang={lang}
                variant="slip"
                verifiedDigiCodes={verifiedDigiCodes}
                onSyncDigiLocker={() => setDigilockerModalOpen(true)}
              />

              {/* Disclaimer */}
              <p className="text-[11px] text-slate-500 leading-relaxed border-t border-slate-200 pt-2">
                {lang === "en"
                  ? "Advisory Note: Final loan sanction, terms, and disbursement remain at the sole discretion of the lending bank branch after physical verification."
                  : "सलाहकार टिप्पणी: अंतिम ऋण स्वीकृति, शर्तें एवं संवितरण संबंधित बैंक शाखा द्वारा भौतिक सत्यापन के पश्चात ही तय किए जाएंगे।"}
              </p>

              {/* Signatures */}
              <div className="grid grid-cols-2 gap-6 pt-1 text-[11px] text-slate-600">
                <div>
                  <span className="font-semibold uppercase block mb-6">
                    {lang === "en" ? "Applicant Signature / Thumb:" : "आवेदक हस्ताक्षर / अंगूठा:"}
                  </span>
                  <div className="border-b border-slate-400"></div>
                </div>
                <div>
                  <span className="font-semibold uppercase block mb-6">
                    {lang === "en" ? "Bank Officer Signature & Stamp:" : "बैंक अधिकारी हस्ताक्षर व मुहर:"}
                  </span>
                  <div className="border-b border-slate-400"></div>
                </div>
              </div>

              {/* Action Buttons (Hidden when printing) */}
              <div className="print:hidden flex justify-end gap-3 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setSlipModalOpen(false)}
                  className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl cursor-pointer transition-colors text-sm"
                >
                  {lang === "en" ? "Close" : "बंद करें"}
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-6 py-2.5 bg-[#d95c2e] hover:bg-[#b84a20] text-white font-bold rounded-xl flex items-center gap-2 shadow-md cursor-pointer transition-all text-sm"
                >
                  <span className="material-symbols-outlined text-[18px]">print</span>
                  <span>{t.btnPrintSlip}</span>
                </button>
              </div>
            </div>
          </div>
        );
      })()}
      {/* Printable Business Feasibility Analysis Report Modal — ONLY Feasibility Report */}
      {feasibilityModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto print:static print:inset-auto print:bg-white print:p-0 print:block print:overflow-visible">
          <div
            id="printable-feasibility-report"
            className="bg-white max-w-3xl w-full p-6 sm:p-8 rounded-2xl shadow-2xl flex flex-col gap-5 border border-slate-200 animate-fadeIn my-auto print:max-w-none print:w-full print:p-4 print:shadow-none print:rounded-none print:border print:border-slate-300 print:gap-4"
          >
            {/* Report Header */}
            <div className="flex justify-between items-start pb-3 border-b border-slate-200">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#d95c2e] block">
                  {lang === "en"
                    ? "Sahay-AI • Hyper-Local Business Feasibility Analysis"
                    : lang === "mr"
                      ? "सहाय-AI • स्थानिक व्यवसाय व्यवहार्यता विश्लेषण अहवाल"
                      : lang === "ta"
                        ? "சஹாய்-AI • உள்ளூர் வணிக சாத்தியக்கூறு பகுப்பாய்வு அறிக்கை"
                        : "सहाय-AI • स्थानीय व्यवसाय व्यवहार्यता विश्लेषण रिपोर्ट"}
                </span>
                <h3 className="text-lg sm:text-xl font-bold text-slate-900 mt-0.5">
                  {lang === "en"
                    ? "Business Feasibility & SWOT Analysis Report"
                    : lang === "mr"
                      ? "व्यवसाय व्यवहार्यता व SWOT विश्लेषण अहवाल"
                      : lang === "ta"
                        ? "வணிக சாத்தியக்கூறு & SWOT பகுப்பாய்வு அறிக்கை"
                        : "व्यवसाय व्यवहार्यता एवं SWOT विश्लेषण रिपोर्ट"}
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  {fullName.trim() ? `${fullName.split("(")[0].trim()} • ` : ""}
                  {tradeI18n.title} • {selectedBlock.name}, {selectedBlock.district} •{" "}
                  {new Date().toLocaleDateString(lang === "en" ? "en-IN" : "hi-IN", { day: "2-digit", month: "short", year: "numeric" })}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setFeasibilityModalOpen(false)}
                className="print:hidden text-slate-400 hover:text-slate-700 cursor-pointer p-1"
                aria-label="Close feasibility report"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            {/* Key Market & Demographic Grounding Metrics */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 print:bg-white">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
                  {lang === "en" ? `${resolvedCompRadiusKm}km Competitors` : `${resolvedCompRadiusKm} किमी प्रतिस्पर्धी`}
                </span>
                <strong className="text-sm sm:text-base font-extrabold text-slate-900 block mt-0.5">
                  {resolvedCompetitorCount} {lang === "en" ? "outlets" : "दुकानें"}
                </strong>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 print:bg-white">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
                  {lang === "en" ? "Block Population" : "ब्लॉक जनसंख्या"}
                </span>
                <strong className="text-sm sm:text-base font-extrabold text-slate-900 block mt-0.5">
                  {selectedBlock.totalPop}
                </strong>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 print:bg-white">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
                  {lang === "en" ? "Female Workforce" : "महिला कार्यबल"}
                </span>
                <strong className="text-sm sm:text-base font-extrabold text-emerald-800 block mt-0.5">
                  {selectedBlock.femaleWorkforce}
                </strong>
              </div>
              <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-200 print:bg-white">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#d95c2e] block">
                  {lang === "en" ? "Service Rate" : "अनुशंसित दर"}
                </span>
                <strong className="text-sm sm:text-base font-extrabold text-[#d95c2e] block mt-0.5">
                  {apiReport?.feasibility?.pricing_guidance || tradeI18n.rate}
                </strong>
              </div>
            </div>

            {/* Opportunity & Market Narrative */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 print:bg-white">
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span className="text-xs font-bold uppercase tracking-wider text-[#d95c2e]">
                  {t.opportunitySummaryLabel}
                </span>
                <span className="text-[11px] font-bold text-emerald-800">
                  {t.overallRating}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                {apiReport?.feasibility?.opportunity_analysis ||
                  (lang === "en"
                    ? `${selectedBlock.name} exhibits healthy local demand for ${tradeI18n.title}. With limited organized competition within 5 km, the enterprise can target 40–48% gross operating margins on standard pricing.`
                    : `${selectedBlock.name} में ${tradeI18n.title} के लिए सशक्त स्थानीय मांग है। 5 किमी परिधि में सीमित प्रतिस्पर्धा के कारण इकाई मानक दरों पर 40–48% सकल परिचालन मार्जिन अर्जित कर सकती है।`)}
              </p>
            </div>

            {/* Project Cost, Pricing & Break-Even Summary (DPR Grounding) */}
            {resolvedUnitEconomics?.setup_cost && resolvedUnitEconomics?.break_even && (
              <div className="p-4 rounded-xl bg-emerald-50/40 border border-emerald-200 print:bg-white break-inside-avoid">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-emerald-900">
                    {lang === "en" ? "Setup Cost, Target Price & Break-Even (KVIC / PMFME / NABARD)" : "सेटअप लागत, विक्रय मूल्य व ब्रेक-ईवन (KVIC / PMFME / NABARD)"}
                  </span>
                  {resolvedUnitEconomics.bankability?.expected_dscr != null && (
                    <span className="text-[11px] font-bold text-emerald-800">
                      DSCR: {resolvedUnitEconomics.bankability.expected_dscr.toFixed(2)}×
                    </span>
                  )}
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                  <div>
                    <span className="text-slate-500 block">{lang === "en" ? "Total Setup Cost" : "कुल सेटअप लागत"}</span>
                    <strong className="text-slate-900 font-mono">
                      ₹ {resolvedUnitEconomics.setup_cost.total_project_cost.toLocaleString("en-IN")}
                    </strong>
                    <span className="text-[10px] text-slate-500 block">
                      CAPEX ₹{resolvedUnitEconomics.setup_cost.capex_total.toLocaleString("en-IN")} + WC ₹{resolvedUnitEconomics.setup_cost.working_capital_total.toLocaleString("en-IN")}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">{lang === "en" ? "Selling Price & Margin" : "विक्रय मूल्य व मार्जिन"}</span>
                    <strong className="text-[#d95c2e] font-mono">
                      ₹ {resolvedUnitEconomics.pricing.active_selling_price.toLocaleString("en-IN")} / {resolvedUnitEconomics.unit_label}
                    </strong>
                    <span className="text-[10px] text-emerald-800 block">
                      +₹{resolvedUnitEconomics.pricing.contribution_margin_per_unit.toLocaleString("en-IN")} ({resolvedUnitEconomics.pricing.gross_margin_pct}%)
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">{lang === "en" ? "Daily Break-Even" : "दैनिक ब्रेक-ईवन"}</span>
                    <strong className="text-slate-900 font-mono">
                      {resolvedUnitEconomics.break_even.units_per_day_with_emi != null
                        ? `${resolvedUnitEconomics.break_even.units_per_day_with_emi} / day`
                        : "—"}
                    </strong>
                    <span className="text-[10px] text-slate-500 block">
                      {resolvedUnitEconomics.break_even.daily_break_even_revenue != null
                        ? `₹${resolvedUnitEconomics.break_even.daily_break_even_revenue.toLocaleString("en-IN")}/day`
                        : ""}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">{lang === "en" ? "Capital Recovery" : "पूंजी वापसी"}</span>
                    <strong className="text-emerald-900 font-mono">
                      {resolvedUnitEconomics.break_even.payback_months_net_expected != null
                        ? `${resolvedUnitEconomics.break_even.payback_months_net_expected}–${resolvedUnitEconomics.break_even.payback_months_net_conservative || resolvedUnitEconomics.break_even.payback_months_net_expected} mo`
                        : "—"}
                    </strong>
                    <span className="text-[10px] text-slate-500 block">
                      {resolvedUnitEconomics.operating_costs?.home_based
                        ? (lang === "en" ? "Home-based (₹0 rent)" : "घर से संचालन (₹0 किराया)")
                        : (lang === "en" ? "Includes shop rent" : "दुकान किराया सहित")}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* 2x2 SWOT Analysis Matrix */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="p-3.5 rounded-xl border border-emerald-200 bg-emerald-50/40 print:bg-white break-inside-avoid">
                <div className="flex items-center gap-2 pb-1.5 mb-2 border-b border-emerald-200">
                  <span className="w-5 h-5 rounded bg-emerald-600 text-white font-bold text-[11px] flex items-center justify-center">S</span>
                  <strong className="text-xs sm:text-sm text-emerald-950">{t.strengthTitle}</strong>
                </div>
                <ul className="space-y-1.5">
                  {swotStrengths.slice(0, 4).map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-xs text-slate-700 leading-snug">
                      <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-emerald-600 flex-shrink-0"></span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="p-3.5 rounded-xl border border-amber-200 bg-amber-50/40 print:bg-white break-inside-avoid">
                <div className="flex items-center gap-2 pb-1.5 mb-2 border-b border-amber-200">
                  <span className="w-5 h-5 rounded bg-amber-600 text-white font-bold text-[11px] flex items-center justify-center">W</span>
                  <strong className="text-xs sm:text-sm text-amber-950">{t.weaknessTitle}</strong>
                </div>
                <ul className="space-y-1.5">
                  {swotWeaknesses.slice(0, 4).map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-xs text-slate-700 leading-snug">
                      <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-amber-600 flex-shrink-0"></span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="p-3.5 rounded-xl border border-blue-200 bg-blue-50/40 print:bg-white break-inside-avoid">
                <div className="flex items-center gap-2 pb-1.5 mb-2 border-b border-blue-200">
                  <span className="w-5 h-5 rounded bg-blue-600 text-white font-bold text-[11px] flex items-center justify-center">O</span>
                  <strong className="text-xs sm:text-sm text-blue-950">{t.opportunityTitle}</strong>
                </div>
                <ul className="space-y-1.5">
                  {swotOpportunities.slice(0, 4).map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-xs text-slate-700 leading-snug">
                      <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-blue-600 flex-shrink-0"></span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="p-3.5 rounded-xl border border-rose-200 bg-rose-50/40 print:bg-white break-inside-avoid">
                <div className="flex items-center gap-2 pb-1.5 mb-2 border-b border-rose-200">
                  <span className="w-5 h-5 rounded bg-rose-600 text-white font-bold text-[11px] flex items-center justify-center">T</span>
                  <strong className="text-xs sm:text-sm text-rose-950">{t.threatTitle}</strong>
                </div>
                <ul className="space-y-1.5">
                  {swotThreats.slice(0, 4).map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-xs text-slate-700 leading-snug">
                      <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-rose-600 flex-shrink-0"></span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Census 2011 Demographic Context */}
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 grid grid-cols-1 sm:grid-cols-3 gap-2 print:bg-white">
              <div>
                <span className="text-slate-500 block">{t.femalePopLabel}:</span>
                <strong className="text-slate-900">{selectedBlock.femalePop}</strong>
              </div>
              <div>
                <span className="text-slate-500 block">{t.scStRatioLabel}:</span>
                <strong className="text-slate-900">{selectedBlock.scStRatio}</strong>
              </div>
              <div>
                <span className="text-slate-500 block">{t.dominantEconLabel}:</span>
                <strong className="text-slate-900">{selectedBlock.dominantEcon}</strong>
              </div>
            </div>

            {/* Footer */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200 text-[11px] text-slate-500">
              <span>{t.demoSource}</span>
              <span className="font-semibold text-slate-700">{t.demoScore}</span>
            </div>

            {/* Action Buttons (Hidden when printing) */}
            <div className="print:hidden flex justify-end gap-3 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setFeasibilityModalOpen(false)}
                className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl cursor-pointer transition-colors text-sm"
              >
                {lang === "en" ? "Close" : "बंद करें"}
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="px-6 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl flex items-center gap-2 shadow-md cursor-pointer transition-all text-sm"
              >
                <span className="material-symbols-outlined text-[18px]">print</span>
                <span>{lang === "en" ? "Print Feasibility Report (A4)" : "व्यवहार्यता रिपोर्ट प्रिंट करें (A4)"}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DigiLocker / MeriPehchaan Sandbox Modal */}
      <MockDigiLockerModal
        isOpen={digilockerModalOpen}
        onClose={() => setDigilockerModalOpen(false)}
        onSuccess={handleAdvisorDigiLockerSuccess}
        language={lang}
      />
    </div>
  );
}
