"use client";

import React, { useState, useEffect, useMemo } from "react";

// Haversine formula for client-side spatial routing distance (km)
function haversineKm(lat1, lon1, lat2, lon2) {
  if (lat1 == null || lon1 == null || lat2 == null || lon2 == null) return 0;
  const r = 6371.0;
  const phi1 = (lat1 * Math.PI) / 180;
  const phi2 = (lat2 * Math.PI) / 180;
  const dphi = ((lat2 - lat1) * Math.PI) / 180;
  const dlam = ((lon2 - lon1) * Math.PI) / 180;
  const a = Math.sin(dphi / 2) ** 2 + Math.cos(phi1) * Math.cos(phi2) * Math.sin(dlam / 2) ** 2;
  return Number((r * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))).toFixed(2));
}

function extractCleanBlock(label) {
  if (!label) return "Patan";
  const match = label.match(/\(([^)]+)\)/);
  if (match && match[1]) {
    const sub = match[1].trim();
    if (/[a-zA-Z]/.test(sub)) {
      const en = sub.match(/[a-zA-Z]+/g);
      if (en) return en.join(" ");
    }
  }
  const enWords = label.match(/[a-zA-Z]+/g);
  if (enWords && enWords.length > 0) return enWords[0];
  return "Patan";
}

// Full 11 Pilot Corridor Channel Partner Branches (Durg, Bhilai, Raipur corridor)
const DEFAULT_SEED_BRANCHES = [
  // --- DURG DISTRICT ---
  {
    id: 1,
    branch_name: "SBI Patan Main Branch",
    short_name: "SBI Patan",
    institution_name: "State Bank of India",
    institution_type: "PSB",
    ifsc_code: "SBIN0010836",
    district: "Durg",
    block: "Patan",
    lat: 21.0366,
    lon: 81.5369,
    fund_quota_remaining: 1800000,
    is_solvent: true,
    afo_name: "Shri Rajesh Verma",
    afo_desk: "Counter No. 03",
    phone: "0788-262104",
    serves_scheme_codes: ["MICRO_FINANCE", "TERM_LOAN", "PMMY_MAHILA_UDYAMI", "STAND_UP_INDIA_WOMEN"],
  },
  {
    id: 2,
    branch_name: "CRGB Patan Branch",
    short_name: "CRGB Patan",
    institution_name: "Chhattisgarh Rajya Gramin Bank",
    institution_type: "RRB",
    ifsc_code: "CRGB0008162",
    district: "Durg",
    block: "Patan",
    lat: 21.0392,
    lon: 81.5398,
    fund_quota_remaining: 650000,
    is_solvent: true,
    afo_name: "Smt. Sunita Sahu",
    afo_desk: "Desk No. 01",
    phone: "0788-262330",
    serves_scheme_codes: ["MICRO_FINANCE", "PMMY_MAHILA_UDYAMI", "NSFDC_MAHILA_SAMRIDHI"],
  },
  {
    id: 3,
    branch_name: "SBI Dhamdha Branch",
    short_name: "SBI Dhamdha",
    institution_name: "State Bank of India",
    institution_type: "PSB",
    ifsc_code: "SBIN0010835",
    district: "Durg",
    block: "Dhamdha",
    lat: 21.4468,
    lon: 81.3142,
    fund_quota_remaining: 0,
    is_solvent: true,
    afo_name: "Shri Anoop Shukla",
    afo_desk: "Desk No. 02",
    phone: "07821-233110",
    serves_scheme_codes: ["MICRO_FINANCE", "TERM_LOAN", "PMMY_MAHILA_UDYAMI", "STAND_UP_INDIA_WOMEN"],
  },
  {
    id: 4,
    branch_name: "CRGB Dhamdha Branch",
    short_name: "CRGB Dhamdha",
    institution_name: "Chhattisgarh Rajya Gramin Bank",
    institution_type: "RRB",
    ifsc_code: "CRGB0008119",
    district: "Durg",
    block: "Dhamdha",
    lat: 21.4421,
    lon: 81.3115,
    fund_quota_remaining: 850000,
    is_solvent: true,
    afo_name: "Smt. Mamta Chandrakar",
    afo_desk: "Desk No. 01",
    phone: "07821-233420",
    serves_scheme_codes: ["MICRO_FINANCE", "PMMY_MAHILA_UDYAMI", "NSFDC_MAHILA_SAMRIDHI"],
  },
  {
    id: 5,
    branch_name: "Durg District Antyavasayi Co-op",
    short_name: "Durg Co-op",
    institution_name: "Chhattisgarh State Channelizing Agency (SCA)",
    institution_type: "SCA",
    ifsc_code: "SCA-DURG-01",
    district: "Durg",
    block: "Durg",
    lat: 21.1904,
    lon: 81.2849,
    fund_quota_remaining: 3500000,
    is_solvent: true,
    afo_name: "Shri O.P. Dewangan",
    afo_desk: "Nodal Cell",
    phone: "0788-232219",
    serves_scheme_codes: ["NSFDC_MAHILA_SAMRIDHI", "MICRO_FINANCE", "TERM_LOAN"],
  },
  {
    id: 6,
    branch_name: "PNB Civic Centre Bhilai",
    short_name: "PNB Bhilai",
    institution_name: "Punjab National Bank",
    institution_type: "PSB",
    ifsc_code: "PUNB0007600",
    district: "Durg",
    block: "Durg",
    lat: 21.2140,
    lon: 81.3812,
    fund_quota_remaining: 4000000,
    is_solvent: false,
    afo_name: "Shri R.K. Mishra",
    afo_desk: "Counter 04",
    phone: "0788-222890",
    serves_scheme_codes: ["TERM_LOAN", "STAND_UP_INDIA_WOMEN", "PMMY_MAHILA_UDYAMI"],
  },
  // --- RAIPUR DISTRICT ---
  {
    id: 7,
    branch_name: "SBI Arang Branch",
    short_name: "SBI Arang",
    institution_name: "State Bank of India",
    institution_type: "PSB",
    ifsc_code: "SBIN0010828",
    district: "Raipur",
    block: "Arang",
    lat: 21.1965,
    lon: 81.9664,
    fund_quota_remaining: 1600000,
    is_solvent: true,
    afo_name: "Shri Alok Baghel",
    afo_desk: "Counter 02",
    phone: "0771-288220",
    serves_scheme_codes: ["MICRO_FINANCE", "TERM_LOAN", "PMMY_MAHILA_UDYAMI", "STAND_UP_INDIA_WOMEN"],
  },
  {
    id: 8,
    branch_name: "CRGB Arang Branch",
    short_name: "CRGB Arang",
    institution_name: "Chhattisgarh Rajya Gramin Bank",
    institution_type: "RRB",
    ifsc_code: "CRGB0000104",
    district: "Raipur",
    block: "Arang",
    lat: 21.1980,
    lon: 81.9642,
    fund_quota_remaining: 700000,
    is_solvent: true,
    afo_name: "Smt. Rekha Sahu",
    afo_desk: "Desk 01",
    phone: "0771-288115",
    serves_scheme_codes: ["MICRO_FINANCE", "PMMY_MAHILA_UDYAMI", "NSFDC_MAHILA_SAMRIDHI"],
  },
  {
    id: 9,
    branch_name: "SBI Abhanpur Branch",
    short_name: "SBI Abhanpur",
    institution_name: "State Bank of India",
    institution_type: "PSB",
    ifsc_code: "SBIN0013487",
    district: "Raipur",
    block: "Abhanpur",
    lat: 21.0543,
    lon: 81.7485,
    fund_quota_remaining: 2200000,
    is_solvent: true,
    afo_name: "Shri Santosh Tandon",
    afo_desk: "Counter 03",
    phone: "0771-244301",
    serves_scheme_codes: ["MICRO_FINANCE", "TERM_LOAN", "STAND_UP_INDIA_WOMEN", "PMMY_MAHILA_UDYAMI"],
  },
  {
    id: 10,
    branch_name: "CRGB Telibandha Branch",
    short_name: "CRGB Raipur",
    institution_name: "Chhattisgarh Rajya Gramin Bank",
    institution_type: "RRB",
    ifsc_code: "CRGB0000142",
    district: "Raipur",
    block: "Dharsiwa",
    lat: 21.2330,
    lon: 81.6890,
    fund_quota_remaining: 1100000,
    is_solvent: true,
    afo_name: "Smt. Neelam Yadav",
    afo_desk: "Desk 02",
    phone: "0771-242890",
    serves_scheme_codes: ["MICRO_FINANCE", "PMMY_MAHILA_UDYAMI", "NSFDC_MAHILA_SAMRIDHI"],
  },
  {
    id: 11,
    branch_name: "Raipur District Antyavasayi Co-op",
    short_name: "Raipur Co-op",
    institution_name: "Chhattisgarh State Channelizing Agency (SCA)",
    institution_type: "SCA",
    ifsc_code: "SCA-RAIP-01",
    district: "Raipur",
    block: "Dharsiwa",
    lat: 21.2514,
    lon: 81.6296,
    fund_quota_remaining: 5000000,
    is_solvent: true,
    afo_name: "Shri M.K. Sharma",
    afo_desk: "Nodal Cell",
    phone: "0771-242100",
    serves_scheme_codes: ["NSFDC_MAHILA_SAMRIDHI", "MICRO_FINANCE", "TERM_LOAN", "CG_UDYAM_KRANTI", "CG_MMYSY"],
  },
  // --- GOVERNMENT LENDING AGENCIES / DTIC / SIDBI / CO-OP ---
  {
    id: 12,
    branch_name: "DTIC (District Industries Centre) Durg",
    short_name: "DTIC / DIC Durg",
    institution_name: "Directorate of Industries (DTIC/DIC) — Govt. Agency",
    institution_type: "SCA",
    ifsc_code: null,
    district: "Durg",
    block: "Durg",
    lat: 21.1862,
    lon: 81.2795,
    fund_quota_remaining: 8000000,
    is_solvent: true,
    afo_name: "General Manager (DIC)",
    afo_desk: "PMEGP / MMYSY Cell",
    phone: "0788-232245",
    serves_scheme_codes: ["PMEGP", "CG_UDYAM_KRANTI", "CG_MMYSY", "PM_VISHWAKARMA", "TERM_LOAN"],
  },
  {
    id: 13,
    branch_name: "DTIC (District Industries Centre) Raipur",
    short_name: "DTIC / DIC Raipur",
    institution_name: "Directorate of Industries (DTIC/DIC) — Govt. Agency",
    institution_type: "SCA",
    ifsc_code: null,
    district: "Raipur",
    block: "Dharsiwa",
    lat: 21.2442,
    lon: 81.6412,
    fund_quota_remaining: 10000000,
    is_solvent: true,
    afo_name: "Nodal Officer (DTIC)",
    afo_desk: "Udyam Cell",
    phone: "0771-242618",
    serves_scheme_codes: ["PMEGP", "CG_UDYAM_KRANTI", "CG_MMYSY", "PM_VISHWAKARMA", "TERM_LOAN"],
  },
  {
    id: 14,
    branch_name: "SIDBI Raipur MSME Office",
    short_name: "SIDBI Raipur",
    institution_name: "Small Industries Development Bank of India (SIDBI)",
    institution_type: "SCA",
    ifsc_code: null,
    district: "Raipur",
    block: "Dharsiwa",
    lat: 21.2478,
    lon: 81.6476,
    fund_quota_remaining: 12000000,
    is_solvent: true,
    afo_name: "MSME Credit Desk",
    afo_desk: "Pandri Regional Cell",
    phone: "0771-258240",
    serves_scheme_codes: ["TERM_LOAN", "PMEGP", "STAND_UP_INDIA_WOMEN", "PMMY_MAHILA_UDYAMI", "MICRO_FINANCE"],
  },
  {
    id: 15,
    branch_name: "DCCB Patan Co-op Credit Branch",
    short_name: "DCCB Co-op Patan",
    institution_name: "Zila Sahakari Kendriya Bank (Durg Co-op)",
    institution_type: "SCA",
    ifsc_code: "UTIB0SJSD01",
    district: "Durg",
    block: "Patan",
    lat: 21.0352,
    lon: 81.5345,
    fund_quota_remaining: 1500000,
    is_solvent: true,
    afo_name: "Branch Nodal Officer",
    afo_desk: "Co-op Credit Desk",
    phone: "0788-262412",
    serves_scheme_codes: ["MICRO_FINANCE", "PMMY_MAHILA_UDYAMI", "CG_MMYSY", "CG_UDYAM_KRANTI", "PM_VISHWAKARMA"],
  },
  {
    id: 21,
    branch_name: "DCCB Arang Co-op Credit Branch",
    short_name: "DCCB Co-op Arang",
    institution_name: "Zila Sahakari Kendriya Bank (Raipur Co-op)",
    institution_type: "SCA",
    ifsc_code: null,
    district: "Raipur",
    block: "Arang",
    lat: 21.1995,
    lon: 81.9685,
    fund_quota_remaining: 1400000,
    is_solvent: true,
    afo_name: "Co-op Credit Manager",
    afo_desk: "Desk 02",
    phone: "0771-288310",
    serves_scheme_codes: ["MICRO_FINANCE", "PMMY_MAHILA_UDYAMI", "CG_MMYSY", "CG_UDYAM_KRANTI", "PM_VISHWAKARMA"],
  },
  // --- RBI-REGISTERED NBFCs & MICROFINANCE INSTITUTIONS (NBFC_MFI) ---
  {
    id: 16,
    branch_name: "Spandana Sphoorty NBFC-MFI Patan",
    short_name: "Spandana NBFC Patan",
    institution_name: "Spandana Sphoorty Financial Ltd (NBFC-MFI)",
    institution_type: "NBFC_MFI",
    ifsc_code: null,
    district: "Durg",
    block: "Patan",
    lat: 21.0381,
    lon: 81.5412,
    fund_quota_remaining: 1200000,
    is_solvent: true,
    afo_name: "Field Credit Officer",
    afo_desk: "MFI Kendra",
    phone: "0788-262580",
    serves_scheme_codes: ["MICRO_FINANCE", "PMMY_MAHILA_UDYAMI", "PM_SVANIDHI"],
  },
  {
    id: 17,
    branch_name: "Annapurna Finance NBFC-MFI Durg",
    short_name: "Annapurna NBFC Durg",
    institution_name: "Annapurna Finance Pvt Ltd (MUDRA Partner NBFC-MFI)",
    institution_type: "NBFC_MFI",
    ifsc_code: null,
    district: "Durg",
    block: "Durg",
    lat: 21.1938,
    lon: 81.2912,
    fund_quota_remaining: 2500000,
    is_solvent: true,
    afo_name: "Area Credit Lead",
    afo_desk: "MUDRA / JLG Desk",
    phone: "0788-232710",
    serves_scheme_codes: ["MICRO_FINANCE", "PMMY_MAHILA_UDYAMI", "PM_SVANIDHI", "TERM_LOAN"],
  },
  {
    id: 18,
    branch_name: "Satin Creditcare NBFC-MFI Dhamdha",
    short_name: "Satin NBFC Dhamdha",
    institution_name: "Satin Creditcare Network Ltd (NBFC-MFI)",
    institution_type: "NBFC_MFI",
    ifsc_code: null,
    district: "Durg",
    block: "Dhamdha",
    lat: 21.4445,
    lon: 81.3168,
    fund_quota_remaining: 1100000,
    is_solvent: true,
    afo_name: "Cluster Coordinator",
    afo_desk: "Micro-Enterprise Desk",
    phone: "07821-233540",
    serves_scheme_codes: ["MICRO_FINANCE", "PMMY_MAHILA_UDYAMI", "PM_SVANIDHI"],
  },
  {
    id: 19,
    branch_name: "CreditAccess Grameen NBFC-MFI Arang",
    short_name: "CA Grameen NBFC Arang",
    institution_name: "CreditAccess Grameen Ltd (NBFC-MFI)",
    institution_type: "NBFC_MFI",
    ifsc_code: null,
    district: "Raipur",
    block: "Arang",
    lat: 21.1950,
    lon: 81.9618,
    fund_quota_remaining: 1300000,
    is_solvent: true,
    afo_name: "Kendra Manager",
    afo_desk: "Rural Lending Desk",
    phone: "0771-288445",
    serves_scheme_codes: ["MICRO_FINANCE", "PMMY_MAHILA_UDYAMI", "PM_SVANIDHI"],
  },
  {
    id: 20,
    branch_name: "Muthoot Microfin NBFC-MFI Abhanpur",
    short_name: "Muthoot NBFC Abhanpur",
    institution_name: "Muthoot Microfin Ltd (NBFC-MFI)",
    institution_type: "NBFC_MFI",
    ifsc_code: null,
    district: "Raipur",
    block: "Abhanpur",
    lat: 21.0568,
    lon: 81.7510,
    fund_quota_remaining: 1250000,
    is_solvent: true,
    afo_name: "Branch Credit Lead",
    afo_desk: "MFI Desk",
    phone: "0771-244612",
    serves_scheme_codes: ["MICRO_FINANCE", "PMMY_MAHILA_UDYAMI", "PM_SVANIDHI"],
  },
];

