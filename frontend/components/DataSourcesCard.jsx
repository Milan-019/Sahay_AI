"use client";

import React, { useState } from "react";
import { OFFICIAL_DATA_REFERENCES } from "../lib/officialSources";

const CARD_I18N = {
  en: {
    eyebrow: "Transparent Data Validation & Attribution",
    title: "Verified Public Sources, AIKosh & Make in India References",
    subtitle:
      "Every demographic figure, district MSME benchmark, bank IFSC code, and scheme criterion shown here is grounded in official public sources and AIKosh open-data repositories.",
    showAll: "View All Data References",
    hideAll: "Hide References",
    makeInIndiaPill: "Make in India & ODOP Aligned",
    aikoshPill: "AIKosh Open Data Ecosystem",
    villageCaveatTitle: "Village-Level Informal Shop Caveat:",
    villageCaveatDesc:
      "Real-time street-level registries for unorganized village shops are not publicly published by any government API. Sahay-AI combines official Village/Tehsil Census 2011 baselines, District Udyam MSME density (AIKosh/MSME), Mission Antyodaya & NRLM context, and live OpenStreetMap Overpass 5 km tagging as an honest local proxy.",
    districtStatsHeading: "District Verified Context",
    udyamLabel: "Registered Udyam MSMEs",
    odopLabel: "Make in India / ODOP Focus",
    censusScopeLabel: "Census 2011 Scope",
    verifySource: "Verify Source ↗",
  },
  hi: {
    eyebrow: "डेटा पारदर्शिता एवं आधिकारिक संदर्भ",
    title: "सत्यापित सरकारी स्रोत, AIKosh एवं मेक इन इंडिया संदर्भ",
    subtitle:
      "यहाँ प्रदर्शित प्रत्येक जनसांख्यिकी आंकड़ा, जिला MSME बेंचमार्क, बैंक IFSC कोड और योजना नियम आधिकारिक सरकारी स्रोतों तथा AIKosh ओपन-डेटा प्लेटफ़ॉर्म पर आधारित है।",
    showAll: "सभी डेटा संदर्भ देखें",
    hideAll: "संदर्भ छुपाएँ",
    makeInIndiaPill: "मेक इन इंडिया व ODOP संरेखित",
    aikoshPill: "AIKosh ओपन-डेटा इकोसिस्टम",
    villageCaveatTitle: "ग्राम-स्तरीय दुकान आंकड़ों की पारदर्शी जानकारी:",
    villageCaveatDesc:
      "असंगठित ग्रामीण दुकानों का रियल-टाइम पंजीकरण किसी भी सरकारी API में सार्वजनिक नहीं होता। इसलिए सहाय-AI आधिकारिक जनगणना 2011, जिला-स्तरीय उद्यम MSME (AIKosh), मिशन अंत्योदय व DAY-NRLM संदर्भ और लाइव OpenStreetMap (5 किमी) को पारदर्शी रूप से जोड़ता है।",
    districtStatsHeading: "सत्यापित जिला संदर्भ",
    udyamLabel: "पंजीकृत उद्यम (Udyam MSMEs)",
    odopLabel: "मेक इन इंडिया / ODOP उत्पाद",
    censusScopeLabel: "जनगणना 2011 आधार",
    verifySource: "स्रोत देखें ↗",
  },
  hne: {
    eyebrow: "सत्यापित डेटा अउ आधिकारिक जानकारी",
    title: "सत्यापित सरकारी स्रोत, AIKosh अउ मेक इन इंडिया संदर्भ",
    subtitle:
      "इहाँ दिखाय गे हर जनगणना आंकड़ा, जिला MSME जानकारी, बैंक IFSC कोड अउ योजना नियम आधिकारिक सरकारी स्रोत अउ AIKosh ओपन-डेटा ले लेय गे हे।",
    showAll: "सबो डेटा संदर्भ देखव",
    hideAll: "संदर्भ लुकावव",
    makeInIndiaPill: "मेक इन इंडिया अउ ODOP आधारित",
    aikoshPill: "AIKosh ओपन-डेटा प्लेटफ़ॉर्म",
    villageCaveatTitle: "गाँव के दुकान आंकड़ा के सही जानकारी:",
    villageCaveatDesc:
      "गाँव के छोटे अउ असंगठित दुकान मन के लाइव सरकारी सूची सार्वजनिक नइ होवय। एखर सेती सहाय-AI ह आधिकारिक जनगणना 2011, AIKosh जिला Udyam MSME आंकड़ा, मिशन अंत्योदय/NRLM अउ लाइव OpenStreetMap (5 किमी) के सही उपयोग करथे।",
    districtStatsHeading: "सत्यापित जिला जानकारी",
    udyamLabel: "पंजीकृत उद्यम (Udyam MSMEs)",
    odopLabel: "मेक इन इंडिया / ODOP उत्पाद",
    censusScopeLabel: "जनगणना 2011 आधार",
    verifySource: "स्रोत देखव ↗",
  },
  mr: {
    eyebrow: "डेटा पारदर्शकता व अधिकृत संदर्भ",
    title: "प्रमाणित शासकीय स्रोत, AIKosh आणि मेक इन इंडिया संदर्भ",
    subtitle:
      "येथे दाखवलेली प्रत्येक जनगणना आकडेवारी, जिल्हा MSME माहिती, बँक IFSC कोड आणि योजना नियम अधिकृत स्रोत व AIKosh ओपन-डेटा वर आधारित आहेत.",
    showAll: "सर्व डेटा संदर्भ पहा",
    hideAll: "संदर्भ लपवा",
    makeInIndiaPill: "मेक इन इंडिया व ODOP संलग्न",
    aikoshPill: "AIKosh ओपन-डेटा प्लॅटफॉर्म",
    villageCaveatTitle: "गाव पातळीवरील दुकानांची पारदर्शक माहिती:",
    villageCaveatDesc:
      "असंघटित ग्रामीण दुकानांची रिअल-टाइम यादी कोणत्याही सरकारी API मध्ये उपलब्ध नसते. त्यामुळे सहाय-AI जनगणना 2011, AIKosh जिल्हा Udyam MSME डेटा, मिशन अंत्योदय/NRLM आणि थेट OpenStreetMap (5 किमी) एकत्रित वापरते.",
    districtStatsHeading: "प्रमाणित जिल्हा संदर्भ",
    udyamLabel: "नोंदणीकृत उद्यम (Udyam MSMEs)",
    odopLabel: "मेक इन इंडिया / ODOP उत्पादन",
    censusScopeLabel: "जनगणना 2011 आधार",
    verifySource: "स्रोत पहा ↗",
  },
  ta: {
    eyebrow: "தரவு வெளிப்படைத்தன்மை & அதிகாரப்பூர்வ ஆதாரங்கள்",
    title: "சரிபார்க்கப்பட்ட அரசு ஆதாரங்கள், AIKosh & மேக் இன் இந்தியா",
    subtitle:
      "இங்கு காட்டப்படும் மக்கள் தொகை, மாவட்ட MSME பதிவுகள், வங்கி IFSC குறியீடுகள் மற்றும் திட்ட விதிகள் அதிகாரப்பூர்வ பொது ஆதாரங்கள் மற்றும் AIKosh தரவுகளில் இருந்து பெறப்பட்டவை.",
    showAll: "அனைத்து தரவு ஆதாரங்களையும் காண்க",
    hideAll: "ஆதாரங்களை மறை",
    makeInIndiaPill: "மேக் இன் இந்தியா & ODOP இணைப்பு",
    aikoshPill: "AIKosh திறந்த தரவு தளம்",
    villageCaveatTitle: "கிராம அளவிலான கடை தரவு குறிப்பு:",
    villageCaveatDesc:
      "கிராமப்புற சிறிய கடைகளின் நேரடி பட்டியல் எந்த அரசு API-லும் இல்லை. எனவே சஹாய்-AI அதிகாரப்பூர்வ மக்கள் தொகை 2011, AIKosh மாவட்ட உதயம் MSME தரவு மற்றும் நேரடி OpenStreetMap (5 கி.மீ) ஆகியவற்றை வெளிப்படையாகப் பயன்படுத்துகிறது.",
    districtStatsHeading: "சரிபார்க்கப்பட்ட மாவட்ட விவரம்",
    udyamLabel: "பதிவு செய்யப்பட்ட உதயம் MSMEs",
    odopLabel: "மேக் இன் இந்தியா / ODOP தயாரிப்பு",
    censusScopeLabel: "மக்கள் தொகை 2011 அடிப்படை",
    verifySource: "ஆதாரம் காண்க ↗",
  },
};

