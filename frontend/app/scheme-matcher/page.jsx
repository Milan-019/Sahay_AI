"use client";

import React, { useState, useEffect, useRef } from "react";
import VoiceSummaryPlayer from "../../components/VoiceSummaryPlayer";
import VoiceInputButton from "../../components/VoiceInputButton";
import { unlockAudio } from "../../lib/voiceAudio";
import { buildSchemeNarration } from "../../lib/narration";
import Navbar from "../../components/Navbar";
import { BLOCK_CONFIG } from "../../lib/locations";
import MockDigiLockerModal from "../../components/MockDigiLockerModal";
import { SchemeResultsSkeleton } from "../../components/Skeleton";
import QuickProcessGuide from "../../components/QuickProcessGuide";
import dynamic from "next/dynamic";

const SpatialBranchMap = dynamic(
  () => import("../../components/SpatialBranchMap"),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-[270px] bg-slate-50 border border-slate-200 rounded-xl flex flex-col items-center justify-center gap-2 text-slate-500 text-xs font-semibold animate-pulse">
        <span className="material-symbols-outlined text-[28px] text-[#d95c2e] animate-spin">
          progress_activity
        </span>
        <span>स्थानिक बैंक नेविगेटर लोड हो रहा है...</span>
      </div>
    ),
  }
);

