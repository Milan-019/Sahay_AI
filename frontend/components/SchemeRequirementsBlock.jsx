"use client";

import React from "react";
import { getLocalizedSchemeRequirements } from "../lib/schemeTranslations";

const LABELS = {
  en: {
    eligibilityHeading: "Official Eligibility Criteria",
    docsHeading: "Official Documents Required",
    sourcePrefix: "Official Portal:",
    visitPortal: "Official Guidelines",
  },
  hi: {
    eligibilityHeading: "आधिकारिक पात्रता मानदंड (Eligibility)",
    docsHeading: "आवश्यक आधिकारिक दस्तावेज़ (Documents)",
    sourcePrefix: "आधिकारिक स्रोत:",
    visitPortal: "आधिकारिक पोर्टल देखें",
  },
  hne: {
    eligibilityHeading: "आधिकारिक पात्रता नियम (Eligibility)",
    docsHeading: "जरूरी आधिकारिक कागज़ात (Documents)",
    sourcePrefix: "आधिकारिक स्रोत:",
    visitPortal: "आधिकारिक पोर्टल देखव",
  },
  mr: {
    eligibilityHeading: "अधिकृत पात्रता निकष (Eligibility)",
    docsHeading: "आवश्यक अधिकृत कागदपत्रे (Documents)",
    sourcePrefix: "अधिकृत स्रोत:",
    visitPortal: "अधिकृत पोर्टल पहा",
  },
  ta: {
    eligibilityHeading: "அதிகாரப்பூர்வ தகுதி வரம்புகள் (Eligibility)",
    docsHeading: "தேவையான அதிகாரப்பூர்வ ஆவணங்கள் (Documents)",
    sourcePrefix: "அதிகாரப்பூர்வ ஆதாரம்:",
    visitPortal: "அதிகாரப்பூர்வ இணையதளம்",
  },
};

export default function SchemeRequirementsBlock({ scheme, isSelected = false, lang = "hi" }) {
  // Strict selected-only visibility rule: completely hidden unless the scheme card is selected
  if (!isSelected || !scheme) return null;

  const t = LABELS[lang] || LABELS.hi;
  const {
    official_source,
    portal_link,
    eligibility_criteria,
    required_documents,
  } = getLocalizedSchemeRequirements(scheme.scheme_code, lang, scheme);

  if ((!eligibility_criteria || eligibility_criteria.length === 0) && (!required_documents || required_documents.length === 0)) {
    return null;
  }

  return (
    <div
      className="mt-1 pt-4 border-t border-[#fed7aa] flex flex-col gap-4"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {/* Official Eligibility Criteria */}
        <div className="p-3.5 rounded-xl bg-white border border-slate-200 flex flex-col gap-2">
          <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#d95c2e]">
            <span className="material-symbols-outlined text-[16px]">fact_check</span>
            <span>{t.eligibilityHeading}</span>
          </div>
          <ul className="space-y-1.5">
            {eligibility_criteria.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2 text-xs text-slate-700 leading-relaxed">
                <span className="material-symbols-outlined text-[14px] text-emerald-600 mt-0.5 flex-shrink-0">
                  check_circle
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Official Required Documents */}
        <div className="p-3.5 rounded-xl bg-white border border-slate-200 flex flex-col gap-2">
          <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-800">
            <span className="material-symbols-outlined text-[16px] text-[#d95c2e]">folder_open</span>
            <span>{t.docsHeading}</span>
          </div>
          <ul className="space-y-1.5">
            {required_documents.map((doc, idx) => (
              <li key={idx} className="flex items-start gap-2 text-xs text-slate-700 leading-relaxed">
                <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[#d95c2e] flex-shrink-0"></span>
                <span>{doc}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Official Source Attribution Footer */}
      {(official_source || portal_link) && (
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-600 bg-white/80 px-3 py-2 rounded-lg border border-slate-200/80">
          <span className="flex items-center gap-1.5 font-medium">
            <span className="material-symbols-outlined text-[14px] text-emerald-700">verified_user</span>
            <span>
              {t.sourcePrefix} <strong className="text-slate-800">{official_source}</strong>
            </span>
          </span>
          {portal_link && (
            <a
              href={portal_link}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#d95c2e] hover:underline font-bold flex items-center gap-1"
            >
              <span>{t.visitPortal}</span>
              <span className="material-symbols-outlined text-[13px]">open_in_new</span>
            </a>
          )}
        </div>
      )}
    </div>
  );
}
