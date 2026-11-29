"use client";

import React, { useState } from "react";
import Link from "next/link";

const GUIDE_DATA = {
  hi: {
    toggleShow: "चरण देखें",
    toggleHide: "छुपाएं",
    viewFaqLink: "विस्तृत प्रश्नोत्तर व मार्गदर्शिका देखें →",
    "scheme-matcher": {
      heading: "योजना चयन: 3 सरल चरणों में सही सरकारी ऋण खोजें",
      subheading: "यह प्रणाली आपके व्यवसाय और बजट के अनुसार सबसे कम ब्याज व अधिकतम सब्सिडी वाली योजना चुनती है।",
      steps: [
        {
          num: "1",
          title: "स्थान एवं व्यवसाय चुनें",
          desc: "अपना ब्लॉक/तहसील और 12 ग्रामीण व्यवसायों (सिलाई, डेयरी, किराना, फल-सब्जी आदि) में से अपना उद्यम चुनें।",
        },
        {
          num: "2",
          title: "पूंजी दर्ज करें व छूट कोटा चुनें",
          desc: "अपनी बचत पूंजी दर्ज करें (प्रणाली 10% पूंजी + 90% बैंक ऋण की गणना करती है)। महिला उद्यमी (1% छूट) व SC/ST (0.5% छूट) विकल्प चुनें।",
        },
        {
          num: "3",
          title: "अनुशंसित योजना व बैंक शाखा देखें",
          desc: "मुद्रा, PMEGP, स्टैंड-अप इंडिया या राज्य योजना में अपनी पात्रता देखें। निकटतम बैंक शाखा व ARN आवेदन पर्ची प्राप्त करें।",
        },
      ],
    },
    "business-advisor": {
      heading: "व्यापार सलाहकार: 3 चरणों में ग्रामीण व्यवहार्यता परखें",
      subheading: "ऋण लेने से पूर्व वास्तविक जनगणना डेटा और स्थानीय बाजार प्रतिस्पर्धा की निष्पक्ष जांच करें।",
      steps: [
        {
          num: "1",
          title: "व्यवसाय और लागत इनपुट दें",
          desc: "ब्लॉक स्थान, कार्य की श्रेणी और अपेक्षित निवेश राशि दर्ज करें अथवा बोलकर माइक द्वारा भरें।",
        },
        {
          num: "2",
          title: "जनसांख्यिकी व प्रतिस्पर्धी विश्लेषण देखें",
          desc: "2011 जनगणना से लक्षित ग्राहक आधार और 5 किमी दायरे में खुली प्रतिस्पर्धी दुकानों की लाइव संख्या परखें।",
        },
        {
          num: "3",
          title: "दैनिक उत्पादन लक्ष्य व ऑडियो सलाह सुनें",
          desc: "मासिक किश्त चुकाने हेतु प्रतिदिन कितना माल तैयार करना होगा (उदा. 4 सूट/दिन) यह समझें और ग्रामीण भाषा में ऑडियो सुनें।",
        },
      ],
    },
    companion: {
      heading: "ऋण साथी: 3 चरणों में दैनिक बचत व किश्त गुल्लक सुरक्षित करें",
      subheading: "दैनिक बिक्री में से बैंक किश्त (₹160/दिन) पहले ही अलग कर शुद्ध घर खर्च बचत जानें।",
      steps: [
        {
          num: "1",
          title: "आज का उत्पादन व दर दर्ज करें",
          desc: "आज तैयार किए गए माल अथवा सेवा की संख्या और औसत बिक्री दर दर्ज करें (उदा. 4 सूट × ₹250)।",
        },
        {
          num: "2",
          title: "दैनिक हिसाब व गुल्लक आवंटन देखें",
          desc: "प्रणाली स्वतः ₹160/दिन किश्त गुल्लक में लॉक कर देती है। शेष शुद्ध राशि (₹840) आपके घर खर्च हेतु सुरक्षित रहती है।",
        },
        {
          num: "3",
          title: "ऑडियो सारांश सुनें व सखी सहायता लें",
          desc: "आज की वित्तीय स्थिति अपनी क्षेत्रीय बोली में सुनें। किसी भी कमी या समस्या में बैंक सखी को सीधे फोन करें।",
        },
      ],
    },
  },
  en: {
    toggleShow: "View Steps",
    toggleHide: "Hide",
    viewFaqLink: "Read Full FAQ & User Guide →",
    "scheme-matcher": {
      heading: "Scheme Matcher: 3 Simple Steps to Your Right Loan",
      subheading: "Automatically identifies highest subsidy schemes and maps you to your nearest rural servicing bank branch.",
      steps: [
        {
          num: "1",
          title: "Select Block & Enterprise Trade",
          desc: "Choose your district/block and select your enterprise from 12 rural trades (Tailoring, Dairy, Kirana, Agri-retail, etc.).",
        },
        {
          num: "2",
          title: "Enter Capital & Quota Benefits",
          desc: "Enter your savings capital (system uses 10% margin + 90% bank loan framework). Select Women (1% rebate) or SC/ST (0.5% subvention) quotas.",
        },
        {
          num: "3",
          title: "Review Matched Schemes & Bank Allocation",
          desc: "Inspect priority-ranked schemes (PMMY, PMEGP, Stand-Up India, MMYSY) and retrieve your allocated bank branch and ARN dossier.",
        },
      ],
    },
    "business-advisor": {
      heading: "Business Advisor: 3 Steps to Verify Market Viability",
      subheading: "Ground your business idea in real Census demographics and 5km competitor density before borrowing.",
      steps: [
        {
          num: "1",
          title: "Input Enterprise & Budget",
          desc: "Enter your block location, proposed trade activity, and investment capital (or use the voice mic to speak).",
        },
        {
          num: "2",
          title: "Inspect Demographic & Competitor Density",
          desc: "Evaluate local target customer base from Census 2011 and check live competitor counts mapped within a 5-km radius.",
        },
        {
          num: "3",
          title: "Understand Daily Output Units & Audio Brief",
          desc: "Convert abstract monthly EMI into tangible daily work units (e.g. stitch 4 suits/day) and listen to vernacular voice briefing.",
        },
      ],
    },
    companion: {
      heading: "Loan Companion: 3 Steps to Secure Your Daily EMI Jar",
      subheading: "Isolate your daily bank repayment quota each morning so your home savings remain completely stress-free.",
      steps: [
        {
          num: "1",
          title: "Enter Today's Physical Output",
          desc: "Input units produced or customer bills serviced today and average rate earned per unit (e.g. 4 suits × ₹250).",
        },
        {
          num: "2",
          title: "Calculate Cashflow & Virtual Jar Split",
          desc: "The system automatically locks ₹160/day into your bank repayment jar. The remaining surplus is free for home expenses.",
        },
        {
          num: "3",
          title: "Listen to Voice Summary & Bank Sakhi Link",
          desc: "Hear your daily cashflow spoken in your dialect. Contact your assigned village Bank Sakhi directly for doorstep banking assistance.",
        },
      ],
    },
  },
  mr: {
    toggleShow: "पायऱ्या पहा",
    toggleHide: "लपवा",
    viewFaqLink: "संपूर्ण FAQ व माहिती मार्गदर्शिका पहा →",
    "scheme-matcher": {
      heading: "योजना निवड: ३ सोप्या टप्प्यांत योग्य कर्ज योजना शोधा",
      subheading: "तुमच्या व्यवसायानुसार सर्वात कमी व्याज आणि जास्तीत जास्त अनुदान देणारी योजना स्वयंचलित निवडते.",
      steps: [
        {
          num: "1",
          title: "स्थान व व्यवसाय निवडा",
          desc: "आपला तालुका आणि १२ ग्रामीण व्यवसायांमधून (शिलाई, डेअरी, किराणा, भाजीपाला इ.) आपला व्यवसाय निवडा.",
        },
        {
          num: "2",
          title: "भांडवल व सवलत प्रवर्ग निवडा",
          desc: "स्वतःचे भांडवल प्रविष्ट करा (१०% भांडवल + ९०% बँक कर्ज). महिला (१% सवलत) व SC/ST (०.५% सवलत) पर्याय निवडा.",
        },
        {
          num: "3",
          title: "शिफारस केलेली योजना व बँक शाखा पहा",
          desc: "मुद्रा, PMEGP, स्टँड-अप इंडिया किंवा राज्य योजनेतील पात्रता तपासा आणि जवळची बँक शाखा व ARN पावती मिळवा.",
        },
      ],
    },
    "business-advisor": {
      heading: "व्यवसाय सल्लागार: ३ टप्प्यांत ग्रामीण व्यवहार्यता तपासा",
      subheading: "कर्ज घेण्यापूर्वी जनगणनेची आकडेवारी आणि स्थानिक बाजारपेठेतील थेट स्पर्धा तपासा.",
      steps: [
        {
          num: "1",
          title: "व्यवसाय व गुंतवणूक माहिती द्या",
          desc: "तालुका, व्यवसायाचा प्रकार आणि अपेक्षित भांडवल प्रविष्ट करा किंवा माईक वापरून बोलून भरा.",
        },
        {
          num: "2",
          title: "लोकसंख्या व थेट स्पर्धा विश्लेषण पहा",
          desc: "जनगणना २०११ नुसार ग्राहक संख्या आणि ५ किमी परिसरातील इतर दुकानांची संख्या तपासा.",
        },
        {
          num: "3",
          title: "दैनिक उत्पादन लक्ष्य व ऑडिओ ऐका",
          desc: "मासिक हप्ता भरण्यासाठी दररोज किती माल तयार करावा लागेल (उदा. ४ सूट/दिवस) हे समजून घ्या आणि ऑडिओ ऐका.",
        },
      ],
    },
    companion: {
      heading: "कर्ज मित्र: ३ टप्प्यांत हप्ता गुल्लक सुरक्षित करा",
      subheading: "दैनिक कमाईमधून बँकेचा हप्ता (₹१६०/दिवस) बाजूला काढून उर्वरित घरखर्च बचत मोकळी ठेवा.",
      steps: [
        {
          num: "1",
          title: "आजचे उत्पादन व दर नोंदवा",
          desc: "आज तयार केलेला माल किंवा सेवांची संख्या आणि सरासरी विक्री दर नोंदवा (उदा. ४ सूट × ₹२५०).",
        },
        {
          num: "2",
          title: "हिशोब व वाटप गणना करा",
          desc: "प्रणाली आपोआप ₹१६०/दिवस हप्ता गुल्लकमध्ये सुरक्षित करते. उर्वरित रक्कम घरखर्चासाठी उपलब्ध राहते.",
        },
        {
          num: "3",
          title: "ऑडिओ ऐका व बँक सखी मदत मिळवा",
          desc: "आजची आर्थिक स्थिती मराठीत ऐका. अडचणीच्या वेळी थेट बँक सखींना कॉल करा.",
        },
      ],
    },
  },
  ta: {
    toggleShow: "படிகளை பார்க்க",
    toggleHide: "மறைக்க",
    viewFaqLink: "முழுமையான FAQ மற்றும் வழிகாட்டியை பார்க்க →",
    "scheme-matcher": {
      heading: "திட்ட தேர்வு: 3 எளிய படிகளில் சரியான கடனைத் தேர்ந்தெடுக்கவும்",
      subheading: "குறைந்த வட்டி மற்றும் அதிக மானியம் கொண்ட கடன் திட்டங்களை தானாக கண்டறியும்.",
      steps: [
        {
          num: "1",
          title: "வட்டாரம் மற்றும் தொழிலைத் தேர்ந்தெடுக்கவும்",
          desc: "உங்கள் வட்டம் மற்றும் 12 கிராமப்புற தொழில்களில் உங்கள் தொழிலைத் தேர்ந்தெடுக்கவும்.",
        },
        {
          num: "2",
          title: "முதலீட்டுத் தொகை மற்றும் சலுகைப் பிரிவு",
          desc: "சொந்த முதலீட்டை உள்ளிடவும் (10% சொந்த முதலீடு + 90% வங்கி கடன்). பெண் தொழில்முனைவோர் (1% சலுகை) அல்லது SC/ST (0.5% சலுகை) தேர்வு செய்யவும்.",
        },
        {
          num: "3",
          title: "பரிந்துரைக்கப்பட்ட திட்டம் & வங்கி கிளையைக் காண்க",
          desc: "முத்ரா, PMEGP, ஸ்டாண்ட்-அப் இந்தியா தகுதியைப் பார்த்து, அருகிலுள்ள வங்கி கிளை மற்றும் ARN ரசீதைப் பெறவும்.",
        },
      ],
    },
    "business-advisor": {
      heading: "வணிக ஆலோசகர்: 3 படிகளில் வணிக சாத்தியக்கூறை அறியுங்கள்",
      subheading: "கடன் வாங்குவதற்கு முன் மக்கள் தொகை மற்றும் 5 கி.மீ போட்டி அளவை துல்லியமாக சரிபார்க்கவும்.",
      steps: [
        {
          num: "1",
          title: "தொழில் மற்றும் முதலீட்டை உள்ளிடவும்",
          desc: "வட்டாரம், தொழில் வகை மற்றும் எதிர்பார்க்கப்படும் முதலீட்டை உள்ளிடவும் அல்லது குரல் மூலம் பேசவும்.",
        },
        {
          num: "2",
          title: "மக்கள் தொகை மற்றும் போட்டியை ஆராயுங்கள்",
          desc: "2011 மக்கள் தொகை கணக்கெடுப்பின்படி வாடிக்கையாளர் எண்ணிக்கை மற்றும் 5 கி.மீ சுற்றளவு போட்டியை அறியவும்.",
        },
        {
          num: "3",
          title: "தினசரி உற்பத்தி அளவு & ஆடியோ வழிகாட்டல்",
          desc: "மாதாந்திர தவணையை செலுத்த தினசரி எவ்வளவு உற்பத்தி செய்ய வேண்டும் என்பதைப் புரிந்து ஆடியோ கேளுங்கள்.",
        },
      ],
    },
    companion: {
      heading: "கடன் தோழன்: 3 படிகளில் தினசரி வங்கி தவணை சேமிப்பை உறுதி செய்யுங்கள்",
      subheading: "தினசரி வருமானத்திலிருந்து வங்கி தவணையை (₹160/நாள்) பிரித்து மீதமுள்ள லாபத்தை அறியவும்.",
      steps: [
        {
          num: "1",
          title: "இன்றைய உற்பத்தி & விலை உள்ளிடவும்",
          desc: "இன்று தயார் செய்யப்பட்ட பொருட்கள் மற்றும் விற்பனை விலையை உள்ளிடவும் (எ.கா. 4 உடைகள் × ₹250).",
        },
        {
          num: "2",
          title: "கணக்கீடு & தவணை ஒதுக்கீடு",
          desc: "கணினி தானாக ₹160/நாளை வங்கி தவணைக்காக பூட்டி வைக்கும். மீதமுள்ள தொகை குடும்பச் செலவுக்கு கிடைக்கும்.",
        },
        {
          num: "3",
          title: "ஆடியோ கேளுங்கள் & வங்கி சகி உதவி பெறுங்கள்",
          desc: "இன்றைய நிதி நிலையை தமிழில் கேளுங்கள். ஏதேனும் உதவி தேவைப்பட்டால் நேரடியாக வங்கி சகியை அழைக்கவும்.",
        },
      ],
    },
  },
};

