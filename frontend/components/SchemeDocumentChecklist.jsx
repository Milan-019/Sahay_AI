"use client";

import React from "react";
import { SCHEME_I18N, getLocalizedSchemeRequirements } from "../lib/schemeTranslations";

export function classifySchemeDocument(canonicalEnglishDoc = "") {
  const txt = String(canonicalEnglishDoc || "").toLowerCase();

  if (
    txt.includes("passbook") ||
    txt.includes("bank statement") ||
    txt.includes("cancelled cheque") ||
    txt.includes("detailed project report") ||
    txt.includes("(dpr)") ||
    txt.includes("brief business plan") ||
    txt.includes("quotation") ||
    txt.includes("cost estimate") ||
    txt.includes("loan application form") ||
    txt.includes("certificate of vending") ||
    txt.includes("letter of recommendation") ||
    txt.includes("self-declaration") ||
    txt.includes("asset-liability") ||
    txt.includes("partnership/moa") ||
    txt.includes("recent passport-size photograph") ||
    (txt.includes("active mobile number") && !txt.includes("aadhaar card"))
  ) {
    let kind = "BANK_BRANCH";
    if (txt.includes("passbook") || txt.includes("bank statement")) kind = "BANK_PASSBOOK";
    else if (txt.includes("dpr") || txt.includes("project report") || txt.includes("quotation") || txt.includes("cost estimate")) kind = "DPR";
    return {
      digilockerVerifiable: false,
      verifyMethod: "bank",
      docKey: kind,
    };
  }

  if (
    txt.includes("aadhaar") ||
    txt.includes("pan") ||
    txt.includes("identity") ||
    txt.includes("secondary id") ||
    txt.includes("caste") ||
    txt.includes("category proof") ||
    txt.includes("income") ||
    txt.includes("domicile") ||
    txt.includes("residency") ||
    txt.includes("residence") ||
    txt.includes("address") ||
    txt.includes("ration card") ||
    txt.includes("age proof") ||
    txt.includes("marksheet") ||
    txt.includes("udyam")
  ) {
    let docKey = "GOVT_RECORD";
    if (txt.includes("udyam")) docKey = "UDYAM";
    else if (txt.includes("caste") || txt.includes("category proof")) docKey = "CASTC";
    else if (txt.includes("income")) docKey = "INCER";
    else if (txt.includes("ration card")) docKey = "RATION";
    else if (txt.includes("aadhaar") || txt.includes("identity") || txt.includes("secondary id")) docKey = "ADHAR";
    else if (txt.includes("pan")) docKey = "PANCR";
    else if (txt.includes("domicile") || txt.includes("residence") || txt.includes("residency") || txt.includes("address")) docKey = "DOMCL";
    else if (txt.includes("marksheet") || txt.includes("age proof")) docKey = "EDU";

    return {
      digilockerVerifiable: true,
      verifyMethod: "digilocker",
      docKey,
    };
  }

  return {
    digilockerVerifiable: false,
    verifyMethod: "bank",
    docKey: "BANK_BRANCH",
  };
}

export function getSchemeDocumentChecklist(schemeCode, lang = "hi", offer = null) {
  const entry = SCHEME_I18N?.[schemeCode];
  const reqs = getLocalizedSchemeRequirements(schemeCode, lang, offer);
  const localizedDocs = reqs.required_documents || [];
  const englishDocs = entry?.en?.documents || localizedDocs;

  return localizedDocs.map((label, idx) => {
    const canonical = englishDocs[idx] || label;
    const meta = classifySchemeDocument(canonical);
    return {
      id: `${schemeCode || "SCHEME"}_${idx}_${meta.docKey}`,
      name: label,
      canonicalName: canonical,
      ...meta,
    };
  });
}