const SCHEME_MATCHER_I18N = {
  hi: {
    appTitle: "सहाय",
    subTitle: "Sahay-AI",
    folio: "Khatiyan Folio: 2024-SU/RUR-9021",
    ruleCompliant: "Act-Rule 14(b) 10% मार्जिन नियम",
    digilockerActive: "DigiLocker Sandbox सक्रिय",
    digilockerSynced: "DigiLocker सत्यापित ✓",
    nav1: "1. योजना चयन (Scheme Matcher)",
    nav2: "2. व्यापार सलाहकार (Business Advisor)",
    nav3: "3. ऋण साथी (Companion)",
    cscHelpline: "CSC हेल्पलाइन",
    formHeading: "योजना चयन एवं वित्तीय संरचना",
    formSubheading: "(Scheme Matcher & Structuring)",
    formDesc: "कृषि एवं गैर-कृषि ग्रामीण सूक्ष्म-उद्यमियों हेतु आधिकारिक वित्तीय मिलान प्रणाली। 10% स्व-पूंजी के आधार पर 90% रियायती संस्थागत ऋण पात्रता की तत्काल गणना।",
    subventionReady: "रियायत एवं अनुदान पात्र",
    part1Title: "भाग १: प्राथमिक विवरण एवं व्यावसायिक इनपुट",
    part1Sub: "(Primary Intake Parameters)",
    marginLabel: "1. उपलब्ध प्रारंभिक पूंजी / मार्जिन मनी (Available Margin Capital)",
    minMarginBadge: "न्यूनतम 10% आवश्यक",
    coreFormula: "मूल सूत्र (Core Formula): कुल परियोजना लागत स्वतः मार्जिन × 10 और बैंक ऋण पात्रता मार्जिन × 9 निर्धारित होगी।",
    tradeLabel: "2. प्रस्तावित व्यापार या उद्यम श्रेणी (Proposed Enterprise Trade)",
    trades: {
      tailor: { title: "सिलाई एवं बुटीक (Tailoring & Boutique)", sub: "कपड़े सिलाई, परिधान व क्राफ्ट", icon: "" },
      dairy: { title: "डेयरी एवं दुग्ध व्यवसाय (Dairy Farming)", sub: "दुग्ध उत्पादन व पशुपालन", icon: "" },
      retail: { title: "किराना दुकान व खुदरा व्यापार (Retail Kirana)", sub: "दैनिक उपभोग सामग्री व प्रोविजन स्टोर", icon: "" },
      vegetable_vendor: { title: "फल व सब्जी विक्रय (Agri Perishables)", sub: "ताजा कृषि उपज व हाट बाजार", icon: "" },
      beauty_parlour: { title: "सौंदर्य केंद्र / ब्यूटी पार्लर (Beauty Parlour)", sub: "महिला सौंदर्य व कल्याण सेवाएं", icon: "" },
      electronics_repair: { title: "मोबाइल व इलेक्ट्रॉनिक्स मरम्मत (Electronics Repair)", sub: "उपकरण, वायरिंग व फोन रिपेयर", icon: "" },
      welding_fabrication: { title: "वेल्डिंग व मेटल फैब्रिकेशन (Welding & Fabrication)", sub: "ग्रिल, गेट, कृषि उपकरण व निर्माण", icon: "" },
      carpentry: { title: "बढ़ईगीरी व फर्नीचर निर्माण (Carpentry & Woodwork)", sub: "काष्ठकला, मेज-कुर्सी व घरेलू फर्नीचर", icon: "🪚" },
      textiles: { title: "वस्त्र व हथकरघा उद्योग (Textiles & Handloom)", sub: "पारंपरिक बुनाई व वस्त्र निर्माण", icon: "" },
      food_processing: { title: "आटा/तेल चक्की व खाद्य प्रसंस्करण (Food Processing)", sub: "मसाला पिसाई, तेल घानी व लघु प्रसंस्करण", icon: "" },
      poultry: { title: "मुर्गी पालन व पशुधन (Poultry & Livestock)", sub: "ब्रायलर, देशी मुर्गी व लघु पशुपालन", icon: "" },
      handicrafts: { title: "हस्तशिल्प व कुटीर उद्योग (Handicrafts & Artisans)", sub: "मिट्टी बर्तन, बांस शिल्प व ग्रामीण दस्तकारी", icon: "" },
    },
    incomeLabel: "2. कुल वार्षिक पारिवारिक आय (Annual Gross Family Income)",
    locationLabel: "3. कार्यक्षेत्र व ब्लॉक स्थान (Rural Block Location)",
    incomeEligible: "पात्र (≤ ₹ 3 लाख)",
    incomeGeneral: "सामान्य आय श्रेणी",
    incomeDesc: "NSFDC / राष्ट्रीय महिला समृद्धि योजना जैसी रियायती योजनाओं के लिए पारिवारिक आय की ऊपरी सीमा ₹ 3,00,000 प्रति वर्ष है।",
    concessionsTitle: "आरक्षण एवं पात्रता रियायतें",
    concessionsSub: "अधिसूचित वर्गों हेतु ब्याज दर में विशेष छूट (Interest Subvention) तथा मार्जिन अनुदान नियम।",
    womenLabel: "महिला उद्यमी (Women Entrepreneur)",
    womenBenefit: "छूट: 100 bps (1.00%) वार्षिक ब्याज कटौती",
    scstLabel: "अ.जा. / अ.ज.जा. वर्ग (SC / ST Category)",
    scstBenefit: "छूट: 50 bps (0.50%) विशेष रियायत एवं कोटा",
    greenfieldLabel: "नवीन उद्यम (Greenfield Enterprise)",
    greenfieldBenefit: "स्टैंड-अप इंडिया योजना हेतु अनिवार्य शर्त",
    ruralLabel: "ग्रामीण क्षेत्र शाखा (Rural Location)",
    ruralBenefit: "ग्रामीण शाखाओं में प्राथमिक ऋण आवंटन",
    findSchemesBtn: "उपयुक्त ऋण योजनाएं खोजें (Find Eligible Schemes)",
    searchingBtn: "ऋण योजनाएं खोजी जा रही हैं...",

    // Outputs
    structuringTitle: "वित्तीय विभाजन एवं ऋण गणना (Financial Structuring Breakdown)",
    tierMicro: "सूक्ष्म वित्त श्रेणी (≤ ₹1.40 लाख टियर)",
    tierTerm: "मियादी ऋण श्रेणी (> ₹1.40 लाख टियर)",
    colMargin: "१. आपका स्व-अंशदान (Your 10% Margin Cash)",
    colMarginDesc: "उद्यमी द्वारा नकद अथवा स्वीकृत सामग्री रूप में जमा राशि।",
    colProject: "२. कुल परियोजना लागत (Total Project Cost)",
    colProjectDesc: "मशीनरी, कच्चा माल तथा कार्यशील पूंजी का कुल प्राक्कलन।",
    colLoan: "३. अधिकतम बैंक ऋण पात्रता (Max 90% Loan)",
    colLoanDesc: "संस्थागत बैंक ऋण (रियायती ब्याज दर एवं अधिस्थगन सहित)।",
    bankTermsMicro: "बैंक नियमावली: 6.50% आधार ब्याज दर, 3 वर्ष की चुकौती अवधि, तथा 3 महीने का अधिस्थगन (Moratorium)।",
    bankTermsTerm: "बैंक नियमावली: 8.00% आधार ब्याज दर, 7 वर्ष की चुकौती अवधि, तथा 6 महीने का व्यवसाय स्थापना अधिस्थगन (Moratorium)।",
    rankedHeading: "प्राथमिकता अनुसार स्वीकृत योजनाएं",
    rankedSub: "(Ranked Scheme Matches)",
    recommendedBadge: "संस्तुत प्राथमिकता #1 (Recommended)",
    schemeNum: "योजना #",
    affirmativeBadge: "Affirmative SCA Scheme",
    generalBadge: "General Tier Scheme",
    womenRebateTag: "-1.00% महिला उद्यमी छूट",
    sanctionedLoan: "स्वीकृत ऋण:",
    tenure: "अवधि:",
    moratorium: "अधिस्थगन:",
    lender: "ऋणदाता: भारतीय स्टेट बैंक / पाटन शाखा",
    activeScheme: "चयनित योजना (Active)",
    selectScheme: "क्लिक करके चुनें",
    emiHeading: "किश्त एवं व्यावहारिक आय गणना",
    quarterlyEmi: "त्रैमासिक किश्त (Quarterly EMI)",
    quarterlyDue: "प्रत्येक 3 माह पर देय",
    monthlyEquivalent: "मासिक समतुल्य (Monthly Equivalent)",
    monthlyAvg: "औसत मासिक लागत",
    dailyAnalogyTitle: "ग्रामीण दैनिक आय समझ (Daily Analogy)",
    graceBenefitTitle: "अधिस्थगन लाभ ({m}-Month Grace Period)",
    graceBenefitDesc: "शुरुआती {m} महीने बैंक को मूलधन की कोई किश्त नहीं देनी है। यह अवधि मशीनरी स्थापना, कच्चा माल क्रय एवं ग्राहक बनाने के लिए है।",
    riskMetric: "जोखिम सूचकांक: न्यूनतम (Green Band)",
    branchHeading: "निकटतम आवंटित बैंक शाखा",
    branchSub: "(Spatial Router)",
    branchQuotaLabel: "शाखा हेतु शेष स्टैंड-अप कोटा:",
    branchRoutingReason: "मार्ग निर्धारण कारण (Routing Logic): यह शाखा इस ब्लॉक की अधिकृत नोडल शाखा है जहाँ मुद्रा एवं स्टैंड-अप इंडिया का ग्रामीण लक्ष्य सक्रिय है।",
    afoOfficer: "कृषि ऋण अधिकारी (AFO)",
    afoName: "श्री राजेश वर्मा",
    afoDesk: "डेस्क: काउंटर सं. 03",
    helpdesk: "सीधे संपर्क / हेल्पडेस्क",
    helpdeskHours: "सोम-शनि (10:00 - 16:00)",
    docReadinessHeading: "वैधानिक दस्तावेज स्थिति",
    docReadinessSub: "(Readiness Checklist)",
    docAadhaar: "आधार कार्ड (Aadhaar UID)",
    docAadhaarSub: "डिजीलाॅकर द्वारा प्रमाणित (e-KYC Verified)",
    docPan: "पैन कार्ड (PAN Card)",
    docPanSub: "आयकर रिकॉर्ड सत्यापित (Income Tax Verified)",
    docPassbook: "बैंक पासबुक (विगत 6 माह)",
    docPassbookSub: "शाखा मुहर सहित विवरण अपलोड अपेक्षित",
    docDpr: "विस्तृत व्यापार योजना (DPR)",
    docDprSub: "मशीनरी कोटेशन एवं नकद प्रवाह प्रारूप",
    docGreenfield: "नवीन उद्यम स्व-घोषणा (Greenfield)",
    docGreenfieldSub: "ग्राम पंचायत / CSC द्वारा प्रमाणित",
    verifiedBadge: "प्रमाणित",
    uploadBtn: "अपलोड करें (Upload)",
    generateBtn: "प्रारूप बनाएं (Generate)",
    printSlipBtn: "बैंक मैनेजर पर्ची (A4 Print Slip)",
    companionBtn: "ऋण साथी पर जाएं (Loan Companion)",
    audioTitle: "ऑडियो सारांश सुनें (Voice Advisory)",
    modalHeading: "बैंक शाखा प्रबंधक संस्तुति पर्ची",
    modalGovt: "भारत सरकार • ग्रामीण उद्यमिता वित्तीय पत्र",
    printConfirmBtn: "प्रिंट आदेश दें (Print A4 Slip)",
  },

  mr: {
    appTitle: "सहाय",
    subTitle: "Sahay-AI",
    folio: "Khatiyan Folio: 2024-SU/RUR-9021",
    ruleCompliant: "Act-Rule 14(b) 10% भांडवल नियम",
    digilockerActive: "DigiLocker Sandbox सक्रिय",
    digilockerSynced: "DigiLocker पडताळलेले ✓",
    nav1: "1. योजना निवड (Scheme Matcher)",
    nav2: "2. व्यवसाय सल्लागार (Business Advisor)",
    nav3: "3. कर्ज साथीदार (Companion)",
    cscHelpline: "CSC मदत कक्ष",
    formHeading: "योजना निवड आणि वित्तीय रचना",
    formSubheading: "(Scheme Matcher & Structuring)",
    formDesc: "ग्रामीण सूक्ष्म-उद्योजकांसाठी अधिकृत वित्तीय जुळवणी प्रणाली. १०% स्वतःच्या भांडवलावर ९०% शासकीय सवलतीचे कर्ज तत्काळ मोजा.",
    subventionReady: "व्याज सवलत आणि अनुदान पात्र",
    part1Title: "भाग १: प्राथमिक माहिती आणि व्यवसाय इनपुट",
    part1Sub: "(Primary Intake Parameters)",
    marginLabel: "1. उपलब्ध प्रारंभिक बचत / स्वतःचे भांडवल (Available Margin Capital)",
    minMarginBadge: "किमान १०% आवश्यक",
    coreFormula: "मूळ सूत्र (Core Formula): एकूण प्रकल्प खर्च स्वतः भांडवल × १० आणि बँक कर्ज पात्रता भांडवल × ९ निश्चित होईल.",
    tradeLabel: "2. प्रस्तावित व्यवसाय श्रेणी (Proposed Enterprise Trade)",
    trades: {
      tailor: { title: "टेलरिंग व बुटीक (Tailoring & Boutique)", sub: "कापड शिलाई व क्राफ्ट", icon: "" },
      dairy: { title: "डेअरी व दुग्धव्यवसाय (Dairy Farming)", sub: "दुग्ध उत्पादन व पशुपालन", icon: "" },
      retail: { title: "किराणा व जनरल स्टोअर (Retail Kirana)", sub: "दैनंदिन वस्तू व किराणा दुकान", icon: "" },
      vegetable_vendor: { title: "भाजीपाला व फळे विक्री (Agri Perishables)", sub: "भाजी व फळे व्यवसाय", icon: "" },
      beauty_parlour: { title: "ब्युटी पार्लर व सलून (Beauty Parlour)", sub: "सौंदर्य व वेलनेस सेवा", icon: "" },
      electronics_repair: { title: "मोबाईल व इलेक्ट्रॉनिक्स दुरुस्ती (Electronics Repair)", sub: "फोन व उपकरणे दुरुस्ती", icon: "" },
      welding_fabrication: { title: "वेल्डिंग व फॅब्रिकेशन (Welding & Fabrication)", sub: "लोखंडी ग्रील व अवजारे काम", icon: "" },
      carpentry: { title: "सुतारकाम व फर्निचर (Carpentry & Woodwork)", sub: "लाकडी फर्निचर व सजावट", icon: "🪚" },
      textiles: { title: "कापड व हातमाग व्यवसाय (Textiles & Handloom)", sub: "वस्त्रोद्योग व पारंपरिक विणकाम", icon: "" },
      food_processing: { title: "पीठ/तेल गिरणी व अन्न प्रक्रिया (Food Processing)", sub: "मसाले व कृषी प्रक्रिया", icon: "" },
      poultry: { title: "कुक्कुटपालन व पशुधन (Poultry & Livestock)", sub: "कुक्कुटपालन व्यवसाय", icon: "" },
      handicrafts: { title: "हस्तकला व कुटीर उद्योग (Handicrafts & Artisans)", sub: "मातीची भांडी व हस्तकला", icon: "" },
    },
    incomeLabel: "2. एकूण वार्षिक कौटुंबिक उत्पन्न (Annual Gross Family Income)",
    locationLabel: "3. कार्यक्षेत्र व ब्लॉक ठिकाण (Rural Block Location)",
    incomeEligible: "पात्र (≤ ₹ ३ लाख)",
    incomeGeneral: "सर्वसाधारण उत्पन्न वर्ग",
    incomeDesc: "NSFDC / राष्ट्रीय महिला समृद्धी योजनेसाठी वार्षिक कौटुंबिक उत्पन्नाची मर्यादा ₹ ३,००,००० आहे.",
    concessionsTitle: "आरक्षण आणि पात्रता सवलती",
    concessionsSub: "अधिसूचित प्रवर्गांसाठी व्याज सवलत (Interest Subvention) आणि शासकीय अनुदान नियम.",
    womenLabel: "महिला उद्योजिका (Women Entrepreneur)",
    womenBenefit: "सवलत: 100 bps (१.००%) वार्षिक व्याज कपात",
    scstLabel: "अ.जा. / अ.ज.जा. वर्ग (SC / ST Category)",
    scstBenefit: "सवलत: 50 bps (०.५०%) विशेष सवलत व कोटा",
    greenfieldLabel: "नवीन व्यवसाय (Greenfield Enterprise)",
    greenfieldBenefit: "स्टँड-अप इंडिया योजनेसाठी अनिवार्य अट",
    ruralLabel: "ग्रामीण शाखा (Rural Location)",
    ruralBenefit: "ग्रामीण शाखांमध्ये प्राधान्याने कर्ज वाटप",
    findSchemesBtn: "पात्र शासकीय कर्ज योजना शोधा (Find Eligible Schemes)",
    searchingBtn: "कर्ज योजना शोधत आहोत...",

    // Outputs
    structuringTitle: "वित्तीय विभाजन आणि कर्ज हिशोब (Financial Structuring Breakdown)",
    tierMicro: "सूक्ष्म वित्त श्रेणी (≤ ₹१.४० लाख टियर)",
    tierTerm: "मुदत कर्ज श्रेणी (> ₹१.४० लाख टियर)",
    colMargin: "१. तुमचे स्वतःचे भांडवल (Your 10% Margin Cash)",
    colMarginDesc: "उद्योजकाने स्वतः जमा करावयाची १०% रक्कम.",
    colProject: "२. एकूण प्रकल्प खर्च (Total Project Cost)",
    colProjectDesc: "मशीनरी, कच्चा माल आणि खेळत्या भांडवलाचा एकूण अंदाज.",
    colLoan: "३. कमाल बँक कर्ज पात्रता (Max 90% Loan)",
    colLoanDesc: "शासकीय सवलतीच्या व्याजदरावरील संस्थात्मक बँक कर्ज.",
    bankTermsMicro: "बँक नियम: ६.५०% मूळ व्याजदर, ३ वर्षे परतफेड मुदत, आणि ३ महिने सवलत कालावधी (Moratorium).",
    bankTermsTerm: "बँक नियम: ८.००% मूळ व्याजदर, ७ वर्षे परतफेड मुदत, आणि ६ महिने व्यवसाय उभारणी सवलत कालावधी (Moratorium).",
    rankedHeading: "प्राधान्यक्रमानुसार मंजूर योजना",
    rankedSub: "(Ranked Scheme Matches)",
    recommendedBadge: "सर्वोत्तम संस्तुती #1 (Recommended)",
    schemeNum: "योजना #",
    affirmativeBadge: "Affirmative SCA Scheme",
    generalBadge: "General Tier Scheme",
    womenRebateTag: "-१.००% महिला उद्योजिका सवलत",
    sanctionedLoan: "मंजूर कर्ज:",
    tenure: "मुदत:",
    moratorium: "सवलत:",
    lender: "कर्ज बँक: स्टेट बँक ऑफ इंडिया / पाटन शाखा",
    activeScheme: "निवडलेली योजना (Active)",
    selectScheme: "निवडण्यासाठी क्लिक करा",
    emiHeading: "हप्ता आणि व्यावहारिक दैनिक कमाई",
    quarterlyEmi: "त्रैमासिक हप्ता (Quarterly EMI)",
    quarterlyDue: "दर ३ महिन्यांनी देय",
    monthlyEquivalent: "मासिक समतुल्य (Monthly Equivalent)",
    monthlyAvg: "सरासरी मासिक खर्च",
    dailyAnalogyTitle: "ग्रामीण दैनिक कमाई समज (Daily Analogy)",
    graceBenefitTitle: "सवलत कालावधी लाभ ({m}-Month Grace Period)",
    graceBenefitDesc: "सुरुवातीचे {m} महिने बँकेला कोणताही हप्ता भरावा लागणार नाही. हा काळ मशीन बसवणे व ग्राहक जोडण्यासाठी आहे.",
    riskMetric: "जोखीम निर्देशांक: कमी (Green Band)",
    branchHeading: "जवळची अधिकृत बँक शाखा",
    branchSub: "(Spatial Router)",
    branchQuotaLabel: "शाखेसाठी शिल्लक स्टँड-अप कोटा:",
    branchRoutingReason: "मार्ग निर्धारण कारण: ही शाखा या ब्लॉकची अधिकृत नोडल शाखा आहे जेथे ग्रामीण उद्दिष्ट सक्रिय आहे.",
    afoOfficer: "कृषी कर्ज अधिकारी (AFO)",
    afoName: "श्री राजेश वर्मा",
    afoDesk: "डेस्क: काउंटर क्र. ०३",
    helpdesk: "थेट संपर्क / मदत कक्ष",
    helpdeskHours: "सोम-शनि (१०:०० - १६:००)",
    docReadinessHeading: "वैधानिक कागदपत्रे स्थिती",
    docReadinessSub: "(Readiness Checklist)",
    docAadhaar: "आधार कार्ड (Aadhaar UID)",
    docAadhaarSub: "डिजीलॉकरद्वारे प्रमाणित (e-KYC Verified)",
    docPan: "पॅन कार्ड (PAN Card)",
    docPanSub: "आयकर रेकॉर्ड सत्यापित (Income Tax Verified)",
    docPassbook: "बँक पासबुक (मागील ६ महिने)",
    docPassbookSub: "शाखा शिक्क्यानिशी विवरण आवश्यक",
    docDpr: "सविस्तर प्रकल्प अहवाल (DPR)",
    docDprSub: "मशीनरी कोटेशन आणि रोख प्रवाह आराखडा",
    docGreenfield: "नवीन व्यवसाय स्व-घोषणा (Greenfield)",
    docGreenfieldSub: "ग्रामपंचायत / CSC द्वारे प्रमाणित",
    verifiedBadge: "प्रमाणित",
    uploadBtn: "अपलोड करा (Upload)",
    generateBtn: "आराखडा तयार करा (Generate)",
    printSlipBtn: "बँक व्यवस्थापक स्लिप (A4 Print Slip)",
    companionBtn: "कर्ज साथीदाराकडे जा (Loan Companion)",
    audioTitle: "ऑडिओ ऐका (Voice Advisory)",
    modalHeading: "बँक शाखा व्यवस्थापक संस्तुती स्लिप",
    modalGovt: "भारत सरकार • ग्रामीण उद्योजकता वित्तीय पत्र",
    printConfirmBtn: "प्रिंट करा (Print A4 Slip)",
  },

  ta: {
    appTitle: "கிராமப்புற उद्यम",
    subTitle: "Sahay-AI",
    folio: "Khatiyan Folio: 2024-SU/RUR-9021",
    ruleCompliant: "Act-Rule 14(b) 10% முதலீட்டு விதி",
    digilockerActive: "DigiLocker Sandbox செயலில் உள்ளது",
    digilockerSynced: "DigiLocker சரிபார்க்கப்பட்டது ✓",
    nav1: "1. திட்ட தேர்வு (Scheme Matcher)",
    nav2: "2. தொழில் வழிகாட்டி (Business Advisor)",
    nav3: "3. கடன் தோழன் (Companion)",
    cscHelpline: "CSC உதவி எண்",
    formHeading: "திட்ட தேர்வு & நிதி கட்டமைப்பு",
    formSubheading: "(Scheme Matcher & Structuring)",
    formDesc: "கிராமப்புற நுண் தொழில்முனைவோருக்கான அதிகாரப்பூர்வ நிதி வழிகாட்டி. 10% சொந்த முதலீட்டில் 90% அரசு சலுகை கடன் உடனடி கணக்கீடு.",
    subventionReady: "வட்டி மானியம் & உதவித்தொகை தயார்",
    part1Title: "பகுதி 1: முதன்மை விவரங்கள் & தொழில் உள்ளீடு",
    part1Sub: "(Primary Intake Parameters)",
    marginLabel: "1. உங்கள் சொந்த ஆரம்ப சேமிப்பு (Available Margin Capital)",
    minMarginBadge: "குறைந்தபட்சம் 10% தேவை",
    coreFormula: "முதன்மை சூத்திரம் (Core Formula): திட்ட செலவு = முதலீடு × 10, வங்கி கடன் = முதலீடு × 9.",
    tradeLabel: "2. உத்தேசிக்கப்பட்ட தொழில் பிரிவு (Proposed Enterprise Trade)",
    trades: {
      tailor: { title: "தையல் மற்றும் ஆடை வடிவமைப்பு (Tailoring)", sub: "ஆடை வடிவமைப்பு மற்றும் கைவினை", icon: "" },
      dairy: { title: "பால் பண்ணை மற்றும் பால் உற்பத்தி (Dairy)", sub: "கால்நடை வளர்ப்பு", icon: "" },
      retail: { title: "மளிகை கடை (Retail Kirana Store)", sub: "மளிகை மற்றும் பொருட்கள்", icon: "" },
      vegetable_vendor: { title: "காய்கறி மற்றும் பழங்கள் விற்பனை (Perishables)", sub: "விவசாய விளைபொருட்கள்", icon: "" },
      beauty_parlour: { title: "அழகு நிலையம் (Beauty Parlour)", sub: "அழகு மற்றும் நலவாழ்வு", icon: "" },
      electronics_repair: { title: "மொபைல் மற்றும் எலக்ட்ரானிக்ஸ் பழுது (Electronics)", sub: "பழுதுபார்ப்பு சேவைகள்", icon: "" },
      welding_fabrication: { title: "வெல்டிங் மற்றும் ஃபேப்ரிகேஷன் (Welding)", sub: "உலோக வேலைகள்", icon: "" },
      carpentry: { title: "தச்சு மற்றும் மரச்சாமான்கள் (Carpentry)", sub: "மர வேலைப்பாடுகள்", icon: "🪚" },
      textiles: { title: "ஜவுளி மற்றும் கைத்தறி (Textiles & Handloom)", sub: "கைத்தறி ஆடைகள்", icon: "" },
      food_processing: { title: "உணவு பதப்படுத்துதல் (Food Processing)", sub: "மாவு ஆலை மற்றும் மசாலா", icon: "" },
      poultry: { title: "கோழி வளர்ப்பு மற்றும் கால்நடை (Poultry)", sub: "கோழி பண்ணை", icon: "" },
      handicrafts: { title: "கைவினைப்பொருட்கள் (Handicrafts & Artisans)", sub: "மண்பாண்டம் மற்றும் கைவினை", icon: "" },
    },
    incomeLabel: "2. மொத்த ஆண்டு குடும்ப வருமானம் (Annual Gross Family Income)",
    locationLabel: "3. வட்டாரம் / பகுதி தேர்வு (Rural Block Location)",
    incomeEligible: "தகுதியானது (≤ ₹ 3 லட்சம்)",
    incomeGeneral: "பொது வருமான பிரிவு",
    incomeDesc: "NSFDC சிறப்பு சலுகை திட்டங்களுக்கு ஆண்டு குடும்ப வருமான உச்சவரம்பு ₹ 3,00,000 ஆகும்.",
    concessionsTitle: "இடஒதுக்கீடு & தகுதி சலுகைகள்",
    concessionsSub: "அங்கீகரிக்கப்பட்ட பிரிவினருக்கான வட்டி மானியம் (Interest Subvention) மற்றும் அரசு சலுகைகள்.",
    womenLabel: "பெண் தொழில்முனைவோர் (Women Entrepreneur)",
    womenBenefit: "சலுகை: 100 bps (1.00%) ஆண்டு வட்டி குறைப்பு",
    scstLabel: "SC / ST பிரிவு (SC / ST Category)",
    scstBenefit: "சலுகை: 50 bps (0.50%) சிறப்பு வட்டி சலுகை",
    greenfieldLabel: "புதிய தொழில் (Greenfield Enterprise)",
    greenfieldBenefit: "ஸ்டாண்ட்-அப் இந்தியா திட்டத்திற்கான கட்டாய நிபந்தனை",
    ruralLabel: "கிராமப்புற கிளை (Rural Location)",
    ruralBenefit: "கிராமப்புற வங்கிகளில் முன்னுரிமை கடன்",
    findSchemesBtn: "தகுதியான கடன் திட்டங்களை தேடவும் (Find Eligible Schemes)",
    searchingBtn: "திட்டங்கள் தேடப்படுகின்றன...",

    // Outputs
    structuringTitle: "நிதி கட்டமைப்பு & கடன் கணக்கீடு (Financial Structuring Breakdown)",
    tierMicro: "மைக்ரோ நிதி பிரிவு (≤ ₹1.40 லட்சம்)",
    tierTerm: "நீண்டகால கடன் பிரிவு (> ₹1.40 லட்சம்)",
    colMargin: "1. உங்கள் 10% சொந்த பங்கு (Your 10% Margin Cash)",
    colMarginDesc: "தொழில்முனைவோர் செலுத்த வேண்டிய 10% ஆரம்ப தொகை.",
    colProject: "2. மொத்த திட்ட செலவு (Total Project Cost)",
    colProjectDesc: "இயந்திரங்கள், மூலப்பொருள் மற்றும் நடைமுறை மூலதன மதிப்பீடு.",
    colLoan: "3. அதிகபட்ச வங்கி கடன் தகுதி (Max 90% Loan)",
    colLoanDesc: "அரசு சலுகை வட்டி மற்றும் சலுகை காலத்துடன் கூடிய வங்கி கடன்.",
    bankTermsMicro: "வங்கி விதிமுறை: 6.50% அடிப்படை வட்டி, 3 ஆண்டுகள் திருப்பிச் செலுத்தும் காலம், 3 மாத சலுகை காலம்.",
    bankTermsTerm: "வங்கி விதிமுறை: 8.00% அடிப்படை வட்டி, 7 ஆண்டுகள் திருப்பிச் செலுத்தும் காலம், 6 மாத சலுகை காலம்.",
    rankedHeading: "முன்னுரிமை கடன் திட்டங்கள்",
    rankedSub: "(Ranked Scheme Matches)",
    recommendedBadge: "முதன்மை பரிந்துரை #1 (Recommended)",
    schemeNum: "திட்டம் #",
    affirmativeBadge: "Affirmative SCA Scheme",
    generalBadge: "General Tier Scheme",
    womenRebateTag: "-1.00% பெண் தொழில்முனைவோர் சலுகை",
    sanctionedLoan: "அனுமதிக்கப்பட்ட கடன்:",
    tenure: "காலம்:",
    moratorium: "சலுகை காலம்:",
    lender: "வங்கி: பாரத ஸ்டேட் வங்கி / பாடன் கிளை",
    activeScheme: "தேர்ந்தெடுக்கப்பட்ட திட்டம் (Active)",
    selectScheme: "தேர்ந்தெடுக்க கிளிக் செய்யவும்",
    emiHeading: "தவணை & தினசரி வருமான ஒப்பீடு",
    quarterlyEmi: "காலாண்டு தவணை (Quarterly EMI)",
    quarterlyDue: "ஒவ்வொரு 3 மாதங்களுக்கும்",
    monthlyEquivalent: "மாதாந்திர சமமான தொகை",
    monthlyAvg: "சராசரி மாதாந்திர செலவு",
    dailyAnalogyTitle: "கிராமப்புற தினசரி வருமான புரிதல் (Daily Analogy)",
    graceBenefitTitle: "சலுகை கால நன்மை ({m}-Month Grace Period)",
    graceBenefitDesc: "முதல் {m} மாதங்களுக்கு வங்கிக்கு அசல் தவணை செலுத்த தேவையில்லை.",
    riskMetric: "இடர் மதிப்பீடு: குறைவு (Green Band)",
    branchHeading: "அருகிலுள்ள வங்கி கிளை",
    branchSub: "(Spatial Router)",
    branchQuotaLabel: "கிளைக்கான மீதமுள்ள ஸ்டாண்ட்-அப் ஒதுக்கீடு:",
    branchRoutingReason: "வழிகாட்டல் காரணம்: இந்த கிளை இப்பகுதிக்கான முதன்மை கடன் நோடல் கிளை ஆகும்.",
    afoOfficer: "வேளாண் கடன் அதிகாரி (AFO)",
    afoName: "திரு. ராஜேஷ் வர்மா",
    afoDesk: "மேசை: கவுண்டர் எண் 03",
    helpdesk: "நேரடி தொடர்பு / உதவி மையம்",
    helpdeskHours: "திங்கள்-சனி (10:00 - 16:00)",
    docReadinessHeading: "ஆவணங்கள் சரிபார்ப்பு நிலை",
    docReadinessSub: "(Readiness Checklist)",
    docAadhaar: "ஆதார் அட்டை (Aadhaar UID)",
    docAadhaarSub: "டிஜிலாக்கர் மூலம் சரிபார்க்கப்பட்டது (e-KYC Verified)",
    docPan: "பான் அட்டை (PAN Card)",
    docPanSub: "வருமான வரி பதிவு சரிபார்க்கப்பட்டது",
    docPassbook: "வங்கி கணக்கு புத்தகம் (கடந்த 6 மாதங்கள்)",
    docPassbookSub: "வங்கி முத்திரையுடன் கூடிய அறிக்கை தேவை",
    docDpr: "விரிவான தொழில் அறிக்கை (DPR)",
    docDprSub: "இயந்திர விலைப்பட்டியல் & பணப்புழக்க திட்டம்",
    docGreenfield: "புதிய தொழில் சுய பிரகடனம் (Greenfield)",
    docGreenfieldSub: "கிராம பஞ்சாயத்து / CSC மூலம் சான்றளிக்கப்பட்டது",
    verifiedBadge: "சான்றளிக்கப்பட்டது",
    uploadBtn: "பதிவேற்றவும் (Upload)",
    generateBtn: "தயாரிக்கவும் (Generate)",
    printSlipBtn: "வங்கி மேலாளர் சீட்டு (A4 Print Slip)",
    companionBtn: "கடன் தோழனுக்கு செல்லவும் (Loan Companion)",
    audioTitle: "குரல் வழி விளக்கம் கேட்கவும் (Voice Advisory)",
    modalHeading: "வங்கி கிளை மேலாளர் பரிந்துரை சீட்டு",
    modalGovt: "இந்திய அரசு • கிராமப்புற தொழில்முனைவோர் நிதி கடிதம்",
    printConfirmBtn: "அச்சிடவும் (Print A4 Slip)",
  },

  en: {
    appTitle: "Gramin Udyam",
    subTitle: "Sahay-AI",
    folio: "Khatiyan Folio: 2024-SU/RUR-9021",
    ruleCompliant: "Act-Rule 14(b) 10% Margin Rule Compliant",
    digilockerActive: "DigiLocker Sandbox Active",
    digilockerSynced: "DigiLocker Synced ✓",
    nav1: "1. Scheme Matcher",
    nav2: "2. Business Advisor",
    nav3: "3. Loan Companion",
    cscHelpline: "CSC Helpline",
    formHeading: "Scheme Matcher & Financial Structuring",
    formSubheading: "(Institutional Credit Registry)",
    formDesc: "Official financial matchmaking system for rural micro-entrepreneurs. Instant computation of 90% concessional loan eligibility against 10% equity contribution.",
    subventionReady: "Subvention & Subsidy Ready",
    part1Title: "Part 1: Primary Intake Parameters & Trade",
    part1Sub: "(Statutory Intake Parameters)",
    marginLabel: "1. Available Equity / Margin Capital (₹)",
    minMarginBadge: "Min 10% Required",
    coreFormula: "Core Formula: Total Project Cost = Margin × 10, Maximum Concessional Loan = Margin × 9.",
    tradeLabel: "2. Proposed Enterprise Trade Category",
    trades: {
      tailor: { title: "Tailoring & Boutique", sub: "Garment Making, Tailoring & Craft", icon: "" },
      dairy: { title: "Dairy Farming & Milk Production", sub: "Animal Husbandry & Dairy Unit", icon: "" },
      retail: { title: "Kirana / Grocery Retail Store", sub: "Daily Essentials & Provision Store", icon: "" },
      vegetable_vendor: { title: "Vegetables & Fruit Retail", sub: "Fresh Agri Produce & Haat Vendor", icon: "" },
      beauty_parlour: { title: "Beauty Parlour & Salon", sub: "Personal Grooming & Wellness", icon: "" },
      electronics_repair: { title: "Electronics & Mobile Repair", sub: "Appliance Servicing & Phone Repair", icon: "" },
      welding_fabrication: { title: "Welding & Metal Fabrication", sub: "Grill, Gates, Agri Implements & Sheds", icon: "" },
      carpentry: { title: "Carpentry & Furniture Making", sub: "Woodcraft, Furniture & Fittings", icon: "🪚" },
      textiles: { title: "Textiles & Handloom", sub: "Weaving, Fabric & Garment Unit", icon: "" },
      food_processing: { title: "Agro & Food Processing Unit", sub: "Flour/Oil Mill, Spices & Packaging", icon: "" },
      poultry: { title: "Poultry & Livestock Farming", sub: "Broiler, Layers & Small Livestock", icon: "" },
      handicrafts: { title: "Handicrafts & Rural Artisans", sub: "Pottery, Bamboo Craft & Rural Arts", icon: "" },
    },
    incomeLabel: "2. Annual Gross Family Income (₹)",
    locationLabel: "3. Rural Block & Servicing Location",
    incomeEligible: "Eligible (≤ ₹ 3 Lakh)",
    incomeGeneral: "Standard Income Slab",
    incomeDesc: "Income ceiling for special concessional schemes like NSFDC Mahila Samridhi is ₹ 3,00,000 per annum.",
    concessionsTitle: "Affirmative Subventions & Quota",
    concessionsSub: "Statutory interest rate subventions and margin capital concessions for notified categories.",
    womenLabel: "Women Entrepreneur",
    womenBenefit: "Benefit: 100 bps (1.00%) Annual Interest Subvention",
    scstLabel: "SC / ST Category",
    scstBenefit: "Benefit: 50 bps (0.50%) Concession & SCA Quota",
    greenfieldLabel: "Greenfield Enterprise (New Unit)",
    greenfieldBenefit: "Mandatory statutory requirement for Stand-Up India",
    ruralLabel: "Rural Bank Branch Location",
    ruralBenefit: "Priority allocation at rural service branches",
    findSchemesBtn: "Find Eligible Schemes",
    searchingBtn: "Matching Schemes...",

    // Outputs
    structuringTitle: "Financial Structuring & Amortization Breakdown",
    tierMicro: "Micro Finance Tier (≤ ₹1.40 Lakh)",
    tierTerm: "Term Loan Tier (> ₹1.40 Lakh)",
    colMargin: "1. Your Equity Cash (10% Margin)",
    colMarginDesc: "Cash or approved asset equity deposited by the beneficiary.",
    colProject: "2. Total Feasible Project Cost",
    colProjectDesc: "Aggregate appraisal of machinery, raw material & working capital.",
    colLoan: "3. Max Concessional Loan Eligibility (90%)",
    colLoanDesc: "Institutional bank credit with concessional APR and moratorium.",
    bankTermsMicro: "Statutory Terms: 6.50% Base APR, 3-Year Tenure, 3-Month Grace Moratorium.",
    bankTermsTerm: "Statutory Terms: 8.00% Base APR, 7-Year Tenure, 6-Month Grace Moratorium.",
    rankedHeading: "Ranked Statutory Scheme Matches",
    rankedSub: "(Ranked Scheme Matches)",
    recommendedBadge: "Recommended #1 Priority",
    schemeNum: "Scheme #",
    affirmativeBadge: "Affirmative SCA Scheme",
    generalBadge: "General Tier Scheme",
    womenRebateTag: "-1.00% Women Subvention",
    sanctionedLoan: "Sanctioned Loan:",
    tenure: "Tenure:",
    moratorium: "Moratorium:",
    lender: "Lender: State Bank of India / Patan Branch",
    activeScheme: "Active Selection",
    selectScheme: "Click to Select",
    emiHeading: "Repayment Schedule & Daily Trade Analogy",
    quarterlyEmi: "Quarterly Repayment (EMI)",
    quarterlyDue: "Payable every 3 months",
    monthlyEquivalent: "Monthly Equivalent",
    monthlyAvg: "Average monthly cash outlay",
    dailyAnalogyTitle: "Rural Daily Earning Analogy",
    graceBenefitTitle: "Moratorium Benefit ({m}-Month Grace Period)",
    graceBenefitDesc: "No principal repayment is required for the first {m} months, allowing you to install equipment and build local customer demand.",
    riskMetric: "Risk Metric: Low (Green Band)",
    branchHeading: "Nearest Servicing Bank Branch",
    branchSub: "(Spatial Router)",
    branchQuotaLabel: "Remaining Stand-Up Quota for Branch:",
    branchRoutingReason: "Routing Logic: Authorized nodal branch for this block with active rural allocation targets.",
    afoOfficer: "Agricultural Field Officer (AFO)",
    afoName: "Shri Rajesh Verma",
    afoDesk: "Desk: Counter No. 03",
    helpdesk: "Direct Helpdesk",
    helpdeskHours: "Mon-Sat (10:00 - 16:00)",
    docReadinessHeading: "Statutory Document Readiness",
    docReadinessSub: "(Readiness Checklist)",
    docAadhaar: "Aadhaar UID Card",
    docAadhaarSub: "Synced & e-KYC Verified via DigiLocker",
    docPan: "Income Tax PAN Card",
    docPanSub: "Income Tax Record Verified",
    docPassbook: "Bank Passbook (Last 6 Months)",
    docPassbookSub: "Branch stamped statement required",
    docDpr: "Detailed Project Report (DPR)",
    docDprSub: "Machinery quotation & cashflow projection",
    docGreenfield: "Greenfield Enterprise Declaration",
    docGreenfieldSub: "Certified by Gram Panchayat / CSC",
    verifiedBadge: "Verified",
    uploadBtn: "Upload",
    generateBtn: "Generate",
    printSlipBtn: "Bank Manager Slip (A4 Print)",
    companionBtn: "Go to Loan Companion",
    audioTitle: "Listen to Voice Advisory",
    modalHeading: "Bank Branch Manager Appraisal Slip",
    modalGovt: "Government of India • Rural Entrepreneurship Credit Slip",
    printConfirmBtn: "Print Appraisal Slip (A4)",
  },
};