const INSTITUTION_TYPE_BADGES = {
  PSB: {
    label: { en: "Public Bank", hi: "सरकारी बैंक (PSB)", hne: "सरकारी बैंक (PSB)", mr: "सरकारी बँक", ta: "பொது வங்கி" },
    cls: "bg-sky-50 text-sky-800 border-sky-200",
  },
  RRB: {
    label: { en: "Rural Bank", hi: "ग्रामीण बैंक (RRB)", hne: "ग्रामीण बैंक (RRB)", mr: "ग्रामीण बँक", ta: "கிராமிய வங்கி" },
    cls: "bg-teal-50 text-teal-800 border-teal-200",
  },
  SCA: {
    label: { en: "Govt Agency / Co-op", hi: "सरकारी ऋण संस्था / Co-op", hne: "सरकारी करजा संस्था", mr: "शासकीय संस्था / सह.", ta: "அரசு நிறுவனம் / கூட்டுறவு" },
    cls: "bg-amber-50 text-amber-900 border-amber-300",
  },
  NBFC_MFI: {
    label: { en: "NBFC / Microfinance", hi: "NBFC / माइक्रोफाइनेंस", hne: "NBFC / करजा संस्था", mr: "NBFC / मायक्रोफायनान्स", ta: "NBFC / நுண்நிதி" },
    cls: "bg-purple-50 text-purple-800 border-purple-200",
  },
};