const DOC_UI_I18N = {
  en: {
    syncDigiLocker: "Sync DigiLocker",
    bankVerifNeeded: "Bank Verification Needed",
    digilockerVerified: "DigiLocker Verified ✓",
    ocrVerified: "OCR Scanned ✓",
    readyCountSuffix: "Ready via DigiLocker / Scan",
    schemeDocsHeading: "Documents Required for Selected Scheme",
    scanPassbook: "Scan Passbook",
    openAdvisorDpr: "Generate DPR",
  },
  hi: {
    syncDigiLocker: "Sync DigiLocker (डिजीलॉकर से जोड़ें)",
    bankVerifNeeded: "Bank Verification Needed (बैंक सत्यापन आवश्यक)",
    digilockerVerified: "DigiLocker सत्यापित ✓",
    ocrVerified: "OCR सत्यापित ✓",
    readyCountSuffix: "सत्यापित (DigiLocker / OCR)",
    schemeDocsHeading: "चयनित योजना हेतु आवश्यक दस्तावेज़",
    scanPassbook: "पासबुक स्कैन",
    openAdvisorDpr: "DPR बनाएँ",
  },
  hne: {
    syncDigiLocker: "Sync DigiLocker (डिजीलॉकर ले जोड़व)",
    bankVerifNeeded: "Bank Verification Needed (बैंक जाँच जरूरी)",
    digilockerVerified: "DigiLocker ले सत्यापित ✓",
    ocrVerified: "OCR ले जाँच पूरा ✓",
    readyCountSuffix: "सत्यापित दस्तावेज़",
    schemeDocsHeading: "चुने गे योजना बर जरूरी कागज़ात",
    scanPassbook: "पासबुक स्कैन",
    openAdvisorDpr: "DPR बनावव",
  },
  mr: {
    syncDigiLocker: "Sync DigiLocker (डिजीलॉकर जोडा)",
    bankVerifNeeded: "Bank Verification Needed (बँक पडताळणी आवश्यक)",
    digilockerVerified: "DigiLocker पडताळलेले ✓",
    ocrVerified: "OCR पडताळलेले ✓",
    readyCountSuffix: "तयार (DigiLocker / OCR)",
    schemeDocsHeading: "निवडलेल्या योजनेसाठी आवश्यक कागदपत्रे",
    scanPassbook: "पासबुक स्कॅन",
    openAdvisorDpr: "DPR तयार करा",
  },
  ta: {
    syncDigiLocker: "Sync DigiLocker (டிஜிலாக்கர் இணைக்கவும்)",
    bankVerifNeeded: "Bank Verification Needed (வங்கி சரிபார்ப்பு தேவை)",
    digilockerVerified: "DigiLocker சரிபார்க்கப்பட்டது ✓",
    ocrVerified: "OCR சரிபார்க்கப்பட்டது ✓",
    readyCountSuffix: "சரிபார்க்கப்பட்டது",
    schemeDocsHeading: "தேர்ந்தெடுக்கப்பட்ட திட்டத்திற்கு தேவையான ஆவணங்கள்",
    scanPassbook: "பாஸ்புக் ஸ்கேன்",
    openAdvisorDpr: "DPR உருவாக்கவும்",
  },
};

export function isChecklistDocVerified(item, verifiedDigiCodes = [], uploadedDocs = {}) {
  if (!item) return false;
  if (item.digilockerVerifiable) {
    if (Array.isArray(verifiedDigiCodes) && verifiedDigiCodes.length > 0) {
      if (verifiedDigiCodes.includes(item.docKey)) return true;
      // Aadhaar/PAN verify identity/address/domicile fallback when Aadhaar + PAN are synced
      if (
        (item.docKey === "DOMCL" || item.docKey === "PANCR" || item.docKey === "EDU") &&
        verifiedDigiCodes.includes("ADHAR")
      ) {
        return true;
      }
    }
    if (item.docKey === "ADHAR" && uploadedDocs?.AADHAAR?.status === "verified") return true;
    if (item.docKey === "PANCR" && uploadedDocs?.PAN?.status === "verified") return true;
  } else if (item.docKey === "BANK_PASSBOOK") {
    if (uploadedDocs?.BANK_PASSBOOK?.status === "verified") return true;
  }
  return false;
}