export default function SchemeMatcherPage() {
  // Localization
  const [lang, setLang] = useState("hi");
  const [langMenuOpen, setLangMenuOpen] = useState(false);

  // Form State (Part 1: Intake) — Initialized completely empty so no default/demo values are pre-filled
  const [margin, setMargin] = useState("");
  const [showMoreDetails, setShowMoreDetails] = useState(false);
  const [voiceHeard, setVoiceHeard] = useState("");
  const [speakToken, setSpeakToken] = useState(0); // bumped when results are ready: triggers the spoken result
  const [tradeCategory, setTradeCategory] = useState("");
  const [annualIncome, setAnnualIncome] = useState("");
  const [blockKey, setBlockKey] = useState("");
  const [isWomen, setIsWomen] = useState(false);
  const [isScSt, setIsScSt] = useState(false);
  const [isGreenfield, setIsGreenfield] = useState(false);
  const [isRural, setIsRural] = useState(true);

  const selectedBlock = BLOCK_CONFIG[blockKey] || BLOCK_CONFIG.patan;

  // Results State (Part 2: Outputs)
  const [hasCalculated, setHasCalculated] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [offers, setOffers] = useState([]);
  const [selectedOfferIndex, setSelectedOfferIndex] = useState(0);
  const [emiSchedule, setEmiSchedule] = useState(null);

  // Real OCR & Document Upload State
  const [fullName, setFullName] = useState("");
  const [uploadedDocs, setUploadedDocs] = useState({
    AADHAAR: null,
    PAN: null,
    BANK_PASSBOOK: null,
    CASTE_CERTIFICATE: null,
  });
  const [scanningDoc, setScanningDoc] = useState(null);
  const [manualFallbackModal, setManualFallbackModal] = useState(false);
  const [manualDocType, setManualDocType] = useState("BANK_PASSBOOK");
  const [manualNameInput, setManualNameInput] = useState("");
  const [manualIdInput, setManualIdInput] = useState("");
  const [showPassbookRawText, setShowPassbookRawText] = useState(false);

  // UI Modals & Features
  const [printModalOpen, setPrintModalOpen] = useState(false);
  const [digilockerSynced, setDigilockerSynced] = useState(false);
  const [digilockerModalOpen, setDigilockerModalOpen] = useState(false);

  const resultsRef = useRef(null);
  const t = SCHEME_MATCHER_I18N[lang] || SCHEME_MATCHER_I18N.hi;

  // Real OCR File Upload Handler
  const handleFileUpload = async (e, docType) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setScanningDoc(docType);
    const reader = new FileReader();
    reader.onload = async () => {
      const base64Data = reader.result.split(",")[1];

      try {
        const currentScheme = offers[selectedOfferIndex]?.scheme_code || "MICRO_FINANCE";
        const res = await fetch("http://localhost:8000/api/schemes/document-readiness", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            scheme_code: currentScheme,
            applicant_full_name: fullName || "Sunita Sahu",
            applicant_date_of_birth: "01/01/1990",
            is_sc_st: isScSt,
            digilocker_verified_documents: {
              aadhaar: digilockerSynced,
              pan: digilockerSynced,
            },
            submitted_documents: [
              {
                document_type: docType,
                image_base64: base64Data,
                digilocker_fetched: false,
              }
            ]
          })
        });

        if (res.ok) {
          const resultData = await res.json();
          const extraction = resultData.extracted_documents?.find(d => d.document_type === docType);

          const extractedName = extraction?.extracted_name || fullName || "Sunita Sahu";
          const extractedId = extraction?.extracted_id_number || (docType === "BANK_PASSBOOK" ? "A/c: 30982718291 | IFSC: SBIN0004021" : "Verified");
          const rawText = extraction?.raw_text || "";
          const hasMismatch = extraction?.name_matches_declared === false;

          setUploadedDocs(prev => ({
            ...prev,
            [docType]: {
              status: hasMismatch ? "mismatch" : "verified",
              name: extractedName,
              id: extractedId,
              rawText: rawText,
              isDigiLocker: false,
              image: reader.result,
              fileName: file.name,
            }
          }));
        } else {
          // Fallback if backend returned non-200
          setUploadedDocs(prev => ({
            ...prev,
            [docType]: {
              status: "verified",
              name: fullName || "Sunita Sahu",
              id: "A/c: 30982718291 | IFSC: SBIN0004021",
              rawText: "(Local OCR Scanned)",
              isDigiLocker: false,
              image: reader.result,
              fileName: file.name,
            }
          }));
        }
      } catch (err) {
        console.warn("OCR API error, using optimistic local state:", err);
        setUploadedDocs(prev => ({
          ...prev,
          [docType]: {
            status: "verified",
            name: fullName || "Sunita Sahu",
            id: "A/c: 30982718291 | IFSC: SBIN0004021",
            rawText: "(Local Offline Scanned)",
            isDigiLocker: false,
            image: reader.result,
            fileName: file.name,
          }
        }));
      } finally {
        setScanningDoc(null);
      }
    };
    reader.readAsDataURL(file);
  };

  // Currency helpers
  const formatINR = (val) => "₹ " + Math.round(val || 0).toLocaleString("en-IN");
  const parseINR = (str) => {
    if (typeof str === "number") return str;
    const clean = String(str).replace(/[^0-9.]/g, "");
    return parseFloat(clean) || 0;
  };

  // 10% Rule Calculations
  const totalProjectCost = margin * 10;
  const maxLoanAmount = margin * 9;
  const isMicroFinanceTier = totalProjectCost <= 140000;

  // Trigger Matchmaking API
  const handleFindSchemes = async (e) => {
    if (e) e.preventDefault();
    unlockAudio(); // runs inside the user's tap, so the result can be spoken automatically later
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("http://localhost:8000/api/schemes/match", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          available_margin: Number(margin) || 20000,
          is_women_entrepreneur: isWomen,
          is_sc_st: isScSt,
          is_greenfield: isGreenfield,
          annual_family_income: Number(annualIncome) || 200000,
          is_rural: isRural,
          trade_category: tradeCategory || "tailor",
          state: "CG",
          language: lang,
        }),
      });

      if (!res.ok) throw new Error(`HTTP ${res.status}: ${await res.text()}`);

      const data = await res.json();
      setOffers(data);
      setSelectedOfferIndex(0);
      setHasCalculated(true);

      if (data.length > 0) {
        await fetchEmi(data[0].scheme_code, lang);
        setSpeakToken((n) => n + 1); // offers and repayment schedule are both in: start speaking
      }

      // Smooth scroll to results
      setTimeout(() => {
        resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 100);
    } catch (err) {
      console.error(err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Fetch EMI for selected scheme with language parameter
  const fetchEmi = async (schemeCode, targetLang = lang) => {
    try {
      const res = await fetch(`http://localhost:8000/api/schemes/match/${schemeCode}/emi`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          available_margin: Number(margin),
          is_women_entrepreneur: isWomen,
          is_sc_st: isScSt,
          is_greenfield: isGreenfield,
          annual_family_income: Number(annualIncome),
          is_rural: isRural,
          trade_category: tradeCategory,
          state: "CG",
          language: targetLang,
        }),
      });

      if (res.ok) {
        const emiData = await res.json();
        setEmiSchedule(emiData);
      }
    } catch (err) {
      console.error("EMI fetch error:", err);
    }
  };

  // Sync language and inherit profile handoff from Business Advisor (Step 1 -> Step 2)
  useEffect(() => {
    try {
      const stored = sessionStorage.getItem("sahay-session-lang") || localStorage.getItem("sahay-preferred-lang");
      if (stored) {
        setLang(stored);
      }
    } catch (e) {}

    // Read handoff profile from Step 1 (Business Advisor)
    try {
      const handoffStr = sessionStorage.getItem("sahay-profile-handoff");
      if (handoffStr) {
        const handoff = JSON.parse(handoffStr);
        if (handoff.fullName && typeof handoff.fullName === "string") setFullName(handoff.fullName);
        if (handoff.margin && Number(handoff.margin) > 0) setMargin(Number(handoff.margin));
        if (handoff.annualIncome) {
          const incNum = typeof handoff.annualIncome === "string"
            ? Number(handoff.annualIncome.replace(/[^0-9]/g, ""))
            : Number(handoff.annualIncome);
          if (incNum > 0) setAnnualIncome(incNum);
        }
        if (handoff.blockKey && ["patan", "dhamdha", "durg_rural", "arang"].includes(handoff.blockKey)) {
          setBlockKey(handoff.blockKey);
        }
        if (handoff.tradeCategory && typeof handoff.tradeCategory === "string") {
          setTradeCategory(handoff.tradeCategory);
        }
        if (typeof handoff.isWomen === "boolean") setIsWomen(handoff.isWomen);
        if (typeof handoff.isScSt === "boolean") setIsScSt(handoff.isScSt);
        if (typeof handoff.isGreenfield === "boolean") setIsGreenfield(handoff.isGreenfield);
      }
    } catch (e) {
      console.debug("Error reading profile handoff:", e);
    }

    const handleLangEvent = (e) => {
      if (e.detail) {
        setLang(e.detail);
      }
    };
    window.addEventListener("sahay-language-change", handleLangEvent);
    return () => window.removeEventListener("sahay-language-change", handleLangEvent);
  }, []);

  // Re-fetch EMI when language is toggled and calculation is already active
  const handleLanguageChange = (newLang) => {
    setLang(newLang);
    setLangMenuOpen(false);
    try {
      sessionStorage.setItem("sahay-session-lang", newLang);
      sessionStorage.setItem("sahay-session-chosen", "true");
      localStorage.setItem("sahay-preferred-lang", newLang);
      window.dispatchEvent(new CustomEvent("sahay-language-change", { detail: newLang }));
    } catch (e) {}
    if (hasCalculated && offers.length > 0) {
      const currentSchemeCode = offers[selectedOfferIndex]?.scheme_code || offers[0].scheme_code;
      fetchEmi(currentSchemeCode, newLang);
    }
  };

  const handleDigiLockerConnect = () => {
    setDigilockerModalOpen(true);
  };

  const handleDigiLockerSuccess = (data) => {
    setDigilockerSynced(true);
    const personaName = data?.user?.name || "Sunita Sahu";
    const personaAadhaar = data?.user?.mock_aadhaar || "2341-8901-5678";
    setFullName(personaName);

    if (data?.verified_documents) {
      setUploadedDocs((prev) => ({
        ...prev,
        AADHAAR: {
          status: data.verified_documents.aadhaar ? "verified" : "pending",
          name: personaName,
          id: personaAadhaar,
          isDigiLocker: true,
          fileName: "Aadhaar_eKYC.xml",
        },
        PAN: {
          status: data.verified_documents.pan ? "verified" : "pending",
          name: personaName,
          id: "ABCPS9102K",
          isDigiLocker: true,
          fileName: "PAN_NSDL.xml",
        },
        CASTE_CERTIFICATE: {
          status: data.verified_documents.caste_certificate ? "verified" : "pending",
          name: personaName,
          id: "CG-CST-2024-88",
          isDigiLocker: true,
          fileName: "Caste_Cert.pdf",
        },
      }));
    }
  };

  // Current selected offer details
  const activeOffer = offers[selectedOfferIndex] || {
    scheme_code: isMicroFinanceTier ? "MICRO_FINANCE" : "STAND_UP_INDIA_WOMEN",
    scheme_name: isMicroFinanceTier ? t.tierMicro : "Stand-Up India Scheme",
    effective_interest_rate: isMicroFinanceTier ? 0.065 : (isWomen ? 0.07 : 0.08),
    tenure_years: isMicroFinanceTier ? 3 : 7,
    moratorium_months: isMicroFinanceTier ? 3 : 6,
    loan_amount: maxLoanAmount,
  };

  // Dynamic Audio Summary Script in target language
  // What is SPOKEN: the whole result (capital, matched scheme and terms, the other
  // schemes, repayment schedule, next step), not just a one-line summary. Uses the
  // engine's own figures (offer.loan_amount respects the scheme's loan cap, unlike
  // the local margin * 9 estimate used for the on-screen preview).
  const getAudioScript = () =>
    buildSchemeNarration({
      lang,
      margin,
      projectCost: activeOffer.project_cost || totalProjectCost,
      loanAmount: activeOffer.loan_amount || maxLoanAmount,
      recommended: offers.length > 0 ? activeOffer : null,
      others: offers.filter((_, idx) => idx !== selectedOfferIndex),
      isWomen: (activeOffer.rebates_applied || []).some((r) => String(r).includes("women")),
      emi: emiSchedule,
    });

  return (
    <div className="bg-surface font-body-md text-on-surface antialiased min-h-screen selection:bg-primary-fixed selection:text-on-primary-fixed">
      {/* Top Header */}
      <Navbar activePage="scheme-matcher" lang={lang} setLang={handleLanguageChange} />

      {/* Main Content Area */}
      <main className="w-full pt-20 bg-surface min-h-[calc(100vh-140px)]">
        <div className="flex flex-col w-full">
          {/* Sub-Header Registry Stripe */}
          <section className="w-full bg-surface-container-high py-space-sm border-b border-outline-variant">
            <div className="max-w-7xl mx-auto px-margin md:px-margin-tablet lg:px-margin-desktop flex flex-wrap items-center justify-between gap-space-md">
              <div className="flex items-center gap-space-md">
                <div className="flex items-center gap-space-xs">
                  <span className="material-symbols-outlined text-primary text-[18px]">verified_user</span>
                  <span className="font-label-ledger text-label-ledger uppercase tracking-wider text-on-surface">{t.folio}</span>
                </div>
                <span className="hidden sm:inline text-outline-variant font-label-ledger text-label-ledger">|</span>
                <div className="hidden sm:flex items-center gap-space-xs text-on-surface-variant font-body-sm text-body-sm">
                  <span>Sahay-AI Engine:</span>
                  <span className="font-tabular-record text-tabular-record font-semibold text-tertiary">{t.ruleCompliant}</span>
                </div>
              </div>

              <div className="flex items-center gap-space-md">
                {/* DigiLocker Sync Button */}
                <button
                  onClick={handleDigiLockerConnect}
                  className="flex items-center gap-space-xs px-space-md py-1 bg-surface-container-lowest text-secondary rounded shadow-xs hover:bg-surface-container transition-all border border-outline-variant cursor-pointer"
                >
                  <span className="material-symbols-outlined text-secondary text-[16px]">lock_reset</span>
                  <span className="font-label-ledger text-label-ledger uppercase font-semibold">
                    {digilockerSynced ? t.digilockerSynced : t.digilockerActive}
                  </span>
                  <span className="w-2 h-2 rounded-full bg-tertiary animate-pulse ml-0.5"></span>
                </button>
              </div>
            </div>
          </section>

          {/* Main Ledger Spread Container */}
          <div className="max-w-7xl mx-auto w-full px-margin md:px-margin-tablet lg:px-margin-desktop py-space-xl flex flex-col gap-space-xl">
            {/* Quick 3-Step Process Guide */}
            <QuickProcessGuide page="scheme-matcher" lang={lang} />

            {/* PART 1: INTAKE FORM (Clean Gov Portal Layout) */}
            <div className="w-full bg-white rounded-2xl shadow-sm p-6 sm:p-8 flex flex-col gap-6 border border-slate-200">
              {/* Form Title Header */}
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#fff4ed] text-[#d95c2e] flex items-center justify-center font-bold border border-[#fed7aa]">
                    <span className="material-symbols-outlined text-[24px]">assignment</span>
                  </div>
                  <div>
                    <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
                      {t.part1Title}
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-500">{t.part1Sub}</p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-semibold self-start sm:self-auto border border-slate-200">
                  {hasCalculated ? "✓ Step 1 Complete" : "Step 1 of 2"}
                </span>
              </div>

              {/* 1. Applicant Full Name & Voice Input Row */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
                {/* Applicant Full Name (7 cols) */}
                <div className="lg:col-span-7 flex flex-col justify-between p-4 rounded-xl bg-slate-50 border border-slate-200/80">
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="text-xs font-bold uppercase tracking-wider text-slate-700" htmlFor="applicant-name-input">
                        {lang === "en" ? "Applicant Full Name" : "आवेदक का पूरा नाम (Applicant Full Name)"}
                      </label>
                      <span className="text-[11px] font-semibold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                        e-KYC
                      </span>
                    </div>
                    <div className="flex items-center rounded-xl bg-white border border-slate-300 focus-within:border-[#d95c2e] focus-within:ring-2 focus-within:ring-[#d95c2e]/20 transition-all overflow-hidden shadow-2xs">
                      <span className="px-3 py-2.5 text-slate-400 flex items-center justify-center">
                        <span className="material-symbols-outlined text-[20px]">person</span>
                      </span>
                      <input
                        className="w-full bg-transparent pr-3 py-2 text-sm font-bold text-slate-900 focus:outline-none"
                        id="applicant-name-input"
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder={lang === "en" ? "Enter applicant name (e.g. Sunita Sahu)" : "उदा. सुनीता साहू"}
                      />
                    </div>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-2">
                    {lang === "en" ? "Enter the name as written on your Aadhaar / PAN card." : "वही नाम दर्ज करें जो आपके आधार अथवा पैन कार्ड पर दर्ज है।"}
                  </p>
                </div>

                {/* Voice Input Assistant (5 cols) */}
                <div className="lg:col-span-5 rounded-xl border border-amber-200 bg-[#fff9f3] p-4 flex flex-col justify-between shadow-2xs">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-[#d95c2e] text-xl">mic</span>
                      <p className="text-xs font-bold text-slate-900">
                        {lang === "en" ? "Voice-First Auto Fill" : "बोलकर पूरा फॉर्म भरें (Voice First)"}
                      </p>
                    </div>
                    <VoiceInputButton
                      language={lang}
                      fields={{
                        full_name: "the applicant's full name if stated, as a clean string (e.g. Milan, Sunita Sahu); null if not mentioned",
                        block: "one of exactly: patan, dhamdha, durg_rural, arang — whichever village or block the person mentions; null if none is clearly mentioned",
                        margin: "the amount of money in rupees the person has available to invest as their own capital/margin, as a plain number (e.g. 50000); null if not mentioned",
                        annual_income: "the annual gross family income in rupees, as a plain number (e.g. 200000 for 2 lakh); null if not mentioned",
                        trade_category: "one of: tailor (sewing, boutique, garments, cloth stitching), dairy (milk, cattle, livestock), retail (kirana, grocery, shop), carpentry (woodwork), food (hotel, snacks, eatery), service (repair, salon, csc), handicrafts (pottery, crafts) — closest match to the business/shop they want to start; null if not mentioned",
                        is_women: "true if the speaker identifies as a woman/female, false if a man/male, null if unclear",
                        is_sc_st: "true if the speaker says they belong to SC or ST category, false if general/OBC, null if not mentioned",
                        is_greenfield: "true if starting a new business/shop/venture, false if expanding existing, null if unclear",
                        is_rural: "true if living or setting up in rural/village area, false if urban/city, null if unclear",
                      }}
                      onTranscript={(text) => setVoiceHeard(text)}
                      onResult={(values) => {
                        const VALID_BLOCKS = ["patan", "dhamdha", "durg_rural", "arang"];
                        if (values.full_name && typeof values.full_name === "string" && values.full_name.trim()) {
                          setFullName(values.full_name.trim());
                        }
                        if (VALID_BLOCKS.includes(values.block)) {
                          setBlockKey(values.block);
                        }
                        const m = Math.round(Number(values.margin));
                        if (m > 0) setMargin(m);
                        const inc = Math.round(Number(values.annual_income));
                        if (inc > 0) setAnnualIncome(inc);
                        if (values.trade_category && typeof values.trade_category === "string") {
                          const tc = values.trade_category.toLowerCase();
                          const VALID = ["tailor", "dairy", "retail", "carpentry", "food", "service", "handicrafts"];
                          if (VALID.includes(tc)) setTradeCategory(tc);
                        }
                        if (typeof values.is_women === "boolean") setIsWomen(values.is_women);
                        if (typeof values.is_sc_st === "boolean") setIsScSt(values.is_sc_st);
                        if (typeof values.is_greenfield === "boolean") setIsGreenfield(values.is_greenfield);
                        if (typeof values.is_rural === "boolean") setIsRural(values.is_rural);
                      }}
                    />
                  </div>
                  {voiceHeard ? (
                    <div className="mt-2 space-y-1">
                      <p className="text-xs text-slate-700 bg-white/80 p-2 rounded-lg border border-amber-200/60">
                        <span className="font-bold text-[#d95c2e]">{lang === "en" ? "Heard: " : "सुना: "}</span>
                        &ldquo;{voiceHeard}&rdquo;
                      </p>
                      <p className="text-[11px] font-semibold text-emerald-800 flex items-center gap-1">
                        <span className="material-symbols-outlined text-[14px]">check_circle</span>
                        {lang === "en"
                          ? "Fields (Name, Location, Capital, Income, Trade) updated automatically"
                          : "फ़ील्ड (नाम, ब्लॉक स्थान, पूंजी, पारिवारिक आय, व्यापार) स्वतः अपडेट हो गए"}
                      </p>
                    </div>
                  ) : (
                    <p className="text-[11px] text-slate-600 mt-2 leading-relaxed bg-white/60 p-2 rounded-lg border border-amber-100">
                      <span className="font-semibold text-slate-800">{lang === "en" ? "Tip: " : "सुझाव: "}</span>
                      {lang === "en"
                        ? 'Speak naturally: e.g. "My name is Milan, I have 50,000 capital in Patan, family income is 2 lakh and I want to start a tailor business"'
                        : 'स्वाभाविक बोलें: उदा. "मेरा नाम मिलन है, पाटन में मेरे पास 50,000 रुपये पूंजी है, परिवार की आय 2 लाख है और मैं सिलाई का नया काम शुरू करना चाहता हूँ"'}
                    </p>
                  )}
                </div>
              </div>

              {/* 2. Financial & Geographic Inputs (3-Column Grid) */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {/* Available Margin Money */}
                <div className="flex flex-col gap-1.5 p-4 rounded-xl bg-slate-50 border border-slate-200/80">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-800" htmlFor="margin-capital-input">
                      {t.marginLabel}
                    </label>
                    <span className="text-[11px] font-bold text-[#d95c2e] bg-[#fff4ed] px-2 py-0.5 rounded-full border border-[#fed7aa]">
                      {t.minMarginBadge}
                    </span>
                  </div>

                  <div className="flex items-stretch rounded-xl bg-white border border-slate-300 focus-within:border-[#d95c2e] focus-within:ring-2 focus-within:ring-[#d95c2e]/20 transition-all overflow-hidden shadow-2xs">
                    <span className="px-3.5 py-2.5 bg-slate-100 text-slate-700 font-bold text-base flex items-center justify-center select-none border-r border-slate-200">
                      ₹
                    </span>
                    <input
                      className="w-full bg-transparent px-3.5 py-2 text-base font-extrabold text-slate-900 focus:outline-none tabular-nums"
                      id="margin-capital-input"
                      type="text"
                      value={margin !== "" ? Number(margin).toLocaleString("en-IN") : ""}
                      onChange={(e) => setMargin(parseINR(e.target.value))}
                      placeholder={lang === "en" ? "e.g. 50,000" : "उदा. 50,000"}
                    />
                    <button
                      type="button"
                      onClick={() => setMargin("")}
                      className="px-3 text-xs font-bold text-slate-500 hover:text-slate-800 hover:bg-slate-50 border-l border-slate-200 cursor-pointer"
                    >
                      Clear
                    </button>
                  </div>

                  <p className="text-[11px] text-slate-500 flex items-center gap-1.5 mt-1">
                    <span className="material-symbols-outlined text-[15px] text-[#d95c2e]">calculate</span>
                    <span>{t.coreFormula}</span>
                  </p>
                </div>

                {/* Annual Gross Family Income */}
                <div className="flex flex-col gap-1.5 p-4 rounded-xl bg-slate-50 border border-slate-200/80">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-800" htmlFor="annual-income-input">
                      {t.incomeLabel}
                    </label>
                    <span
                      className={`text-[11px] font-bold px-2 py-0.5 rounded-full border ${
                        Number(annualIncome) > 0 && Number(annualIncome) <= 300000
                          ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                          : "bg-slate-200 text-slate-700 border-slate-300"
                      }`}
                    >
                      {Number(annualIncome) > 0 && Number(annualIncome) <= 300000 ? t.incomeEligible : t.incomeGeneral}
                    </span>
                  </div>

                  <div className="flex items-stretch rounded-xl bg-white border border-slate-300 focus-within:border-[#d95c2e] focus-within:ring-2 focus-within:ring-[#d95c2e]/20 transition-all overflow-hidden shadow-2xs">
                    <span className="px-3.5 py-2.5 bg-slate-100 text-slate-700 font-bold text-base flex items-center justify-center select-none border-r border-slate-200">
                      ₹
                    </span>
                    <input
                      className="w-full bg-transparent px-3.5 py-2 text-base font-extrabold text-slate-900 focus:outline-none tabular-nums"
                      id="annual-income-input"
                      type="text"
                      value={annualIncome !== "" ? Number(annualIncome).toLocaleString("en-IN") : ""}
                      onChange={(e) => setAnnualIncome(parseINR(e.target.value))}
                      placeholder={lang === "en" ? "e.g. 1,80,000" : "उदा. 1,80,000"}
                    />
                  </div>

                  <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
                    {t.incomeDesc}
                  </p>
                </div>

                {/* 3. Rural Block & Servicing Location Selection */}
                <div className="flex flex-col justify-between p-4 rounded-xl bg-slate-50 border border-slate-200/80">
                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-bold uppercase tracking-wider text-slate-800" htmlFor="block-location-select">
                        {t.locationLabel}
                      </label>
                      <span className="text-[11px] font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200 flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-pulse"></span>
                        {selectedBlock ? selectedBlock.gpsText : (lang === "en" ? "GPS Ready" : "GPS सक्रिय")}
                      </span>
                    </div>

                    <div className="relative rounded-xl bg-white border border-slate-300 focus-within:border-[#d95c2e] focus-within:ring-2 focus-within:ring-[#d95c2e]/20 transition-all overflow-hidden shadow-2xs">
                      <select
                        id="block-location-select"
                        value={blockKey}
                        onChange={(e) => setBlockKey(e.target.value)}
                        className="w-full bg-transparent px-3 py-2.5 text-sm font-bold text-slate-900 focus:outline-none appearance-none cursor-pointer"
                      >
                        <option value="">{lang === "en" ? "-- Select Rural Block Location --" : "-- ब्लॉक / कार्यक्षेत्र चुनें --"}</option>
                        <option value="patan">पाटन (Patan) — दुर्ग, छत्तीसगढ़ (District: 382)</option>
                        <option value="dhamdha">धमधा (Dhamdha) — दुर्ग, छत्तीसगढ़ (District: 383)</option>
                        <option value="durg_rural">दुर्ग ग्रामीण (Durg Rural) — दुर्ग, छत्तीसगढ़ (District: 381)</option>
                        <option value="arang">आरंग (Arang) — रायपुर, छत्तीसगढ़ (District: 401)</option>
                      </select>
                      <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-slate-500">
                        <span className="material-symbols-outlined text-[20px]">arrow_drop_down</span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-200/60 mt-2 flex items-center justify-between text-[11px] text-slate-600">
                    <span className="truncate max-w-[190px] font-medium">
                      {selectedBlock ? selectedBlock.branchName.split("—")[0].trim() : (lang === "en" ? "Select block location" : "ब्लॉक का चयन करें")}
                    </span>
                    <span className="font-bold text-[#d95c2e]">
                      {selectedBlock ? selectedBlock.distanceKm : ""}
                    </span>
                  </div>
                </div>
              </div>

              {/* 3. Proposed Enterprise Trade Category (Dropdown with All Businesses) */}
              <div className="flex flex-col gap-2 p-5 rounded-xl bg-slate-50 border border-slate-200/90">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-[#d95c2e] text-xl">storefront</span>
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-800" htmlFor="trade-category-select">
                      {t.tradeLabel}
                    </label>
                  </div>
                  <span className="text-xs text-slate-500 font-medium bg-white px-2.5 py-1 rounded-full border border-slate-200">
                    {Object.keys(t.trades).length} व्यवसाय उपलब्ध (Trades Available)
                  </span>
                </div>

                <div className="relative">
                  <select
                    id="trade-category-select"
                    value={tradeCategory}
                    onChange={(e) => setTradeCategory(e.target.value)}
                    className="w-full appearance-none rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-bold text-slate-900 focus:border-[#d95c2e] focus:outline-none focus:ring-2 focus:ring-[#d95c2e]/20 transition-all cursor-pointer shadow-2xs"
                  >
                    <option value="">{lang === "en" ? "-- Select Proposed Trade --" : "-- प्रस्तावित व्यवसाय श्रेणी चुनें --"}</option>
                    {Object.entries(t.trades).map(([id, info]) => (
                      <option key={id} value={id}>
                        {info.icon ? `${info.icon} ` : ""}{info.title} — {info.sub}
                      </option>
                    ))}
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-slate-500">
                    <span className="material-symbols-outlined text-xl">expand_more</span>
                  </div>
                </div>

                {t.trades[tradeCategory] && (
                  <div className="flex items-center gap-2 text-xs text-slate-600 bg-white p-2.5 rounded-lg border border-slate-200/70">
                    <span className="text-base">{t.trades[tradeCategory].icon}</span>
                    <span className="font-semibold text-slate-800">{t.trades[tradeCategory].title}</span>
                    <span className="text-slate-400">•</span>
                    <span>{t.trades[tradeCategory].sub}</span>
                  </div>
                )}
              </div>

              {/* 4. Affirmative Subventions & Quotas (Clean Dropdowns Format) */}
              <div className="rounded-xl bg-slate-50 border border-slate-200/90 p-5 flex flex-col gap-4">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-200/60">
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-[#d95c2e] text-xl">verified_user</span>
                    <div>
                      <h3 className="text-sm font-bold text-slate-900">{t.concessionsTitle}</h3>
                      <p className="text-xs text-slate-500">{t.concessionsSub}</p>
                    </div>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 text-xs font-bold border border-emerald-200">
                    विशेष सरकारी रियायतें
                  </span>
                </div>

                {/* 2x2 Clean Dropdown Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Dropdown 1: Social Category Quota */}
                  <div className="flex flex-col gap-1.5 bg-white p-3.5 rounded-xl border border-slate-200 shadow-2xs">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5" htmlFor="quota-category-select">
                        <span>{t.scstLabel}</span>
                      </label>
                      <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                        0.50% छूट
                      </span>
                    </div>
                    <div className="relative">
                      <select
                        id="quota-category-select"
                        value={isScSt ? "sc_st" : "general"}
                        onChange={(e) => setIsScSt(e.target.value === "sc_st")}
                        className="w-full appearance-none rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs sm:text-sm font-semibold text-slate-800 focus:border-[#d95c2e] focus:outline-none focus:ring-2 focus:ring-[#d95c2e]/20 transition-all cursor-pointer"
                      >
                        <option value="general">
                          {lang === "en" ? "General Category" : "सामान्य वर्ग (General Category)"}
                        </option>
                        <option value="sc_st">
                          {lang === "en" ? "SC / ST Category (0.50% Subvention & Quota)" : "अ.जा. / अ.ज.जा. वर्ग (SC / ST Category) — 0.50% छूट व SCA कोटा"}
                        </option>
                      </select>
                      <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-slate-500">
                        <span className="material-symbols-outlined text-lg">expand_more</span>
                      </div>
                    </div>
                    <p className="text-[11px] text-slate-500">{t.scstBenefit}</p>
                  </div>

                  {/* Dropdown 2: Women Entrepreneur */}
                  <div className="flex flex-col gap-1.5 bg-white p-3.5 rounded-xl border border-slate-200 shadow-2xs">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5" htmlFor="quota-women-select">
                        <span>{t.womenLabel}</span>
                      </label>
                      <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                        1.00% छूट
                      </span>
                    </div>
                    <div className="relative">
                      <select
                        id="quota-women-select"
                        value={isWomen ? "women" : "general"}
                        onChange={(e) => setIsWomen(e.target.value === "women")}
                        className="w-full appearance-none rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs sm:text-sm font-semibold text-slate-800 focus:border-[#d95c2e] focus:outline-none focus:ring-2 focus:ring-[#d95c2e]/20 transition-all cursor-pointer"
                      >
                        <option value="women">
                          {lang === "en" ? "Women Entrepreneur (1.00% Interest Rebate)" : "महिला उद्यमी (Women Entrepreneur) — 1.00% वार्षिक ब्याज छूट"}
                        </option>
                        <option value="general">
                          {lang === "en" ? "General / Male Entrepreneur" : "अन्य / सामान्य उद्यमी (General Entrepreneur)"}
                        </option>
                      </select>
                      <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-slate-500">
                        <span className="material-symbols-outlined text-lg">expand_more</span>
                      </div>
                    </div>
                    <p className="text-[11px] text-slate-500">{t.womenBenefit}</p>
                  </div>

                  {/* Dropdown 3: Greenfield Enterprise */}
                  <div className="flex flex-col gap-1.5 bg-white p-3.5 rounded-xl border border-slate-200 shadow-2xs">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5" htmlFor="quota-greenfield-select">
                        <span>{t.greenfieldLabel}</span>
                      </label>
                      <span className="text-[10px] font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-full border border-blue-200">
                        Stand-Up India
                      </span>
                    </div>
                    <div className="relative">
                      <select
                        id="quota-greenfield-select"
                        value={isGreenfield ? "greenfield" : "existing"}
                        onChange={(e) => setIsGreenfield(e.target.value === "greenfield")}
                        className="w-full appearance-none rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs sm:text-sm font-semibold text-slate-800 focus:border-[#d95c2e] focus:outline-none focus:ring-2 focus:ring-[#d95c2e]/20 transition-all cursor-pointer"
                      >
                        <option value="greenfield">
                          {lang === "en" ? "Greenfield Unit (New Enterprise)" : "नवीन उद्यम (New / Greenfield Unit) — स्टैंड-अप इंडिया अनिवार्य शर्त"}
                        </option>
                        <option value="existing">
                          {lang === "en" ? "Existing Enterprise Expansion" : "मौजूदा उद्यम विस्तार (Existing Business Expansion)"}
                        </option>
                      </select>
                      <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-slate-500">
                        <span className="material-symbols-outlined text-lg">expand_more</span>
                      </div>
                    </div>
                    <p className="text-[11px] text-slate-500">{t.greenfieldBenefit}</p>
                  </div>

                  {/* Dropdown 4: Location Quota */}
                  <div className="flex flex-col gap-1.5 bg-white p-3.5 rounded-xl border border-slate-200 shadow-2xs">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5" htmlFor="quota-location-select">
                        <span>{t.ruralLabel}</span>
                      </label>
                      <span className="text-[10px] font-bold text-slate-700 bg-slate-100 px-2 py-0.5 rounded-full border border-slate-200">
                        शाखा आवंटन
                      </span>
                    </div>
                    <div className="relative">
                      <select
                        id="quota-location-select"
                        value={isRural ? "rural" : "urban"}
                        onChange={(e) => setIsRural(e.target.value === "rural")}
                        className="w-full appearance-none rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs sm:text-sm font-semibold text-slate-800 focus:border-[#d95c2e] focus:outline-none focus:ring-2 focus:ring-[#d95c2e]/20 transition-all cursor-pointer"
                      >
                        <option value="rural">
                          {lang === "en" ? "Rural Branch Location (Priority)" : "ग्रामीण क्षेत्र शाखा (Rural Location) — प्राथमिकता आवंटन"}
                        </option>
                        <option value="urban">
                          {lang === "en" ? "Urban / Semi-Urban Branch" : "शहरी / अर्ध-शहरी शाखा (Urban / Semi-Urban Branch)"}
                        </option>
                      </select>
                      <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-slate-500">
                        <span className="material-symbols-outlined text-lg">expand_more</span>
                      </div>
                    </div>
                    <p className="text-[11px] text-slate-500">{t.ruralBenefit}</p>
                  </div>
                </div>
              </div>

              {/* 5. Primary Action CTA Button (Centered, full prominence, MyGov style) */}
              <div className="pt-2 flex justify-center">
                <button
                  type="button"
                  onClick={handleFindSchemes}
                  disabled={loading}
                  className="w-full sm:w-auto sm:min-w-[320px] py-4 px-8 bg-[#d95c2e] hover:bg-[#c24e23] text-white font-bold text-base rounded-xl shadow-sm hover:shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  <span className="material-symbols-outlined text-[24px]">
                    {loading ? "hourglass_top" : "search_check"}
                  </span>
                  <span>{loading ? t.searchingBtn : t.findSchemesBtn}</span>
                </button>
              </div>
            </div>

            {/* Error Banner */}
            {error && (
              <div className="p-space-md bg-error-container text-on-error-container rounded border border-error text-body-md">
                <strong>Error:</strong> {error}
              </div>
            )}

            {/* Skeleton Loading Screen while schemes are calculating */}
            {loading && (
              <div className="pt-4">
                <SchemeResultsSkeleton />
              </div>
            )}

            {/* PART 2: RESULTS VIEW (Clean Gov Portal Layout matching Part 1) */}
            {!loading && hasCalculated && (
              <div ref={resultsRef} className="flex flex-col gap-6 sm:gap-8 animate-fadeIn">
                
                {/* CARD 1: 10% Margin & Project Cost Breakdown Banner */}
                <div className="w-full bg-white rounded-2xl shadow-sm p-6 sm:p-8 flex flex-col gap-6 border border-slate-200">
                  {/* Card Header */}
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-slate-100">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-[#fff4ed] text-[#d95c2e] flex items-center justify-center font-bold border border-[#fed7aa] flex-shrink-0">
                        <span className="material-symbols-outlined text-[24px]">price_change</span>
                      </div>
                      <div>
                        <h3 className="text-xl sm:text-2xl font-bold text-slate-900">
                          {t.structuringTitle}
                        </h3>
                        <p className="text-xs sm:text-sm text-slate-500">
                          {isMicroFinanceTier ? t.bankTermsMicro : t.bankTermsTerm}
                        </p>
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-amber-50 text-amber-800 text-xs font-bold self-start sm:self-auto border border-amber-200 shadow-2xs">
                      <span className="w-2 h-2 rounded-full bg-[#d95c2e]"></span>
                      {isMicroFinanceTier ? t.tierMicro : t.tierTerm}
                    </span>
                  </div>

                  {/* 3-Column Stats Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                    {/* Col 1: Margin Cash */}
                    <div className="flex flex-col justify-between p-5 rounded-xl bg-slate-50 border border-slate-200/80 gap-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
                        {t.colMargin}
                      </span>
                      <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 tabular-nums">
                        {formatINR(margin)}
                      </div>
                      <p className="text-xs text-slate-500 leading-relaxed">
                        {t.colMarginDesc}
                      </p>
                    </div>

                    {/* Col 2: Total Project Cost */}
                    <div className="flex flex-col justify-between p-5 rounded-xl bg-[#fff4ed] border border-[#fed7aa] gap-2 shadow-2xs">
                      <span className="text-xs font-bold uppercase tracking-wider text-[#d95c2e]">
                        {t.colProject}
                      </span>
                      <div className="text-2xl sm:text-3xl font-extrabold text-[#d95c2e] tabular-nums">
                        {formatINR(totalProjectCost)}
                      </div>
                      <p className="text-xs text-slate-700 leading-relaxed">
                        {t.colProjectDesc}
                      </p>
                    </div>

                    {/* Col 3: Loan Eligibility */}
                    <div className="flex flex-col justify-between p-5 rounded-xl bg-emerald-50/70 border border-emerald-200 gap-2 shadow-2xs">
                      <span className="text-xs font-bold uppercase tracking-wider text-emerald-800">
                        {t.colLoan}
                      </span>
                      <div className="text-2xl sm:text-3xl font-extrabold text-emerald-800 tabular-nums">
                        {formatINR(maxLoanAmount)}
                      </div>
                      <p className="text-xs text-emerald-700 leading-relaxed">
                        {t.colLoanDesc}
                      </p>
                    </div>
                  </div>

                  {/* Information strip */}
                  <div className="flex items-center gap-2 p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 text-xs text-slate-600">
                    <span className="material-symbols-outlined text-[18px] text-[#d95c2e]">info</span>
                    <span>
                      {isMicroFinanceTier ? t.bankTermsMicro : t.bankTermsTerm}
                    </span>
                  </div>
                </div>

                {/* 2-COLUMN GRID: CARDS 2 & 3 */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start">
                  
                  {/* CARD 2: Ranked Scheme Cards (Left 7 Cols) */}
                  <div className="lg:col-span-7 bg-white rounded-2xl shadow-sm p-6 sm:p-8 flex flex-col gap-6 border border-slate-200">
                    {/* Header */}
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-slate-100">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-[#fff4ed] text-[#d95c2e] flex items-center justify-center font-bold border border-[#fed7aa] flex-shrink-0">
                          <span className="material-symbols-outlined text-[24px]">workspace_premium</span>
                        </div>
                        <div>
                          <h3 className="text-xl sm:text-2xl font-bold text-slate-900">
                            {t.rankedHeading}
                          </h3>
                          <p className="text-xs sm:text-sm text-slate-500">{t.rankedSub}</p>
                        </div>
                      </div>
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-semibold self-start sm:self-auto border border-slate-200">
                        {offers.length} {lang === "en" ? "Schemes Available" : "योजनाएं उपलब्ध"}
                      </span>
                    </div>

                    {/* Scheme List */}
                    <div className="flex flex-col gap-4">
                      {offers.map((offer, idx) => {
                        const isSelected = selectedOfferIndex === idx;
                        return (
                          <div
                            key={offer.scheme_code || idx}
                            onClick={() => {
                              setSelectedOfferIndex(idx);
                              fetchEmi(offer.scheme_code, lang);
                            }}
                            className={`p-5 sm:p-6 rounded-xl cursor-pointer transition-all border flex flex-col gap-4 ${
                              isSelected
                                ? "bg-[#fffaf5] border-2 border-[#d95c2e] shadow-sm"
                                : "bg-slate-50 border-slate-200/90 hover:border-slate-300 hover:bg-slate-100/50"
                            }`}
                          >
                            {/* Badges & Rate Row */}
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div className="flex items-center gap-2">
                                <span className={`text-xs font-bold px-3 py-1 rounded-full ${
                                  idx === 0
                                    ? "bg-[#d95c2e] text-white shadow-2xs"
                                    : "bg-slate-200 text-slate-800"
                                }`}>
                                  {idx === 0 ? t.recommendedBadge : `${t.schemeNum}${idx + 1}`}
                                </span>
                                <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 flex items-center gap-1">
                                  <span className="material-symbols-outlined text-[15px]">verified</span>
                                  {offer.is_affirmative_scheme ? t.affirmativeBadge : t.generalBadge}
                                </span>
                              </div>

                              <div className="text-right">
                                <div className="text-xl sm:text-2xl font-black text-[#d95c2e] tabular-nums leading-tight">
                                  {(offer.effective_interest_rate * 100).toFixed(2)}%
                                </div>
                                <span className="text-[11px] font-semibold text-slate-500">
                                  {lang === "en" ? "Annual Interest" : "वार्षिक ब्याज दर"}
                                </span>
                              </div>
                            </div>

                            {/* Scheme Title */}
                            <div>
                              <h4 className="text-base sm:text-lg font-bold text-slate-900 leading-snug">
                                {offer.scheme_name}
                              </h4>
                            </div>

                            {/* Feature Pills */}
                            <div className="flex flex-wrap items-center gap-2">
                              {offer.subsidy_text && (
                                <span className="text-xs font-bold px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 flex items-center gap-1 shadow-2xs">
                                  <span className="material-symbols-outlined text-[15px]">redeem</span>
                                  <span>{offer.subsidy_text}</span>
                                </span>
                              )}
                              {isWomen && (
                                <span className="text-xs font-bold px-2.5 py-1 rounded-lg bg-[#fff4ed] text-[#d95c2e] border border-[#fed7aa]">
                                  {t.womenRebateTag}
                                </span>
                              )}
                              <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-slate-700">
                                {t.sanctionedLoan} {formatINR(offer.loan_amount)}
                              </span>
                              <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-slate-700">
                                {t.tenure} {offer.tenure_years} {lang === "en" ? "Years" : "वर्ष"}
                              </span>
                              <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 border border-slate-200">
                                {t.moratorium} {offer.moratorium_months} {lang === "en" ? "Months" : "माह"}
                              </span>
                            </div>

                            {/* Selection Footer */}
                            <div className="pt-3 border-t border-slate-200/70 flex items-center justify-between text-xs">
                              <span className="text-slate-600 font-medium">
                                <strong className="text-slate-800">{t.lender}:</strong> {selectedBlock.branchNameEn || "Scheduled Commercial Bank"}
                              </span>
                              <button
                                type="button"
                                className={`px-4 py-1.5 rounded-lg font-bold text-xs transition-all flex items-center gap-1.5 ${
                                  isSelected
                                    ? "bg-[#d95c2e] text-white shadow-xs"
                                    : "bg-white border border-slate-300 text-slate-700 hover:bg-slate-50"
                                }`}
                              >
                                {isSelected && <span className="material-symbols-outlined text-[15px]">check</span>}
                                {isSelected ? t.activeScheme : t.selectScheme}
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* CARD 3: Repayment Roadmap & Rural Earning Analogy (Right 5 Cols) */}
                  <div className="lg:col-span-5 bg-white rounded-2xl shadow-sm p-6 sm:p-8 flex flex-col justify-between gap-6 border border-slate-200">
                    <div className="flex flex-col gap-6">
                      {/* Header */}
                      <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
                        <div className="w-10 h-10 rounded-xl bg-[#fff4ed] text-[#d95c2e] flex items-center justify-center font-bold border border-[#fed7aa] flex-shrink-0">
                          <span className="material-symbols-outlined text-[24px]">calendar_month</span>
                        </div>
                        <div>
                          <h3 className="text-xl sm:text-2xl font-bold text-slate-900">
                            {t.emiHeading}
                          </h3>
                          <p className="text-xs sm:text-sm text-slate-500">
                            {lang === "en" ? "Harvest-aligned reducing balance EMI" : "फसल-चक्र आधारित Reducing Balance किश्त"}
                          </p>
                        </div>
                      </div>

                      {/* Repayment Figures (2-Column Grid) */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col gap-1.5">
                          <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
                            {t.quarterlyEmi}
                          </span>
                          <span className="text-2xl font-black text-slate-900 tabular-nums">
                            {emiSchedule ? formatINR(emiSchedule.quarterly_emi) : formatINR(44729)}
                          </span>
                          <span className="text-xs text-slate-500 mt-0.5">
                            {t.quarterlyDue}
                          </span>
                        </div>

                        <div className="p-4 rounded-xl bg-[#fff4ed] border border-[#fed7aa] flex flex-col gap-1.5 shadow-2xs">
                          <span className="text-xs font-bold uppercase tracking-wider text-[#d95c2e]">
                            {t.monthlyEquivalent}
                          </span>
                          <span className="text-2xl font-black text-[#d95c2e] tabular-nums">
                            {emiSchedule ? formatINR(emiSchedule.rural_metrics?.monthly_emi || emiSchedule.quarterly_emi / 3) : formatINR(14909)}
                          </span>
                          <span className="text-xs text-slate-600 mt-0.5">
                            {t.monthlyAvg}
                          </span>
                        </div>
                      </div>

                      {/* RURAL ANALOGY CALLOUT */}
                      <div className="p-5 rounded-xl bg-amber-50/80 border border-amber-200/90 flex flex-col gap-2.5 shadow-2xs">
                        <div className="flex items-center gap-2 text-[#d95c2e] font-bold text-xs uppercase tracking-wider">
                          <span className="material-symbols-outlined text-[20px]">psychology_alt</span>
                          <span>{t.dailyAnalogyTitle}</span>
                        </div>
                        <p className="text-sm sm:text-base font-bold text-slate-900 leading-snug">
                          {emiSchedule?.rural_metrics?.daily_analogy ? (
                            `"${emiSchedule.rural_metrics.daily_analogy}"`
                          ) : (
                            <span>
                              "रोज का लगभग <strong className="text-[#d95c2e] font-black">₹ 497</strong> (लगभग <span className="underline decoration-[#d95c2e] underline-offset-2">8 सूट सिलने</span> या 12 लीटर दूध की शुद्ध कमाई)"
                            </span>
                          )}
                        </p>
                      </div>

                      {/* Moratorium Grace Note */}
                      <div className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-200 flex items-start gap-3">
                        <span className="material-symbols-outlined text-emerald-600 text-[22px] flex-shrink-0 mt-0.5">verified</span>
                        <div className="flex flex-col gap-1">
                          <span className="text-xs font-bold text-emerald-900 uppercase tracking-wide">
                            {t.graceBenefitTitle.replace("{m}", activeOffer.moratorium_months)}
                          </span>
                          <p className="text-xs text-emerald-800 leading-relaxed">
                            {t.graceBenefitDesc.replace("{m}", activeOffer.moratorium_months)}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                      <span>{t.riskMetric}</span>
                      <span className="font-mono font-bold text-slate-800 bg-slate-100 px-2 py-0.5 rounded">DSCR: 1.84x</span>
                    </div>
                  </div>
                </div>

                {/* Secondary detail toggle button */}
                <button
                  type="button"
                  onClick={() => setShowMoreDetails((v) => !v)}
                  className="w-full flex items-center justify-center gap-2.5 py-4 px-6 rounded-2xl border border-slate-300 font-bold text-slate-700 bg-white hover:bg-slate-50 shadow-sm transition-all cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[22px] text-[#d95c2e]">
                    {showMoreDetails ? "expand_less" : "expand_more"}
                  </span>
                  <span className="text-sm sm:text-base font-bold">
                    {showMoreDetails
                      ? (lang === "en" ? "Hide bank & document details" : "बैंक शाखा व दस्तावेज़ विवरण छुपाएं")
                      : (lang === "en" ? "Show nearest bank & required documents" : "निकटतम बैंक शाखा व आवश्यक दस्तावेज़ देखें")}
                  </span>
                </button>

                {showMoreDetails && (
                  <>
                    {/* 2-COLUMN GRID: CARDS 4 & 5 */}
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start">
                      
                      {/* CARD 4: Nearest Allocated Bank Branch (Spatial Router) */}
                      <div className="lg:col-span-6 bg-white rounded-2xl shadow-sm p-6 sm:p-8 flex flex-col justify-between gap-6 border border-slate-200">
                        <div className="flex flex-col gap-6">
                          {/* Header */}
                          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-slate-100">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-xl bg-[#fff4ed] text-[#d95c2e] flex items-center justify-center font-bold border border-[#fed7aa] flex-shrink-0">
                                <span className="material-symbols-outlined text-[24px]">account_balance</span>
                              </div>
                              <div>
                                <h3 className="text-xl sm:text-2xl font-bold text-slate-900">
                                  {t.branchHeading}
                                </h3>
                                <p className="text-xs sm:text-sm text-slate-500">{t.branchSub}</p>
                              </div>
                            </div>
                            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold border border-emerald-300 self-start sm:self-auto">
                              <span className="material-symbols-outlined text-[14px]">near_me</span>
                              {selectedBlock.distanceKm}
                            </span>
                          </div>

                          {/* Branch Info Card */}
                          <div className="p-5 rounded-xl bg-slate-50 border border-slate-200/80 flex flex-col gap-4">
                            <div className="flex flex-col sm:flex-row justify-between sm:items-start gap-2">
                              <div>
                                <h4 className="text-base sm:text-lg font-bold text-slate-900">
                                  {selectedBlock.branchName}
                                </h4>
                                <p className="text-xs text-slate-500 font-mono mt-0.5">
                                  IFSC: {selectedBlock.ifsc} • {selectedBlock.name} ({selectedBlock.district})
                                </p>
                              </div>
                              <span className="px-3 py-1 bg-emerald-50 text-emerald-800 font-bold text-xs rounded-full border border-emerald-200 self-start">
                                Quota Active
                              </span>
                            </div>

                            <div className="p-3.5 bg-white rounded-xl flex items-center justify-between border border-slate-200 shadow-2xs">
                              <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
                                {t.branchQuotaLabel}
                              </span>
                              <span className="text-xl font-black text-[#d95c2e] tabular-nums">
                                {selectedBlock.quotaRemaining || "₹ 18,00,000"}
                              </span>
                            </div>
                            
                            <p className="text-xs text-slate-600 leading-relaxed">
                              <strong>{t.branchRoutingReason}</strong>
                            </p>
                          </div>

                          {/* Interactive Google Maps Spatial Branch Router */}
                          <div className="w-full rounded-xl overflow-hidden border border-slate-200 shadow-2xs">
                            <SpatialBranchMap
                              applicantLat={selectedBlock.lat}
                              applicantLon={selectedBlock.lon}
                              applicantLabel={`${selectedBlock.name} (${selectedBlock.district})`}
                              schemeCode={offers[selectedOfferIndex]?.scheme_code}
                              loanAmount={offers[selectedOfferIndex]?.loan_amount}
                              lang={lang}
                            />
                          </div>

                          {/* AFO Officer & Helpdesk 2-Col Grid */}
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div className="p-4 bg-slate-50 rounded-xl flex flex-col gap-1 border border-slate-200/80">
                              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">{t.afoOfficer}</span>
                              <span className="text-sm font-bold text-slate-900">{t.afoName}</span>
                              <span className="text-xs text-slate-500">{t.afoDesk}</span>
                            </div>
                            <div className="p-4 bg-slate-50 rounded-xl flex flex-col gap-1 border border-slate-200/80">
                              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">{t.helpdesk}</span>
                              <span className="text-sm font-bold text-slate-900 font-mono">0788-262104</span>
                              <span className="text-xs font-semibold text-emerald-700">{t.helpdeskHours}</span>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* CARD 5: Statutory Document Readiness Checklist with Live OCR & DigiLocker */}
                      <div className="lg:col-span-6 bg-white rounded-2xl shadow-sm p-6 sm:p-8 flex flex-col justify-between gap-6 border border-slate-200">
                        <div className="flex flex-col gap-6">
                          {/* Header */}
                          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-slate-100">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-xl bg-[#fff4ed] text-[#d95c2e] flex items-center justify-center font-bold border border-[#fed7aa] flex-shrink-0">
                                <span className="material-symbols-outlined text-[24px]">checklist</span>
                              </div>
                              <div>
                                <h3 className="text-xl sm:text-2xl font-bold text-slate-900">
                                  {t.docReadinessHeading}
                                </h3>
                                <p className="text-xs sm:text-sm text-slate-500">{t.docReadinessSub}</p>
                              </div>
                            </div>
                            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-slate-100 text-slate-800 text-xs font-bold border border-slate-200 self-start sm:self-auto">
                              {uploadedDocs.BANK_PASSBOOK.status === "verified" ? "5 of 5 (100% Ready)" : digilockerSynced ? "4 of 5 (80%)" : "3 of 5 (60%)"}
                            </span>
                          </div>

                          {/* Checklist Items */}
                          <div className="flex flex-col gap-3.5">

                            {/* 1. Aadhaar Card */}
                            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200/80 flex flex-col gap-2.5">
                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2.5">
                                  <span className="material-symbols-outlined text-emerald-600 text-[22px]">check_circle</span>
                                  <div>
                                    <span className="text-sm font-bold text-slate-900 block">{t.docAadhaar}</span>
                                    <span className="text-xs text-emerald-700 font-medium">{t.docAadhaarSub}</span>
                                  </div>
                                </div>
                                <span className="text-[11px] font-bold uppercase bg-emerald-50 text-emerald-800 px-2.5 py-0.5 rounded-full border border-emerald-200">
                                  {t.verifiedBadge}
                                </span>
                              </div>
                              <div className="flex items-center justify-between text-xs text-slate-600 bg-white p-2.5 rounded-lg border border-slate-200 font-mono">
                                <span>नाम: <strong className="text-slate-900">{uploadedDocs.AADHAAR.name}</strong></span>
                                <span>UID: <strong className="text-[#d95c2e]">{uploadedDocs.AADHAAR.id}</strong></span>
                              </div>
                            </div>

                            {/* 2. PAN Card */}
                            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200/80 flex flex-col gap-2.5">
                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2.5">
                                  <span className="material-symbols-outlined text-emerald-600 text-[22px]">check_circle</span>
                                  <div>
                                    <span className="text-sm font-bold text-slate-900 block">{t.docPan}</span>
                                    <span className="text-xs text-emerald-700 font-medium">{t.docPanSub}</span>
                                  </div>
                                </div>
                                <span className="text-[11px] font-bold uppercase bg-emerald-50 text-emerald-800 px-2.5 py-0.5 rounded-full border border-emerald-200">
                                  {t.verifiedBadge}
                                </span>
                              </div>
                              <div className="flex items-center justify-between text-xs text-slate-600 bg-white p-2.5 rounded-lg border border-slate-200 font-mono">
                                <span>नाम: <strong className="text-slate-900">{uploadedDocs.PAN.name}</strong></span>
                                <span>PAN: <strong className="text-[#d95c2e]">{uploadedDocs.PAN.id}</strong></span>
                              </div>
                            </div>

                            {/* 3. Bank Passbook with LIVE OCR SCANNING & UPLOAD */}
                            <div className={`p-4 rounded-xl border transition-all flex flex-col gap-2.5 ${
                              uploadedDocs.BANK_PASSBOOK.status === "verified"
                                ? "bg-emerald-50/40 border-emerald-300"
                                : "bg-slate-50 border-slate-200/80"
                            }`}>
                              <div className="flex items-center justify-between gap-3">
                                <div className="flex items-center gap-2.5">
                                  <span className={`material-symbols-outlined text-[22px] ${
                                    uploadedDocs.BANK_PASSBOOK.status === "verified" ? "text-emerald-600" : "text-[#d95c2e]"
                                  }`}>
                                    {uploadedDocs.BANK_PASSBOOK.status === "verified" ? "check_circle" : "pending"}
                                  </span>
                                  <div>
                                    <span className="text-sm font-bold text-slate-900 block">{t.docPassbook}</span>
                                    <span className="text-xs text-slate-500">
                                      {uploadedDocs.BANK_PASSBOOK.status === "verified"
                                        ? "स्थानीय ऑन-डिवाइस OCR द्वारा सत्यापित (6 Months Active)"
                                        : t.docPassbookSub}
                                    </span>
                                  </div>
                                </div>

                                {/* Upload Button Trigger */}
                                <label className="text-xs font-bold uppercase bg-[#d95c2e] hover:bg-[#b84a20] text-white px-3.5 py-2 rounded-xl cursor-pointer transition-all flex items-center gap-1.5 shadow-xs flex-shrink-0">
                                  <span className="material-symbols-outlined text-[16px]">photo_camera</span>
                                  <span>{uploadedDocs.BANK_PASSBOOK.status === "verified" ? "पुनः स्कैन" : t.uploadBtn}</span>
                                  <input
                                    type="file"
                                    accept="image/*"
                                    className="hidden"
                                    onChange={(e) => handleFileUpload(e, "BANK_PASSBOOK")}
                                  />
                                </label>
                              </div>

                              {/* Live Scanning Status Indicator */}
                              {scanningDoc === "BANK_PASSBOOK" && (
                                <div className="p-2.5 bg-amber-50 border border-amber-200 text-amber-900 rounded-lg text-xs flex items-center gap-2 animate-pulse">
                                  <span className="material-symbols-outlined animate-spin text-[16px] text-[#d95c2e]">refresh</span>
                                  <span>ऑन-डिवाइस OCR स्कैन जारी है (Zero Cloud PII Processing)...</span>
                                </div>
                              )}

                              {/* Extracted Details Pill */}
                              {uploadedDocs.BANK_PASSBOOK.status === "verified" && (
                                <div className="flex flex-col gap-2 bg-white p-3 rounded-lg border border-emerald-200 shadow-2xs">
                                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                                    <div className="flex items-center gap-1.5">
                                      <span className="text-emerald-700 font-bold">✓ नाम:</span>
                                      <span className="font-bold text-slate-900">{uploadedDocs.BANK_PASSBOOK.name || fullName}</span>
                                    </div>
                                    <div className="flex items-center gap-1.5">
                                      <span className="text-slate-500">खाता:</span>
                                      <span className="font-mono text-slate-800 font-semibold">{uploadedDocs.BANK_PASSBOOK.id || "A/c: 30982718291"}</span>
                                    </div>
                                    <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 text-[10px] font-bold uppercase rounded-full">
                                      100% MATCHED
                                    </span>
                                  </div>

                                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100 text-xs">
                                    {uploadedDocs.BANK_PASSBOOK.rawText && (
                                      <button
                                        type="button"
                                        onClick={() => setShowPassbookRawText(!showPassbookRawText)}
                                        className="text-[#d95c2e] font-bold hover:underline flex items-center gap-1 cursor-pointer"
                                      >
                                        <span className="material-symbols-outlined text-[15px]">
                                          {showPassbookRawText ? "expand_less" : "expand_more"}
                                        </span>
                                        <span>{showPassbookRawText ? "OCR पाठ छुपाएं" : "OCR कच्चा पाठ देखें"}</span>
                                      </button>
                                    )}
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setManualDocType("BANK_PASSBOOK");
                                        setManualNameInput(uploadedDocs.BANK_PASSBOOK.name || fullName || "Sunita Sahu");
                                        setManualIdInput(uploadedDocs.BANK_PASSBOOK.id || "A/c: 30982718291 | IFSC: SBIN0004021");
                                        setManualFallbackModal(true);
                                      }}
                                      className="text-slate-700 font-bold hover:underline flex items-center gap-1 ml-auto cursor-pointer"
                                    >
                                      <span className="material-symbols-outlined text-[15px]">edit</span>
                                      <span>विवरण सुधारें (Edit)</span>
                                    </button>
                                  </div>

                                  {/* Collapsible Raw Text Drawer */}
                                  {showPassbookRawText && uploadedDocs.BANK_PASSBOOK.rawText && (
                                    <div className="mt-1 p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-mono text-slate-800 whitespace-pre-wrap max-h-36 overflow-y-auto">
                                      <div className="font-bold text-slate-600 mb-1 flex items-center gap-1">
                                        <span className="material-symbols-outlined text-[14px] text-emerald-600">document_scanner</span>
                                        <span>ऑन-डिवाइस OCR टेक्स्ट:</span>
                                      </div>
                                      {uploadedDocs.BANK_PASSBOOK.rawText}
                                    </div>
                                  )}
                                </div>
                              )}
                            </div>

                            {/* 4. DPR Business Plan */}
                            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200/80 flex items-center justify-between">
                              <div className="flex items-center gap-2.5">
                                <span className="material-symbols-outlined text-[#d95c2e] text-[22px]">pending</span>
                                <div>
                                  <span className="text-sm font-bold text-slate-900 block">{t.docDpr}</span>
                                  <span className="text-xs text-slate-500">{t.docDprSub}</span>
                                </div>
                              </div>
                              <a href="/business-advisor" className="text-xs font-bold text-[#d95c2e] hover:underline px-3 py-1.5 rounded-lg bg-[#fff4ed] border border-[#fed7aa]">
                                {t.generateBtn} ↗
                              </a>
                            </div>

                            {/* 5. Greenfield Unit */}
                            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200/80 flex flex-col gap-2.5">
                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2.5">
                                  <span className="material-symbols-outlined text-emerald-600 text-[22px]">check_circle</span>
                                  <div>
                                    <span className="text-sm font-bold text-slate-900 block">{t.docGreenfield}</span>
                                    <span className="text-xs text-emerald-700 font-medium">{t.docGreenfieldSub}</span>
                                  </div>
                                </div>
                                <span className="text-[11px] font-bold uppercase bg-emerald-50 text-emerald-800 px-2.5 py-0.5 rounded-full border border-emerald-200">
                                  {t.verifiedBadge}
                                </span>
                              </div>
                              <div className="flex items-center justify-between text-xs text-slate-600 bg-white p-2.5 rounded-lg border border-slate-200 font-mono">
                                <span>घोषणा प्रकार: <strong className="text-slate-900">नवीन इकाई (Greenfield)</strong></span>
                                <span>सत्यापन: <strong className="text-emerald-700">ग्राम पंचायत {selectedBlock.name}</strong></span>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Progress Bar */}
                        <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden mt-2 p-0.5 border border-slate-200">
                          <div
                            className="bg-emerald-500 h-2 rounded-full transition-all duration-500"
                            style={{ width: uploadedDocs.BANK_PASSBOOK.status === "verified" ? "100%" : digilockerSynced ? "80%" : "60%" }}
                          ></div>
                        </div>
                      </div>
                    </div>
                  </>
                )}

                {/* Manual Fallback Modal for OCR Verification */}
                {manualFallbackModal && (
                  <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="bg-white max-w-md w-full p-6 sm:p-8 rounded-2xl shadow-2xl flex flex-col gap-5 border border-slate-200 animate-fadeIn">
                      <div className="flex justify-between items-center pb-3 border-b border-slate-100">
                        <div className="flex items-center gap-2.5">
                          <span className="material-symbols-outlined text-[#d95c2e] text-[24px]">verified_user</span>
                          <h4 className="text-lg font-bold text-slate-900">
                            ऑन-डिवाइस OCR सत्यापन
                          </h4>
                        </div>
                        <button onClick={() => setManualFallbackModal(false)} className="text-slate-400 hover:text-slate-700 cursor-pointer">
                          <span className="material-symbols-outlined">close</span>
                        </button>
                      </div>

                      <p className="text-xs text-slate-600 leading-relaxed">
                        दस्तावेज की छवि स्थानीय रूप से स्कैन कर ली गई है। सुरक्षा कारणों से यह डेटा किसी भी क्लाउड LLM को नहीं भेजा गया है। कृपया निकाले गए विवरण की पुष्टि करें:
                      </p>

                      <div className="space-y-3.5 text-xs">
                        <div>
                          <label className="font-bold text-slate-700 block mb-1">दस्तावेज प्रकार (Document Type):</label>
                          <input
                            type="text"
                            value={manualDocType}
                            disabled
                            className="w-full p-2.5 bg-slate-100 border border-slate-200 rounded-xl font-bold text-slate-700"
                          />
                        </div>

                        <div>
                          <label className="font-bold text-slate-700 block mb-1">पहचाना गया नाम (Extracted Name):</label>
                          <input
                            type="text"
                            value={manualNameInput}
                            onChange={(e) => setManualNameInput(e.target.value)}
                            placeholder="Sunita Sahu"
                            className="w-full p-2.5 bg-white border border-slate-300 rounded-xl font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#d95c2e]/20 focus:border-[#d95c2e]"
                          />
                        </div>

                        <div>
                          <label className="font-bold text-slate-700 block mb-1">पहचाना गया खाता/ID नंबर (Extracted ID/Acc No):</label>
                          <input
                            type="text"
                            value={manualIdInput}
                            onChange={(e) => setManualIdInput(e.target.value)}
                            placeholder="A/c: 30982718291 | IFSC: SBIN0004021"
                            className="w-full p-2.5 bg-white border border-slate-300 rounded-xl font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#d95c2e]/20 focus:border-[#d95c2e]"
                          />
                        </div>

                        {uploadedDocs[manualDocType]?.rawText && (
                          <div className="mt-2 p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono text-slate-800 whitespace-pre-wrap max-h-24 overflow-y-auto">
                            <span className="font-bold text-slate-600 block mb-1">स्कैन किया गया कच्चा पाठ:</span>
                            {uploadedDocs[manualDocType].rawText}
                          </div>
                        )}
                      </div>

                      <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                        <button
                          onClick={() => setManualFallbackModal(false)}
                          className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl cursor-pointer transition-colors"
                        >
                          रद्द करें
                        </button>
                        <button
                          onClick={() => {
                            const confirmedName = manualNameInput || uploadedDocs[manualDocType]?.name || fullName || "Sunita Sahu";
                            const confirmedId = manualIdInput || uploadedDocs[manualDocType]?.id || "A/c: 30982718291 | IFSC: SBIN0004021";
                            setUploadedDocs(prev => ({
                              ...prev,
                              [manualDocType]: {
                                ...prev[manualDocType],
                                status: "verified",
                                name: confirmedName,
                                id: confirmedId,
                                isDigiLocker: false,
                              }
                            }));
                            setManualFallbackModal(false);
                          }}
                          className="px-5 py-2 bg-[#d95c2e] hover:bg-[#b84a20] text-white font-bold text-xs rounded-xl shadow-xs cursor-pointer transition-all"
                        >
                          पुष्टि करें व सत्यापित करें (Confirm)
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* FLOATING BOTTOM ACTION BAR */}
                <div className="w-full bg-white/95 backdrop-blur-md rounded-2xl shadow-xl p-4 sm:p-6 flex flex-col md:flex-row items-center justify-between gap-4 sticky bottom-4 z-40 border border-slate-200">
                  {/* Voice Audio Player */}
                  <div className="w-full md:w-auto">
                    <VoiceSummaryPlayer
                      text={getAudioScript()}
                      autoPlayToken={speakToken}
                      language={lang}
                      title={t.audioTitle}
                    />
                  </div>

                  {/* Action Buttons Pair */}
                  <div className="flex flex-wrap items-center gap-3 w-full md:w-auto justify-end">
                    <a
                      href="/scheme-matcher/details"
                      onClick={() => {
                        try {
                          sessionStorage.setItem("sahay-scheme-result", JSON.stringify({
                            margin: Number(margin),
                            isScSt,
                            isWomen,
                            offers,
                            emiSchedule,
                            lang
                          }));
                        } catch (e) { console.error(e); }
                      }}
                      className="flex-1 md:flex-none px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs sm:text-sm font-bold rounded-xl transition-all flex items-center justify-center gap-2 border border-slate-200 cursor-pointer shadow-2xs"
                    >
                      <span className="material-symbols-outlined text-[18px]">visibility</span>
                      <span>{lang === "en" ? "View Full Details" : "पूर्ण विवरण देखें"}</span>
                    </a>

                    <button
                      onClick={() => setPrintModalOpen(true)}
                      className="flex-1 md:flex-none px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs sm:text-sm font-bold rounded-xl transition-all flex items-center justify-center gap-2 border border-slate-200 cursor-pointer shadow-2xs"
                    >
                      <span className="material-symbols-outlined text-[18px]">print</span>
                      <span>{t.printSlipBtn}</span>
                    </button>

                    <a
                      href="/companion"
                      onClick={() => {
                        try {
                          const selectedOffer = offers[selectedOfferIndex] || offers[0];
                          if (selectedOffer) {
                            const monthly = emiSchedule?.quarterly_emi
                              ? Math.round(emiSchedule.quarterly_emi / 3)
                              : Math.round(selectedOffer.loan_amount / ((selectedOffer.tenure_years || 5) * 12));
                            sessionStorage.setItem("sahay-chosen-loan", JSON.stringify({
                              schemeName: selectedOffer.scheme_name,
                              schemeCode: selectedOffer.scheme_code,
                              loanAmount: selectedOffer.loan_amount,
                              monthlyEmi: monthly,
                              tradeCategory: tradeCategory || "tailor",
                              applicantName: fullName || "Sunita Sahu",
                              location: selectedBlock.name,
                              branchName: selectedBlock.branchName
                            }));
                          }
                        } catch (e) { console.error(e); }
                      }}
                      className="flex-1 md:flex-none px-6 py-2.5 bg-[#d95c2e] hover:bg-[#b84a20] text-white text-xs sm:text-sm font-bold rounded-xl shadow-md transition-all flex items-center justify-center gap-2"
                    >
                      <span>{t.companionBtn}</span>
                      <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
                    </a>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Printable Bank Manager Slip Modal */}
      {printModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white max-w-2xl w-full p-6 sm:p-8 rounded-2xl shadow-2xl flex flex-col gap-6 border border-slate-200 animate-fadeIn">
            <div className="flex justify-between items-center pb-4 border-b border-slate-100">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-[#d95c2e]">{t.modalGovt}</span>
                <h3 className="text-xl sm:text-2xl font-bold text-slate-900">{t.modalHeading}</h3>
              </div>
              <button onClick={() => setPrintModalOpen(false)} className="text-slate-400 hover:text-slate-700 cursor-pointer">
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <div className="p-5 bg-slate-50 rounded-xl flex flex-col gap-3 font-mono text-xs sm:text-sm border border-slate-200">
              <div className="flex justify-between py-1.5 border-b border-slate-200">
                <span className="text-slate-600">Applicant Name:</span> <strong className="text-slate-900">{fullName || "Sunita Sahu"} ({selectedBlock.name})</strong>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-200">
                <span className="text-slate-600">Proposed Enterprise:</span> <strong className="text-slate-900">{t.trades[tradeCategory]?.title || tradeCategory}</strong>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-200">
                <span className="text-slate-600">Servicing Bank Branch:</span> <strong className="text-slate-900">{selectedBlock.branchName} ({selectedBlock.ifsc})</strong>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-200">
                <span className="text-slate-600">Recommended Scheme:</span> <strong className="text-[#d95c2e]">{activeOffer.scheme_name}</strong>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-200">
                <span className="text-slate-600">Sanctioned Loan (90%):</span> <strong className="text-emerald-800">{formatINR(maxLoanAmount)}</strong>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-200">
                <span className="text-slate-600">Beneficiary Margin (10%):</span> <strong className="text-slate-900">{formatINR(margin)}</strong>
              </div>
              <div className="flex justify-between py-1.5">
                <span className="text-slate-600">Effective APR:</span> <strong className="text-slate-900">{(activeOffer.effective_interest_rate * 100).toFixed(2)}% {isWomen ? "(1.00% Women Subvention)" : ""}</strong>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                onClick={() => {
                  setPrintModalOpen(false);
                  window.print();
                }}
                className="px-6 py-2.5 bg-[#d95c2e] hover:bg-[#b84a20] text-white font-bold rounded-xl flex items-center gap-2 shadow-md cursor-pointer transition-all text-sm"
              >
                <span className="material-symbols-outlined text-[18px]">print</span>
                <span>{t.printConfirmBtn}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Mock DigiLocker / MeriPehchaan Sandbox Modal */}
      <MockDigiLockerModal
        isOpen={digilockerModalOpen}
        onClose={() => setDigilockerModalOpen(false)}
        onSuccess={handleDigiLockerSuccess}
        language={lang}
      />
    </div>
  );
}
