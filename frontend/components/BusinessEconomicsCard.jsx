"use client";

import React, { useState } from "react";

// Compact offline resilience profiles matching backend/engine/unit_economics.py
// Primary calculations always come from POST /api/advisory/unit-economics & /full-report.
const OFFLINE_PROFILES = {
  tailor: {
    source: "KVIC PMEGP Readymade Garments & Tailoring Unit Profile",
    defaultCost: 150000,
    days: 26,
    rentShare: 0.62,
    fixedBase: 4200,
    floor: 180,
    rec: 250,
    prem: 380,
    varCost: 95,
    dailyBase: 3.8,
    elast: 0.45,
    unit: { en: "stitched garment", hi: "सिला हुआ सूट", hne: "सिले सूट", mr: "शिवलेला ड्रेस", ta: "தைத்த ஆடை" },
    capex: [
      { share: 0.36, label: { en: "Sewing & Overlock Machines", hi: "सिलाई व इंटरलॉक मशीनें", hne: "सिलाई अउ ओवरलॉक मशीन", mr: "शिलाई व ओव्हरलॉक मशीन", ta: "தையல் இயந்திரங்கள்" } },
      { share: 0.14, label: { en: "Cutting Table & Steam Iron", hi: "कटिंग टेबल व स्टीम प्रेस", hne: "कटिंग टेबल अउ प्रेस", mr: "कटिंग टेबल व इस्त्री", ta: "கட்டிங் மேசை & அயர்ன்" } },
      { share: 0.12, label: { en: "Racks & Udyam Setup", hi: "रैक व उद्यम पंजीकरण", hne: "रैक अउ उद्यम पंजीयन", mr: "रॅक व उद्यम नोंदणी", ta: "அலமாரி & உதயம்" } },
    ],
    wc: [
      { share: 0.24, label: { en: "Initial Fabric, Lining & Thread (2 Mo)", hi: "प्रारंभिक कपड़ा व धागा स्टॉक (2 माह)", hne: "कपड़ा अउ धागा स्टॉक (2 महीना)", mr: "कापड व दोरा साठा (2 महिने)", ta: "துணி & நூல் இருப்பு (2 மாதம்)" } },
      { share: 0.14, label: { en: "Rent Deposit & Utility Float", hi: "दुकान अग्रिम व बिजली खर्च", hne: "भाड़ा बयाना अउ बिजली खर्च", mr: "भाडे ठेव व वीज तरतूद", ta: "வாடகை முன்பணம் & மின்சாரம்" } },
    ],
  },
  dairy: {
    source: "NABARD Model Dairy Entrepreneurship Scheme (2-4 Milch Animal Unit)",
    defaultCost: 220000,
    days: 30,
    rentShare: 0.35,
    fixedBase: 4800,
    floor: 48,
    rec: 56,
    prem: 68,
    varCost: 31,
    dailyBase: 22.0,
    elast: 0.65,
    unit: { en: "litre fresh milk", hi: "लीटर ताज़ा दूध", hne: "लीटर ताजा गोरस", mr: "लिटर ताजे दूध", ta: "லிட்டர் பால்" },
    capex: [
      { share: 0.56, label: { en: "Milch Cows / Buffaloes (Insured)", hi: "दुधारू गाय / भैंस (बीमा सहित)", hne: "दूधारू गाय / भैंस (बीमा सहित)", mr: "दुभती जनावरे (विमासह)", ta: "கறவை மாடுகள் (காப்பீடு)" } },
      { share: 0.16, label: { en: "Cattle Shed & Chaff Cutter", hi: "पशु शेड व चारा कटर मशीन", hne: "कोठा अउ चारा कटर मशीन", mr: "गोठा व कडबा कुट्टी यंत्र", ta: "தொழுவம் & தீவன இயந்திரம்" } },
      { share: 0.08, label: { en: "SS Cans, Lactometer & Scale", hi: "मिल्क केन, लैक्टोमीटर व काँटा", hne: "दूध केन व काँटा", mr: "दूध कॅन व वजन काटा", ta: "பால் கேன்கள் & தராசு" } },
    ],
    wc: [
      { share: 0.14, label: { en: "1-Month Fodder & Mineral Feed", hi: "1 माह चारा, दाना व मिनरल स्टॉक", hne: "1 महीना चारा व दाना स्टॉक", mr: "1 महिना चारा व खाद्य साठा", ta: "1 மாத தீவன இருப்பு" } },
      { share: 0.06, label: { en: "Veterinary & Delivery Float", hi: "पशु चिकित्सा व वितरण पूंजी", hne: "दवाई व वितरण खर्च", mr: "पशुवैद्यकीय तरतूद", ta: "மருத்துவம் & விநியோகம்" } },
    ],
  },
  retail: {
    source: "KVIC PMEGP Village Retail Kirana & FMCG Model Profile",
    defaultCost: 180000,
    days: 30,
    rentShare: 0.65,
    fixedBase: 5200,
    floor: 180,
    rec: 220,
    prem: 280,
    varCost: 172,
    dailyBase: 14.0,
    elast: 0.55,
    unit: { en: "customer basket", hi: "किराना ग्राहक बिल", hne: "किराना ग्राहक बिल", mr: "किराणा ग्राहक बिल", ta: "மளிகை பில்" },
    capex: [
      { share: 0.16, label: { en: "Display Racks, Counter & Bins", hi: "दुकान रैक, काउंटर व डिब्बे", hne: "रैक, काउंटर अउ ड्रम", mr: "दुकान रॅक व काउंटर", ta: "அலமாரிகள் & கவுண்டர்" } },
      { share: 0.14, label: { en: "Digital Scale & Deep Freezer", hi: "डिजिटल काँटा व डीप फ्रीज़र", hne: "डिजिटल काँटा व फ्रीज़र", mr: "डिजिटल काटा व फ्रीझर", ta: "தராசு & ஃப்ரீசர்" } },
    ],
    wc: [
      { share: 0.56, label: { en: "Opening Grocery & FMCG Stock", hi: "प्रारंभिक राशन व FMCG स्टॉक", hne: "राशन व किराना स्टॉक", mr: "प्रारंभिक किराणा मालसाठा", ta: "தொடக்க மளிகை சரக்கு" } },
      { share: 0.14, label: { en: "Rent Deposit & Restock Float", hi: "अग्रिम व री-स्टॉक नगदी", hne: "बयाना अउ खरीदी नगदी", mr: "ठेव व माल भरणा तरतूद", ta: "முன்பணம் & கையிருப்பு" } },
    ],
  },
  vegetable_vendor: {
    source: "MoHUA PM SVANidhi & NABARD Agri-Produce Vending Unit Norms",
    defaultCost: 60000,
    days: 30,
    rentShare: 0.45,
    fixedBase: 2400,
    floor: 38,
    rec: 46,
    prem: 58,
    varCost: 31,
    dailyBase: 45.0,
    elast: 0.50,
    unit: { en: "kg fresh produce", hi: "किलो ताज़ी सब्ज़ी", hne: "किलो साग-भाजी", mr: "किलो भाजीपाला", ta: "கிலோ காய்கறி" },
    capex: [
      { share: 0.34, label: { en: "Vending Cart & Shade Umbrella", hi: "ठेला / स्टॉल व छतरी सेटअप", hne: "ठेला व छतरी सेटअप", mr: "हातगाडी व छत्री", ta: "தள்ளுவண்டி & குடை" } },
      { share: 0.14, label: { en: "Crates & Electronic Scale", hi: "प्लास्टिक क्रेट व काँटा", hne: "क्रेट व इलेक्ट्रॉनिक काँटा", mr: "क्रेट्स व वजन काटा", ta: "கூடைகள் & தராசு" } },
    ],
    wc: [
      { share: 0.40, label: { en: "Revolving Mandi Purchase Float", hi: "मंडी सब्ज़ी खरीद पूंजी", hne: "मंडी साग-भाजी खरीदी पूंजी", mr: "मंडई खरेदी भांडवल", ta: "மண்டி கொள்முதல் நிதி" } },
      { share: 0.12, label: { en: "Freight & Spoilage Buffer", hi: "परिवहन व सुरक्षा बफर", hne: "भाड़ा व नुकसान सुरक्षा", mr: "वाहतूक व नासाडी निधी", ta: "போக்குவரத்து & சேத நிதி" } },
    ],
  },
  beauty_parlour: {
    source: "KVIC PMEGP Beauty Parlour & Herbal Care Unit Profile",
    defaultCost: 160000,
    days: 26,
    rentShare: 0.60,
    fixedBase: 4600,
    floor: 220,
    rec: 300,
    prem: 500,
    varCost: 85,
    dailyBase: 3.4,
    elast: 0.45,
    unit: { en: "grooming session", hi: "पार्लर सेवा सत्र", hne: "सिंगार सेवा काम", mr: "पार्लर सेवा सत्र", ta: "அழகு சேவை" },
    capex: [
      { share: 0.30, label: { en: "Salon Chair, Mirror & Facial Bed", hi: "सैलून कुर्सी, दर्पण व फेशियल बेड", hne: "कुर्सी, आईना व फेशियल बेड", mr: "सलून खुर्ची व आरसे", ta: "நாற்காலி & கண்ணாடி" } },
      { share: 0.22, label: { en: "Dryer, Wax Heater & Inverter", hi: "हेयर ड्रायर, वैक्स हीटर व इन्वर्टर", hne: "ड्रायर, हीटर व इन्वर्टर", mr: "हेअर ड्रायर व इन्व्हर्टर", ta: "டிரையர் & இன்வெர்ட்டர்" } },
      { share: 0.10, label: { en: "Shop Interior & Lighting", hi: "इंटीरियर व लाइटिंग", hne: "सजावट व लाइट", mr: "इंटीरियर व लाइटिंग", ta: "உள் அலங்காரம்" } },
    ],
    wc: [
      { share: 0.24, label: { en: "Cosmetics & Bridal Kits Stock", hi: "कॉस्मेटिक्स व ब्राइडल किट", hne: "सिंगार व दुल्हन किट", mr: "कॉस्मेटिक्स व ब्रायडल किट", ta: "அழகுசாதன இருப்பு" } },
      { share: 0.14, label: { en: "Deposit & 2-Mo Utility Reserve", hi: "अग्रिम व बिजली-सफाई पूंजी", hne: "बयाना व बिजली खर्च", mr: "ठेव व खेळते भांडवल", ta: "முன்பணம் & செலவு நிதி" } },
    ],
  },
  electronics_repair: {
    source: "KVIC PMEGP Mobile/Electronics Repair & CSC Service Profile",
    defaultCost: 170000,
    days: 26,
    rentShare: 0.58,
    fixedBase: 4500,
    floor: 200,
    rec: 280,
    prem: 450,
    varCost: 95,
    dailyBase: 3.8,
    elast: 0.45,
    unit: { en: "device repair", hi: "डिवाइस मरम्मत", hne: "मोबाइल-मशीन सुधार", mr: "उपकरण दुरुस्ती", ta: "சாதன பழுது" },
    capex: [
      { share: 0.28, label: { en: "SMD Station, Microscope & Meter", hi: "SMD मशीन, माइक्रोस्कोप व किट", hne: "SMD मशीन व जांच औजार", mr: "SMD स्टेशन व मायक्रोस्कोप", ta: "SMD & மைக்ரோஸ்கோப்" } },
      { share: 0.26, label: { en: "Service Laptop, Printer & UPS", hi: "लैपटॉप, प्रिंटर व UPS", hne: "लैपटॉप, प्रिंटर व UPS", mr: "लॅपटॉप, प्रिंटर व UPS", ta: "மடிக்கணினி & பிரிண்டர்" } },
      { share: 0.10, label: { en: "Workbench & Glass Counter", hi: "वर्कबेंच व कांच काउंटर", hne: "टेबल व कांच काउंटर", mr: "वर्कबेंच व काउंटर", ta: "மேசை & கவுண்டர்" } },
    ],
    wc: [
      { share: 0.24, label: { en: "Fast-Moving Spares & Screens", hi: "स्पेयर पार्ट्स, स्क्रीन व बैटरी", hne: "स्पेयर पार्ट्स व बैटरी", mr: "स्पेअर पार्ट्स साठा", ta: "உதிரிபாக இருப்பு" } },
      { share: 0.12, label: { en: "Deposit & Broadband Float", hi: "अग्रिम व इंटरनेट-बिजली पूंजी", hne: "बयाना व नेट-बिजली खर्च", mr: "ठेव व ब्रॉडबँड तरतूद", ta: "முன்பணம் & இணையம்" } },
    ],
  },
  carpentry: {
    source: "PM Vishwakarma / KVIC PMEGP Wooden Furniture & Carpentry Unit Profile",
    defaultCost: 200000,
    days: 26,
    rentShare: 0.50,
    fixedBase: 5000,
    floor: 420,
    rec: 550,
    prem: 850,
    varCost: 260,
    dailyBase: 2.4,
    elast: 0.45,
    unit: { en: "furniture / woodwork job", hi: "फर्नीचर / काष्ठ कार्य", hne: "फर्नीचर / लकड़ी काम", mr: "सुतारकाम / फर्निचर", ta: "தச்சு வேலை" },
    capex: [
      { share: 0.34, label: { en: "Planer, Circular Saw & Drill Set", hi: "रंदा, कटर मशीन व ड्रिल सेट", hne: "रंदा, कटर अउ ड्रिल", mr: "प्लॅनर, कटर व ड्रिल", ta: "ரம்பம் & பிளேனர்" } },
      { share: 0.16, label: { en: "Workbench & Chisel Toolkit", hi: "कार्यशाला बेंच व पारंपरिक औजार", hne: "टेबल अउ बढ़ई औजार", mr: "बेंच व सुतारकाम साधने", ta: "மேசை & கைக் கருவிகள்" } },
    ],
    wc: [
      { share: 0.36, label: { en: "Timber, Plywood & Hardware", hi: "लकड़ी, प्लाईवुड व हार्डवेयर", hne: "लकड़ी, प्लाई अउ कील", mr: "लाकूड व हार्डवेअर साठा", ta: "மரம் & வன்பொருள்" } },
      { share: 0.14, label: { en: "Shed Deposit & Power Reserve", hi: "कार्यशाला अग्रिम व बिजली पूंजी", hne: "कारखाना बयाना व बिजली", mr: "ठेव व वीज तरतूद", ta: "முன்பணம் & மின்சாரம்" } },
    ],
  },
  food_processing: {
    source: "MoFPI PMFME Chhattisgarh ODOP Model DPR (Bakery, Tomato & Agro-Milling)",
    defaultCost: 250000,
    days: 26,
    rentShare: 0.48,
    fixedBase: 5800,
    floor: 95,
    rec: 120,
    prem: 160,
    varCost: 72,
    dailyBase: 15.0,
    elast: 0.55,
    unit: { en: "kg/pack processed food", hi: "किलो/पैकेट प्रसंस्कृत उत्पाद", hne: "किलो/पैकेट मसाला-आटा", mr: "किलो/पॅकेट प्रक्रिया अन्न", ta: "கிலோ பதப்படுத்தப்பட்ட உணவு" },
    capex: [
      { share: 0.42, label: { en: "SS Pulverizer / Oven / Mixer", hi: "SS पल्दराइज़र / बेकरी ओवन", hne: "चक्की / बेकरी ओवन", mr: "पल्दराझर / बेकरी ओव्हन", ta: "அரைக்கும் இயந்திரம் / ஓவன்" } },
      { share: 0.14, label: { en: "Band Sealer, Scale & FSSAI", hi: "सीलर, काँटा व FSSAI लाइसेंस", hne: "सील मशीन व FSSAI पंजीयन", mr: "सीलर व FSSAI नोंदणी", ta: "சீலர் & FSSAI பதிவு" } },
    ],
    wc: [
      { share: 0.30, label: { en: "Raw Grain/Tomato & Pouches", hi: "कच्चा अनाज/मसाला व पैकिंग", hne: "कच्चा माल व पैकिंग पन्नी", mr: "कच्चा माल व पॅकेजिंग", ta: "மூலப்பொருட்கள் & பைகள்" } },
      { share: 0.14, label: { en: "Power, LPG & Supply Float", hi: "बिजली-गैस व सप्लाई पूंजी", hne: "बिजली-गैस व सप्लाई पूंजी", mr: "वीज-गॅस व पुरवठा भांडवल", ta: "மின்சாரம் & எரிவாயு நிதி" } },
    ],
  },
};

