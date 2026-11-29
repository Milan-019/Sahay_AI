"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Navbar from "../../components/Navbar";
import { DossierSkeleton } from "../../components/Skeleton";

const PRIMARY_API = "http://localhost:8000/api/v1/dossiers";
const FALLBACK_API = "http://localhost:8004/api/v1/dossiers";

const BANKER_I18N = {
  hi: {
    portalBadge: "संस्थागत ऋण मूल्यांकन व सत्यापन पोर्टल • Institutional Credit Desk",
    heading: "बैंक शाखा ऋण मूल्यांकन एवं ARN सत्यापन",
    subheading: "आवेदक द्वारा प्रस्तुत क्रेडिट पर्ची पर अंकित ARN प्रविष्ट करें अथवा QR कोड स्कैन करके संप्रभु ई-केवाईसी, स्थानीय मांग स्कोर एवं ऋण पात्रता का त्वरित सत्यापन करें।",
    gatewayActive: "OCEN & DigiLocker गेटवे सक्रिय",
    searchTitle: "आवेदन संदर्भ संख्या (ARN) द्वारा खोजें",
    arnLabel: "1. ARN संख्या (e.g. SHY-CG409-XXXXX-APBCI)",
    arnPlaceholder: "SHY-CG409-8472K-APBCI",
    aadhaarLabel: "2. आधार अंतिम 4 अंक (सुरक्षा सत्यापन)",
    aadhaarPlaceholder: "उदा. 8921 (वैकल्पिक)",
    verifyBtn: "डोजियर सत्यापित करें",
    verifyingBtn: "सत्यापित हो रहा है...",
    demoArnLabel: "डेमो आवेदन देखें:",
    errorNotFound: "डेटाबेस में यह ARN उपलब्ध नहीं है या चेकसम अमान्य है।",
    errorUpdate: "स्थिति अद्यतन करने में त्रुटि हुई।",
    successSanction: "ऋण सैद्धांतिक रूप से स्वीकृत (In-Principle Sanctioned) कर दिया गया है।",
    successQuery: "आवेदक व बैंक सखी को अतिरिक्त दस्तावेज़ हेतु सूचित किया गया।",
    fullyVerifiedBadge: "100% संप्रभुता सत्यापित",
    partiallyPendingBadge: "दस्तावेज़ आंशिक रूप से लंबित",
    regionLabel: "क्षेत्र:",
    tradeLabel: "व्यवसाय:",
    sakhiLabel: "बैंक सखी:",
    recommendedLoan: "अनुशंसित ऋण राशि",
    effectiveRate: "प्रभावी ब्याज दर:",
    annual: "वार्षिक",
    matrixTitle: "दस्तावेज़ तत्परता एवं संप्रभु सत्यापन मैट्रिक्स",
    txIdLabel: "TxID:",
    aadhaarDocTitle: "आधार ई-केवाईसी",
    aadhaarDocOk: "UIDAI प्रपत्र सत्यापित (Aadhaar Verified)",
    aadhaarDocPending: "आधार सत्यापन लंबित",
    panDocTitle: "पैन कार्ड (PAN)",
    panDocOk: "NSDL डायरेक्ट डेटाबेस मैच",
    panDocPending: "पैन विवरण अनुपलब्ध",
    passbookDocTitle: "बैंक पासबुक",
    passbookDocOk: "6 माह निरंतर बचत खाता रिकॉर्ड",
    passbookDocPending: "शाखा में पासबुक छायाप्रति अपेक्षित",
    casteDocTitle: "जाति प्रमाण पत्र",
    casteDocExempt: "सामान्य वर्ग (छूट प्राप्त / N/A)",
    casteDocOk: "राजस्व पोर्टल सत्यापित (सबवेंशन मान्य)",
    casteDocPending: "प्रमाण पत्र सत्यापन लंबित",
    incomeDocTitle: "कोटेशन / आय प्रपत्र",
    incomeDocExempt: "छूट प्राप्त / N/A",
    incomeDocOk: "मशीनरी विक्रेता कोटेशन सत्यापित",
    incomeDocPending: "कोटेशन संलग्न करना अपेक्षित",
    pendingDocsAlert: "लंबित दस्तावेज़:",
    physicalVerifyRequired: "शाखा स्तर पर भौतिक सत्यापन आवश्यक",
    feasibilityTitle: "स्थानिक मांग एवं बाजार व्यवहार्यता (Grounded Feasibility)",
    censusScoreLabel: "जनसांख्यिकी सूचकांक (Census 2011 PCA):",
    gradeViable: "(श्रेणी-A व्यवहार्य)",
    competitorDensityLabel: "लाइव प्रतिस्पर्धी घनत्व (OpenStreetMap 5km):",
    competitorLowSat: "प्रतिस्पर्धी (कम संतृप्ति • उच्च मांग)",
    branchAndIfsc: "आवंटित शाखा व IFSC:",
    pslQuotaLabel: "प्राथमिकता क्षेत्र ऋण (PSL) कोटा:",
    pslQuotaAvailable: "सक्रिय मुद्रा कोटा उपलब्ध",
    debtTitle: "ऋण संरचना एवं दैनिक अदायगी क्षमता",
    selectedSchemeLabel: "चयनित योजना:",
    projectCostLabel: "कुल परियोजना लागत (80% ऋण + 20% मार्जिन):",
    monthlyEmiLabel: "मासिक किश्त (Harvest-Aligned EMI):",
    perMonth: "/ माह",
    dailyBurdenLabel: "दैनिक भौतिक इकाई भार:",
    underwritingTitle: "शाखा प्रबंधक / AFO ऋण अंडरराइटिंग निर्णय",
    officerNameLabel: "अधिकारी का नाम",
    officerRoleLabel: "पदनाम (Designation)",
    defaultOfficerName: "राजेश शर्मा",
    defaultOfficerRole: "वरिष्ठ कृषि क्षेत्र अधिकारी (Senior AFO)",
    notesLabel: "शाखा टिप्पणी / अंडरराइटिंग नोट्स",
    notesPlaceholder: "ऋण स्वीकृति टिप्पणी या आवेदक हेतु आवश्यक निर्देश दर्ज करें...",
    defaultSanctionNote: "संप्रभु दस्तावेज़ व जनसांख्यिकी स्कोर सत्यापित। ऋण सैद्धांतिक रूप से स्वीकृत।",
    defaultQueryNote: "अतिरिक्त दस्तावेज़ अपेक्षित।",
    btnSanction: "सैद्धांतिक स्वीकृति दें (In-Principle Sanction)",
    btnQuery: "अतिरिक्त दस्तावेज़ मांगें (Raise Query)",
    btnPrint: "अंडरराइटिंग डॉसियर प्रिंट करें",
    statusSanctioned: "सैद्धांतिक स्वीकृत (In-Principle Sanctioned)",
    statusQuery: "अतिरिक्त दस्तावेज़ अपेक्षित (Query Raised)",
    statusRejected: "अस्वीकृत (Rejected)",
    statusReview: "समीक्षाधीन (Under Review)",
    loadingText: "लोड हो रहा है...",
  },
  en: {
    portalBadge: "Institutional Credit Desk • Sovereignty & Underwriting Portal",
    heading: "Branch Credit Appraisal & ARN Verification Desk",
    subheading: "Enter the ARN printed on the applicant credit slip or scan the QR code to verify sovereign e-KYC, localized market demand scores, and statutory scheme eligibility.",
    gatewayActive: "OCEN & DigiLocker Gateway Active",
    searchTitle: "Search Application Reference Number (ARN)",
    arnLabel: "1. ARN Number (e.g. SHY-CG409-XXXXX-APBCI)",
    arnPlaceholder: "SHY-CG409-8472K-APBCI",
    aadhaarLabel: "2. Last 4 Digits of Aadhaar (Security Challenge)",
    aadhaarPlaceholder: "e.g. 8921 (Optional)",
    verifyBtn: "Verify Dossier",
    verifyingBtn: "Verifying Dossier...",
    demoArnLabel: "Demo Applications:",
    errorNotFound: "This ARN was not found in the database or has an invalid checksum.",
    errorUpdate: "Error updating underwriting status.",
    successSanction: "Loan In-Principle Sanctioned successfully.",
    successQuery: "Query raised. Applicant and Bank Sakhi notified for additional documents.",
    fullyVerifiedBadge: "100% Sovereign Verified",
    partiallyPendingBadge: "Documents Partially Pending",
    regionLabel: "Block:",
    tradeLabel: "Trade:",
    sakhiLabel: "Bank Sakhi:",
    recommendedLoan: "Recommended Loan Amount",
    effectiveRate: "Effective Interest Rate:",
    annual: "per annum",
    matrixTitle: "Document Readiness & Sovereign Verification Matrix",
    txIdLabel: "TxID:",
    aadhaarDocTitle: "Aadhaar e-KYC",
    aadhaarDocOk: "UIDAI Record Verified (Aadhaar Verified)",
    aadhaarDocPending: "Aadhaar Verification Pending",
    panDocTitle: "PAN Card",
    panDocOk: "NSDL Direct Database Match",
    panDocPending: "PAN Details Unavailable",
    passbookDocTitle: "Bank Passbook",
    passbookDocOk: "6-Month Consecutive Active Savings Record",
    passbookDocPending: "Physical Passbook Copy Required at Branch",
    casteDocTitle: "Caste Certificate",
    casteDocExempt: "General Category (Exempt / N/A)",
    casteDocOk: "Revenue Portal Verified (Subvention Eligible)",
    casteDocPending: "Caste Certificate Verification Pending",
    incomeDocTitle: "Quotation / Income Form",
    incomeDocExempt: "Exempt / N/A",
    incomeDocOk: "Equipment Supplier Quotation Verified",
    incomeDocPending: "Machinery Quotation Required",
    pendingDocsAlert: "Pending Documents:",
    physicalVerifyRequired: "Physical Verification Required at Branch",
    feasibilityTitle: "Spatial Market Demand & Grounded Feasibility",
    censusScoreLabel: "Demographic Index (Census 2011 PCA):",
    gradeViable: "(Grade-A Viable)",
    competitorDensityLabel: "Live Competitor Density (OpenStreetMap 5km):",
    competitorLowSat: "Competitors (Low Saturation • High Demand)",
    branchAndIfsc: "Allocated Branch & IFSC:",
    pslQuotaLabel: "Priority Sector Lending (PSL) Quota:",
    pslQuotaAvailable: "Active Mudra Quota Available",
    debtTitle: "Debt Structuring & Daily Repayment Grounding",
    selectedSchemeLabel: "Selected Scheme:",
    projectCostLabel: "Total Project Cost (80% Loan + 20% Margin):",
    monthlyEmiLabel: "Monthly Repayment (Harvest-Aligned EMI):",
    perMonth: "/ month",
    dailyBurdenLabel: "Daily Physical Output Burden:",
    underwritingTitle: "Branch Credit Officer / AFO Underwriting Decision",
    officerNameLabel: "Officer Full Name",
    officerRoleLabel: "Designation",
    defaultOfficerName: "Rajesh Sharma",
    defaultOfficerRole: "Senior Agricultural Field Officer (Senior AFO)",
    notesLabel: "Branch Underwriting Credit Notes",
    notesPlaceholder: "Enter sanction rationale or query instructions for the applicant...",
    defaultSanctionNote: "Sovereign documents and spatial score verified. Loan in-principle sanctioned.",
    defaultQueryNote: "Additional documentation required.",
    btnSanction: "Grant In-Principle Sanction",
    btnQuery: "Raise Query for Documents",
    btnPrint: "Print Underwriting Dossier",
    statusSanctioned: "In-Principle Sanctioned",
    statusQuery: "Query Raised",
    statusRejected: "Rejected",
    statusReview: "Under Review",
    loadingText: "Loading portal...",
  },
  mr: {
    portalBadge: "संस्थात्मक कर्ज मूल्यांकन व पडताळणी डेस्क • Institutional Credit Desk",
    heading: "बँक शाखा कर्ज मूल्यांकन व ARN पडताळणी कक्ष",
    subheading: "अर्जदाराने सादर केलेल्या क्रेडिट पावतीवरील ARN क्रमांक प्रविष्ट करा किंवा ई-केवायसी, स्थानिक बाजारपेठ स्कोअर आणि योजना पात्रतेची पडताळणी करण्यासाठी QR कोड स्कॅन करा.",
    gatewayActive: "OCEN व DigiLocker गेटवे सक्रिय",
    searchTitle: "अर्ज संदर्भ क्रमांक (ARN) द्वारे शोधा",
    arnLabel: "1. ARN क्रमांक (उदा. SHY-CG409-XXXXX-APBCI)",
    arnPlaceholder: "SHY-CG409-8472K-APBCI",
    aadhaarLabel: "2. आधार शेवटचे ४ अंक (सुरक्षा पडताळणी)",
    aadhaarPlaceholder: "उदा. 8921 (पर्यायी)",
    verifyBtn: "डॉसियर पडताळा",
    verifyingBtn: "पडताळणी सुरू आहे...",
    demoArnLabel: "डेमो अर्ज पहा:",
    errorNotFound: "हा ARN डेटाबेसमध्ये उपलब्ध नाही किंवा चेकसम अवैध आहे.",
    errorUpdate: "स्थिती अद्यतन करताना त्रुटी आढळली.",
    successSanction: "कर्ज सैद्धांतिक मंजूर (In-Principle Sanctioned) करण्यात आले आहे.",
    successQuery: "अतिरिक्त कागदपत्रांसाठी अर्जदार आणि बँक सखी यांना सूचित केले आहे.",
    fullyVerifiedBadge: "100% शासकीय सत्यापित",
    partiallyPendingBadge: "कागदपत्रे अंशतः प्रलंबित",
    regionLabel: "तालुका:",
    tradeLabel: "व्यवसाय:",
    sakhiLabel: "बँक सखी:",
    recommendedLoan: "शिफारस केलेली कर्ज रक्कम",
    effectiveRate: "प्रभावी व्याजदर:",
    annual: "वार्षिक",
    matrixTitle: "कागदपत्र पूर्तता व शासकीय पडताळणी मॅट्रिक्स",
    txIdLabel: "TxID:",
    aadhaarDocTitle: "आधार ई-केवायसी",
    aadhaarDocOk: "UIDAI प्रपत्र सत्यापित (Aadhaar Verified)",
    aadhaarDocPending: "आधार पडताळणी प्रलंबित",
    panDocTitle: "पॅन कार्ड (PAN)",
    panDocOk: "NSDL थेट डेटाबेस जुळणी",
    panDocPending: "पॅन तपशील अनुपलब्ध",
    passbookDocTitle: "बँक पासबुक",
    passbookDocOk: "६ महिने निरंतर बचत खाते नोंद",
    passbookDocPending: "शाखेत पासबुक छायाप्रतीची आवश्यकता",
    casteDocTitle: "जातीचा दाखला",
    casteDocExempt: "सर्वसाधारण प्रवर्ग (सूट प्राप्त / N/A)",
    casteDocOk: "महसूल पोर्टल सत्यापित (व्याज सवलत पात्र)",
    casteDocPending: "दाखला पडताळणी प्रलंबित",
    incomeDocTitle: "कोटेशन / उत्पन्न दाखला",
    incomeDocExempt: "सूट प्राप्त / N/A",
    incomeDocOk: "यंत्रसामग्री विक्रेता कोटेशन सत्यापित",
    incomeDocPending: "कोटेशन जोडणे आवश्यक",
    pendingDocsAlert: "प्रलंबित कागदपत्रे:",
    physicalVerifyRequired: "शाखा स्तरावर प्रत्यक्ष पडताळणी आवश्यक",
    feasibilityTitle: "स्थानिक मागणी व बाजार व्यवहार्यता (Grounded Feasibility)",
    censusScoreLabel: "जनसांख्यिकी निर्देशांक (Census 2011 PCA):",
    gradeViable: "(श्रेणी-A व्यवहार्य)",
    competitorDensityLabel: "थेट स्पर्धा घनता (OpenStreetMap 5km):",
    competitorLowSat: "स्पर्धक (कमी स्पर्धा • जास्त मागणी)",
    branchAndIfsc: "वाटप शाखा व IFSC:",
    pslQuotaLabel: "प्राधान्य क्षेत्र कर्ज (PSL) कोटा:",
    pslQuotaAvailable: "सक्रिय मुद्रा कोटा उपलब्ध",
    debtTitle: "कर्ज रचना व दैनिक परतफेड क्षमता",
    selectedSchemeLabel: "निवडलेली योजना:",
    projectCostLabel: "एकूण प्रकल्प खर्च (80% कर्ज + 20% स्वतःचे भांडवल):",
    monthlyEmiLabel: "मासिक हप्ता (Harvest-Aligned EMI):",
    perMonth: "/ महिना",
    dailyBurdenLabel: "दैनिक भौतिक उत्पादन भार:",
    underwritingTitle: "शाखा व्यवस्थापक / AFO कर्ज निर्णय",
    officerNameLabel: "अधिकाऱ्याचे नाव",
    officerRoleLabel: "पदनाम (Designation)",
    defaultOfficerName: "राजेश शर्मा",
    defaultOfficerRole: "वरिष्ठ कृषी क्षेत्र अधिकारी (Senior AFO)",
    notesLabel: "शाखा नोंद / अंडरराइटिंग शेरा",
    notesPlaceholder: "कर्ज मंजुरीचा शेरा किंवा अर्जदारासाठी आवश्यक सूचना नोंदवा...",
    defaultSanctionNote: "शासकीय कागदपत्रे व स्कोअर सत्यापित. कर्ज सैद्धांतिक मंजूर.",
    defaultQueryNote: "अतिरिक्त कागदपत्रांची आवश्यकता आहे.",
    btnSanction: "सैद्धांतिक मंजुरी द्या (In-Principle Sanction)",
    btnQuery: "अतिरिक्त कागदपत्रे मागा (Raise Query)",
    btnPrint: "अंडरराइटिंग डॉसियर प्रिंट करा",
    statusSanctioned: "सैद्धांतिक मंजूर (In-Principle Sanctioned)",
    statusQuery: "चौकशी नोंदवली (Query Raised)",
    statusRejected: "नाकारले (Rejected)",
    statusReview: "पुनरावलोकन सुरू (Under Review)",
    loadingText: "माहिती लोड होत आहे...",
  },
  ta: {
    portalBadge: "நிறுவன கடன் மதிப்பீட்டு மையம் • Institutional Credit Desk",
    heading: "வங்கி கிளை கடன் மதிப்பீடு & ARN சரிபார்ப்பு தளம்",
    subheading: "விண்ணப்பதாரர் கடன் சீட்டில் உள்ள ARN எண்ணை உள்ளிடவும் அல்லது அரசாங்க இ-கேஒய்சி, உள்ளூர் சந்தை தேவை மற்றும் திட்ட தகுதியை சரிபார்க்க QR குறியீட்டை ஸ்கேன் செய்யவும்.",
    gatewayActive: "OCEN & DigiLocker நுழைவாயில் செயலில் உள்ளது",
    searchTitle: "விண்ணப்ப குறிப்பு எண் (ARN) மூலம் தேடவும்",
    arnLabel: "1. ARN எண் (எ.கா. SHY-CG409-XXXXX-APBCI)",
    arnPlaceholder: "SHY-CG409-8472K-APBCI",
    aadhaarLabel: "2. ஆதார் கடைசி 4 இலக்கங்கள் (பாதுகாப்பு சரிபார்ப்பு)",
    aadhaarPlaceholder: "எ.கா. 8921 (விருப்பத்தேர்வு)",
    verifyBtn: "ஆவணத்தை சரிபார்க்கவும்",
    verifyingBtn: "சரிபார்க்கப்படுகிறது...",
    demoArnLabel: "மாதிரி விண்ணப்பங்கள்:",
    errorNotFound: "இந்த ARN தரவுத்தளத்தில் கிடைக்கவில்லை அல்லது தவறானது.",
    errorUpdate: "மதிப்பீட்டு நிலையை மாற்றுவதில் பிழை ஏற்பட்டது.",
    successSanction: "கடன் கொள்கையளவில் அங்கீகரிக்கப்பட்டது (In-Principle Sanctioned).",
    successQuery: "கூடுதல் ஆவணங்களுக்காக விண்ணப்பதாரருக்கு தகவல் அனுப்பப்பட்டது.",
    fullyVerifiedBadge: "100% அதிகாரப்பூர்வமாக சரிபார்க்கப்பட்டது",
    partiallyPendingBadge: "ஆவணங்கள் ஓரளவு நிலுவையில் உள்ளன",
    regionLabel: "வட்டாரம்:",
    tradeLabel: "தொழில்:",
    sakhiLabel: "வங்கி சகி:",
    recommendedLoan: "பரிந்துரைக்கப்பட்ட கடன் தொகை",
    effectiveRate: "பயனுள்ள வட்டி விகிதம்:",
    annual: "ஆண்டுக்கு",
    matrixTitle: "ஆவண தயார்நிலை & அரசாங்க சரிபார்ப்பு அட்டவணை",
    txIdLabel: "TxID:",
    aadhaarDocTitle: "ஆதார் இ-கேஒய்சி",
    aadhaarDocOk: "UIDAI ஆவணம் சரிபார்க்கப்பட்டது (Aadhaar Verified)",
    aadhaarDocPending: "ஆதார் சரிபார்ப்பு நிலுவையில் உள்ளது",
    panDocTitle: "பான் கார்டு (PAN)",
    panDocOk: "NSDL நேரடி தரவுத்தள பொருத்தம்",
    panDocPending: "பான் விவரங்கள் கிடைக்கவில்லை",
    passbookDocTitle: "வங்கி கணக்குப் புத்தகம்",
    passbookDocOk: "6 மாத தொடர் சேமிப்பு கணக்கு பதிவு",
    passbookDocPending: "வங்கிக் கிளையில் கணக்குப் புத்தக நகல் தேவை",
    casteDocTitle: "சாதி சான்றிதழ்",
    casteDocExempt: "பொதுப் பிரிவு (விலக்கு / N/A)",
    casteDocOk: "வருவாய்த்துறை போர்ட்டல் சரிபார்க்கப்பட்டது (மானியம் தகுதி)",
    casteDocPending: "சாதி சான்றிதழ் சரிபார்ப்பு நிலுவையில் உள்ளது",
    incomeDocTitle: "விலைப்பட்டியல் / வருமானப் படிவம்",
    incomeDocExempt: "விலக்கு / N/A",
    incomeDocOk: "இயந்திர விற்பனையாளர் விலைப்பட்டியல் சரிபார்க்கப்பட்டது",
    incomeDocPending: "இயந்திர விலைப்பட்டியல் இணைக்கப்பட வேண்டும்",
    pendingDocsAlert: "நிலுவையில் உள்ள ஆவணங்கள்:",
    physicalVerifyRequired: "வங்கிக் கிளையில் நேரடி சரிபார்ப்பு தேவை",
    feasibilityTitle: "உள்ளூர் சந்தை தேவை & கள சாத்தியக்கூறு (Grounded Feasibility)",
    censusScoreLabel: "மக்கள் தொகை குறியீடு (Census 2011 PCA):",
    gradeViable: "(கிரேடு-A சாத்தியமானது)",
    competitorDensityLabel: "நேரடி போட்டி அடர்த்தி (OpenStreetMap 5km):",
    competitorLowSat: "போட்டியாளர்கள் (குறைந்த போட்டி • அதிக தேவை)",
    branchAndIfsc: "ஒதுக்கப்பட்ட கிளை & IFSC:",
    pslQuotaLabel: "முன்னுரிமை துறை கடன் (PSL) ஒதுக்கீடு:",
    pslQuotaAvailable: "முத்ரா ஒதுக்கீடு உள்ளது",
    debtTitle: "கடன் அமைப்பு & தினசரி திருப்பிச் செலுத்தும் திறன்",
    selectedSchemeLabel: "தேர்ந்தெடுக்கப்பட்ட திட்டம்:",
    projectCostLabel: "மொத்த திட்டச் செலவு (80% கடன் + 20% பங்கு):",
    monthlyEmiLabel: "மாதாந்திர தவணை (Harvest-Aligned EMI):",
    perMonth: "/ மாதம்",
    dailyBurdenLabel: "தினசரி உற்பத்தி இலக்கு:",
    underwritingTitle: "கிளை மேலாளர் / AFO கடன் ஒப்புதல் முடிவு",
    officerNameLabel: "அதிகாரியின் பெயர்",
    officerRoleLabel: "பதவி (Designation)",
    defaultOfficerName: "ராஜேஷ் சர்மா",
    defaultOfficerRole: "முதுநிலை வேளாண் கள அலுவலர் (Senior AFO)",
    notesLabel: "கிளை குறிப்புகள் / ஒப்புதல் விவரம்",
    notesPlaceholder: "கடன் ஒப்புதல் அல்லது விண்ணப்பதாரருக்கான குறிப்பை உள்ளிடவும்...",
    defaultSanctionNote: "ஆவணங்கள் மற்றும் கள மதிப்பீடு சரிபார்க்கப்பட்டது. கடன் அங்கீகரிக்கப்பட்டது.",
    defaultQueryNote: "கூடுதல் ஆவணங்கள் தேவைப்படுகின்றன.",
    btnSanction: "கொள்கை அளவில் ஒப்புதல் அளிக்கவும் (In-Principle Sanction)",
    btnQuery: "கூடுதல் ஆவணங்களைக் கேட்கவும் (Raise Query)",
    btnPrint: "மதிப்பீட்டு ஆவணத்தை அச்சிடவும்",
    statusSanctioned: "கொள்கையளவில் அங்கீகரிக்கப்பட்டது (In-Principle Sanctioned)",
    statusQuery: "கேள்வி எழுப்பப்பட்டது (Query Raised)",
    statusRejected: "நிராகரிக்கப்பட்டது (Rejected)",
    statusReview: "மதிப்பாய்வில் உள்ளது (Under Review)",
    loadingText: "ஏற்றப்படுகிறது...",
  },
};