export default function SchemeDocumentChecklist({
  scheme,
  lang = "hi",
  variant = "card", // "card" | "slip"
  title = "",
  verifiedDigiCodes = [],
  uploadedDocs = {},
  onSyncDigiLocker = null,
  onPassbookUpload = null,
  scanningDoc = null,
  showProgressBar = false,
}) {
  const t = DOC_UI_I18N[lang] || DOC_UI_I18N.hi;
  const items = getSchemeDocumentChecklist(scheme?.scheme_code, lang, scheme);

  if (!items.length) return null;

  const readyCount = items.filter((i) => isChecklistDocVerified(i, verifiedDigiCodes, uploadedDocs)).length;
  const totalCount = items.length || 1;
  const pct = Math.round((readyCount / totalCount) * 100);

  if (variant === "slip") {
    return (
      <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 flex flex-col gap-2.5 print:bg-white">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-200">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-800">
            {t.schemeDocsHeading}: <strong className="text-[#d95c2e]">{scheme?.scheme_name}</strong>
          </span>
          <span className="text-[11px] font-mono text-slate-500">
            {readyCount} / {totalCount}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {items.map((item, idx) => {
            const verified = isChecklistDocVerified(item, verifiedDigiCodes, uploadedDocs);
            return (
              <div
                key={item.id}
                className="p-2.5 rounded-lg bg-white border border-slate-200 flex flex-col justify-between gap-1 text-xs"
              >
                <div className="font-semibold text-slate-900 leading-snug">
                  {idx + 1}. {item.name}
                </div>
                <div>
                  {verified ? (
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200">
                      {item.digilockerVerifiable ? t.digilockerVerified : t.ocrVerified}
                    </span>
                  ) : item.digilockerVerifiable ? (
                    onSyncDigiLocker ? (
                      <button
                        type="button"
                        onClick={onSyncDigiLocker}
                        className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded bg-[#fff4ed] hover:bg-[#fed7aa]/60 text-[#d95c2e] border border-[#fed7aa] cursor-pointer print:bg-white"
                      >
                        <span>{t.syncDigiLocker}</span>
                      </button>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded bg-[#fff4ed] text-[#d95c2e] border border-[#fed7aa]">
                        {t.syncDigiLocker}
                      </span>
                    )
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded bg-amber-50 text-amber-900 border border-amber-300">
                      {t.bankVerifNeeded}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {title && (
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#fff4ed] text-[#d95c2e] flex items-center justify-center font-bold border border-[#fed7aa] flex-shrink-0">
              <span className="material-symbols-outlined text-[24px]">checklist</span>
            </div>
            <div>
              <h3 className="text-lg sm:text-xl font-bold text-slate-900">
                {title}
              </h3>
              <p className="text-xs sm:text-sm text-slate-500">
                {scheme?.scheme_name}
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-slate-100 text-slate-800 text-xs font-bold border border-slate-200 self-start sm:self-auto">
            {`${readyCount} of ${totalCount} (${pct}%)`}
          </span>
        </div>
      )}

      <div className="flex flex-col gap-3">
      {items.map((item, idx) => {
        const verified = isChecklistDocVerified(item, verifiedDigiCodes, uploadedDocs);
        return (
          <div
            key={item.id}
            className={`p-3.5 rounded-xl border transition-all flex flex-col gap-2 ${
              verified
                ? "bg-emerald-50/40 border-emerald-300"
                : "bg-slate-50 border-slate-200/80"
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-2.5 min-w-0">
                <span
                  className={`material-symbols-outlined text-[20px] mt-0.5 shrink-0 ${
                    verified
                      ? "text-emerald-600"
                      : item.digilockerVerifiable
                        ? "text-[#d95c2e]"
                        : "text-amber-600"
                  }`}
                >
                  {verified
                    ? "check_circle"
                    : item.digilockerVerifiable
                      ? "verified_user"
                      : "account_balance"}
                </span>
                <div className="min-w-0">
                  <span className="text-xs sm:text-sm font-bold text-slate-900 block leading-snug">
                    {idx + 1}. {item.name}
                  </span>

                  {/* Status / Action Badge Directly Under Document Name */}
                  <div className="mt-1.5 flex flex-wrap items-center gap-2">
                    {verified ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold bg-emerald-100 text-emerald-800 px-2.5 py-0.5 rounded-full border border-emerald-200">
                        {item.digilockerVerifiable ? t.digilockerVerified : t.ocrVerified}
                      </span>
                    ) : item.digilockerVerifiable ? (
                      <button
                        type="button"
                        onClick={onSyncDigiLocker || undefined}
                        className="inline-flex items-center gap-1 text-[11px] font-bold bg-[#fff4ed] hover:bg-[#fed7aa]/60 text-[#d95c2e] px-2.5 py-0.5 rounded-full border border-[#fed7aa] cursor-pointer transition-colors"
                      >
                        <span className="material-symbols-outlined text-[13px]">sync</span>
                        <span>{t.syncDigiLocker}</span>
                      </button>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold bg-amber-50 text-amber-900 px-2.5 py-0.5 rounded-full border border-amber-300">
                        <span className="material-symbols-outlined text-[13px]">verified</span>
                        <span>{t.bankVerifNeeded}</span>
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Optional quick scan for Bank Passbook */}
              {item.docKey === "BANK_PASSBOOK" && onPassbookUpload && (
                <label className="text-[11px] font-bold uppercase bg-[#d95c2e] hover:bg-[#b84a20] text-white px-3 py-1.5 rounded-lg cursor-pointer transition-all flex items-center gap-1 shadow-xs shrink-0">
                  <span className="material-symbols-outlined text-[14px]">photo_camera</span>
                  <span>{t.scanPassbook}</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => onPassbookUpload(e, "BANK_PASSBOOK")}
                  />
                </label>
              )}

              {/* Optional DPR link */}
              {item.docKey === "DPR" && (
                <a
                  href="/business-advisor"
                  className="text-[11px] font-bold text-[#d95c2e] hover:underline px-2.5 py-1 rounded-lg bg-white border border-[#fed7aa] shrink-0"
                >
                  {t.openAdvisorDpr} ↗
                </a>
              )}
            </div>

            {item.docKey === "BANK_PASSBOOK" && scanningDoc === "BANK_PASSBOOK" && (
              <div className="p-2 bg-amber-50 border border-amber-200 text-amber-900 rounded-lg text-[11px] flex items-center gap-2 animate-pulse">
                <span className="material-symbols-outlined animate-spin text-[15px] text-[#d95c2e]">refresh</span>
                <span>On-device OCR Scan in progress...</span>
              </div>
            )}
          </div>
        );
      })}
      </div>

      {showProgressBar && (
        <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden mt-1 p-0.5 border border-slate-200">
          <div
            className="bg-emerald-500 h-2 rounded-full transition-all duration-500"
            style={{ width: `${pct}%` }}
          ></div>
        </div>
      )}
    </div>
  );
}