export function computeFallbackUnitEconomics({
  tradeCategory = "tailor",
  projectCost,
  availableMargin,
  monthlyEmi,
  loanAmount,
  moratoriumMonths = 3,
  schemeCode = null,
  schemeName = null,
  isWomen = false,
  isScSt = false,
  isRural = true,
  competitorCount = 0,
  customSellingPrice = null,
  homeBased = false,
  lang = "hi",
}) {
  const key = OFFLINE_PROFILES[tradeCategory] ? tradeCategory : "tailor";
  const prof = OFFLINE_PROFILES[key];
  const resolvedProjectCost =
    projectCost > 0
      ? Number(projectCost)
      : availableMargin > 0
      ? Math.round(Number(availableMargin) / 0.1)
      : prof.defaultCost;
  const resolvedMargin =
    availableMargin > 0 ? Number(availableMargin) : Math.round(resolvedProjectCost * 0.1);
  const resolvedLoan =
    loanAmount != null && loanAmount >= 0
      ? Number(loanAmount)
      : Math.max(0, resolvedProjectCost - resolvedMargin);
  let resolvedEmi = 0;
  if (monthlyEmi != null && monthlyEmi >= 0) {
    resolvedEmi = Number(monthlyEmi);
  } else if (resolvedLoan > 0) {
    const annualRate = isWomen || isScSt ? 0.065 : 0.085;
    const rM = annualRate / 12;
    const nM = resolvedLoan <= 150000 ? 36 : 60;
    resolvedEmi = Math.round(((resolvedLoan * rM * Math.pow(1 + rM, nM)) / (Math.pow(1 + rM, nM) - 1)) * 100) / 100;
  }

  let capexTotal = 0;
  const capexItems = prof.capex.map((it) => {
    const amount = Math.round(resolvedProjectCost * it.share);
    capexTotal += amount;
    return { label: it.label[lang] || it.label.hi || it.label.en, amount, share_pct: Math.round(it.share * 100) };
  });

  let wcTotal = 0;
  const wcItems = prof.wc.map((it, idx) => {
    const amount =
      idx === prof.wc.length - 1
        ? Math.max(0, Math.round(resolvedProjectCost - capexTotal - wcTotal))
        : Math.round(resolvedProjectCost * it.share);
    wcTotal += amount;
    return { label: it.label[lang] || it.label.hi || it.label.en, amount, share_pct: Math.round(it.share * 100) };
  });

  const marketRec =
    competitorCount <= 3
      ? Math.round(prof.rec + (prof.prem - prof.rec) * 0.25)
      : competitorCount <= 10
      ? prof.rec
      : Math.round(prof.floor + (prof.rec - prof.floor) * 0.65);

  const activePrice =
    customSellingPrice && customSellingPrice > 0 ? Number(customSellingPrice) : marketRec;
  const contribution = Math.round((activePrice - prof.varCost) * 100) / 100;
  const grossMarginPct = activePrice > 0 ? Math.round((contribution / activePrice) * 1000) / 10 : 0;

  const scaleRatio = Math.max(0.55, Math.min(2.2, resolvedProjectCost / prof.defaultCost));
  const rawFixed = prof.fixedBase * Math.pow(scaleRatio, 0.35);
  const rentPortion = Math.round(rawFixed * prof.rentShare);
  const utilitiesOther = Math.round(rawFixed - rentPortion);
  const monthlyRent = homeBased ? 0 : rentPortion;
  const monthlyFixed = monthlyRent + utilitiesOther;

  const densityFactor = competitorCount <= 6 ? 1.0 : competitorCount <= 14 ? 0.92 : 0.85;
  let expDaily = Math.round(prof.dailyBase * Math.pow(scaleRatio, prof.elast) * densityFactor * 10) / 10;
  if (activePrice !== marketRec && marketRec > 0) {
    expDaily = Math.round(expDaily * Math.pow(marketRec / Math.max(activePrice, 1), 0.45) * 10) / 10;
  }
  expDaily = Math.max(0.5, expDaily);
  const consDaily = Math.round(Math.max(0.4, expDaily * 0.72) * 10) / 10;

  const marginPositive = contribution > 0;
  const bepUnitsMonth = marginPositive ? Math.ceil((monthlyFixed + resolvedEmi) / contribution) : null;
  const bepUnitsDay = marginPositive ? Math.round((bepUnitsMonth / prof.days) * 10) / 10 : null;
  const bepUnitsBeforeEmiDay = marginPositive
    ? Math.round((Math.ceil(monthlyFixed / contribution) / prof.days) * 10) / 10
    : null;

  const buildScenario = (dUnits) => {
    const mUnits = Math.round(dUnits * prof.days * 10) / 10;
    const rev = Math.round(mUnits * activePrice);
    const vCost = Math.round(mUnits * prof.varCost);
    const surplusBeforeEmi = rev - vCost - monthlyFixed;
    const netAfterEmi = Math.round(surplusBeforeEmi - resolvedEmi);
    const dscr = resolvedEmi > 0 ? Math.round((surplusBeforeEmi / resolvedEmi) * 100) / 100 : null;
    return {
      daily_units: dUnits,
      monthly_units: mUnits,
      monthly_revenue: rev,
      monthly_variable_cost: vCost,
      monthly_fixed_opex: monthlyFixed,
      monthly_surplus_before_emi: surplusBeforeEmi,
      monthly_emi: Math.round(resolvedEmi),
      monthly_net_profit: netAfterEmi,
      dscr,
    };
  };

  const consSc = buildScenario(consDaily);
  const expSc = buildScenario(expDaily);

  const code = String(schemeCode || "").toUpperCase();
  let subsidyAmt = 0;
  let subsidyPct = 0;
  let subsidyNote = "Low interest subvention already factored into monthly EMI";
  if (code === "PMEGP") {
    const pct = isRural && (isWomen || isScSt) ? 0.35 : isRural ? 0.25 : 0.15;
    subsidyAmt = Math.min(Math.round(resolvedProjectCost * pct), resolvedLoan);
    subsidyPct = Math.round(pct * 100);
    subsidyNote = `PMEGP ${subsidyPct}% rural margin money subsidy`;
  } else if (code === "PM_VISHWAKARMA") {
    subsidyAmt = Math.min(15000, Math.round(resolvedProjectCost * 0.25));
    subsidyPct = Math.round((subsidyAmt / Math.max(resolvedProjectCost, 1)) * 1000) / 10;
    subsidyNote = "PM Vishwakarma ₹15,000 toolkit grant voucher";
  } else if (code === "CG_UDYAM_KRANTI") {
    subsidyAmt = Math.min(Math.round(resolvedProjectCost * 0.2), resolvedLoan);
    subsidyPct = 20;
    subsidyNote = "CG Udyam Kranti / PMFME linked capital assistance estimate";
  }

  const netInvestment = Math.max(resolvedMargin, Math.round(resolvedProjectCost - subsidyAmt));
  const calcPayback = (sc, target) => {
    if (!marginPositive || sc.monthly_surplus_before_emi <= 0 || sc.monthly_net_profit <= 0) return null;
    return Math.round((target / sc.monthly_surplus_before_emi + 1) * 10) / 10;
  };

  const pbGrossExp = calcPayback(expSc, resolvedProjectCost);
  const pbNetExp = calcPayback(expSc, netInvestment);
  const pbGrossCons = calcPayback(consSc, resolvedProjectCost);
  const pbNetCons = calcPayback(consSc, netInvestment);

  const dscr = expSc.dscr;
  const dscrStatus = dscr == null ? "no_debt" : dscr >= 1.5 ? "strong" : dscr >= 1.25 ? "bankable" : "marginal";

  return {
    trade_category: key,
    unit_label: prof.unit[lang] || prof.unit.hi || prof.unit.en,
    working_days_per_month: prof.days,
    setup_cost: {
      total_project_cost: Math.round(resolvedProjectCost),
      promoter_margin: Math.round(resolvedMargin),
      loan_amount: Math.round(resolvedLoan),
      capex_total: Math.round(capexTotal),
      working_capital_total: Math.round(wcTotal),
      capex_items: capexItems,
      working_capital_items: wcItems,
      subsidy_amount: Math.round(subsidyAmt),
      subsidy_pct: subsidyPct,
      subsidy_note: subsidyNote,
      net_effective_cost: netInvestment,
      scheme_code: schemeCode,
      scheme_name: schemeName,
    },
    pricing: {
      floor_price: prof.floor,
      recommended_price: marketRec,
      premium_price: prof.prem,
      active_selling_price: Math.round(activePrice),
      variable_cost_per_unit: prof.varCost,
      contribution_margin_per_unit: contribution,
      gross_margin_pct: grossMarginPct,
      pricing_stance: competitorCount <= 3 ? "low_competition" : competitorCount <= 10 ? "balanced_competition" : "high_competition",
      competitor_count: competitorCount,
    },
    operating_costs: {
      home_based: homeBased,
      monthly_rent: monthlyRent,
      monthly_utilities_other: utilitiesOther,
      monthly_fixed_opex: monthlyFixed,
      monthly_emi: Math.round(resolvedEmi),
      moratorium_months: moratoriumMonths,
    },
    break_even: {
      is_viable: marginPositive && pbNetExp != null,
      margin_positive: marginPositive,
      units_per_day_before_emi: bepUnitsBeforeEmiDay,
      units_per_day_with_emi: bepUnitsDay,
      units_per_month_with_emi: bepUnitsMonth,
      monthly_break_even_revenue: marginPositive ? Math.round(bepUnitsMonth * activePrice) : null,
      daily_break_even_revenue: marginPositive ? Math.round(bepUnitsDay * activePrice) : null,
      payback_months_gross_expected: pbGrossExp,
      payback_months_net_expected: pbNetExp,
      payback_months_gross_conservative: pbGrossCons,
      payback_months_net_conservative: pbNetCons,
      promoter_margin_payback_months: calcPayback(expSc, resolvedMargin),
    },
    scenarios: {
      conservative: consSc,
      expected: expSc,
    },
    bankability: {
      expected_dscr: dscr,
      conservative_dscr: consSc.dscr,
      dscr_status: dscrStatus,
      min_bank_dscr: 1.25,
    },
    benchmark_source: prof.source,
    language: lang,
  };
}