export default function QuickProcessGuide({ page = "scheme-matcher", lang = "hi" }) {
  const [isOpen, setIsOpen] = useState(false);
  const t = GUIDE_DATA[lang] || GUIDE_DATA.hi;
  const data = t[page] || t["scheme-matcher"];

  return (
    <div className="w-full bg-[#f8fafc] border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-2xs transition-all">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-[#fff4ed] border border-[#fed7aa] text-[#d95c2e] flex items-center justify-center font-bold text-sm shrink-0">
            <span className="material-symbols-outlined text-[20px]">help_outline</span>
          </div>
          <div>
            <h4 className="text-sm sm:text-base font-bold text-slate-900 leading-tight">
              {data.heading}
            </h4>
            <p className="text-xs text-slate-500 mt-0.5">
              {data.subheading}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className="self-start sm:self-auto inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-300 hover:border-slate-400 text-xs font-semibold text-slate-700 transition-colors cursor-pointer"
        >
          <span>{isOpen ? t.toggleHide : t.toggleShow}</span>
          <span className="material-symbols-outlined text-[16px] transition-transform duration-200" style={{ transform: isOpen ? "rotate(180deg)" : "none" }}>
            expand_more
          </span>
        </button>
      </div>

      {isOpen && (
        <div className="mt-4 pt-4 border-t border-slate-200/80 animate-in fade-in duration-150">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
            {data.steps.map((step) => (
              <div
                key={step.num}
                className="p-3.5 rounded-xl bg-white border border-slate-200 flex flex-col gap-1.5"
              >
                <div className="flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-[#d95c2e] text-white flex items-center justify-center text-[11px] font-bold shrink-0">
                    {step.num}
                  </span>
                  <span className="text-xs font-bold text-slate-900">
                    {step.title}
                  </span>
                </div>
                <p className="text-[11px] text-slate-600 leading-relaxed pl-7">
                  {step.desc}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-3.5 pt-2 flex justify-end">
            <Link
              href="/faq"
              className="text-xs font-semibold text-[#d95c2e] hover:underline flex items-center gap-1"
            >
              <span>{t.viewFaqLink}</span>
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
