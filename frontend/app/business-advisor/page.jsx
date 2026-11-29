"use client";

import React, { useState, useEffect, useRef } from "react";
import dynamic from "next/dynamic";
import Navbar from "../../components/Navbar";
import VoiceSummaryPlayer from "../../components/VoiceSummaryPlayer";
import VoiceInputButton from "../../components/VoiceInputButton";
import { unlockAudio } from "../../lib/voiceAudio";
import { buildAdvisorNarration } from "../../lib/narration";
import { AdvisoryReportSkeleton } from "../../components/Skeleton";
import QuickProcessGuide from "../../components/QuickProcessGuide";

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
    tradesAvailable: "12 व्यवसाय उपलब्ध",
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
      welding_fabrication: { title: "वेल्डिंग व मेटल फैब्रिकेशन (Welding & Fabrication)", subtitle: "ग्रिल, गेट, कृषि उपकरण व निर्माण", unit: "1 गेट/ग्रिल जॉब (1 Job/Day)", alt: "20 किग्रा निर्माण समतुल्य", rate: "₹ 500 – ₹ 1,200 / जॉब" },
      carpentry: { title: "बढ़ईगीरी व फर्नीचर निर्माण (Carpentry & Woodwork)", subtitle: "काष्ठकला, मेज-कुर्सी व घरेलू फर्नीचर", unit: "1 फर्नीचर निर्माण (1 Item/Day)", alt: "2 कुर्सी मरम्मत समतुल्य", rate: "₹ 400 – ₹ 800 / दिवस" },
      textiles: { title: "वस्त्र व हथकरघा उद्योग (Textiles & Handloom)", subtitle: "पारंपरिक बुनाई व वस्त्र निर्माण", unit: "2 थान वस्त्र बुनाई (2 Units/Day)", alt: "4 चादर निर्माण समतुल्य", rate: "₹ 300 – ₹ 600 / दिवस" },
      food_processing: { title: "आटा/तेल चक्की व खाद्य प्रसंस्करण (Food Processing)", subtitle: "मसाला पिसाई, तेल घानी व लघु प्रसंस्करण", unit: "20 किग्रा आटा/मसाला पिसाई (20 Kg/Day)", alt: "5 लीटर तेल घानी समतुल्य", rate: "₹ 15 – ₹ 30 / किग्रा" },
      poultry: { title: "मुर्गी पालन व पशुधन (Poultry & Livestock)", subtitle: "ब्रायलर, देशी मुर्गी व लघु पशुपालन", unit: "12 ब्रायलर/अंडे विक्रय (12 Units/Day)", alt: "1 बोरी दाना समतुल्य", rate: "₹ 120 – ₹ 180 / किग्रा" },
      handicrafts: { title: "हस्तशिल्प व कुटीर उद्योग (Handicrafts & Artisans)", subtitle: "मिट्टी बर्तन, बांस शिल्प व ग्रामीण दस्तकारी", unit: "4 हस्तशिल्प उत्पाद (4 Items/Day)", alt: "1 बांस टोकरी सेट समतुल्य", rate: "₹ 80 – ₹ 150 / उत्पाद" },
      incense_craft: { title: "अगरबत्ती निर्माण व कुटीर उद्योग (Incense & Cottage Craft)", subtitle: "अगरबत्ती, धूप व सुगंधित उत्पाद", unit: "8 पैकेट अगरबत्ती निर्माण (8 Packs/Day)", alt: "1 बांस हस्तशिल्प उत्पाद समतुल्य", rate: "₹ 40 – ₹ 60 / पैकेट" },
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
    tradesAvailable: "12 Trades Available",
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
      welding_fabrication: { title: "Welding & Metal Fabrication", subtitle: "Grills, Gates, Agri Implements", unit: "1 Fabrication Job / Day", alt: "Equivalent to 20kg fabrication", rate: "₹ 500 – ₹ 1,200 / job" },
      carpentry: { title: "Carpentry & Wooden Furniture", subtitle: "Tables, Chairs, Doors & Woodcraft", unit: "1 Furniture Item / Day", alt: "Equivalent to 2 chair repairs", rate: "₹ 400 – ₹ 800 / day" },
      textiles: { title: "Textiles & Handloom Weaving", subtitle: "Traditional Looms, Weaving & Yarn", unit: "2 Woven Pieces / Day", alt: "Equivalent to 4 bedspreads", rate: "₹ 300 – ₹ 600 / day" },
      food_processing: { title: "Food Processing & Agro Milling", subtitle: "Flour, Oil Expeller & Spice Grinding", unit: "20 Kg Milling / Day", alt: "Equivalent to 5L cold-press oil", rate: "₹ 15 – ₹ 30 / Kg" },
      poultry: { title: "Poultry & Small Livestock", subtitle: "Broilers, Layers & Egg Retail", unit: "12 Broilers/Eggs Sold / Day", alt: "Equivalent to 1 bag poultry feed", rate: "₹ 120 – ₹ 180 / Kg" },
      handicrafts: { title: "Handicrafts, Pottery & Rural Artisans", subtitle: "Bamboo Crafts, Pottery & Folk Art", unit: "4 Handcrafted Items / Day", alt: "Equivalent to 1 bamboo craft set", rate: "₹ 80 – ₹ 150 / item" },
      incense_craft: { title: "Incense Making & Cottage Craft", subtitle: "Agarbatti, Dhoop & Fragrance Craft", unit: "8 Incense Packs / Day", alt: "Equivalent to 1 bamboo artifact", rate: "₹ 40 – ₹ 60 / pack" },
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
    tradesAvailable: "12 व्यवसाय पर्याय उपलब्ध",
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
      welding_fabrication: { title: "वेल्डिंग व मेटल फॅब्रिकेशन (Welding & Fabrication)", subtitle: "ग्रील, गेट, कृषी अवजारे व बांधकाम", unit: "1 फॅब्रिकेशन काम दररोज (1 Job/Day)", alt: "20 किलो लोखंडी काम समतुल्य", rate: "₹ 500 – ₹ 1,200 / काम" },
      carpentry: { title: "सुतारकाम व फर्निचर निर्मिती (Carpentry & Woodwork)", subtitle: "काष्ठकला, टेबल-खुर्ची व फर्निचर", unit: "1 फर्निचर काम दररोज (1 Item/Day)", alt: "2 खुर्च्या दुरुस्ती समतुल्य", rate: "₹ 400 – ₹ 800 / दिवस" },
      textiles: { title: "वस्त्रोद्योग व हातमाग (Textiles & Handloom)", subtitle: "पारंपरिक विणकाम व कापड निर्मिती", unit: "2 थान कापड दररोज (2 Units/Day)", alt: "4 चादरी निर्मिती समतुल्य", rate: "₹ 300 – ₹ 600 / दिवस" },
      food_processing: { title: "खाद्य प्रक्रिया व गिरणी (Food Processing)", subtitle: "मसाला दळण, तेल घाणी व धान्य प्रक्रिया", unit: "20 किलो दळण दररोज (20 Kg/Day)", alt: "5 लिटर तेल घाणी समतुल्य", rate: "₹ 15 – ₹ 30 / किलो" },
      poultry: { title: "कुक्कुटपालन व पशुधन (Poultry & Livestock)", subtitle: "ब्रॉयलर, गावरान कोंबडी व अंडी विक्री", unit: "12 ब्रॉयलर/अंडी दररोज (12 Units/Day)", alt: "1 पोते खाद्य समतुल्य", rate: "₹ 120 – ₹ 180 / किलो" },
      handicrafts: { title: "हस्तकला व कुटीरोद्योग (Handicrafts & Artisans)", subtitle: "मातीची भांडी, बांबू हस्तकला व कारागीर", unit: "4 हस्तकला वस्तू दररोज (4 Items/Day)", alt: "1 बांबू टोपली संच समतुल्य", rate: "₹ 80 – ₹ 150 / वस्तू" },
      incense_craft: { title: "अगरबत्ती निर्मिती व कुटीरोद्योग (Incense Craft)", subtitle: "अगरबत्ती, धूप व सुगंधी उत्पादने", unit: "8 पॅकेट अगरबत्ती दररोज (8 Packs/Day)", alt: "1 बांबू कलाकुसर समतुल्य", rate: "₹ 40 – ₹ 60 / पॅकेट" },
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
    tradesAvailable: "12 தொழில் பிரிவுகள் உள்ளன",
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
      welding_fabrication: { title: "வெல்டிங் மற்றும் உலோக வேலை (Welding & Fabrication)", subtitle: "கேட், கிரில் மற்றும் விவசாய கருவிகள்", unit: "தினமும் 1 வெல்டிங் வேலை (1 Job/Day)", alt: "20 கிலோ உலோக வேலைக்கு சமம்", rate: "₹ 500 – ₹ 1,200 / வேலை" },
      carpentry: { title: "தச்சு வேலை மற்றும் மர தளபாடங்கள் (Carpentry & Woodwork)", subtitle: "மேஜை, நாற்காலி மற்றும் மர வேலை", unit: "தினமும் 1 தளவாட பொருள் (1 Item/Day)", alt: "2 நாற்காலி பழுதுபார்ப்புக்கு சமம்", rate: "₹ 400 – ₹ 800 / நாள்" },
      textiles: { title: "ஜவுளி மற்றும் கைத்தறி (Textiles & Handloom)", subtitle: "பாரம்பரிய நெசவு மற்றும் ஆடை தயாரிப்பு", unit: "தினமும் 2 துணி நெசவு (2 Units/Day)", alt: "4 படுக்கை விரிப்புக்கு சமம்", rate: "₹ 300 – ₹ 600 / நாள்" },
      food_processing: { title: "உணவு பதப்படுத்துதல் மற்றும் ஆலை (Food Processing)", subtitle: "மாவு அரைத்தல், எண்ணெய் மற்றும் மசாலா", unit: "தினமும் 20 கிலோ அரைத்தல் (20 Kg/Day)", alt: "5 லிட்டர் எண்ணெய்க்கு சமம்", rate: "₹ 15 – ₹ 30 / கிலோ" },
      poultry: { title: "கோழி வளர்ப்பு மற்றும் கால்நடை (Poultry & Livestock)", subtitle: "பிராய்லர், நாட்டுக்கோழி மற்றும் முட்டை", unit: "தினமும் 12 கோழி/முட்டை விற்பனை (12 Units/Day)", alt: "1 மூட்டை தீவனத்திற்கு சமம்", rate: "₹ 120 – ₹ 180 / கிலோ" },
      handicrafts: { title: "கைவினைப்பொருட்கள் மற்றும் கிராமிய கலை (Handicrafts & Artisans)", subtitle: "மண்பாண்டம், மூங்கில் மற்றும் கைவினை", unit: "தினமும் 4 கைவினை பொருள் (4 Items/Day)", alt: "1 மூங்கில் கூடை தொகுப்புக்கு சமம்", rate: "₹ 80 – ₹ 150 / பொருள்" },
      incense_craft: { title: "அகர்பத்தி தயாரிப்பு மற்றும் குடிசை தொழில் (Incense Craft)", subtitle: "அகர்பத்தி, தூபக்காய் மற்றும் நறுமண பொருட்கள்", unit: "தினமும் 8 பாக்கெட் அகர்பத்தி (8 Packs/Day)", alt: "1 மூங்கில் கைவினைப்பொருளுக்கு சமம்", rate: "₹ 40 – ₹ 60 / பாக்கெட்" },
    },
  },
};