const UI_I18N = {
  en: {
    badge: "KVIC PMEGP • PMFME • NABARD Benchmarked DPR",
    title: "Project Setup Cost, Pricing & Break-Even Analysis",
    subtitle: "Transparent machinery (CAPEX) + working capital breakdown, competition-aware pricing, and realistic recovery timeline.",
    setupCardLabel: "Total Setup Cost",
    capexTag: "Machinery / Setup (CAPEX)",
    wcTag: "Initial Working Capital",
    subsidySavedTag: "Effective Cost After Scheme Subsidy",
    priceCardLabel: "Target Selling Price & Profit / Unit",
    perUnitMargin: "Net Margin / Unit",
    directCostTag: "Raw Material / Direct Cost",
    compPriceLow: "Low 5km competition → healthy margin pricing",
    compPriceBal: "Balanced 5km competition → standard market rate",
    compPriceHigh: "High 5km competition → sharp competitive rate",
    bepCardLabel: "Break-Even & Investment Payback",
    bepDailySuffix: "units / day",
    bepCoversAll: "Covers raw stock, rent, utilities + bank EMI",
    paybackMonthsLabel: "Setup Cost Recovery:",
    monthsUnit: "months",
    unviableMsg: "Margin too thin at this price/rent — increase selling price or toggle home-based.",
    simHeading: "Interactive What-If Simulator (Test Price & Shop Rent)",
    simPriceLabel: "Test Selling Price / Unit",
    resetPrice: "Reset to Recommended",
    homeBasedToggle: "Operating from home / own shed (₹0 shop rent)",
    expandDetails: "View Itemized CAPEX, Working Capital & Monthly P&L",
    hideDetails: "Hide Detailed Cost Tables",
    capexHeading: "Fixed Setup Cost (Machinery & Equipment)",
    wcHeading: "Working Capital (First 1–2 Months Stock & Float)",
    scenarioHeading: "Realistic Monthly Cash-Flow Comparison (Not Single Optimistic Guess)",
    conservativeCol: "Conservative (Lean Months / ~72%)",
    expectedCol: "Expected Steady Operations",
    rowDailySales: "Daily Sales Volume",
    rowMonthlyRev: "Monthly Gross Revenue",
    rowRawMat: "Direct Raw Material / Stock",
    rowFixedOpex: "Fixed Costs (Rent + Utilities)",
    rowEmi: "Bank Monthly EMI",
    rowNetProfit: "Net Cash Surplus (After EMI)",
    rowPayback: "Estimated Setup Recovery",
    rowDscr: "Bank DSCR Ratio (Min 1.25×)",
    dscrStrong: "Strong Bankability (≥ 1.50×)",
    dscrBankable: "Bankable (≥ 1.25×)",
    dscrMarginal: "Tight Coverage (< 1.25×)",
    attributionNote: "Disclaimer: Ratios adapted from official KVIC PMEGP / MoFPI PMFME & NABARD Model Unit Cost Norms. Always obtain local vendor machinery quotations for final bank sanction.",
  },
  hi: {
    badge: "KVIC PMEGP • PMFME • NABARD मॉडल DPR मानक",
    title: "व्यवसाय सेटअप लागत, विक्रय मूल्य एवं ब्रेक-ईवन विश्लेषण",
    subtitle: "मशीनरी (CAPEX) + कार्यशील पूंजी का पूरा विवरण, स्थानीय प्रतिस्पर्धा आधारित कीमत और वास्तविक पूंजी वापसी समय।",
    setupCardLabel: "कुल व्यवसाय सेटअप लागत",
    capexTag: "मशीन व उपकरण (CAPEX)",
    wcTag: "प्रारंभिक कार्यशील पूंजी (स्टॉक)",
    subsidySavedTag: "योजना सब्सिडी के बाद प्रभावी लागत",
    priceCardLabel: "अनुशंसित विक्रय मूल्य व प्रति-इकाई बचत",
    perUnitMargin: "शुद्ध मार्जिन / इकाई",
    directCostTag: "कच्चा माल / प्रत्यक्ष लागत",
    compPriceLow: "5 किमी में कम प्रतिस्पर्धा → अच्छा लाभ मार्जिन",
    compPriceBal: "सामान्य प्रतिस्पर्धा → संतुलित बाज़ार दर",
    compPriceHigh: "अधिक प्रतिस्पर्धा → प्रतिस्पर्धी किफायती दर",
    bepCardLabel: "ब्रेक-ईवन पॉइंट (पूंजी वापसी समय)",
    bepDailySuffix: "इकाई / दिन",
    bepCoversAll: "कच्चा माल, किराया, बिजली + बैंक EMI सब शामिल",
    paybackMonthsLabel: "पूंजी वापसी अवधि:",
    monthsUnit: "माह",
    unviableMsg: "इस कीमत या किराये पर शुद्ध बचत कम है — मूल्य बढ़ाएँ या घर से संचालन चुनें।",
    simHeading: "कीमत व दुकान किराया जाँचें (What-If सिम्युलेटर)",
    simPriceLabel: "अपना विक्रय मूल्य चुनें / इकाई",
    resetPrice: "सुझाई गई कीमत रखें",
    homeBasedToggle: "घर / स्वयं की जगह से व्यवसाय (₹0 दुकान किराया)",
    expandDetails: "मशीनरी, कार्यशील पूंजी और मासिक लाभ-हानि तालिका देखें",
    hideDetails: "विस्तृत लागत तालिका छुपाएँ",
    capexHeading: "स्थायी सेटअप खर्च (मशीनरी व उपकरण — CAPEX)",
    wcHeading: "प्रारंभिक कार्यशील पूंजी (1–2 माह का स्टॉक व नकद)",
    scenarioHeading: "मासिक आय तुलना (सामान्य बनाम मंदी के महीने — वास्तविक आकलन)",
    conservativeCol: "संयमित स्थिति (मंदी / ~72% क्षमता)",
    expectedCol: "सामान्य सुचारु संचालन",
    rowDailySales: "दैनिक बिक्री संख्या",
    rowMonthlyRev: "मासिक कुल बिक्री (Revenue)",
    rowRawMat: "कच्चा माल / थोक खरीद लागत",
    rowFixedOpex: "निश्चित खर्च (किराया + बिजली)",
    rowEmi: "मासिक बैंक किश्त (EMI)",
    rowNetProfit: "मासिक शुद्ध बचत (EMI बाद)",
    rowPayback: "पूंजी वापसी अनुमान",
    rowDscr: "बैंक DSCR अनुपात (न्यूनतम 1.25×)",
    dscrStrong: "उत्कृष्ट बैंक पात्रता (≥ 1.50×)",
    dscrBankable: "स्वीकार्य बैंक अनुपात (≥ 1.25×)",
    dscrMarginal: "कम सुरक्षा मार्जिन (< 1.25×)",
    attributionNote: "स्रोत व टिप्पणी: ये आंकड़े आधिकारिक KVIC PMEGP / MoFPI PMFME और NABARD मॉडल DPR मानकों पर आधारित हैं। अंतिम ऋण स्वीकृति के लिए स्थानीय कोटेशन संलग्न करें।",
  },
  hne: {
    badge: "KVIC PMEGP • PMFME • NABARD मॉडल DPR मानक",
    title: "काम सुरु करे के लागत, बेचई भाव अउ ब्रेक-ईवन हिसाब",
    subtitle: "मशीन (CAPEX) + चालू पूंजी के पूरा ब्योरा, गाँव के दुकान अनुसार भाव अउ केतना दिन म पैसा वापस आही ओकर सही जानकारी।",
    setupCardLabel: "कुल व्यवसाय सुरु करे के लागत",
    capexTag: "मशीन अउ औजार (CAPEX)",
    wcTag: "सुरु के सामान अउ चालू पूंजी",
    subsidySavedTag: "सरकारी छूट के बाद असली लागत",
    priceCardLabel: "सुझाए गे बेचई भाव अउ प्रति नग बचत",
    perUnitMargin: "शुद्ध बचत / नग",
    directCostTag: "कच्चा माल / सीधा खर्च",
    compPriceLow: "5 किमी म कम दुकान हे → बढ़िया मुनाफा भाव",
    compPriceBal: "बराबर प्रतिस्पर्धा → सही बाज़ार भाव",
    compPriceHigh: "जादा दुकान हे → किफायती बाज़ार भाव",
    bepCardLabel: "ब्रेक-ईवन (लागत वापस मिले के समय)",
    bepDailySuffix: "नग / दिन",
    bepCoversAll: "माल, भाड़ा, बिजली अउ बैंक किश्त सबो निकल जाही",
    paybackMonthsLabel: "पूंजी वापसी समय:",
    monthsUnit: "महीना",
    unviableMsg: "ए भाव म बचत कम हे — बेचई भाव बढ़ावव या घर ले काम चुनव।",
    simHeading: "अपन भाव अउ भाड़ा बदल के देखव (What-If जांच)",
    simPriceLabel: "बेचई भाव तय करव / नग",
    resetPrice: "सही भाव रखव",
    homeBasedToggle: "घर ले काम करब (₹0 दुकान भाड़ा)",
    expandDetails: "मशीन, चालू पूंजी अउ महीना के कमाई तालिका देखव",
    hideDetails: "विस्तार ले जानकारी लुकावव",
    capexHeading: "मशीन अउ स्थायी सेटअप खर्च (CAPEX)",
    wcHeading: "सुरु के माल अउ चालू पूंजी (Working Capital)",
    scenarioHeading: "महीना भर के कमाई हिसाब (मंदी बनाम सामान्य काम)",
    conservativeCol: "कम बिक्री समय (~72% काम)",
    expectedCol: "सामान्य पूरा काम",
    rowDailySales: "रोज के बिक्री",
    rowMonthlyRev: "महीना के कुल बिक्री",
    rowRawMat: "कच्चा माल / खरीदी खर्च",
    rowFixedOpex: "पक्का खर्च (भाड़ा + बिजली)",
    rowEmi: "महीना के बैंक किश्त (EMI)",
    rowNetProfit: "सब काट के महीना के बचत",
    rowPayback: "पूंजी वापस मिले के समय",
    rowDscr: "बैंक DSCR जांच (कम से कम 1.25×)",
    dscrStrong: "बढ़िया बैंक पात्रता (≥ 1.50×)",
    dscrBankable: "बैंक ले पास होय लायक (≥ 1.25×)",
    dscrMarginal: "बचत कम हे (< 1.25×)",
    attributionNote: "आधार: यह पूरा हिसाब KVIC PMEGP / PMFME अउ NABARD मॉडल DPR मानक ऊपर आधारित हे।",
  },
  mr: {
    badge: "KVIC PMEGP • PMFME • NABARD मॉडेल DPR मानके",
    title: "व्यवसाय सेटअप खर्च, विक्री दर व ब्रेक-ईवन विश्लेषण",
    subtitle: "मशीनरी (CAPEX) + खेळते भांडवल तपशील, स्पर्धेनुसार दर आणि गुंतवणूक परतफेड कालावधी.",
    setupCardLabel: "एकूण सेटअप खर्च",
    capexTag: "यंत्रसामग्री व साधने (CAPEX)",
    wcTag: "प्रारंभिक खेळते भांडवल",
    subsidySavedTag: "योजना अनुदानानंतर प्रभावी खर्च",
    priceCardLabel: "शिफारस केलेला विक्री दर व नफा",
    perUnitMargin: "निव्वळ नफा / युनिट",
    directCostTag: "कच्चा माल खर्च",
    compPriceLow: "5 किमी मध्ये कमी स्पर्धा → चांगला नफा",
    compPriceBal: "संतुलित स्पर्धा → योग्य बाजार दर",
    compPriceHigh: "जास्त स्पर्धा → स्पर्धात्मक किफायतशीर दर",
    bepCardLabel: "ब्रेक-ईवन पॉइंट (परतफेड कालावधी)",
    bepDailySuffix: "युनिट / दिवस",
    bepCoversAll: "माल, भाडे, वीज व बँक EMI समाविष्ट",
    paybackMonthsLabel: "गुंतवणूक परतफेड:",
    monthsUnit: "महिने",
    unviableMsg: "या दरावर नफा अपुरा आहे — विक्री दर वाढवा किंवा घरगुती पर्याय निवडा.",
    simHeading: "दर व भाडे तपासा (What-If सिम्युलेटर)",
    simPriceLabel: "विक्री दर निवडा / युनिट",
    resetPrice: "मूळ दर ठेवा",
    homeBasedToggle: "घरातून व्यवसाय (₹0 दुकान भाडे)",
    expandDetails: "मशीनरी, खेळते भांडवल व मासिक नफा-तोटा तक्ता पहा",
    hideDetails: "तपशीलवार तक्ता लपवा",
    capexHeading: "स्थायी सेटअप खर्च (CAPEX)",
    wcHeading: "प्रारंभिक खेळते भांडवल (Working Capital)",
    scenarioHeading: "मासिक रोख प्रवाह तुलना (मंदी वि. नियमित व्यवसाय)",
    conservativeCol: "मंदीचा कालावधी (~72%)",
    expectedCol: "नियमित व्यवसाय",
    rowDailySales: "दैनिक विक्री",
    rowMonthlyRev: "मासिक एकूण विक्री",
    rowRawMat: "कच्चा माल खर्च",
    rowFixedOpex: "निश्चित खर्च (भाडे + वीज)",
    rowEmi: "मासिक बँक हप्ता (EMI)",
    rowNetProfit: "निव्वळ मासिक नफा",
    rowPayback: "परतफेड कालावधी",
    rowDscr: "बँक DSCR गुणोत्तर (किमान 1.25×)",
    dscrStrong: "उत्कृष्ट बँक पात्रता (≥ 1.50×)",
    dscrBankable: "पात्र बँक गुणोत्तर (≥ 1.25×)",
    dscrMarginal: "कमी सुरक्षा ( < 1.25×)",
    attributionNote: "स्रोत: KVIC PMEGP / MoFPI PMFME व NABARD मॉडेल DPR मानकांवर आधारित अंदाज.",
  },
  ta: {
    badge: "KVIC PMEGP • PMFME • NABARD மாதிரி திட்ட விதிகள்",
    title: "தொழில் அமைப்பு செலவு, விலை & சமநிலை (Break-Even) பகுப்பாய்வு",
    subtitle: "இயந்திரம் (CAPEX) + நடைமுறை மூலதன விவரம், போட்டிக்கு ஏற்ப விலை மற்றும் முதலீடு திரும்பும் காலம்.",
    setupCardLabel: "மொத்த அமைப்பு செலவு",
    capexTag: "இயந்திரம் & கருவிகள் (CAPEX)",
    wcTag: "ஆரம்ப நடைமுறை மூலதனம்",
    subsidySavedTag: "திட்ட மானியத்திற்குப் பின் செலவு",
    priceCardLabel: "பரிந்துரைக்கப்பட்ட விலை & நிகர லாபம்",
    perUnitMargin: "நிகர லாபம் / அலகு",
    directCostTag: "மூலப்பொருள் நேரடி செலவு",
    compPriceLow: "குறைந்த போட்டி → நல்ல லாப விலை",
    compPriceBal: "சமநிலை போட்டி → நிலையான சந்தை விலை",
    compPriceHigh: "அதிக போட்டி → போட்டித்தன்மை விலை",
    bepCardLabel: "சமநிலை புள்ளி & முதலீடு மீட்பு",
    bepDailySuffix: "அலகுகள் / நாள்",
    bepCoversAll: "சரக்கு, வாடகை, மின்சாரம் + வங்கி EMI உட்பட",
    paybackMonthsLabel: "முதலீடு திரும்பும் காலம்:",
    monthsUnit: "மாதங்கள்",
    unviableMsg: "இந்த விலையில் லாபம் போதாது — விலையை உயர்த்தவும் அல்லது வீட்டுத் தொழிலை தேர்ந்தெடுக்கவும்.",
    simHeading: "விலை & வாடகை சோதனை (What-If Simulator)",
    simPriceLabel: "விற்பனை விலையை மாற்றவும் / அலகு",
    resetPrice: "பரிந்துரை விலைக்கு மீட்டமை",
    homeBasedToggle: "வீட்டிலிருந்தே தொழில் (₹0 கடை வாடகை)",
    expandDetails: "இயந்திரம், மூலதனம் & மாதாந்திர லாப அட்டவணையை காண்க",
    hideDetails: "விரிவான அட்டவணையை மறை",
    capexHeading: "நிலையான அமைப்பு செலவு (CAPEX)",
    wcHeading: "நடைமுறை மூலதனம் (Working Capital)",
    scenarioHeading: "மாதாந்திர வருமான ஒப்பீடு (குறைந்தபட்சம் vs இயல்பான நிலை)",
    conservativeCol: "குறைந்தபட்ச விற்பனை (~72%)",
    expectedCol: "இயல்பான செயல்பாடு",
    rowDailySales: "தினசரி விற்பனை",
    rowMonthlyRev: "மாதாந்திர மொத்த வருவாய்",
    rowRawMat: "மூலப்பொருள் செலவு",
    rowFixedOpex: "நிலையான செலவு (வாடகை + மின்சாரம்)",
    rowEmi: "மாதாந்திர வங்கி தவணை (EMI)",
    rowNetProfit: "மாதாந்திர நிகர உபரி (EMI-க்குப் பின்)",
    rowPayback: "முதலீடு திரும்பும் காலம்",
    rowDscr: "வங்கி DSCR விகிதம் (குறைந்தபட்சம் 1.25×)",
    dscrStrong: "வலுவான வங்கி தகுதி (≥ 1.50×)",
    dscrBankable: "ஏற்கத்தக்க வங்கி விகிதம் (≥ 1.25×)",
    dscrMarginal: "குறைந்த பாதுகாப்பு (< 1.25×)",
    attributionNote: "ஆதாரம்: KVIC PMEGP / MoFPI PMFME & NABARD மாதிரி திட்ட விதிகளின் அடிப்படையில்.",
  },
};