const I18N = {
  en: {
    mapTitle: "Google Maps Lending & Branch Navigator",
    badge: "Spatial Engine Active",
    overviewBadge: "Nearest Banks, Govt Agencies & NBFCs",
    directionsBadge: "Route Active",
    openGoogleMaps: "Open in Google Maps",
    youAreHere: "Your Location",
    servicingBranch: "Allocated Lending Institution",
    partnerBranch: "Alternate Lending Partner",
    quotaActive: "Stand-Up Quota Active",
    quotaAmount: "Quota Available",
    ifsc: "IFSC",
    phone: "Direct Helpdesk",
    afo: "Officer / Desk",
    distance: "Distance",
    directRoute: "Direct Service Route",
    getDirections: "Turn-by-Turn Directions",
    mapView: "Roadmap",
    satelliteView: "Satellite",
    routeView: "Directions",
    pinView: "Branch Pin",
    overviewView: "Nearby Lenders",
    chooseBankCTA: "Nearest Banks, Govt Lending Agencies & NBFCs (Select for Route):",
    allBanksBtn: "← View All Nearby Lenders",
    viewRouteBtn: "Show Route",
    clickPrompt: "Click any Bank, Govt Lending Agency (DTIC/SIDBI/Co-op), or NBFC-MFI above for driving directions.",
    selectedBankHeading: "Directions to Selected Lender",
    filterAll: "All Lenders",
    filterBanks: "Banks (SBI / CRGB)",
    filterGovt: "Govt Agencies (DTIC / SIDBI / Co-op)",
    filterNbfc: "NBFCs & MFIs",
    overviewLegend: "Nearest Banks, Govt Agencies & NBFCs",
  },
  hi: {
    mapTitle: "गूगल मैप्स बैंक, सरकारी ऋण संस्था व NBFC नेविगेटर",
    badge: "जियो-स्पेशल इंजन सक्रिय",
    overviewBadge: "निकटतम बैंक, सरकारी संस्था व NBFC",
    directionsBadge: "रूट सक्रिय",
    openGoogleMaps: "गूगल मैप्स में खोलें",
    youAreHere: "आपका स्थान",
    servicingBranch: "आवंटित मुख्य ऋण संस्था",
    partnerBranch: "वैकल्पिक ऋण पार्टनर",
    quotaActive: "स्टैंड-अप कोटा सक्रिय",
    quotaAmount: "उपलब्ध कोटा",
    ifsc: "IFSC कोड",
    phone: "हेल्पडेस्क फ़ोन",
    afo: "अधिकारी / डेस्क",
    distance: "दूरी",
    directRoute: "प्रत्यक्ष सेवा रूट",
    getDirections: "दिशा-निर्देश (Directions)",
    mapView: "नक्शा",
    satelliteView: "सैटेलाइट",
    routeView: "रूट (Directions)",
    pinView: "संस्था पिन",
    overviewView: "निकटतम संस्थाएं",
    chooseBankCTA: "निकटतम बैंक, सरकारी ऋण संस्थाएं (DTIC/SIDBI/Co-op) व NBFC-MFI (रास्ते हेतु चुनें):",
    allBanksBtn: "← सभी निकटतम ऋण संस्थाएं देखें",
    viewRouteBtn: "रास्ता देखें",
    clickPrompt: "अपने स्थान से सीधा रास्ता देखने के लिए ऊपर किसी भी बैंक, सरकारी ऋण संस्था या NBFC पर क्लिक करें।",
    selectedBankHeading: "चयनित ऋण संस्था का प्रत्यक्ष रूट (Directions)",
    filterAll: "सभी संस्थाएं",
    filterBanks: "बैंक (SBI / CRGB)",
    filterGovt: "सरकारी संस्थाएं (DTIC / SIDBI / Co-op)",
    filterNbfc: "NBFC व माइक्रोफाइनेंस",
    overviewLegend: "बैंक, सरकारी ऋण संस्था व NBFC मानचित्र",
  },
  hne: {
    mapTitle: "गूगल मैप्स बैंक, सरकारी करजा संस्था अउ NBFC रस्ता",
    badge: "जियो-स्पेशल इंजन सक्रिय",
    overviewBadge: "नजदीकी बैंक, सरकारी संस्था अउ NBFC",
    directionsBadge: "रस्ता सक्रिय",
    openGoogleMaps: "गूगल मैप्स म खोलव",
    youAreHere: "तुम्हर जगह",
    servicingBranch: "मुख्य करजा संस्था",
    partnerBranch: "दूसर करजा संस्था",
    quotaActive: "कोटा सक्रिय",
    quotaAmount: "उपलब्ध कोटा",
    ifsc: "IFSC कोड",
    phone: "हेल्पडेस्क फोन",
    afo: "अधिकारी / डेस्क",
    distance: "दूरी",
    directRoute: "सीधा रस्ता",
    getDirections: "रास्ता देखव (Directions)",
    mapView: "नक्सा",
    satelliteView: "सैटेलाइट",
    routeView: "रस्ता",
    pinView: "संस्था पिन",
    overviewView: "नजदीकी संस्था मन",
    chooseBankCTA: "नजदीकी बैंक, सरकारी करजा संस्था अउ NBFC-MFI (रस्ता देखे बर चुनव):",
    allBanksBtn: "← सबो नजदीकी संस्था देखव",
    viewRouteBtn: "रस्ता देखव",
    clickPrompt: "सीधा रस्ता देखे बर ऊपर कोनो भी बैंक, सरकारी करजा संस्था या NBFC म क्लिक करव।",
    selectedBankHeading: "चुने गे संस्था तक के सीधा रस्ता",
    filterAll: "सबो संस्था",
    filterBanks: "बैंक (SBI / CRGB)",
    filterGovt: "सरकारी संस्था (DTIC / SIDBI / Co-op)",
    filterNbfc: "NBFC अउ माइक्रोफाइनेंस",
    overviewLegend: "बैंक, सरकारी संस्था अउ NBFC नक्सा",
  },
  mr: {
    mapTitle: "गुगल मॅप्स बँक, शासकीय संस्था व NBFC नेव्हिगेटर",
    badge: "स्थानिक जिओ-इंजिन सक्रिय",
    overviewBadge: "जवळपासच्या बँका, शासकीय संस्था व NBFC",
    directionsBadge: "मार्ग सक्रिय",
    openGoogleMaps: "गुगल मॅप्समध्ये उघडा",
    youAreHere: "तुमचे स्थान",
    servicingBranch: "वाटप केलेली कर्ज संस्था",
    partnerBranch: "पर्यायी कर्ज संस्था",
    quotaActive: "कोटा सक्रिय",
    quotaAmount: "उपलब्ध कोटा",
    ifsc: "IFSC कोड",
    phone: "हेल्पडेस्क फोन",
    afo: "अधिकारी / डेस्क",
    distance: "अंतर",
    directRoute: "थेट सेवा मार्ग",
    getDirections: "मार्गदर्शन मिळवा",
    mapView: "नकाशा",
    satelliteView: "उपग्रह",
    routeView: "मार्ग",
    pinView: "संस्था पिन",
    overviewView: "जवळपासच्या संस्था",
    chooseBankCTA: "तुमच्या जवळच्या बँका, शासकीय कर्ज संस्था आणि NBFC-MFI (मार्गासाठी निवडा):",
    allBanksBtn: "← जवळपासच्या सर्व कर्ज संस्था पहा",
    viewRouteBtn: "मार्ग पहा",
    clickPrompt: "थेट मार्ग पाहण्यासाठी वरील कोणत्याही बँक, शासकीय संस्था किंवा NBFC वर क्लिक करा.",
    selectedBankHeading: "निवडलेल्या कर्ज संस्थेचा थेट मार्ग (Directions)",
    filterAll: "सर्व संस्था",
    filterBanks: "बँका (SBI / CRGB)",
    filterGovt: "शासकीय संस्था (DTIC / SIDBI / Co-op)",
    filterNbfc: "NBFC व मायक्रोफायनान्स",
    overviewLegend: "बँका, शासकीय संस्था व NBFC",
  },
  ta: {
    mapTitle: "கூகிள் வரைபட வங்கி, அரசு கடன் & NBFC வழிகாட்டி",
    badge: "புவிசார் சேவை செயலில்",
    overviewBadge: "அருகிலுள்ள வங்கிகள், அரசு நிறுவனங்கள் & NBFC",
    directionsBadge: "பாதை செயலில்",
    openGoogleMaps: "கூகிள் வரைபடத்தில் திறக்க",
    youAreHere: "உங்கள் இருப்பிடம்",
    servicingBranch: "ஒதுக்கப்பட்ட கடன் நிறுவனம்",
    partnerBranch: "மாற்று கடன் நிறுவனம்",
    quotaActive: "கோட்டா செயலில் உள்ளது",
    quotaAmount: "கிடைக்கும் ஒதுக்கீடு",
    ifsc: "IFSC குறியீடு",
    phone: "உதவி மையம்",
    afo: "அலுவலர் / பிரிவு",
    distance: "தொலைவு",
    directRoute: "நேரடி சேவை பாதை",
    getDirections: "வழிகாட்டுதலைப் பெறுக",
    mapView: "வரைபடம்",
    satelliteView: "செயற்கைக்கோள்",
    routeView: "பாதை",
    pinView: "கிளை பின்",
    overviewView: "அருகிலுள்ள நிறுவனங்கள்",
    chooseBankCTA: "அருகிலுள்ள வங்கிகள், அரசு கடன் நிறுவனங்கள் & NBFC-MFI (வழியைப் பார்க்க தேர்ந்தெடுக்கவும்):",
    allBanksBtn: "← அருகிலுள்ள அனைத்து கடன் நிறுவனங்கள்",
    viewRouteBtn: "பாதை காண்க",
    clickPrompt: "நேரடி வழியைக் காண மேலே உள்ள வங்கி, அரசு கடன் நிறுவனம் அல்லது NBFC-ஐத் தேர்ந்தெடுக்கவும்.",
    selectedBankHeading: "தேர்ந்தெடுக்கப்பட்ட கடன் நிறுவனப் பாதை",
    filterAll: "அனைத்து நிறுவனங்கள்",
    filterBanks: "வங்கிகள் (SBI / CRGB)",
    filterGovt: "அரசு நிறுவனங்கள் (DTIC / SIDBI)",
    filterNbfc: "NBFC & நுண்நிதி",
    overviewLegend: "வங்கிகள், அரசு நிறுவனங்கள் & NBFC",
  },
};