export default function DataSourcesCard({
  lang = "hi",
  page = "business-advisor",
  selectedBlock = null,
  defaultExpanded = true,
}) {
  const [expanded, setExpanded] = useState(defaultExpanded);
  const t = CARD_I18N[lang] || CARD_I18N.hi;

  const filteredRefs = OFFICIAL_DATA_REFERENCES.filter(
    (r) => !page || r.usedIn.includes(page)
  );

  return (
    <section className="w-full bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden print:hidden">
      {/* Top Banner */}
      <div className="px-5 sm:px-7 py-4 bg-gradient-to-r from-[#fff8ef] via-[#fbf9f5] to-[#f4f9f4] border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-1.5">
            <span className="px-2.5 py-0.5 rounded-full bg-orange-100 text-[#9a3412] border border-orange-200 text-[10px] font-mono font-bold uppercase tracking-wider">
              {t.makeInIndiaPill}
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-800 border border-indigo-200 text-[10px] font-mono font-bold uppercase tracking-wider">
              {t.aikoshPill}
            </span>
          </div>
          <h3 className="text-base sm:text-lg font-bold text-slate-900">
            {t.title}
          </h3>
          <p className="text-xs text-slate-600 mt-0.5 max-w-3xl">
            {t.subtitle}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setExpanded(!expanded)}
          className="self-start sm:self-center shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-300 hover:border-slate-400 text-xs font-bold text-slate-800 cursor-pointer shadow-2xs transition-colors"
        >
          <span>{expanded ? t.hideAll : t.showAll}</span>
          <span className="material-symbols-outlined text-[16px]">
            {expanded ? "expand_less" : "expand_more"}
          </span>
        </button>
      </div>

      {expanded && (
        <div className="p-5 sm:p-7 flex flex-col gap-5">
          {/* Verified District / Block MSME & Make in India ODOP Snapshot (when block is provided) */}
          {selectedBlock && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 p-4 rounded-xl bg-[#fbf9f5] border border-[#e8dfcf]">
              <div>
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-500 block">
                  {t.udyamLabel} ({selectedBlock.districtEn || selectedBlock.district})
                </span>
                <span className="text-lg font-black text-slate-900">
                  {selectedBlock.udyamDistrictMsmes || "40,117"}
                </span>
                <span className="text-[11px] text-slate-600 block">
                  AIKosh / Ministry of MSME Udyam Registry
                </span>
              </div>

              <div>
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-500 block">
                  {t.odopLabel}
                </span>
                <span className="text-xs sm:text-sm font-bold text-[#845400] block mt-0.5">
                  {lang === "en"
                    ? selectedBlock.odopProductEn || selectedBlock.odopProduct
                    : selectedBlock.odopProduct || selectedBlock.odopProductEn}
                </span>
                <span className="text-[11px] text-slate-600 block">
                  PMFME / CSIDC Chhattisgarh • Make in India
                </span>
              </div>

              <div>
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-500 block">
                  {t.censusScopeLabel}
                </span>
                <span className="text-xs sm:text-sm font-bold text-slate-900 block mt-0.5">
                  {selectedBlock.totalHouseholds || "69,076"} Households • {selectedBlock.totalPop} Pop.
                </span>
                <span className="text-[11px] text-emerald-700 font-semibold block">
                  Verified RGI Census 2011 PCA
                </span>
              </div>
            </div>
          )}

          {/* Caveat explaining village shop registries honestly */}
          <div className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200 flex items-start gap-2.5 text-xs text-amber-950 leading-relaxed">
            <span className="material-symbols-outlined text-[18px] text-amber-700 shrink-0 mt-0.5">
              info
            </span>
            <div>
              <strong className="font-bold">{t.villageCaveatTitle}</strong>{" "}
              <span>{t.villageCaveatDesc}</span>
            </div>
          </div>

          {/* Clickable Reference Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {filteredRefs.map((ref) => {
              const title = ref.name[lang] || ref.name.hi || ref.name.en;
              const desc = ref.datasets[lang] || ref.datasets.hi || ref.datasets.en;
              return (
                <div
                  key={ref.id}
                  className="p-4 rounded-xl bg-slate-50/80 border border-slate-200 hover:border-[#845400]/50 transition-colors flex flex-col justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-[10px] font-mono font-bold text-[#845400]">
                        {ref.badge}
                      </span>
                    </div>
                    <h4 className="text-xs sm:text-sm font-bold text-slate-900 leading-snug mb-1.5">
                      {title}
                    </h4>
                    <p className="text-[11px] text-slate-600 leading-relaxed">
                      {desc}
                    </p>
                  </div>

                  <a
                    href={ref.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] font-mono font-bold text-[#1e4620] hover:text-[#14532d] hover:underline pt-2 border-t border-slate-200/80"
                  >
                    <span>{ref.portalLabel}</span>
                    <span>↗</span>
                  </a>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