const BLOCK_CONFIG = {
  patan: {
    name: "पाटन (Patan)",
    district: "दुर्ग, छत्तीसगढ़",
    code: "382",
    censusCode: "03310",
    lat: 21.0366,
    lon: 81.5369,
    gpsText: "GPS: 21.03° N, 81.53° E",
    totalPop: "1,28,450",
    femalePop: "64,120 (49.9%)",
    scStRatio: "28.4%",
    femaleWorkforce: "36.8%",
    dominantEcon: "कृषि एवं संबद्ध सूक्ष्म व्यापार केंद्र (धान प्रसंस्करण, साप्ताहिक हाट व परिधान मांग हब)",
    branchName: "भारतीय स्टेट बैंक (SBI) — पाटन मुख्य शाखा",
    branchCode: "4021",
    ifsc: "SBIN0004021",
    distanceKm: "3.2 किमी",
    sakhiName: "सुधा वर्मा (ID: BC-PATAN-104)",
  },
  dhamdha: {
    name: "धमधा (Dhamdha)",
    district: "दुर्ग, छत्तीसगढ़",
    code: "383",
    censusCode: "03311",
    lat: 21.4468,
    lon: 81.3142,
    gpsText: "GPS: 21.44° N, 81.31° E",
    totalPop: "1,42,800",
    femalePop: "70,120 (49.1%)",
    scStRatio: "24.1%",
    femaleWorkforce: "34.2%",
    dominantEcon: "सब्जी मंडी, दलहन प्रसंस्करण एवं ग्रामीण खुदरा व्यापार",
    branchName: "छत्तीसगढ़ राज्य ग्रामीण बैंक (CRGB) — धमधा शाखा",
    branchCode: "2104",
    ifsc: "CRGB0002104",
    distanceKm: "2.8 किमी",
    sakhiName: "ममता चंद्राकर (ID: BC-DHAM-082)",
  },
  durg_rural: {
    name: "दुर्ग ग्रामीण (Durg Rural)",
    district: "दुर्ग, छत्तीसगढ़",
    code: "381",
    censusCode: "03309",
    lat: 21.1965,
    lon: 81.9664,
    gpsText: "GPS: 21.19° N, 81.96° E",
    totalPop: "1,89,600",
    femalePop: "93,450 (49.3%)",
    scStRatio: "21.6%",
    femaleWorkforce: "38.5%",
    dominantEcon: "अर्ध-शहरी आपूर्ति श्रृंखला, लघु विनिर्माण एवं परिधान उद्योग",
    branchName: "पंजाब नेशनल बैंक (PNB) — दुर्ग ग्रामीण शाखा",
    branchCode: "1098",
    ifsc: "PUNB0109800",
    distanceKm: "4.1 किमी",
    sakhiName: "सुनीता देवांगन (ID: BC-DURG-305)",
  },
  arang: {
    name: "आरंग (Arang)",
    district: "रायपुर, छत्तीसगढ़",
    code: "401",
    censusCode: "03420",
    lat: 21.1925,
    lon: 81.9642,
    gpsText: "GPS: 21.19° N, 81.96° E",
    totalPop: "1,65,200",
    femalePop: "81,300 (49.2%)",
    scStRatio: "31.2%",
    femaleWorkforce: "35.1%",
    dominantEcon: "हथकरघा, वस्त्र बुनाई, कृषि उपकरण मरम्मत व डेयरी हब",
    branchName: "भारतीय स्टेट बैंक (SBI) — आरंग शाखा",
    branchCode: "0512",
    ifsc: "SBIN0000512",
    distanceKm: "3.5 किमी",
    sakhiName: "रेखा साहू (ID: BC-ARNG-112)",
  },
};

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

  // Collapsible dropdown toggles to keep UI clean and uncluttered
  const [showCensusDetails, setShowCensusDetails] = useState(false);
  const [showSwotDetails, setShowSwotDetails] = useState(false);
  const [showAuditTrail, setShowAuditTrail] = useState(false);
  const [showVoiceTranscript, setShowVoiceTranscript] = useState(false);

  const resultsRef = useRef(null);

  const t = ADVISOR_I18N[lang] || ADVISOR_I18N.hi;
  const selectedBlock = BLOCK_CONFIG[blockKey] || BLOCK_CONFIG.patan;
  const tradeI18n = (tradeKey && t.trades[tradeKey]) ? t.trades[tradeKey] : t.trades.tailor;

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

  const projectCost = apiReport?.best_scheme?.project_cost ?? fallbackProjectCost;
  const loanAmount = apiReport?.best_scheme?.loan_amount ?? fallbackLoanAmount;
  const interestRate = apiReport?.best_scheme
    ? apiReport.best_scheme.effective_interest_rate * 100
    : fallbackRate;
  const tenureYears = apiReport?.best_scheme?.tenure_years ?? 5;
  const monthlyEmi = apiReport?.rural_metrics?.monthly_emi ?? fallbackMonthlyEmi;
  const dailyBurden = apiReport?.rural_metrics?.daily_cost ?? Math.round(monthlyEmi / 30);

  const handleAnalyze = async (e) => {
    if (e) e.preventDefault();
    unlockAudio(); // runs inside the user's tap, so the result can be spoken automatically later
    setLoading(true);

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
            tradeCategory: tradeKey,
            applicantName: applicantName
          }));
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
        } catch (e) {}

        // Non-blocking sync with Sovereign Dossier Microservice
        try {
          const distCode = selectedBlock?.code ? `CG${selectedBlock.code}` : "CG409";
          const dossierReq = {
            applicant_name: fullName.split("(")[0].trim(),
            aadhaar_last4: "8921",
            district_code: distCode,
            block_name: selectedBlock?.name?.split("(")[0]?.trim() || "Patan",
            trade_category: tradeKey,
            loan_amount: Number(loanAmount) || 180000,
            margin_amount: Number(marginNum) || 20000,
            scheme_code: data?.best_scheme?.scheme_code || "PMMY_KISHORE",
            scheme_name: data?.best_scheme?.scheme_name || (lang === "en" ? "Pradhan Mantri Mudra Yojana (PMMY)" : "प्रधानमंत्री मुद्रा योजना (PMMY)"),
            effective_interest_rate: Number(data?.best_scheme?.interest_rate) || 8.5,
            monthly_emi: Number(data?.rural_metrics?.monthly_emi) || Number(monthlyEmi) || 3680,
            daily_burden_inr: Number(data?.rural_metrics?.daily_burden_inr) || Number(dailyBurden) || 123,
            daily_units_description: `${unitsNeeded || 2} / दिन (${tradeI18n?.unit || "इकाई"})`,
            aadhaar_verified: true,
            pan_verified: true,
            passbook_verified: false,
            caste_verified: isScSt ? true : null,
            income_verified: null,
            competitor_count: Number(competitorCount) || 2,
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
    competitorCount: apiReport?.feasibility?.competitor_count,
    competitorIsLive: apiReport?.feasibility?.competitor_density_is_live,
    strengths: swotStrengths,
    weaknesses: swotWeaknesses,
    opportunities: swotOpportunities,
    threats: swotThreats,
    opportunityAnalysis: apiReport?.feasibility?.opportunity_analysis,
    pricingGuidance: apiReport?.feasibility?.pricing_guidance,
    projectCost,
    loanAmount,
    schemeName: apiReport?.best_scheme?.scheme_name,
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
    <div className="min-h-screen bg-[#f8fafc] text-slate-800 antialiased flex flex-col justify-between">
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
                    trade_category: "one of exactly: tailor, dairy, retail, vegetable_vendor, beauty_parlour, electronics_repair, welding_fabrication, carpentry, textiles, food_processing, poultry, handicrafts, incense_craft — closest match to the business they want to start; null if unclear",
                    is_women: "true if the speaker identifies as a woman/female, false if a man/male, null if unclear",
                    is_sc_st: "true if the speaker says they belong to SC or ST category, false if general/OBC, null if not mentioned",
                    is_greenfield: "true if this is a brand-new business/venture, false if expanding an existing one, null if unclear",
                  }}
                  onTranscript={(text) => setVoiceHeard(text)}
                  onResult={(values) => {
                    const VALID_BLOCKS = ["patan", "dhamdha", "durg_rural", "arang"];
                    const VALID_TRADES = [
                      "tailor", "dairy", "retail", "vegetable_vendor",
                      "beauty_parlour", "electronics_repair", "welding_fabrication",
                      "carpentry", "textiles", "food_processing", "poultry",
                      "handicrafts", "incense_craft"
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
                <span className="text-xs font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full flex items-center gap-1 self-start sm:self-auto">
                  <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                  {t.enginesActive}
                </span>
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
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start">

                  {/* Left Column (7 Cols): Demographic & Market Feasibility */}
                  <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm flex flex-col gap-6">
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

                    {/* Competitor Summary Banner */}
                    <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <span className="text-xs font-bold uppercase tracking-wider text-slate-600 block">
                          {t.competitorDensityLabel}
                        </span>
                        <p className="text-base sm:text-lg font-extrabold text-slate-900 mt-0.5">
                          {apiReport?.feasibility?.competitor_count !== undefined
                            ? `${apiReport.feasibility.competitor_count} ${lang === "en" ? "outlets within 5km" : "दुकानें / 5 किमी परिधि में"}`
                            : lang === "en" ? "4 outlets within 5km" : "4 दुकानें / 5 किमी परिधि में"}
                        </p>
                      </div>
                      <span className="px-3 py-1 bg-amber-50 text-amber-800 text-xs font-bold rounded-full border border-amber-200 self-start sm:self-auto">
                        {t.moderateCompBadge}
                      </span>
                    </div>

                    {/* Live Google Maps Competitor Radar */}
                    <div className="w-full rounded-xl overflow-hidden border border-slate-200 shadow-2xs">
                      <CompetitorMap
                        lat={selectedBlock.lat}
                        lon={selectedBlock.lon}
                        blockName={selectedBlock.name}
                        tradeTitle={tradeI18n.title}
                        tradeKey={tradeKey}
                        competitorCount={apiReport?.feasibility?.competitor_count || 4}
                        competitors={apiReport?.feasibility?.competitors}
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
                    {/* Covers detailed tables so initial view is clean and concise */}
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
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="pt-2 text-right text-xs font-bold text-slate-600">
                      {t.demoScore}
                    </div>
                  </div>

                  {/* Right Column (5 Cols): Pricing Guidance & Collapsible SWOT */}
                  <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm flex flex-col gap-6">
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
                    <div className="p-5 rounded-xl bg-amber-50/80 border border-amber-200 flex flex-col gap-2.5">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold uppercase tracking-wider text-[#d95c2e]">
                          {lang === "en" ? "Standard Service Rate" : "अनुशंसित सेवा दर"}
                        </span>
                        <span className="text-base sm:text-lg font-black text-[#d95c2e] bg-white px-3 py-1 rounded-lg border border-amber-200">
                          {apiReport?.feasibility?.pricing_guidance || tradeI18n.rate}
                        </span>
                      </div>
                      <p className="text-xs text-slate-700 leading-relaxed">
                        <strong>{t.opportunitySummaryLabel}</strong> {selectedBlock.name} {lang === "en" ? `exhibits surplus demand for ${tradeI18n.title}. Enterprise can comfortably achieve 40-48% gross operating margins on standard pricing.` : `में ${tradeI18n.title} का शुद्ध बाजार अधिशेष मौजूद है। निर्धारित मूल्य संरचना पर इकाई 40-48% सकल मार्जिन अर्जित कर सकती है।`}
                      </p>
                    </div>

                    {/* COLLAPSIBLE ACCORDION: Field Reality SWOT Matrix */}
                    {/* Keeps dense bullet text inside an accordion */}
                    <div className="border border-slate-200 rounded-xl overflow-hidden bg-slate-50">
                      <button
                        type="button"
                        onClick={() => setShowSwotDetails(!showSwotDetails)}
                        className="w-full p-4 flex items-center justify-between text-left hover:bg-slate-100/70 transition-colors cursor-pointer"
                      >
                        <span className="text-xs sm:text-sm font-bold text-slate-800 flex items-center gap-2">
                          <span className="material-symbols-outlined text-[#d95c2e] text-[18px]">grid_view</span>
                          <span>{t.swotCardTitle}</span>
                        </span>
                        <div className="flex items-center gap-1 text-xs font-bold text-slate-600">
                          <span>{showSwotDetails ? (lang === "en" ? "Hide" : "छुपाएं") : (lang === "en" ? "View Matrix" : "मैट्रिक्स देखें")}</span>
                          <span className="material-symbols-outlined text-[18px]">
                            {showSwotDetails ? "expand_less" : "expand_more"}
                          </span>
                        </div>
                      </button>

                      {showSwotDetails && (
                        <div className="p-4 sm:p-5 bg-white border-t border-slate-200 flex flex-col gap-3">
                          {/* Strengths */}
                          <div className="p-3 rounded-lg bg-emerald-50/60 border border-emerald-200 flex flex-col gap-1">
                            <span className="text-xs font-bold text-emerald-900 flex items-center gap-1">
                              <span className="material-symbols-outlined text-[16px] text-emerald-700">trending_up</span>
                              <span>{t.strengthTitle}</span>
                            </span>
                            <ul className="text-xs text-slate-700 list-disc list-inside space-y-0.5">
                              {swotStrengths.slice(0, 3).map((item, idx) => (
                                <li key={idx}>{item}</li>
                              ))}
                            </ul>
                          </div>

                          {/* Weaknesses */}
                          <div className="p-3 rounded-lg bg-amber-50/60 border border-amber-200 flex flex-col gap-1">
                            <span className="text-xs font-bold text-amber-900 flex items-center gap-1">
                              <span className="material-symbols-outlined text-[16px] text-amber-700">warning</span>
                              <span>{t.weaknessTitle}</span>
                            </span>
                            <ul className="text-xs text-slate-700 list-disc list-inside space-y-0.5">
                              {swotWeaknesses.slice(0, 3).map((item, idx) => (
                                <li key={idx}>{item}</li>
                              ))}
                            </ul>
                          </div>

                          {/* Opportunities */}
                          <div className="p-3 rounded-lg bg-blue-50/60 border border-blue-200 flex flex-col gap-1">
                            <span className="text-xs font-bold text-blue-900 flex items-center gap-1">
                              <span className="material-symbols-outlined text-[16px] text-blue-700">rocket_launch</span>
                              <span>{t.opportunityTitle}</span>
                            </span>
                            <ul className="text-xs text-slate-700 list-disc list-inside space-y-0.5">
                              {swotOpportunities.slice(0, 3).map((item, idx) => (
                                <li key={idx}>{item}</li>
                              ))}
                            </ul>
                          </div>

                          {/* Threats */}
                          <div className="p-3 rounded-lg bg-red-50/60 border border-red-200 flex flex-col gap-1">
                            <span className="text-xs font-bold text-red-900 flex items-center gap-1">
                              <span className="material-symbols-outlined text-[16px] text-red-700">shield</span>
                              <span>{t.threatTitle}</span>
                            </span>
                            <ul className="text-xs text-slate-700 list-disc list-inside space-y-0.5">
                              {swotThreats.slice(0, 3).map((item, idx) => (
                                <li key={idx}>{item}</li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* =================================================================== */}
              {/* WIZARD STEP 2: LOAN MATCH & REPAYMENT ROADMAP                      */}
              {/* =================================================================== */}
              {wizardStep === 2 && (
                <div className="w-full bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm flex flex-col gap-6">

                  {/* Header & Scheme Title */}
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
                        {apiReport?.best_scheme?.scheme_name || (lang === "en" ? "Pradhan Mantri Mudra Yojana (PMMY) — Kishore Category / Women Entrepreneur" : "प्रधानमंत्री मुद्रा योजना (PMMY) — किशोर श्रेणी / महिला उद्यमी")}
                      </h4>
                      {apiReport?.best_scheme?.subsidy_text && (
                        <div className="flex items-center gap-2 pt-1">
                          <span className="text-xs font-bold px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 flex items-center gap-1.5 shadow-2xs">
                            <span className="material-symbols-outlined text-[15px]">redeem</span>
                            <span>{apiReport.best_scheme.subsidy_text}</span>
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

                    {/* CARD 6: Document Readiness Checklist (6 Cols) */}
                    <div className="lg:col-span-6 bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm flex flex-col justify-between gap-6">
                      <div className="flex flex-col gap-4">
                        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-[#fff4ed] text-[#d95c2e] flex items-center justify-center font-bold border border-[#fed7aa] flex-shrink-0">
                              <span className="material-symbols-outlined text-[24px]">verified</span>
                            </div>
                            <div>
                              <h4 className="text-lg sm:text-xl font-bold text-slate-900">
                                {t.docReadinessHeading}
                              </h4>
                              <p className="text-xs text-slate-500">{t.docReadyAlert}</p>
                            </div>
                          </div>
                          <span className="px-3 py-1 bg-emerald-50 text-emerald-800 text-xs font-bold rounded-full border border-emerald-200">
                            {t.docReadyBadge}
                          </span>
                        </div>

                        {/* Checklist items */}
                        <div className="flex flex-col gap-2.5">
                          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between text-xs">
                            <div className="flex items-center gap-2.5">
                              <span className="material-symbols-outlined text-emerald-600 text-[20px]">check_circle</span>
                              <div>
                                <strong className="text-slate-900 block">{t.aadhaarLabel}</strong>
                                <span className="text-slate-500 text-[11px]">{t.aadhaarSub}</span>
                              </div>
                            </div>
                            <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 font-bold text-[10px] border border-emerald-200">VALID</span>
                          </div>

                          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between text-xs">
                            <div className="flex items-center gap-2.5">
                              <span className="material-symbols-outlined text-emerald-600 text-[20px]">check_circle</span>
                              <div>
                                <strong className="text-slate-900 block">{t.panLabel}</strong>
                                <span className="text-slate-500 text-[11px]">{t.panSub}</span>
                              </div>
                            </div>
                            <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 font-bold text-[10px] border border-emerald-200">MATCHED</span>
                          </div>

                          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between text-xs">
                            <div className="flex items-center gap-2.5">
                              <span className="material-symbols-outlined text-emerald-600 text-[20px]">check_circle</span>
                              <div>
                                <strong className="text-slate-900 block">{t.passbookLabel}</strong>
                                <span className="text-slate-500 text-[11px]">{t.passbookSub}</span>
                              </div>
                            </div>
                            <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 font-bold text-[10px] border border-emerald-200">ACTIVE</span>
                          </div>

                          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between text-xs">
                            <div className="flex items-center gap-2.5">
                              <span className="material-symbols-outlined text-emerald-600 text-[20px]">check_circle</span>
                              <div>
                                <strong className="text-slate-900 block">{t.udyamLabel}</strong>
                                <span className="text-slate-500 text-[11px]">UDYAM-CG-08-0049182</span>
                              </div>
                            </div>
                            <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 font-bold text-[10px] border border-emerald-200">VERIFIED</span>
                          </div>
                        </div>
                      </div>

                      <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-right text-xs font-bold text-slate-600">
                        {t.ocrMismatchZero}
                      </div>
                    </div>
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
                        <strong className="text-base text-slate-900 block mt-0.5">{fullName.split("(")[0].trim()}</strong>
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

                    {/* Sovereign ARN & Scannable QR Code Strip */}
                    <div className="p-5 bg-slate-50 rounded-xl border border-slate-200 flex flex-col sm:flex-row items-center gap-5">
                      <div className="flex-shrink-0 bg-white p-2 rounded-xl border border-slate-200 shadow-2xs">
                        <img
                          src={`https://api.qrserver.com/v1/create-qr-code/?size=100x100&data=${encodeURIComponent(`http://localhost:3000/banker?arn=${liveArn}`)}`}
                          alt="Banker Verification QR"
                          className="w-18 h-18 object-contain"
                        />
                      </div>
                      <div className="flex-grow space-y-1.5 text-center sm:text-left">
                        <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                          <span className="font-mono text-sm font-black text-slate-900 bg-white px-3 py-1 rounded-lg border border-slate-200 shadow-2xs">
                            ARN: {liveArn}
                          </span>
                          <a
                            href={`/banker?arn=${liveArn}`}
                            target="_blank"
                            rel="noreferrer"
                            className="text-xs font-semibold text-[#d95c2e] hover:text-[#b84518] flex items-center gap-1 bg-orange-50 hover:bg-orange-100 border border-orange-200 px-2.5 py-1 rounded-lg transition-colors cursor-pointer"
                            title="Open in Banker Verification Portal"
                          >
                            <span className="material-symbols-outlined text-xs">open_in_new</span>
                            {lang === "en" ? "Verify in Banker Portal" : "बैंक पोर्टल में खोलें"}
                          </a>
                          <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300">
                            {liveArn.split("-")[3] === "APBCI" ? "100% संप्रभुता सत्यापित" : `दस्तावेज़ स्थिति: ${liveArn.split("-")[3] || "AP0CX"}`}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500">
                          {lang === "en"
                            ? "Bank officer can verify this dossier instantly by scanning the QR code."
                            : "बैंक शाखा अधिकारी QR कोड स्कैन करके अथवा बैंक पोर्टल पर इस ARN द्वारा संप्रभु डोजियर का तत्काल सत्यापन कर सकते हैं।"}
                        </p>
                        <div className="flex flex-wrap justify-center sm:justify-start gap-1.5 text-[10px] font-mono text-slate-600 pt-1">
                          <span className={`px-2 py-0.5 rounded-md border ${liveArn.slice(-5, -4) === "A" ? "bg-emerald-50 border-emerald-300 text-emerald-800 font-bold" : "bg-white border-slate-200"}`}>
                            1. आधार (A): {liveArn.slice(-5, -4) === "A" ? "UIDAI Verified" : "Pending"}
                          </span>
                          <span className={`px-2 py-0.5 rounded-md border ${liveArn.slice(-4, -3) === "P" ? "bg-emerald-50 border-emerald-300 text-emerald-800 font-bold" : "bg-white border-slate-200"}`}>
                            2. पैन (P): {liveArn.slice(-4, -3) === "P" ? "NSDL Verified" : "Pending"}
                          </span>
                          <span className={`px-2 py-0.5 rounded-md border ${liveArn.slice(-3, -2) === "B" ? "bg-emerald-50 border-emerald-300 text-emerald-800 font-bold" : "bg-white border-slate-200"}`}>
                            3. पासबुक (B): {liveArn.slice(-3, -2) === "B" ? "Verified" : "Pending"}
                          </span>
                          <span className={`px-2 py-0.5 rounded-md border ${liveArn.slice(-2, -1) === "C" ? "bg-emerald-50 border-emerald-300 text-emerald-800 font-bold" : "bg-white border-slate-200"}`}>
                            4. जाति (C): {liveArn.slice(-2, -1) === "C" ? "राजस्व Verified" : (liveArn.slice(-2, -1) === "X" ? "छूट (N/A)" : "Pending")}
                          </span>
                          <span className={`px-2 py-0.5 rounded-md border ${liveArn.slice(-1) === "I" ? "bg-emerald-50 border-emerald-300 text-emerald-800 font-bold" : "bg-white border-slate-200"}`}>
                            5. कोटेशन (I): {liveArn.slice(-1) === "I" ? "Verified" : (liveArn.slice(-1) === "X" ? "छूट (N/A)" : "Pending")}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Reference signature lines */}
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4 pt-3 border-t border-slate-200 items-end">
                      <div className="space-y-1">
                        <span className="text-[11px] text-slate-500 font-medium uppercase block">
                          {lang === "en" ? "Applicant Signature / Thumb:" : "आवेदक हस्ताक्षर / अंगूठा (शाखा में):"}
                        </span>
                        <div className="h-10 border-b border-slate-300"></div>
                      </div>

                      <div className="space-y-1">
                        <span className="text-[11px] text-slate-500 font-medium uppercase block">
                          {lang === "en" ? "Bank Officer Signature:" : "बैंक अधिकारी हस्ताक्षर (समीक्षा उपरांत):"}
                        </span>
                        <div className="h-10 border-b border-slate-300"></div>
                      </div>

                      <div className="col-span-2 md:col-span-1 space-y-1 text-right">
                        <span className="text-[11px] text-slate-500 font-medium uppercase block">
                          {lang === "en" ? "Summary Generated:" : "सारांश तिथि:"}
                        </span>
                        <span className="text-xs font-bold text-slate-900 block">
                          {new Date().toLocaleDateString(lang === "en" ? "en-IN" : "hi-IN", { day: "2-digit", month: "short", year: "numeric" })}
                        </span>
                      </div>
                    </div>

                    {/* Action Buttons Footer */}
                    <div className="flex flex-wrap items-center justify-end gap-3 pt-3 border-t border-slate-100">
                      <button
                        onClick={() => window.print()}
                        className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs sm:text-sm font-bold rounded-xl transition-all flex items-center justify-center gap-2 border border-slate-200 cursor-pointer shadow-2xs"
                        type="button"
                      >
                        <span className="material-symbols-outlined text-[18px]">print</span>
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

                      <a
                        href="/companion"
                        onClick={() => {
                          try {
                            sessionStorage.setItem("sahay-chosen-loan", JSON.stringify({
                              schemeName: apiReport?.best_scheme?.scheme_name || (lang === "en" ? "Pradhan Mantri Mudra Yojana (PMMY) — Kishore Category" : "प्रधानमंत्री मुद्रा योजना (PMMY) — किशोर श्रेणी"),
                              schemeCode: apiReport?.best_scheme?.scheme_code || "PMMY_MAHILA_UDYAMI",
                              loanAmount: loanAmount,
                              monthlyEmi: monthlyEmi,
                              tradeCategory: tradeKey,
                              applicantName: fullName.split("(")[0].trim() || "Sunita Sahu"
                            }));
                          } catch (e) { console.error(e); }
                        }}
                        className="px-5 py-2.5 bg-slate-800 hover:bg-slate-900 text-white text-xs sm:text-sm font-bold rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-[18px]">account_balance_wallet</span>
                        <span>{lang === "en" ? "Go to Loan Companion" : "दैनिक ऋण साथी खोलें"}</span>
                        <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
                      </a>
                    </div>
                  </div>
                </div>
              )}

            </div>
          )}

        </div>
      </main>
    </div>
  );
}