export default function SpatialBranchMap({
  applicantLat = 21.0366,
  applicantLon = 81.5369,
  applicantLabel = "Patan Village Center",
  branch = null,
  nearbyBranches = null,
  schemeCode = "MICRO_FINANCE",
  loanAmount = 90000,
  lang = "hi",
  className = "",
}) {
  const [liveBranch, setLiveBranch] = useState(branch);
  const [liveNearby, setLiveNearby] = useState(nearbyBranches);
  // Default to null: First show nearest banks overview; only show directions when user selects a bank
  const [selectedBranchId, setSelectedBranchId] = useState(null);
  const [institutionFilter, setInstitutionFilter] = useState("ALL"); // 'ALL' | 'BANK' | 'GOVT_AGENCY' | 'NBFC_MFI'
  const [mapType, setMapType] = useState("m"); // 'm' = Roadmap, 'k' = Satellite
  const [viewStyle, setViewStyle] = useState("route"); // 'route' | 'pin'

  const t = I18N[lang] || I18N.hi;

  // Attempt live spatial router fetch from backend
  useEffect(() => {
    let cancelled = false;
    const fetchSpatial = async () => {
      try {
        const url = `http://localhost:8000/api/schemes/partner-branches?lat=${applicantLat}&lon=${applicantLon}&scheme_code=${encodeURIComponent(schemeCode || "MICRO_FINANCE")}&loan_amount=${loanAmount || 90000}`;
        const res = await fetch(url);
        if (res.ok) {
          const data = await res.json();
          if (!cancelled && data.assigned_partner) {
            setLiveBranch(data.assigned_partner);
            if (data.all_branches?.length) {
              setLiveNearby(data.all_branches);
            }
          }
        }
      } catch (e) {
        // Fall back gracefully to client-side spatial sorting
      }
    };
    fetchSpatial();
    return () => {
      cancelled = true;
    };
  }, [applicantLat, applicantLon, schemeCode, loanAmount]);

  // Compute distances & sort branches by proximity to applicantLat, applicantLon
  const sortedBranches = useMemo(() => {
    const pool = liveNearby && liveNearby.length > 0
      ? liveNearby
      : (nearbyBranches && nearbyBranches.length > 0 ? nearbyBranches : DEFAULT_SEED_BRANCHES);

    return pool.map((b) => {
      const d = haversineKm(applicantLat, applicantLon, b.lat, b.lon);
      return {
        ...b,
        distance_km: b.distance_km != null ? b.distance_km : d,
      };
    }).sort((a, b) => a.distance_km - b.distance_km);
  }, [liveNearby, nearbyBranches, applicantLat, applicantLon]);

  const filteredBranches = useMemo(() => {
    if (institutionFilter === "BANK") {
      return sortedBranches.filter((b) => b.institution_type === "PSB" || b.institution_type === "RRB");
    }
    if (institutionFilter === "GOVT_AGENCY") {
      return sortedBranches.filter((b) => b.institution_type === "SCA");
    }
    if (institutionFilter === "NBFC_MFI") {
      return sortedBranches.filter((b) => b.institution_type === "NBFC_MFI");
    }
    return sortedBranches;
  }, [sortedBranches, institutionFilter]);

  // When applicant coordinates change (user picks another block), reset to overview mode
  useEffect(() => {
    setSelectedBranchId(null);
  }, [applicantLat, applicantLon]);

  const cleanBlock = extractCleanBlock(applicantLabel);

  // Active selected branch (when user clicks a bank)
  const selectedBranch = selectedBranchId
    ? sortedBranches.find((b) => b.id === selectedBranchId) || sortedBranches[0]
    : null;

  const branchLat = selectedBranch?.lat || applicantLat;
  const branchLon = selectedBranch?.lon || applicantLon;
  const branchName = selectedBranch?.branch_name || selectedBranch?.name || "";
  const branchIfsc = selectedBranch?.ifsc_code || selectedBranch?.ifsc || "";
  const displayDist = selectedBranch
    ? (selectedBranch.distance_km != null ? selectedBranch.distance_km : haversineKm(applicantLat, applicantLon, branchLat, branchLon))
    : 0;

  // Embed URL logic:
  // 1. Initial State (selectedBranchId == null): Show nearest banks around applicant's location
  // 2. Selected State (selectedBranchId != null): Show turn-by-turn route to the selected bank
  let embedUrl = "";
  let googleMapsNavUrl = "";

  const mapLang = lang === "hne" ? "hi" : lang;

  if (!selectedBranchId) {
    // Show nearest banks, government lending agencies & NBFC-MFIs around applicant location
    const queryByFilter = {
      ALL: `Banks, NBFC microfinance, and DIC loan offices near ${cleanBlock} Chhattisgarh`,
      BANK: `Public and rural bank branches near ${cleanBlock} Chhattisgarh`,
      GOVT_AGENCY: `DIC District Industries Centre cooperative bank SIDBI near ${cleanBlock} Chhattisgarh`,
      NBFC_MFI: `NBFC microfinance Mudra loan institutions near ${cleanBlock} Chhattisgarh`,
    };
    const overviewQuery = queryByFilter[institutionFilter] || queryByFilter.ALL;
    embedUrl = `https://maps.google.com/maps?q=${encodeURIComponent(overviewQuery)}&ll=${applicantLat},${applicantLon}&t=${mapType}&hl=${mapLang}&z=13&output=embed`;
    googleMapsNavUrl = `https://www.google.com/maps/search/${encodeURIComponent(overviewQuery)}/@${applicantLat},${applicantLon},13z`;
  } else {
    // Turn-by-turn route between applicant location and the selected bank
    embedUrl = viewStyle === "route"
      ? `https://maps.google.com/maps?saddr=${applicantLat},${applicantLon}&daddr=${branchLat},${branchLon}&t=${mapType}&hl=${mapLang}&z=13&output=embed`
      : `https://maps.google.com/maps?q=${branchLat},${branchLon}&ll=${branchLat},${branchLon}&t=${mapType}&hl=${mapLang}&z=15&output=embed`;
    googleMapsNavUrl = `https://www.google.com/maps/dir/?api=1&origin=${applicantLat},${applicantLon}&destination=${branchLat},${branchLon}&travelmode=driving`;
  }

  return (
    <div className={`flex flex-col bg-white rounded-2xl border border-[#d6c4b1] shadow-xs overflow-hidden ${className}`}>
      {/* Top Map Control Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 bg-[#fbf9f5] border-b border-[#e8dfcf] text-xs">
        <div className="flex items-center gap-2.5">
          <span className="flex h-2.5 w-2.5 relative">
            <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
              selectedBranchId ? "bg-emerald-400" : "bg-indigo-400"
            }`}></span>
            <span className={`relative inline-flex rounded-full h-2.5 w-2.5 ${
              selectedBranchId ? "bg-emerald-500" : "bg-indigo-500"
            }`}></span>
          </span>
          <span className="font-semibold text-[#221a10]">
            {selectedBranchId ? `${t.selectedBankHeading}: ${selectedBranch?.short_name || branchName}` : t.mapTitle}
          </span>
          <span className={`hidden sm:inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
            selectedBranchId
              ? "bg-[#e8f5e9] text-[#1b5e20] border-[#c8e6c9]"
              : "bg-[#eef2ff] text-[#3730a3] border-[#c7d2fe]"
          }`}>
            <span>{selectedBranchId ? t.directionsBadge : t.overviewBadge}</span>
          </span>
        </div>

        {/* View Switchers & Native Maps Links */}
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          {/* Back to All Banks Overview button (visible when a bank is selected) */}
          {selectedBranchId && (
            <button
              type="button"
              onClick={() => setSelectedBranchId(null)}
              className="px-2.5 py-1 text-[11px] font-semibold text-[#845400] bg-white hover:bg-[#fff5e9] rounded-lg border border-[#d6c4b1] shadow-2xs transition-all cursor-pointer flex items-center gap-1"
              title="Return to nearest banks overview map"
            >
              <span>{t.allBanksBtn}</span>
            </button>
          )}

          {/* Route vs Pin Toggle (shown when bank is selected) */}
          {selectedBranchId && (
            <div className="inline-flex items-center bg-white border border-[#d6c4b1] rounded-lg p-0.5 shadow-2xs">
              <button
                type="button"
                onClick={() => setViewStyle("route")}
                className={`px-2 py-1 text-[11px] font-medium rounded-md transition-all cursor-pointer ${
                  viewStyle === "route"
                    ? "bg-[#221a10] text-white font-semibold"
                    : "text-[#514536] hover:text-[#221a10]"
                }`}
              >
                {t.routeView}
              </button>
              <button
                type="button"
                onClick={() => setViewStyle("pin")}
                className={`px-2 py-1 text-[11px] font-medium rounded-md transition-all cursor-pointer ${
                  viewStyle === "pin"
                    ? "bg-[#221a10] text-white font-semibold"
                    : "text-[#514536] hover:text-[#221a10]"
                }`}
              >
                {t.pinView}
              </button>
            </div>
          )}

          {/* Map Type Toggle (Roadmap / Satellite) */}
          <div className="inline-flex items-center bg-white border border-[#d6c4b1] rounded-lg p-0.5 shadow-2xs">
            <button
              type="button"
              onClick={() => setMapType("m")}
              className={`px-2 py-1 text-[11px] font-medium rounded-md transition-all cursor-pointer ${
                mapType === "m"
                  ? "bg-[#221a10] text-white font-semibold"
                  : "text-[#514536] hover:text-[#221a10]"
              }`}
            >
              {t.mapView}
            </button>
            <button
              type="button"
              onClick={() => setMapType("k")}
              className={`px-2 py-1 text-[11px] font-medium rounded-md transition-all cursor-pointer ${
                mapType === "k"
                  ? "bg-[#221a10] text-white font-semibold"
                  : "text-[#514536] hover:text-[#221a10]"
              }`}
            >
              {t.satelliteView}
            </button>
          </div>

          {/* Open in Google Maps Native App / Web */}
          <a
            href={googleMapsNavUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="px-3 py-1 text-[11px] font-semibold text-[#845400] bg-white hover:bg-[#fff5e9] rounded-lg border border-[#d6c4b1] shadow-2xs transition-all flex items-center gap-1 cursor-pointer"
            title={selectedBranchId ? "Open route in Google Maps" : "Search banks in Google Maps"}
          >
            <span>Google Maps</span>
            <span className="text-[10px]">↗</span>
          </a>
        </div>
      </div>

      {/* Nearest Banks Interactive Selection Cards */}
      <div className="px-4 py-3 bg-[#fdfbf7] border-b border-[#e8dfcf]">
        <div className="flex items-center justify-between gap-2 mb-2">
          <span className="text-xs font-semibold text-[#3d2f1f] flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#845400]"></span>
            <span>{t.chooseBankCTA}</span>
          </span>
          {selectedBranchId && (
            <button
              type="button"
              onClick={() => setSelectedBranchId(null)}
              className="text-[11px] font-semibold text-[#845400] hover:underline cursor-pointer"
            >
              {t.allBanksBtn}
            </button>
          )}
        </div>

        {/* Category Filter Tabs (All, Banks, Govt Agencies, NBFCs) */}
        <div className="flex flex-wrap items-center gap-1.5 mb-2.5">
          {[
            { id: "ALL", label: t.filterAll },
            { id: "BANK", label: t.filterBanks },
            { id: "GOVT_AGENCY", label: t.filterGovt },
            { id: "NBFC_MFI", label: t.filterNbfc },
          ].map((tab) => {
            const active = institutionFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setInstitutionFilter(tab.id);
                  setSelectedBranchId(null);
                }}
                className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border transition-all cursor-pointer ${
                  active
                    ? "bg-[#845400] text-white border-[#845400] shadow-2xs"
                    : "bg-white text-[#514536] border-[#dcd2c4] hover:border-[#845400]/60"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Proximity Cards for Nearest Banks, Govt Lending Agencies & NBFC-MFIs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
          {filteredBranches.slice(0, 6).map((b, idx) => {
            const isSelected = selectedBranchId === b.id;
            const badgeMeta = INSTITUTION_TYPE_BADGES[b.institution_type] || INSTITUTION_TYPE_BADGES.PSB;
            const badgeLabel = badgeMeta.label[lang] || badgeMeta.label.hi;
            return (
              <button
                key={b.id || idx}
                type="button"
                onClick={() => setSelectedBranchId(b.id)}
                className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between gap-1.5 ${
                  isSelected
                    ? "bg-[#fff8ee] border-[#845400] shadow-xs ring-2 ring-[#845400]/40"
                    : "bg-white border-[#dcd2c4] hover:border-[#845400]/60 hover:bg-[#fefcf9]"
                }`}
              >
                <div className="flex items-start justify-between gap-1.5 w-full">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className={`w-4 h-4 rounded-full text-[10px] font-bold flex items-center justify-center shrink-0 ${
                      isSelected ? "bg-[#845400] text-white" : "bg-stone-200 text-stone-700"
                    }`}>
                      {idx + 1}
                    </span>
                    <span className="font-bold text-[12px] text-[#221a10] leading-tight line-clamp-1">
                      {b.short_name || b.branch_name}
                    </span>
                  </div>
                  <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full shrink-0 ${
                    isSelected ? "bg-[#845400] text-white" : "bg-emerald-50 text-emerald-800 border border-emerald-200"
                  }`}>
                    ~{b.distance_km} km
                  </span>
                </div>

                <div className="flex items-center justify-between gap-1.5 text-[10px] text-stone-500 w-full pt-1 border-t border-stone-100">
                  <span className={`px-1.5 py-0.5 rounded border font-semibold truncate ${badgeMeta.cls}`}>
                    {badgeLabel}
                  </span>
                  <span className={`text-[11px] font-semibold flex items-center gap-0.5 shrink-0 ${
                    isSelected ? "text-[#845400] font-bold" : "text-emerald-700 hover:text-emerald-900"
                  }`}>
                    {isSelected ? "✓ Active Route" : `${t.viewRouteBtn} ➔`}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Embedded Google Maps Canvas */}
      <div className="relative w-full h-[320px] sm:h-[350px] bg-stone-100">
        <iframe
          src={embedUrl}
          title={
            selectedBranchId
              ? `Google Maps route from ${applicantLabel} to ${branchName}`
              : `Google Maps overview of nearest banks in ${cleanBlock}`
          }
          className="w-full h-full border-0"
          loading="lazy"
          allowFullScreen
          referrerPolicy="no-referrer-when-downgrade"
        />

        {/* Floating Quick Legend Badge */}
        <div className="absolute bottom-3 left-3 z-10 bg-white/95 backdrop-blur-md border border-[#d6c4b1] shadow-sm rounded-xl px-3 py-1.5 flex items-center gap-3 text-[11px] font-medium text-[#221a10] pointer-events-auto">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#d95c2e] inline-block shadow-xs"></span>
            <span>{applicantLabel || t.youAreHere}</span>
          </div>

          <span className="text-stone-300">•</span>

          {selectedBranchId ? (
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-[#15803d] inline-block shadow-xs"></span>
              <span className="font-semibold text-emerald-900">{branchName} (~{displayDist} km)</span>
            </div>
          ) : (
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-indigo-600 inline-block shadow-xs"></span>
              <span>{t.overviewLegend} ({cleanBlock} Area)</span>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Service Route & Direction Banner */}
      <div className="px-4 py-2.5 bg-[#f6f9f6] border-t border-[#dcebdc] flex items-center justify-between text-xs text-[#1e4620]">
        {selectedBranchId ? (
          <>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-bold text-emerald-800">
                {branchName}
              </span>
              <span className="text-stone-400">•</span>
              <span className="text-[#3b5e3c] font-semibold">
                {t.directRoute} (~{displayDist} km)
              </span>
              {branchIfsc && (
                <>
                  <span className="hidden md:inline text-stone-400">•</span>
                  <span className="hidden md:inline text-stone-600 font-mono text-[11px]">
                    IFSC: {branchIfsc}
                  </span>
                </>
              )}
              {selectedBranch?.afo_name && (
                <>
                  <span className="hidden lg:inline text-stone-400">•</span>
                  <span className="hidden lg:inline text-stone-600 text-[11px]">
                    AFO: {selectedBranch.afo_name}
                  </span>
                </>
              )}
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => setSelectedBranchId(null)}
                className="text-[11px] font-semibold text-[#845400] hover:underline cursor-pointer"
              >
                {t.allBanksBtn}
              </button>
              <a
                href={googleMapsNavUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-bold text-[#1b5e20] hover:text-[#0d3311] hover:underline flex items-center gap-1 text-xs"
              >
                <span>{t.getDirections}</span>
                <span>↗</span>
              </a>
            </div>
          </>
        ) : (
          <>
            <div className="flex items-center gap-2 text-stone-600">
              <span className="font-medium">
                {t.clickPrompt}
              </span>
            </div>

            <button
              type="button"
              onClick={() => {
                if (filteredBranches.length > 0) {
                  setSelectedBranchId(filteredBranches[0].id);
                }
              }}
              className="px-3 py-1 text-[11px] font-bold text-white bg-[#845400] hover:bg-[#6c4400] rounded-lg shadow-2xs transition-all cursor-pointer flex items-center gap-1 shrink-0"
            >
              <span>{t.viewRouteBtn} to {filteredBranches[0]?.short_name || "Nearest Lender"}</span>
              <span>➔</span>
            </button>
          </>
        )}
      </div>
    </div>
  );
}