async function fetchDossierApi(endpoint, options = {}) {
  try {
    const res = await fetch(`${PRIMARY_API}${endpoint}`, options);
    if (res.ok) return await res.json();
  } catch (e) {
    // Primary failed, try standalone microservice port 8004
  }
  const resFallback = await fetch(`${FALLBACK_API}${endpoint}`, options);
  if (!resFallback.ok) {
    const err = await resFallback.json().catch(() => ({ detail: "Request failed" }));
    throw new Error(err.detail || "Dossier API request failed");
  }
  return await resFallback.json();
}

function BankerContent() {
  const searchParams = useSearchParams();
  const rawInitial = searchParams.get("arn") || "";
  const initialArn = rawInitial.replace(/^(?:ARN\s*[:\s-]\s*)+/i, "").trim().toUpperCase();

  const [lang, setLang] = useState("hi");
  const [arnInput, setArnInput] = useState(initialArn);
  const [aadhaarChallenge, setAadhaarChallenge] = useState("");
  const [dossier, setDossier] = useState(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [recentList, setRecentList] = useState([]);

  // Decision Form State
  const [officerName, setOfficerName] = useState("राजेश शर्मा");
  const [officerRole, setOfficerRole] = useState("वरिष्ठ कृषि क्षेत्र अधिकारी (Senior AFO)");
  const [bankNotes, setBankNotes] = useState("");
  const [actionLoading, setActionLoading] = useState(false);

  // Sync language with global event system & storage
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

  const t = BANKER_I18N[lang] || BANKER_I18N.hi;

  // Load recent applications queue on mount
  useEffect(() => {
    loadRecentDossiers();
    if (initialArn) {
      handleLookup(initialArn);
    }
  }, [initialArn]);

  const loadRecentDossiers = async () => {
    try {
      const data = await fetchDossierApi("");
      if (Array.isArray(data)) {
        setRecentList(data);
      }
    } catch (err) {
      console.warn("Could not load recent dossiers list:", err);
    }
  };

  const handleLookup = async (arnToLookup) => {
    const raw = (arnToLookup || arnInput).trim();
    const target = raw.replace(/^(?:ARN\s*[:\s-]\s*)+/i, "").trim().toUpperCase();
    if (!target) return;

    setArnInput(target);
    setLoading(true);
    setErrorMsg("");
    setSuccessMsg("");
    try {
      const challengeParam = aadhaarChallenge.trim() ? `?aadhaar_challenge=${encodeURIComponent(aadhaarChallenge.trim())}` : "";
      const data = await fetchDossierApi(`/${target}${challengeParam}`);
      setDossier(data);
      if (data.bank_notes) {
        setBankNotes(data.bank_notes);
      }
    } catch (err) {
      setErrorMsg(err.message || t.errorNotFound);
      setDossier(null);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (newStatus) => {
    if (!dossier) return;
    setActionLoading(true);
    setErrorMsg("");
    setSuccessMsg("");

    try {
      const payload = {
        status: newStatus,
        officer_name: officerName,
        officer_designation: officerRole,
        bank_notes: bankNotes || (newStatus === "IN_PRINCIPLE_SANCTIONED" ? t.defaultSanctionNote : t.defaultQueryNote),
      };

      const updated = await fetchDossierApi(`/${dossier.arn}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      setDossier(updated);
      setSuccessMsg(
        newStatus === "IN_PRINCIPLE_SANCTIONED"
          ? t.successSanction
          : t.successQuery
      );
      loadRecentDossiers();
    } catch (err) {
      setErrorMsg(err.message || t.errorUpdate);
    } finally {
      setActionLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case "IN_PRINCIPLE_SANCTIONED":
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
            <span className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse"></span>
            {t.statusSanctioned}
          </span>
        );
      case "QUERY_RAISED":
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-300">
            <span className="w-2 h-2 rounded-full bg-amber-500"></span>
            {t.statusQuery}
          </span>
        );
      case "REJECTED":
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-rose-100 text-rose-800 border border-rose-300">
            {t.statusRejected}
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-800 border border-blue-300">
            <span className="w-2 h-2 rounded-full bg-blue-500"></span>
            {t.statusReview}
          </span>
        );
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Navbar activePage="banker" lang={lang} setLang={handleSetLang} />

      <main className="max-w-6xl mx-auto px-4 pt-28 pb-16">
        {/* Header Banner */}
        <div className="bg-[#0f172a] text-white rounded-2xl p-6 sm:p-8 shadow-sm mb-8 border border-slate-700">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/10 rounded-full text-xs font-semibold text-amber-300 mb-2 border border-white/15">
                <span className="material-symbols-outlined text-[16px]">verified_user</span>
                {t.portalBadge}
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                {t.heading}
              </h1>
              <p className="text-slate-300 text-sm mt-1 max-w-2xl">
                {t.subheading}
              </p>
            </div>
            <div className="flex items-center gap-2 self-start md:self-auto bg-white/5 px-4 py-2.5 rounded-xl border border-white/10 text-xs text-slate-300">
              <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
              <span>{t.gatewayActive}</span>
            </div>
          </div>
        </div>

        {/* Search & Lookup Card */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 mb-8">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500 mb-4 flex items-center gap-2">
            <span className="material-symbols-outlined text-[#d95c2e]">search</span>
            {t.searchTitle}
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
            <div className="md:col-span-6">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {t.arnLabel}
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={arnInput}
                  onChange={(e) => setArnInput(e.target.value.toUpperCase())}
                  placeholder={t.arnPlaceholder}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-2.5 text-sm font-mono font-bold tracking-wider text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#d95c2e]/50 focus:border-[#d95c2e]"
                />
              </div>
            </div>

            <div className="md:col-span-3">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {t.aadhaarLabel}
              </label>
              <input
                type="text"
                maxLength={4}
                value={aadhaarChallenge}
                onChange={(e) => setAadhaarChallenge(e.target.value.trim())}
                placeholder={t.aadhaarPlaceholder}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 text-sm font-mono text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#d95c2e]/50 focus:border-[#d95c2e]"
              />
            </div>

            <div className="md:col-span-3">
              <button
                onClick={() => handleLookup(arnInput)}
                disabled={loading || !arnInput.trim()}
                className="w-full bg-[#d95c2e] hover:bg-[#c24e23] disabled:bg-slate-300 text-white font-bold py-2.5 px-4 rounded-xl shadow-md transition-all flex items-center justify-center gap-2 text-sm cursor-pointer"
              >
                {loading ? (
                  <>
                    <span className="material-symbols-outlined text-[18px] animate-spin">progress_activity</span>
                    <span>{t.verifyingBtn}</span>
                  </>
                ) : (
                  <>
                    <span className="material-symbols-outlined text-[18px]">travel_explore</span>
                    <span>{t.verifyBtn}</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Quick Demo ARN Buttons */}
          <div className="mt-4 pt-3 border-t border-slate-100 flex flex-wrap items-center gap-2 text-xs">
            <span className="text-slate-500 font-semibold">{t.demoArnLabel}</span>
            {recentList.slice(0, 3).map((item) => (
              <button
                key={item.arn}
                onClick={() => {
                  setArnInput(item.arn);
                  setAadhaarChallenge(item.aadhaar_last4 || "");
                  handleLookup(item.arn);
                }}
                className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 font-mono font-medium border border-slate-200 transition-colors flex items-center gap-1 cursor-pointer"
              >
                <span>{item.applicant_name.split("(")[0]}</span>
                <span className="text-[10px] text-slate-500 font-bold">({item.doc_flags})</span>
              </button>
            ))}
          </div>

          {errorMsg && (
            <div className="mt-4 p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl flex items-center gap-2">
              <span className="material-symbols-outlined text-[18px] text-rose-600">error</span>
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="mt-4 p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-xl flex items-center gap-2 font-medium">
              <span className="material-symbols-outlined text-[18px] text-emerald-600">check_circle</span>
              <span>{successMsg}</span>
            </div>
          )}
        </div>

        {/* Skeleton Loading Screen while dossier is fetching */}
        {loading && (
          <div className="pt-2">
            <DossierSkeleton />
          </div>
        )}

        {/* Dossier Results View */}
        {!loading && dossier && (
          <div className="space-y-6 animate-fadeIn">
            {/* Top Summary Banner */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2.5 mb-1.5">
                  <span className="font-mono text-base font-extrabold text-slate-900 bg-slate-100 px-3 py-1 rounded-lg border border-slate-300">
                    {dossier.arn}
                  </span>
                  {getStatusBadge(dossier.status)}
                  {dossier.is_fully_verified ? (
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800">
                      {t.fullyVerifiedBadge}
                    </span>
                  ) : (
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800">
                      {t.partiallyPendingBadge}
                    </span>
                  )}
                </div>
                <h2 className="text-xl font-bold text-slate-900">
                  {dossier.applicant_name}
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  {t.regionLabel} {dossier.block_name} ({dossier.district_code}) • {t.tradeLabel} {dossier.trade_category.toUpperCase()} • {t.sakhiLabel} {dossier.assigned_sakhi}
                </p>
              </div>

              <div className="text-right self-start md:self-auto bg-slate-50 p-3.5 rounded-xl border border-slate-200">
                <div className="text-xs text-slate-500 font-medium">{t.recommendedLoan}</div>
                <div className="text-2xl font-black text-[#d95c2e]">
                  ₹ {dossier.loan_amount.toLocaleString("en-IN")}
                </div>
                <div className="text-[11px] text-emerald-700 font-semibold">
                  {t.effectiveRate} {dossier.effective_interest_rate}% {t.annual}
                </div>
              </div>
            </div>

            {/* 5-Document Positional Breakdown Matrix */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-600 flex items-center gap-2">
                  <span className="material-symbols-outlined text-[#d95c2e]">fact_check</span>
                  {t.matrixTitle} (Flags: {dossier.doc_flags})
                </h3>
                <span className="text-xs text-slate-500 font-mono">
                  {t.txIdLabel} {dossier.digilocker_tx_id || "DL-UIDAI-2026-98124"}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                {/* 1. Aadhaar */}
                <div className={`p-4 rounded-xl border ${dossier.documents?.aadhaar?.verified ? "bg-emerald-50/60 border-emerald-300" : "bg-rose-50 border-rose-300"}`}>
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-mono text-sm font-bold bg-white px-2 py-0.5 rounded shadow-sm">
                      [1] {dossier.doc_flags[0]}
                    </span>
                    <span className={`material-symbols-outlined text-[20px] ${dossier.documents?.aadhaar?.verified ? "text-emerald-600" : "text-rose-500"}`}>
                      {dossier.documents?.aadhaar?.verified ? "verified" : "cancel"}
                    </span>
                  </div>
                  <div className="text-xs font-bold text-slate-800">{t.aadhaarDocTitle}</div>
                  <div className="text-[11px] text-slate-500 mt-1">
                    {dossier.documents?.aadhaar?.verified ? t.aadhaarDocOk : t.aadhaarDocPending}
                  </div>
                </div>

                {/* 2. PAN */}
                <div className={`p-4 rounded-xl border ${dossier.documents?.pan?.verified ? "bg-emerald-50/60 border-emerald-300" : "bg-rose-50 border-rose-300"}`}>
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-mono text-sm font-bold bg-white px-2 py-0.5 rounded shadow-sm">
                      [2] {dossier.doc_flags[1]}
                    </span>
                    <span className={`material-symbols-outlined text-[20px] ${dossier.documents?.pan?.verified ? "text-emerald-600" : "text-rose-500"}`}>
                      {dossier.documents?.pan?.verified ? "verified" : "cancel"}
                    </span>
                  </div>
                  <div className="text-xs font-bold text-slate-800">{t.panDocTitle}</div>
                  <div className="text-[11px] text-slate-500 mt-1">
                    {dossier.documents?.pan?.verified ? t.panDocOk : t.panDocPending}
                  </div>
                </div>

                {/* 3. Passbook */}
                <div className={`p-4 rounded-xl border ${dossier.documents?.passbook?.verified ? "bg-emerald-50/60 border-emerald-300" : "bg-amber-50 border-amber-300"}`}>
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-mono text-sm font-bold bg-white px-2 py-0.5 rounded shadow-sm">
                      [3] {dossier.doc_flags[2]}
                    </span>
                    <span className={`material-symbols-outlined text-[20px] ${dossier.documents?.passbook?.verified ? "text-emerald-600" : "text-amber-500"}`}>
                      {dossier.documents?.passbook?.verified ? "verified" : "pending"}
                    </span>
                  </div>
                  <div className="text-xs font-bold text-slate-800">{t.passbookDocTitle}</div>
                  <div className="text-[11px] text-slate-500 mt-1">
                    {dossier.documents?.passbook?.verified ? t.passbookDocOk : t.passbookDocPending}
                  </div>
                </div>

                {/* 4. Caste */}
                <div className={`p-4 rounded-xl border ${dossier.documents?.caste?.exempt ? "bg-slate-50 border-slate-300" : dossier.documents?.caste?.verified ? "bg-emerald-50/60 border-emerald-300" : "bg-rose-50 border-rose-300"}`}>
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-mono text-sm font-bold bg-white px-2 py-0.5 rounded shadow-sm">
                      [4] {dossier.doc_flags[3]}
                    </span>
                    <span className="material-symbols-outlined text-[20px] text-slate-500">
                      {dossier.documents?.caste?.exempt ? "remove" : dossier.documents?.caste?.verified ? "verified" : "cancel"}
                    </span>
                  </div>
                  <div className="text-xs font-bold text-slate-800">{t.casteDocTitle}</div>
                  <div className="text-[11px] text-slate-500 mt-1">
                    {dossier.documents?.caste?.exempt ? t.casteDocExempt : dossier.documents?.caste?.verified ? t.casteDocOk : t.casteDocPending}
                  </div>
                </div>

                {/* 5. Income / Quote */}
                <div className={`p-4 rounded-xl border ${dossier.documents?.income?.exempt ? "bg-slate-50 border-slate-300" : dossier.documents?.income?.verified ? "bg-emerald-50/60 border-emerald-300" : "bg-amber-50 border-amber-300"}`}>
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-mono text-sm font-bold bg-white px-2 py-0.5 rounded shadow-sm">
                      [5] {dossier.doc_flags[4]}
                    </span>
                    <span className="material-symbols-outlined text-[20px] text-slate-500">
                      {dossier.documents?.income?.exempt ? "remove" : dossier.documents?.income?.verified ? "verified" : "pending"}
                    </span>
                  </div>
                  <div className="text-xs font-bold text-slate-800">{t.incomeDocTitle}</div>
                  <div className="text-[11px] text-slate-500 mt-1">
                    {dossier.documents?.income?.exempt ? t.incomeDocExempt : dossier.documents?.income?.verified ? t.incomeDocOk : t.incomeDocPending}
                  </div>
                </div>
              </div>

              {dossier.missing_documents?.length > 0 && (
                <div className="mt-4 p-3 bg-amber-50/80 border border-amber-200 rounded-xl flex items-center justify-between text-xs text-amber-900">
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-amber-600 text-[18px]">warning</span>
                    <span><strong>{t.pendingDocsAlert}</strong> {dossier.missing_documents.join(", ")}</span>
                  </div>
                  <span className="text-[11px] font-semibold text-amber-700">{t.physicalVerifyRequired}</span>
                </div>
              )}
            </div>

            {/* Grid: Feasibility & Repayment Underwriting */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Grounded Feasibility & Risk Panel */}
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-600 mb-4 flex items-center gap-2">
                  <span className="material-symbols-outlined text-[#d95c2e]">analytics</span>
                  {t.feasibilityTitle}
                </h3>

                <div className="space-y-3.5 text-xs">
                  <div className="flex justify-between items-center py-2 border-b border-slate-100">
                    <span className="text-slate-500">{t.censusScoreLabel}</span>
                    <span className="font-bold text-slate-900 bg-slate-100 px-2.5 py-1 rounded">
                      {dossier.census_score} / 10 {t.gradeViable}
                    </span>
                  </div>

                  <div className="flex justify-between items-center py-2 border-b border-slate-100">
                    <span className="text-slate-500">{t.competitorDensityLabel}</span>
                    <span className="font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded border border-emerald-200">
                      {dossier.competitor_count} {t.competitorLowSat}
                    </span>
                  </div>

                  <div className="flex justify-between items-center py-2 border-b border-slate-100">
                    <span className="text-slate-500">{t.branchAndIfsc}</span>
                    <span className="font-semibold text-slate-900">{dossier.allocated_branch_name} ({dossier.allocated_branch_ifsc})</span>
                  </div>

                  <div className="flex justify-between items-center py-2">
                    <span className="text-slate-500">{t.pslQuotaLabel}</span>
                    <span className="font-bold text-emerald-800">{t.pslQuotaAvailable}</span>
                  </div>
                </div>
              </div>

              {/* Debt Service & EMI Grounding */}
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-600 mb-4 flex items-center gap-2">
                  <span className="material-symbols-outlined text-[#d95c2e]">payments</span>
                  {t.debtTitle}
                </h3>

                <div className="space-y-3.5 text-xs">
                  <div className="flex justify-between items-center py-2 border-b border-slate-100">
                    <span className="text-slate-500">{t.selectedSchemeLabel}</span>
                    <span className="font-bold text-slate-900">{dossier.scheme_name}</span>
                  </div>

                  <div className="flex justify-between items-center py-2 border-b border-slate-100">
                    <span className="text-slate-500">{t.projectCostLabel}</span>
                    <span className="font-bold text-slate-900">₹ {dossier.project_cost.toLocaleString("en-IN")}</span>
                  </div>

                  <div className="flex justify-between items-center py-2 border-b border-slate-100">
                    <span className="text-slate-500">{t.monthlyEmiLabel}</span>
                    <span className="font-black text-slate-900 text-sm">₹ {dossier.monthly_emi.toLocaleString("en-IN")} {t.perMonth}</span>
                  </div>

                  <div className="flex justify-between items-center py-2 bg-amber-50/50 p-2.5 rounded-xl border border-amber-200/60">
                    <span className="text-amber-900 font-medium">{t.dailyBurdenLabel}</span>
                    <span className="font-bold text-[#d95c2e]">{dossier.daily_units_description}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Bank Officer Action & Sanction Panel */}
            <div className="bg-white rounded-2xl p-6 shadow-md border-2 border-slate-300">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-800 mb-4 flex items-center gap-2">
                <span className="material-symbols-outlined text-[#d95c2e]">gavel</span>
                {t.underwritingTitle}
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">{t.officerNameLabel}</label>
                  <input
                    type="text"
                    value={officerName}
                    onChange={(e) => setOfficerName(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-sm text-slate-800"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">{t.officerRoleLabel}</label>
                  <input
                    type="text"
                    value={officerRole}
                    onChange={(e) => setOfficerRole(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-sm text-slate-800"
                  />
                </div>
              </div>

              <div className="mb-4">
                <label className="block text-xs font-semibold text-slate-700 mb-1">{t.notesLabel}</label>
                <textarea
                  rows={2}
                  value={bankNotes}
                  onChange={(e) => setBankNotes(e.target.value)}
                  placeholder={t.notesPlaceholder}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-3 text-sm text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#d95c2e]/40"
                />
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  onClick={() => handleUpdateStatus("IN_PRINCIPLE_SANCTIONED")}
                  disabled={actionLoading}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 px-5 rounded-xl shadow-md transition-all flex items-center gap-2 text-sm disabled:opacity-50 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[18px]">verified</span>
                  {t.btnSanction}
                </button>

                <button
                  onClick={() => handleUpdateStatus("QUERY_RAISED")}
                  disabled={actionLoading}
                  className="bg-amber-600 hover:bg-amber-700 text-white font-bold py-2.5 px-5 rounded-xl shadow-md transition-all flex items-center gap-2 text-sm disabled:opacity-50 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[18px]">help</span>
                  {t.btnQuery}
                </button>

                <button
                  onClick={() => window.print()}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold py-2.5 px-5 rounded-xl border border-slate-300 transition-all flex items-center gap-2 text-sm ml-auto cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[18px]">print</span>
                  {t.btnPrint}
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default function BankerPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-slate-500">Loading...</div>}>
      <BankerContent />
    </Suspense>
  );
}