export default function BusinessEconomicsCard({
  economics,
  lang = "hi",
  homeBased = false,
  customPrice = null,
  onHomeBasedChange,
  onPriceChange,
  simulating = false,
}) {
  const [showDetails, setShowDetails] = useState(false);

  if (!economics || !economics.setup_cost || !economics.pricing || !economics.break_even) {
    return null;
  }

  const t = UI_I18N[lang] || UI_I18N.hi;
  const { setup_cost: setup, pricing, operating_costs: op, break_even: bep, scenarios, bankability } = economics;

  const compStanceLabel =
    pricing.pricing_stance === "low_competition"
      ? t.compPriceLow
      : pricing.pricing_stance === "high_competition"
      ? t.compPriceHigh
      : t.compPriceBal;

  const sliderMin = Math.max(Math.round(pricing.variable_cost_per_unit * 0.9), Math.round(pricing.floor_price * 0.8));
  const sliderMax = Math.round(pricing.premium_price * 1.15);
  const sliderValue = customPrice != null ? customPrice : pricing.active_selling_price;

  const dscrVal = bankability?.expected_dscr;
  const dscrLabel =
    bankability?.dscr_status === "strong"
      ? t.dscrStrong
      : bankability?.dscr_status === "bankable"
      ? t.dscrBankable
      : t.dscrMarginal;

  const paybackDisplay =
    bep.payback_months_net_expected != null
      ? bep.payback_months_net_conservative && bep.payback_months_net_conservative !== bep.payback_months_net_expected
        ? `${bep.payback_months_net_expected}–${bep.payback_months_net_conservative} ${t.monthsUnit}`
        : `${bep.payback_months_net_expected} ${t.monthsUnit}`
      : "—";

  return (
    <div className="w-full bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm flex flex-col gap-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-[#fff4ed] text-[#d95c2e] flex items-center justify-center font-bold border border-[#fed7aa] flex-shrink-0">
            <span className="material-symbols-outlined text-[24px]">calculate</span>
          </div>
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#d95c2e] block">
              {t.badge}
            </span>
            <h4 className="text-lg sm:text-xl font-bold text-slate-900">
              {t.title}
            </h4>
            <p className="text-xs text-slate-500 mt-0.5">{t.subtitle}</p>
          </div>
        </div>
        {simulating && (
          <span className="px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-xs font-semibold flex items-center gap-1.5 self-start sm:self-auto">
            <span className="material-symbols-outlined text-[15px] animate-spin">sync</span>
            <span>{lang === "en" ? "Recalculating..." : "गणना हो रही है..."}</span>
          </span>
        )}
      </div>

      {/* Top 3 Clear Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Card A: Setup Cost */}
        <div className="p-5 rounded-xl bg-slate-50 border border-slate-200 flex flex-col justify-between gap-3">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 block">
              {t.setupCardLabel}
            </span>
            <div className="text-2xl sm:text-3xl font-black text-slate-900 tabular-nums mt-1">
              ₹ {setup.total_project_cost.toLocaleString("en-IN")}
            </div>
          </div>
          <div className="space-y-1.5 text-xs pt-2 border-t border-slate-200">
            <div className="flex justify-between text-slate-700">
              <span>{t.capexTag}:</span>
              <strong className="font-mono text-slate-900">₹ {setup.capex_total.toLocaleString("en-IN")}</strong>
            </div>
            <div className="flex justify-between text-slate-700">
              <span>{t.wcTag}:</span>
              <strong className="font-mono text-slate-900">₹ {setup.working_capital_total.toLocaleString("en-IN")}</strong>
            </div>
            {setup.subsidy_amount > 0 && (
              <div className="flex justify-between text-emerald-800 font-semibold pt-1 border-t border-slate-200/80">
                <span>{t.subsidySavedTag}:</span>
                <strong className="font-mono">₹ {setup.net_effective_cost.toLocaleString("en-IN")}</strong>
              </div>
            )}
          </div>
        </div>

        {/* Card B: Target Price & Unit Margin */}
        <div className="p-5 rounded-xl bg-amber-50/70 border border-amber-200 flex flex-col justify-between gap-3">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#b84518] block">
              {t.priceCardLabel}
            </span>
            <div className="flex items-baseline gap-2 mt-1 flex-wrap">
              <span className="text-2xl sm:text-3xl font-black text-[#d95c2e] tabular-nums">
                ₹ {pricing.active_selling_price.toLocaleString("en-IN")}
              </span>
              <span className="text-xs font-semibold text-slate-600">/ {economics.unit_label}</span>
            </div>
          </div>
          <div className="space-y-1.5 text-xs pt-2 border-t border-amber-200/80">
            <div className="flex justify-between text-slate-700">
              <span>{t.directCostTag}:</span>
              <strong className="font-mono">₹ {pricing.variable_cost_per_unit.toLocaleString("en-IN")}</strong>
            </div>
            <div className="flex justify-between text-emerald-900 font-bold">
              <span>{t.perUnitMargin}:</span>
              <strong className="font-mono">
                ₹ {pricing.contribution_margin_per_unit.toLocaleString("en-IN")} ({pricing.gross_margin_pct}%)
              </strong>
            </div>
            <p className="text-[11px] text-amber-900/90 font-medium pt-1 border-t border-amber-200/70">
              {compStanceLabel} (₹{pricing.floor_price}–₹{pricing.premium_price})
            </p>
          </div>
        </div>

        {/* Card C: Break-Even Point */}
        <div className={`p-5 rounded-xl border flex flex-col justify-between gap-3 ${bep.is_viable ? "bg-emerald-50/70 border-emerald-200" : "bg-rose-50 border-rose-200"}`}>
          <div>
            <span className={`text-xs font-bold uppercase tracking-wider block ${bep.is_viable ? "text-emerald-800" : "text-rose-800"}`}>
              {t.bepCardLabel}
            </span>
            {bep.margin_positive && bep.units_per_day_with_emi != null ? (
              <div className="text-2xl sm:text-3xl font-black text-emerald-950 tabular-nums mt-1">
                {bep.units_per_day_with_emi} <span className="text-sm font-bold text-emerald-800">{t.bepDailySuffix}</span>
              </div>
            ) : (
              <div className="text-sm font-bold text-rose-800 mt-1.5">{t.unviableMsg}</div>
            )}
          </div>
          <div className="space-y-1.5 text-xs pt-2 border-t border-emerald-200/80">
            {bep.margin_positive && bep.daily_break_even_revenue != null && (
              <div className="flex justify-between text-slate-700">
                <span>{lang === "en" ? "Daily Sales Target:" : "न्यूनतम दैनिक बिक्री:"}</span>
                <strong className="font-mono text-slate-900">₹ {bep.daily_break_even_revenue.toLocaleString("en-IN")}/day</strong>
              </div>
            )}
            <div className="flex justify-between text-slate-800 font-bold">
              <span>{t.paybackMonthsLabel}</span>
              <strong className="font-mono text-emerald-900">{paybackDisplay}</strong>
            </div>
            <p className="text-[11px] text-emerald-800 pt-1 border-t border-emerald-200/70">
              {bep.is_viable ? t.bepCoversAll : t.unviableMsg}
            </p>
          </div>
        </div>
      </div>

      {/* Interactive Price & Rent What-If Simulator */}
      <div className="p-4 sm:p-5 rounded-xl bg-slate-50 border border-slate-200 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex-1 flex flex-col gap-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label htmlFor="econ-price-slider" className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
              <span className="material-symbols-outlined text-[17px] text-[#d95c2e]">tune</span>
              <span>{t.simPriceLabel}:</span>
              <span className="text-sm font-black text-[#d95c2e] font-mono">₹ {sliderValue}</span>
            </label>
            {customPrice != null && customPrice !== pricing.recommended_price && (
              <button
                type="button"
                onClick={() => onPriceChange && onPriceChange(null)}
                className="text-[11px] font-bold text-[#d95c2e] hover:underline cursor-pointer"
              >
                {t.resetPrice} (₹{pricing.recommended_price})
              </button>
            )}
          </div>
          <input
            id="econ-price-slider"
            type="range"
            min={sliderMin}
            max={sliderMax}
            step={pricing.recommended_price >= 150 ? 5 : 1}
            value={sliderValue}
            onChange={(e) => onPriceChange && onPriceChange(Number(e.target.value))}
            className="w-full accent-[#d95c2e] cursor-pointer"
          />
          <div className="flex justify-between text-[10px] font-mono text-slate-500">
            <span>₹{sliderMin}</span>
            <span>{lang === "en" ? "Rec:" : "सुझाव:"} ₹{pricing.recommended_price}</span>
            <span>₹{sliderMax}</span>
          </div>
        </div>

        <label className="flex items-center gap-2.5 bg-white px-4 py-3 rounded-xl border border-slate-200 cursor-pointer select-none shadow-2xs">
          <input
            type="checkbox"
            checked={homeBased}
            onChange={(e) => onHomeBasedChange && onHomeBasedChange(e.target.checked)}
            className="w-4 h-4 accent-[#d95c2e] rounded cursor-pointer"
          />
          <div className="text-xs">
            <span className="font-bold text-slate-800 block">{t.homeBasedToggle}</span>
            <span className="text-[11px] text-slate-500">
              {lang === "en" ? `Current Fixed OPEX: ₹${op.monthly_fixed_opex.toLocaleString("en-IN")}/mo` : `मासिक निश्चित खर्च: ₹${op.monthly_fixed_opex.toLocaleString("en-IN")}/माह`}
            </span>
          </div>
        </label>
      </div>

      {/* Expandable Full Cost & Cash-Flow Breakdown */}
      <div className="border border-slate-200 rounded-xl overflow-hidden">
        <button
          type="button"
          onClick={() => setShowDetails(!showDetails)}
          className="w-full p-4 bg-slate-50 hover:bg-slate-100 flex items-center justify-between text-left transition-colors cursor-pointer"
        >
          <span className="text-xs sm:text-sm font-bold text-slate-800 flex items-center gap-2">
            <span className="material-symbols-outlined text-[#d95c2e] text-[19px]">table_chart</span>
            <span>{showDetails ? t.hideDetails : t.expandDetails}</span>
          </span>
          <span className="material-symbols-outlined text-[20px] text-slate-600">
            {showDetails ? "expand_less" : "expand_more"}
          </span>
        </button>

        {showDetails && (
          <div className="p-4 sm:p-6 bg-white border-t border-slate-200 flex flex-col gap-6">
            {/* Two Tables: CAPEX vs Working Capital */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              <div className="rounded-xl border border-slate-200 p-4 bg-slate-50/50">
                <h5 className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-3 flex justify-between">
                  <span>{t.capexHeading}</span>
                  <span className="font-mono text-slate-900">₹ {setup.capex_total.toLocaleString("en-IN")}</span>
                </h5>
                <ul className="space-y-2 text-xs">
                  {setup.capex_items.map((item, idx) => (
                    <li key={idx} className="flex justify-between gap-3 py-1.5 border-b border-slate-200/70 last:border-b-0">
                      <span className="text-slate-700">{item.label} <span className="text-slate-400">({item.share_pct}%)</span></span>
                      <strong className="font-mono text-slate-900 whitespace-nowrap">₹ {item.amount.toLocaleString("en-IN")}</strong>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-xl border border-slate-200 p-4 bg-slate-50/50">
                <h5 className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-3 flex justify-between">
                  <span>{t.wcHeading}</span>
                  <span className="font-mono text-slate-900">₹ {setup.working_capital_total.toLocaleString("en-IN")}</span>
                </h5>
                <ul className="space-y-2 text-xs">
                  {setup.working_capital_items.map((item, idx) => (
                    <li key={idx} className="flex justify-between gap-3 py-1.5 border-b border-slate-200/70 last:border-b-0">
                      <span className="text-slate-700">{item.label} <span className="text-slate-400">({item.share_pct}%)</span></span>
                      <strong className="font-mono text-slate-900 whitespace-nowrap">₹ {item.amount.toLocaleString("en-IN")}</strong>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Conservative vs Expected Monthly P&L */}
            {scenarios?.conservative && scenarios?.expected && (
              <div className="rounded-xl border border-slate-200 overflow-hidden">
                <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold text-slate-800">{t.scenarioHeading}</span>
                  {dscrVal != null && (
                    <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                      bankability.dscr_status === "marginal"
                        ? "bg-amber-50 text-amber-900 border-amber-200"
                        : "bg-emerald-50 text-emerald-900 border-emerald-200"
                    }`}>
                      DSCR: {dscrVal.toFixed(2)}× • {dscrLabel}
                    </span>
                  )}
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-slate-50/70 text-slate-600 border-b border-slate-200">
                      <tr>
                        <th className="py-2.5 px-4 font-bold">{lang === "en" ? "Monthly Line Item" : "मासिक मद"}</th>
                        <th className="py-2.5 px-4 font-bold text-right">{t.conservativeCol}</th>
                        <th className="py-2.5 px-4 font-bold text-right text-emerald-900">{t.expectedCol}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      <tr>
                        <td className="py-2 px-4 text-slate-700">{t.rowDailySales}</td>
                        <td className="py-2 px-4 text-right font-mono">{scenarios.conservative.daily_units} / day</td>
                        <td className="py-2 px-4 text-right font-mono font-bold">{scenarios.expected.daily_units} / day</td>
                      </tr>
                      <tr>
                        <td className="py-2 px-4 text-slate-700">{t.rowMonthlyRev}</td>
                        <td className="py-2 px-4 text-right font-mono">₹ {scenarios.conservative.monthly_revenue.toLocaleString("en-IN")}</td>
                        <td className="py-2 px-4 text-right font-mono font-bold">₹ {scenarios.expected.monthly_revenue.toLocaleString("en-IN")}</td>
                      </tr>
                      <tr>
                        <td className="py-2 px-4 text-slate-700">{t.rowRawMat}</td>
                        <td className="py-2 px-4 text-right font-mono text-slate-600">- ₹ {scenarios.conservative.monthly_variable_cost.toLocaleString("en-IN")}</td>
                        <td className="py-2 px-4 text-right font-mono text-slate-600">- ₹ {scenarios.expected.monthly_variable_cost.toLocaleString("en-IN")}</td>
                      </tr>
                      <tr>
                        <td className="py-2 px-4 text-slate-700">{t.rowFixedOpex}</td>
                        <td className="py-2 px-4 text-right font-mono text-slate-600">- ₹ {scenarios.conservative.monthly_fixed_opex.toLocaleString("en-IN")}</td>
                        <td className="py-2 px-4 text-right font-mono text-slate-600">- ₹ {scenarios.expected.monthly_fixed_opex.toLocaleString("en-IN")}</td>
                      </tr>
                      <tr>
                        <td className="py-2 px-4 text-slate-700">{t.rowEmi}</td>
                        <td className="py-2 px-4 text-right font-mono text-slate-600">- ₹ {scenarios.conservative.monthly_emi.toLocaleString("en-IN")}</td>
                        <td className="py-2 px-4 text-right font-mono text-slate-600">- ₹ {scenarios.expected.monthly_emi.toLocaleString("en-IN")}</td>
                      </tr>
                      <tr className="bg-emerald-50/40 font-bold">
                        <td className="py-2.5 px-4 text-slate-900">{t.rowNetProfit}</td>
                        <td className={`py-2.5 px-4 text-right font-mono ${scenarios.conservative.monthly_net_profit >= 0 ? "text-emerald-800" : "text-rose-700"}`}>
                          ₹ {scenarios.conservative.monthly_net_profit.toLocaleString("en-IN")}
                        </td>
                        <td className={`py-2.5 px-4 text-right font-mono ${scenarios.expected.monthly_net_profit >= 0 ? "text-emerald-900" : "text-rose-700"}`}>
                          ₹ {scenarios.expected.monthly_net_profit.toLocaleString("en-IN")}
                        </td>
                      </tr>
                      <tr>
                        <td className="py-2 px-4 text-slate-700">{t.rowDscr}</td>
                        <td className="py-2 px-4 text-right font-mono">{scenarios.conservative.dscr != null ? `${scenarios.conservative.dscr.toFixed(2)}×` : "—"}</td>
                        <td className="py-2 px-4 text-right font-mono font-bold">{scenarios.expected.dscr != null ? `${scenarios.expected.dscr.toFixed(2)}×` : "—"}</td>
                      </tr>
                      <tr>
                        <td className="py-2 px-4 text-slate-700">{t.rowPayback}</td>
                        <td className="py-2 px-4 text-right font-mono">
                          {bep.payback_months_net_conservative != null ? `${bep.payback_months_net_conservative} ${t.monthsUnit}` : "—"}
                        </td>
                        <td className="py-2 px-4 text-right font-mono font-bold text-emerald-900">
                          {bep.payback_months_net_expected != null ? `${bep.payback_months_net_expected} ${t.monthsUnit}` : "—"}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            <p className="text-[11px] text-slate-500 leading-relaxed">
              {t.attributionNote} ({economics.benchmark_source})
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
