"""
engine/scheme_metadata.py
Official Government Eligibility Criteria, Required Documents & Portal Sources
for Central & State Credit Schemes across English (en), Hindi (hi), Marathi (mr), and Tamil (ta).

Sources verified against official portals:
  - myscheme.gov.in
  - kviconline.gov.in (PMEGP)
  - pmvishwakarma.gov.in (PM Vishwakarma)
  - mudra.org.in / jansamarth.in (PMMY)
  - standupmitra.in (Stand-Up India)
  - pmsvanidhi.mohua.gov.in (PM SVANidhi)
  - nsfdc.nic.in (NSFDC Mahila Samridhi Yojana)
  - cg.gov.in / DTIC (CG MMYSY & CG Udyam Kranti)
"""

from typing import Optional


OFFICIAL_SCHEME_METADATA: dict[str, dict] = {
    "PMMY_MAHILA_UDYAMI": {
        "official_source": "mudra.org.in • myscheme.gov.in",
        "portal_link": "https://www.mudra.org.in",
        "en": {
            "eligibility": [
                "Indian citizen with a viable business plan for an income-generating non-farm enterprise (manufacturing, trading, service, or agri-allied like dairy/poultry).",
                "Loan categories: Shishu (up to ₹50,000), Kishore (₹50,001–₹5 Lakh), Tarun (₹5L–₹10 Lakh), and Tarun Plus (₹10L–₹20L for prior Tarun repayers).",
                "Applicant must not be a defaulter to any bank or financial institution; zero collateral required under CGTMSE/CGFMU.",
            ],
            "documents": [
                "Duly filled MUDRA Loan Application Form with 2 recent passport-size photographs",
                "Self-attested Identity Proof (Aadhaar Card / PAN Card / Voter ID / Passport)",
                "Residence Proof (Aadhaar / Voter ID / Utility Bill not older than 2 months)",
                "Business Profile, Machinery/Equipment Quotation & Financial Estimates",
                "Business Identity / Address Proof (Udyam Registration / Trade License / GST, if applicable)",
                "Caste / Category Proof (SC / ST / OBC / Minority certificate, if applicable)",
                "Last 6 months Bank Statement & 2-year Balance Sheet / ITR (for Kishore & Tarun loans ≥ ₹2 Lakh)",
            ],
        },
        "hi": {
            "eligibility": [
                "कोई भी भारतीय नागरिक जिसके पास आय-सृजन वाले गैर-कृषि व्यवसाय (विनिर्माण, व्यापार, सेवा या डेयरी/पशुपालन जैसे संबद्ध कृषि कार्य) की व्यवहार्य योजना हो।",
                "ऋण श्रेणियाँ: शिशु (₹50,000 तक), किशोर (₹50,001–₹5 लाख), तरुण (₹5 लाख–₹10 लाख), तथा तरुण प्लस (पिछला तरुण ऋण चुकाने वालों हेतु ₹10–₹20 लाख)।",
                "आवेदक किसी बैंक या वित्तीय संस्था का डिफॉल्टर न हो; CGTMSE के तहत कोई जमानत/बंधक (Collateral) आवश्यक नहीं।",
            ],
            "documents": [
                "भरा हुआ मुद्रा ऋण आवेदन पत्र एवं 2 हालिया पासपोर्ट साइज फोटो",
                "स्व-सत्यापित पहचान प्रमाण (आधार कार्ड / पैन कार्ड / मतदाता पहचान पत्र)",
                "निवास प्रमाण पत्र (आधार / वोटर आईडी / अधिकतम 2 माह पुराना बिजली या पानी बिल)",
                "व्यवसाय विवरण, मशीनरी/सामग्री कोटेशन एवं अनुमानित लागत पत्र",
                "व्यवसाय पहचान प्रमाण (उद्यम पंजीकरण / ट्रेड लाइसेंस / GST, यदि लागू हो)",
                "जाति / श्रेणी प्रमाण पत्र (SC / ST / OBC / अल्पसंख्यक, यदि लागू हो)",
                "विगत 6 माह का बैंक खाता विवरण एवं 2 वर्ष का बैलेंस शीट / ITR (₹2 लाख+ किशोर व तरुण ऋण हेतु)",
            ],
        },
        "mr": {
            "eligibility": [
                "बिगर-शेती उत्पन्न देणाऱ्या उद्योगासाठी (उत्पादन, व्यापार, सेवा किंवा डेअरी/कुक्कुटपालन) व्यवहार्य व्यवसाय आराखडा असलेला कोणताही भारतीय नागरिक.",
                "कर्ज श्रेणी: शिशु (₹50,000 पर्यंत), किशोर (₹50,001–₹5 लाख), तरुण (₹5 लाख–₹10 लाख) व तरुण प्लस (₹10–₹20 लाख).",
                "अर्जदार कोणत्याही बँकेचा थकबाकीदार (Defaulter) नसावा; तारण/जामीन आवश्यक नाही.",
            ],
            "documents": [
                "पूर्ण भरलेला मुद्रा कर्ज अर्ज व 2 पासपोर्ट आकाराचे फोटो",
                "स्व-साक्षांकित ओळखपत्र (आधार कार्ड / पॅन कार्ड / मतदान कार्ड)",
                "रहिवासी पुरावा (आधार / मतदान कार्ड / 2 महिन्यांच्या आतील वीज बिल)",
                "व्यवसाय माहिती, मशिनरी कोटेशन व खर्चाचा अंदाज",
                "व्यवसाय नोंदणी पुरावा (उद्यम नोंदणी / ट्रेड लायसन्स / GST, लागू असल्यास)",
                "जात / प्रवर्ग प्रमाणपत्र (SC / ST / OBC, लागू असल्यास)",
                "मागील 6 महिन्यांचे बँक स्टेटमेंट व 2 वर्षांचे ताळेबंद / ITR (₹2 लाख+ कर्जासाठी)",
            ],
        },
        "ta": {
            "eligibility": [
                "வருமானம் ஈட்டும் பண்ணை சாரா தொழில் (உற்பத்தி, வணிகம், சேவை அல்லது பால் பண்ணை) திட்டம் கொண்ட எந்தவொரு இந்தியக் குடிமகனும் தகுதியானவர்.",
                "கடன் பிரிவுகள்: சிசு (₹50,000 வரை), கிஷோர் (₹50,001–₹5 லட்சம்), தருண் (₹5–₹10 லட்சம்), தருண் பிளஸ் (₹10–₹20 லட்சம்).",
                "எந்த வங்கியிலும் கடன் நிலுவை தவறியவராக இருக்கக் கூடாது; பிணையம் (Collateral) தேவையில்லை.",
            ],
            "documents": [
                "பூர்த்தி செய்யப்பட்ட முத்ரா கடன் விண்ணப்பம் மற்றும் 2 பாஸ்போர்ட் புகைப்படங்கள்",
                "சுய சான்றொப்பமிட்ட அடையாளச் சான்று (ஆதார் / பான் / வாக்காளர் அட்டை)",
                "முகவரிச் சான்று (ஆதார் / வாக்காளர் அட்டை / சமீபத்திய மின் கட்டண ரசீது)",
                "தொழில் விவரம், இயந்திர விலைப்பட்டியல் (Quotation) & செலவு மதிப்பீடு",
                "தொழில் பதிவுச் சான்று (உத்யம் பதிவு / வர்த்தக உரிமம் / GST, பொருந்தினால்)",
                "சாதி / பிரிவு சான்றிதழ் (SC / ST / OBC, பொருந்தினால்)",
                "கடந்த 6 மாத வங்கி அறிக்கை & 2 ஆண்டு கணக்கு / ITR (₹2 லட்சம்+ கடனுக்கு)",
            ],
        },
    },
    "PM_VISHWAKARMA": {
        "official_source": "pmvishwakarma.gov.in • myscheme.gov.in",
        "portal_link": "https://pmvishwakarma.gov.in",
        "en": {
            "eligibility": [
                "Artisan or craftsperson working with hands and tools in one of 18 notified family-based traditional trades (Tailor, Carpenter, Blacksmith, Potter, Cobbler, etc.) in the unorganized sector.",
                "Minimum age 18 years on registration; restricted to 1 member per family (husband, wife, and unmarried children).",
                "Must not have availed credit under PMEGP, PM SVANidhi, or MUDRA in the past 5 years (borrowers who fully repaid MUDRA/SVANidhi are eligible).",
                "Government employees and their immediate family members are not eligible.",
            ],
            "documents": [
                "Aadhaar Card (mandatory for identity & biometric e-KYC)",
                "Active Mobile Number linked with Aadhaar (for OTP authentication)",
                "Bank Account Passbook / Details in applicant's own name (for DBT & loan)",
                "Ration Card (or Aadhaar cards of all family members if Ration Card is unavailable)",
                "Self-declaration & details of active engagement in the traditional trade",
            ],
        },
        "hi": {
            "eligibility": [
                "असंगठित क्षेत्र में हाथों व औज़ारों से काम करने वाले 18 अधिसूचित पारंपरिक व्यवसायों (दर्जी, बढ़ई, लोहार, कुम्हार, मोची आदि) के कारीगर व शिल्पकार।",
                "पंजीकरण के समय न्यूनतम आयु 18 वर्ष; एक परिवार (पति, पत्नी व अविवाहित बच्चे) से केवल 1 सदस्य पात्र।",
                "विगत 5 वर्षों में PMEGP, पीएम स्वनिधि या मुद्रा का बकाया ऋण न लिया हो (पूर्णतः चुकाए गए मुद्रा/स्वनिधि ऋणी पात्र हैं)।",
                "सरकारी सेवा में कार्यरत व्यक्ति और उनके परिवार के सदस्य पात्र नहीं हैं।",
            ],
            "documents": [
                "आधार कार्ड (पहचान व बायोमेट्रिक ई-केवाईसी हेतु अनिवार्य)",
                "आधार से लिंक सक्रिय मोबाइल नंबर (OTP सत्यापन हेतु)",
                "आवेदक के नाम की बैंक पासबुक / खाता विवरण",
                "राशन कार्ड (यदि राशन कार्ड उपलब्ध न हो, तो परिवार के सभी सदस्यों के आधार कार्ड)",
                "पारंपरिक व्यवसाय/शिल्प में सक्रिय कार्य की स्व-घोषणा एवं विवरण",
            ],
        },
        "mr": {
            "eligibility": [
                "असंघटित क्षेत्रात हाताने व अवजारांनी काम करणारे 18 पारंपरिक व्यवसायांतील (शिंपी, सुतार, लोहार, कुंभार, चर्मकार इ.) कारागीर.",
                "किमान वय 18 वर्षे; एका कुटुंबातील (पती, पत्नी व अविवाहित मुले) फक्त 1 सदस्य पात्र.",
                "मागील 5 वर्षांत PMEGP, पीएम स्वनिधी किंवा मुद्रा थकीत कर्ज घेतलेले नसावे (पूर्ण फेडलेले कर्जदार पात्र).",
                "शासकीय कर्मचारी व त्यांचे कुटुंबीय या योजनेसाठी अपात्र आहेत.",
            ],
            "documents": [
                "आधार कार्ड (ओळख व बायोमेट्रिक e-KYC साठी अनिवार्य)",
                "आधारशी जोडलेला सक्रिय मोबाईल क्रमांक (OTP पडताळणीसाठी)",
                "अर्जदाराच्या नावाचे बँक पासबुक / खाते तपशील",
                "रेशन कार्ड (रेशन कार्ड नसल्यास कुटुंबातील सर्व सदस्यांचे आधार कार्ड)",
                "पारंपरिक व्यवसाय करत असल्याबाबत स्व-घोषणा व तपशील",
            ],
        },
        "ta": {
            "eligibility": [
                "அமைப்புசாரா துறையில் கைகள் மற்றும் கருவிகளால் பணியாற்றும் 18 பாரம்பரிய தொழில்களில் (தையல்காரர், தச்சர், கொல்லர், குயவர், காலணி தைப்பவர்) ஈடுபட்டுள்ள கைவினைஞர்.",
                "பதிவின்போது குறைந்தபட்ச வயது 18; ஒரு குடும்பத்திற்கு (கணவன், மனைவி, திருமணமாகாத குழந்தைகள்) ஒருவர் மட்டுமே தகுதியானவர்.",
                "கடந்த 5 ஆண்டுகளில் PMEGP, PM SVANidhi அல்லது MUDRA கடன் நிலுவை இருக்கக் கூடாது (முழுமையாகத் திருப்பிச் செலுத்தியவர்கள் தகுதியுடையவர்கள்).",
                "அரசு ஊழியர்கள் மற்றும் அவர்களின் குடும்பத்தினர் தகுதியற்றவர்கள்.",
            ],
            "documents": [
                "ஆதார் அட்டை (அடையாளம் & e-KYC சரிபார்ப்புக்கு கட்டாயம்)",
                "ஆதாருடன் இணைக்கப்பட்ட செயலில் உள்ள மொபைல் எண் (OTP சரிபார்ப்பு)",
                "விண்ணப்பதாரர் பெயரிலான வங்கி கணக்கு பாஸ்புக் விவரம்",
                "ரேஷன் கார்டு (இல்லையெனில் குடும்ப உறுப்பினர்கள் அனைவரின் ஆதார் அட்டைகள்)",
                "பாரம்பரிய தொழிலில் ஈடுபட்டுள்ளதற்கான சுய அறிவிப்பு & விவரம்",
            ],
        },
    },
    "PMEGP": {
        "official_source": "kviconline.gov.in • msme.gov.in • myscheme.gov.in",
        "portal_link": "https://www.kviconline.gov.in",
        "en": {
            "eligibility": [
                "Individual aged 18+ years setting up a new (greenfield) micro-enterprise only; 1 person per family; existing subsidized units are ineligible.",
                "Education: No minimum education up to ₹10 Lakh (Manufacturing) or ₹5 Lakh (Service/Business); minimum 8th pass required above these limits.",
                "Project cost ceiling: up to ₹50 Lakh (Manufacturing) and ₹20 Lakh (Service/Business); 15%–35% subsidy (25%–35% in rural areas).",
            ],
            "documents": [
                "Aadhaar Card & PAN Card (mandatory KYC)",
                "Detailed Project Report (DPR) covering machinery, working capital & viability",
                "Recent Passport-size Photograph",
                "Rural Area / Gram Panchayat Residency Certificate (to claim higher rural subsidy)",
                "Caste / Special Category Certificate (SC / ST / OBC / Women / Ex-Servicemen, if applicable)",
                "8th Pass or Higher Marksheet (mandatory only if project > ₹10L Mfg or > ₹5L Service)",
                "Udyam Registration (required prior to physical verification & margin subsidy adjustment)",
            ],
        },
        "hi": {
            "eligibility": [
                "न्यूनतम आयु 18 वर्ष; केवल नए (Greenfield) सूक्ष्म उद्यम की स्थापना हेतु पात्र; एक परिवार से केवल 1 व्यक्ति (पूर्व में सरकारी सब्सिडी प्राप्त इकाइयाँ अपात्र)।",
                "शैक्षणिक योग्यता: विनिर्माण में ₹10 लाख व सेवा/व्यापार में ₹5 लाख तक कोई न्यूनतम सीमा नहीं; इससे अधिक परियोजना पर न्यूनतम 8वीं पास अनिवार्य।",
                "अधिकतम परियोजना लागत: ₹50 लाख (विनिर्माण) व ₹20 लाख (सेवा/व्यापार); ग्रामीण क्षेत्र में 25%–35% सरकारी अनुदान।",
            ],
            "documents": [
                "आधार कार्ड एवं पैन कार्ड (अनिवार्य केवाईसी)",
                "विस्तृत परियोजना प्रतिवेदन (DPR — मशीनरी, कार्यशील पूंजी व व्यवहार्यता सहित)",
                "हालिया पासपोर्ट साइज फोटो",
                "ग्रामीण क्षेत्र प्रमाण पत्र / ग्राम पंचायत निवास प्रमाण (ग्रामीण सब्सिडी हेतु)",
                "जाति / विशेष श्रेणी प्रमाण पत्र (SC / ST / OBC / महिला / भूतपूर्व सैनिक, यदि लागू हो)",
                "8वीं पास या उच्च शिक्षा अंकसूची (केवल ₹10 लाख विनिर्माण / ₹5 लाख सेवा से अधिक परियोजना पर)",
                "उद्यम पंजीकरण (Udyam Registration — मार्जिन मनी समायोजन से पूर्व अनिवार्य)",
            ],
        },
        "mr": {
            "eligibility": [
                "किमान वय 18 वर्षे; फक्त नवीन (Greenfield) सूक्ष्म उद्योगासाठी पात्र; एका कुटुंबातील 1 सदस्य (आधी अनुदान घेतलेले उद्योग अपात्र).",
                "शिक्षण: उत्पादनात ₹10 लाख व सेवा क्षेत्रात ₹5 लाखापर्यंत शिक्षणाची अट नाही; त्यापेक्षा मोठ्या प्रकल्पासाठी किमान 8 वी उत्तीर्ण आवश्यक.",
                "कमाल प्रकल्प मर्यादा: ₹50 लाख (उत्पादन) व ₹20 लाख (सेवा); ग्रामीण भागात 25%–35% अनुदान.",
            ],
            "documents": [
                "आधार कार्ड व पॅन कार्ड (अनिवार्य KYC)",
                "सविस्तर प्रकल्प अहवाल (DPR)",
                "पासपोर्ट आकाराचा फोटो",
                "ग्रामीण भाग / ग्रामपंचायत रहिवासी प्रमाणपत्र (ग्रामीण अनुदानासाठी)",
                "जात / विशेष प्रवर्ग प्रमाणपत्र (SC / ST / OBC / महिला, लागू असल्यास)",
                "8 वी उत्तीर्ण किंवा उच्च शिक्षण गुणपत्रिका (₹10L उत्पादन / ₹5L सेवा पेक्षा जास्त प्रकल्पासाठी)",
                "उद्यम नोंदणी (Udyam Registration)",
            ],
        },
        "ta": {
            "eligibility": [
                "குறைந்தபட்ச வயது 18; புதிய (Greenfield) தொழில் தொடங்க மட்டுமே தகுதி; ஒரு குடும்பத்திற்கு ஒருவர் (ஏற்கனவே மானியம் பெற்ற அலகுகள் தகுதியற்றவை).",
                "கல்வித் தகுதி: உற்பத்தியில் ₹10 லட்சம் & சேவையில் ₹5 லட்சம் வரை கல்வி நிபந்தனை இல்லை; அதற்கு மேல் குறைந்தபட்சம் 8-ஆம் வகுப்பு தேர்ச்சி கட்டாயம்.",
                "அதிகபட்ச திட்டச் செலவு: ₹50 லட்சம் (உற்பத்தி) & ₹20 லட்சம் (சேவை); கிராமப்புறத்தில் 25%–35% மானியம்.",
            ],
            "documents": [
                "ஆதார் அட்டை & பான் அட்டை (கட்டாய KYC)",
                "விரிவான திட்ட அறிக்கை (DPR)",
                "சமீபத்திய பாஸ்போர்ட் அளவு புகைப்படம்",
                "கிராமப்புறப் பகுதி / ஊராட்சி குடியிருப்புச் சான்று",
                "சாதி / சிறப்புப் பிரிவு சான்றிதழ் (SC / ST / OBC / பெண்கள், பொருந்தினால்)",
                "8-ஆம் வகுப்பு தேர்ச்சிச் சான்று (₹10L உற்பத்தி / ₹5L சேவைக்கு மேல் மட்டும்)",
                "உத்யம் பதிவு (Udyam Registration)",
            ],
        },
    },
    "STAND_UP_INDIA_WOMEN": {
        "official_source": "standupmitra.in • myscheme.gov.in",
        "portal_link": "https://www.standupmitra.in",
        "en": {
            "eligibility": [
                "Applicant must be a Woman OR belong to Scheduled Caste (SC) / Scheduled Tribe (ST), aged at least 18 years.",
                "Strictly for Greenfield Enterprises (first-time venture) in manufacturing, services, trading, or activities allied to agriculture.",
                "For non-individual enterprises (partnerships/companies), at least 51% shareholding and controlling stake must be held by an SC/ST or Woman entrepreneur.",
                "Composite loan between ₹10 Lakh and ₹1 Crore with minimum 10% own margin contribution; borrower must not be in default to any bank/FI.",
            ],
            "documents": [
                "Proof of Identity (Aadhaar / PAN / Voter ID / Passport / Driving License)",
                "Proof of Residence & Business Address (Utility Bill / Property Tax / Aadhaar / Rent Agreement)",
                "Caste Certificate issued by competent authority (mandatory for SC/ST applicants)",
                "Detailed Project Report (DPR) & 2-year projected balance sheets / financials",
                "Udyam / MSME Registration & Pollution / Local Clearances (if applicable)",
                "Promoter Asset-Liability Statement, Latest ITR (if applicable) & Partnership/MOA Deed (for non-individual firms)",
            ],
        },
        "hi": {
            "eligibility": [
                "आवेदक महिला अथवा अनुसूचित जाति (SC) / अनुसूचित जनजाति (ST) वर्ग से हो तथा न्यूनतम आयु 18 वर्ष हो।",
                "केवल नवीन उद्यम (Greenfield — प्रथम बार व्यवसाय) हेतु विनिर्माण, सेवा, व्यापार या कृषि-संबद्ध गतिविधियों के लिए मान्य।",
                "गैर-व्यक्तिगत उद्यम (साझेदारी/कंपनी) में कम से कम 51% हिस्सेदारी व नियंत्रण SC/ST या महिला उद्यमी के पास होना आवश्यक।",
                "₹10 लाख से ₹1 करोड़ तक समग्र ऋण; न्यूनतम 10% स्व-पूंजी मार्जिन तथा किसी बैंक का डिफॉल्टर न होना अनिवार्य।",
            ],
            "documents": [
                "पहचान प्रमाण (आधार / पैन कार्ड / मतदाता पहचान पत्र / ड्राइविंग लाइसेंस)",
                "निवास एवं व्यवसाय स्थल प्रमाण (बिजली बिल / किराया अनुबंध / आधार)",
                "सक्षम अधिकारी द्वारा जारी जाति प्रमाण पत्र (SC/ST आवेदकों हेतु अनिवार्य)",
                "विस्तृत परियोजना प्रतिवेदन (DPR) एवं आगामी 2 वर्षों का अनुमानित वित्तीय विवरण",
                "उद्यम / MSME पंजीकरण एवं आवश्यक स्थानीय/प्रदूषण अनापत्ति प्रमाण पत्र (यदि लागू हो)",
                "प्रमोटर संपत्ति-देनदारी विवरण, नवीनतम ITR (यदि लागू हो) एवं साझेदारी/MOA विलेख (फर्म होने पर)",
            ],
        },
        "mr": {
            "eligibility": [
                "अर्जदार महिला किंवा अनुसूचित जाती (SC) / अनुसूचित जमाती (ST) प्रवर्गातील असावा व किमान वय 18 वर्षे असावे.",
                "फक्त नवीन उद्योग (Greenfield — पहिलाच व्यवसाय) उत्पादन, सेवा, व्यापार किंवा कृषी-पूरक उपक्रमांसाठी.",
                "भागीदारी/कंपनी असल्यास किमान 51% भागीदारी व नियंत्रण SC/ST किंवा महिला उद्योजकाकडे असावे.",
                "₹10 लाख ते ₹1 कोटी पर्यंत कर्ज; किमान 10% स्व-भांडवल व कोणत्याही बँकेचा थकबाकीदार नसावा.",
            ],
            "documents": [
                "ओळखपत्र (आधार / पॅन / मतदान कार्ड / ड्रायव्हिंग लायसन्स)",
                "रहिवासी व व्यवसायाच्या पत्त्याचा पुरावा (वीज बिल / भाडे करार / आधार)",
                "सक्षम अधिकाऱ्याचे जात प्रमाणपत्र (SC/ST अर्जदारांसाठी अनिवार्य)",
                "सविस्तर प्रकल्प अहवाल (DPR) व 2 वर्षांचा अंदाजित ताळेबंद",
                "उद्यम / MSME नोंदणी व आवश्यक परवाने (लागू असल्यास)",
                "मालमत्ता-दायित्व विवरण, ITR (लागू असल्यास) व भागीदारी करार (फर्म असल्यास)",
            ],
        },
        "ta": {
            "eligibility": [
                "விண்ணப்பதாரர் பெண் அல்லது பட்டியல் சாதி (SC) / பழங்குடியினர் (ST) பிரிவைச் சேர்ந்தவராகவும் குறைந்தது 18 வயது நிரம்பியவராகவும் இருக்க வேண்டும்.",
                "உற்பத்தி, சேவை, வர்த்தகம் அல்லது வேளாண் சார்ந்த துறைகளில் புதிய தொழில் (Greenfield — முதல் முயற்சி) தொடங்க மட்டுமே.",
                "கூட்டு நிறுவனங்களில் குறைந்தபட்சம் 51% பங்கு & கட்டுப்பாடு SC/ST அல்லது பெண் தொழில்முனைவோரிடம் இருக்க வேண்டும்.",
                "₹10 லட்சம் முதல் ₹1 கோடி வரை கடன்; குறைந்தபட்சம் 10% சொந்த முதலீடு; வங்கி நிலுவை தவறியவராக இருக்கக் கூடாது.",
            ],
            "documents": [
                "அடையாளச் சான்று (ஆதார் / பான் / வாக்காளர் அட்டை / ஓட்டுநர் உரிமம்)",
                "குடியிருப்பு & தொழில் முகவரிச் சான்று (மின் கட்டண ரசீது / வாடகை ஒப்பந்தம்)",
                "தகுதிவாய்ந்த அதிகாரியின் சாதிச் சான்றிதழ் (SC/ST விண்ணப்பதாரர்களுக்கு)",
                "விரிவான திட்ட அறிக்கை (DPR) & 2 ஆண்டு நிதி மதிப்பீடு",
                "உத்யம் / MSME பதிவு & தேவையான உரிமங்கள் (பொருந்தினால்)",
                "சொத்து-பொறுப்பு அறிக்கை, ITR & கூட்டாண்மை பத்திரம் (நிறுவனமாக இருந்தால்)",
            ],
        },
    },
    "PM_SVANIDHI": {
        "official_source": "pmsvanidhi.mohua.gov.in • myscheme.gov.in",
        "portal_link": "https://pmsvanidhi.mohua.gov.in",
        "en": {
            "eligibility": [
                "Street vendors engaged in vending in urban areas (or surrounding peri-urban/rural areas vending within Urban Local Body limits).",
                "Must possess a Certificate of Vending (CoV) / ID Card issued by the ULB, OR be identified in the ULB survey, OR hold a Letter of Recommendation (LoR) from the ULB / Town Vending Committee (TVC).",
                "Collateral-free working capital loan tranches: ₹10,000 (1st) → ₹20,000 (2nd) → ₹50,000 (3rd) with 7% interest subsidy.",
            ],
            "documents": [
                "Aadhaar Card (mandatory & linked to active mobile number for OTP authentication)",
                "Certificate of Vending (CoV) / ULB ID Card OR Letter of Recommendation (LoR) from ULB / TVC",
                "Active Savings Bank Account Passbook / Statement / Cancelled Cheque (for DBT subsidy)",
                "Recent Passport-size Photograph",
                "Secondary ID Proof if requested by bank (Voter ID / PAN / Driving License / MGNREGA Card)",
            ],
        },
        "hi": {
            "eligibility": [
                "शहरी निकाय (ULB) क्षेत्र अथवा उसके आसपास के अर्ध-शहरी/ग्रामीण क्षेत्रों से आकर शहर में रेहड़ी-पटरी/सब्जी-फल विक्रय करने वाले पथ विक्रेता।",
                "नगर निकाय (ULB) द्वारा जारी वेंडिंग प्रमाण पत्र (CoV) / पहचान पत्र, अथवा सर्वे सूची में नाम, अथवा ULB / टाउन वेंडिंग कमेटी (TVC) का अनुशंसा पत्र (LoR) होना आवश्यक।",
                "बिना गारंटी कार्यशील पूंजी ऋण: ₹10,000 (प्रथम) → ₹20,000 (द्वितीय) → ₹50,000 (तृतीय) एवं 7% ब्याज सब्सिडी।",
            ],
            "documents": [
                "आधार कार्ड (OTP सत्यापन हेतु सक्रिय मोबाइल नंबर से लिंक होना अनिवार्य)",
                "वेंडिंग प्रमाण पत्र (CoV) / ULB पहचान पत्र अथवा ULB / TVC द्वारा जारी अनुशंसा पत्र (LoR)",
                "आवेदक के नाम की सक्रिय बचत बैंक खाता पासबुक / विवरण / निरस्त चेक",
                "हालिया पासपोर्ट साइज फोटो",
                "बैंक द्वारा माँगे जाने पर अतिरिक्त पहचान पत्र (मतदाता पत्र / पैन / ड्राइविंग लाइसेंस / मनरेगा कार्ड)",
            ],
        },
        "mr": {
            "eligibility": [
                "शहरी किंवा लगतच्या ग्रामीण भागातून नगरपरिषद/महापालिका (ULB) हद्दीत व्यवसाय करणारे पथविक्रेते (भाजी, फळे व किरकोळ विक्रेते).",
                "ULB ने दिलेले वेंडिंग प्रमाणपत्र (CoV) / ओळखपत्र, किंवा सर्वेक्षणात नाव, किंवा ULB / TVC चे शिफारस पत्र (LoR) आवश्यक.",
                "विनातारण खेळते भांडवल कर्ज टप्पे: ₹10,000 → ₹20,000 → ₹50,000 आणि 7% व्याज अनुदान.",
            ],
            "documents": [
                "आधार कार्ड (OTP पडताळणीसाठी सक्रिय मोबाईलशी जोडलेले अनिवार्य)",
                "वेंडिंग प्रमाणपत्र (CoV) / ULB ओळखपत्र किंवा ULB / TVC चे शिफारस पत्र (LoR)",
                "सक्रिय बचत बँक खाते पासबुक / रद्द केलेला धनादेश",
                "पासपोर्ट आकाराचा फोटो",
                "बँकेने मागितल्यास दुय्यम ओळखपत्र (मतदान कार्ड / पॅन / ड्रायव्हिंग लायसन्स / मनरेगा कार्ड)",
            ],
        },
        "ta": {
            "eligibility": [
                "நகர்ப்புற உள்ளாட்சி (ULB) எல்லைக்குள் அல்லது அருகிலுள்ள புறநகர்/கிராமப் பகுதிகளில் இருந்து விற்பனை செய்யும் தெருவோர வியாபாரிகள்.",
                "ULB வழங்கிய விற்பனைச் சான்றிதழ் (CoV) / அடையாள அட்டை, அல்லது கணக்கெடுப்பில் பெயர், அல்லது ULB / TVC பரிந்துரைக் கடிதம் (LoR) இருக்க வேண்டும்.",
                "பிணையமில்லா மூலதனக் கடன்: ₹10,000 → ₹20,000 → ₹50,000 மற்றும் 7% வட்டி மானியம்.",
            ],
            "documents": [
                "ஆதார் அட்டை (OTP சரிபார்ப்புக்காக மொபைலுடன் இணைக்கப்பட்டது கட்டாயம்)",
                "விற்பனைச் சான்றிதழ் (CoV) / ULB அடையாள அட்டை அல்லது ULB / TVC பரிந்துரைக் கடிதம் (LoR)",
                "செயலில் உள்ள சேமிப்பு வங்கிக் கணக்கு பாஸ்புக் / ரத்து செய்யப்பட்ட காசோலை",
                "சமீபத்திய பாஸ்போர்ட் அளவு புகைப்படம்",
                "வங்கி கேட்டால் கூடுதல் அடையாளச் சான்று (வாக்காளர் / பான் / ஓட்டுநர் உரிமம் / MGNREGA அட்டை)",
            ],
        },
    },
    "NSFDC_MAHILA_SAMRIDHI": {
        "official_source": "nsfdc.nic.in • myscheme.gov.in",
        "portal_link": "https://nsfdc.nic.in",
        "en": {
            "eligibility": [
                "Strictly for Women entrepreneurs aged 18 to 55 years belonging to Scheduled Caste (SC) / notified target groups.",
                "Annual family income must be below ₹3,00,000 per annum (below applicable rural/urban threshold).",
                "Micro-credit assistance up to ₹1,40,000 at concessional ~4% p.a. interest via State Channelizing Agencies / SHGs.",
            ],
            "documents": [
                "Identity Proof (Aadhaar Card / Voter ID / PAN Card)",
                "Residence / Domicile Proof (Ration Card / Domicile Certificate / Utility Bill)",
                "Age Proof (Birth Certificate / School Leaving Certificate)",
                "Income Certificate issued by competent revenue authority (< ₹3,00,000/yr)",
                "Valid Caste Certificate (SC / notified category) issued by competent authority",
                "Brief Business Plan / Activity Proposal, Bank Passbook, Passport Photos & Non-duplication Declaration",
            ],
        },
        "hi": {
            "eligibility": [
                "केवल 18 से 55 वर्ष आयु वर्ग की अनुसूचित जाति (SC) / अधिसूचित वर्ग की महिला उद्यमियों हेतु।",
                "परिवार की कुल वार्षिक आय ₹3,00,000 से कम होना अनिवार्य।",
                "राज्य चैनलाइजिंग एजेंसी (SCA) / SHG के माध्यम से ~4% वार्षिक रियायती ब्याज पर ₹1,40,000 तक सूक्ष्म ऋण।",
            ],
            "documents": [
                "पहचान प्रमाण (आधार कार्ड / मतदाता पहचान पत्र / पैन कार्ड)",
                "निवास / मूल निवास प्रमाण (राशन कार्ड / निवास प्रमाण पत्र / बिजली बिल)",
                "आयु प्रमाण (जन्म प्रमाण पत्र / स्कूल प्रमाण पत्र)",
                "सक्षम राजस्व अधिकारी द्वारा जारी आय प्रमाण पत्र (< ₹3,00,000 वार्षिक)",
                "सक्षम अधिकारी द्वारा जारी वैध जाति प्रमाण पत्र (SC / अधिसूचित वर्ग)",
                "संक्षिप्त व्यवसाय प्रस्ताव, बैंक पासबुक, पासपोर्ट फोटो एवं स्व-घोषणा पत्र",
            ],
        },
        "mr": {
            "eligibility": [
                "फक्त 18 ते 55 वयोगटातील अनुसूचित जाती (SC) / अधिसूचित प्रवर्गातील महिला उद्योजकांसाठी.",
                "कुटुंबाचे वार्षिक उत्पन्न ₹3,00,000 पेक्षा कमी असणे आवश्यक.",
                "राज्य चॅनलायझिंग एजन्सी / SHG मार्फत ~4% सवलतीच्या व्याजदराने ₹1,40,000 पर्यंत सूक्ष्म कर्ज.",
            ],
            "documents": [
                "ओळखपत्र (आधार / मतदान कार्ड / पॅन कार्ड)",
                "रहिवासी / अधिवास प्रमाणपत्र (रेशन कार्ड / डोमिसाईल / वीज बिल)",
                "वयाचा दाखला (जन्म प्रमाणपत्र / शाळा सोडल्याचा दाखला)",
                "सक्षम महसूल अधिकाऱ्याचा उत्पन्न दाखला (< ₹3,00,000 वार्षिक)",
                "वैध जात प्रमाणपत्र (SC / अधिसूचित प्रवर्ग)",
                "लघु व्यवसाय आराखडा, बँक पासबुक, पासपोर्ट फोटो व स्व-घोषणापत्र",
            ],
        },
        "ta": {
            "eligibility": [
                "18 முதல் 55 வயதுக்குட்பட்ட பட்டியல் சாதி (SC) / அறிவிக்கப்பட்ட பிரிவைச் சேர்ந்த பெண் தொழில்முனைவோருக்கு மட்டுமே.",
                "குடும்ப ஆண்டு வருமானம் ₹3,00,000-க்குக் கீழ் இருக்க வேண்டும்.",
                "மாநில முகமைகள் / சுயஉதவி குழுக்கள் மூலம் ~4% சலுகை வட்டியில் ₹1,40,000 வரை நுண்கடன்.",
            ],
            "documents": [
                "அடையாளச் சான்று (ஆதார் / வாக்காளர் அட்டை / பான் அட்டை)",
                "முகவரி / குடியிருப்புச் சான்று (ரேஷன் கார்டு / இருப்பிடச் சான்று / மின் கட்டண ரசீது)",
                "வயதுச் சான்று (பிறப்புச் சான்றிதழ் / பள்ளிச் சான்றிதழ்)",
                "வருவாய்த் துறை அதிகாரியின் வருமானச் சான்றிதழ் (< ₹3,00,000/ஆண்டு)",
                "தகுதிவாய்ந்த அதிகாரியின் சாதிச் சான்றிதழ் (SC பிரிவு)",
                "தொழில் திட்டம், வங்கி பாஸ்புக், பாஸ்போர்ட் புகைப்படம் & சுய அறிவிப்பு",
            ],
        },
    },
    "CG_MMYSY": {
        "official_source": "myscheme.gov.in • cg.gov.in (DTIC)",
        "portal_link": "https://www.myscheme.gov.in/schemes/mysyc",
        "en": {
            "eligibility": [
                "Permanent resident / domicile of Chhattisgarh.",
                "Age 18–35 years (upper age relaxed by 5 years to 40 for SC/ST/OBC, Women, PWD, Naxal-affected families & retired soldiers); minimum 8th standard pass.",
                "Annual family income must not exceed ₹3,00,000; only 1 member per family eligible; non-defaulter with no prior govt self-employment grant.",
            ],
            "documents": [
                "Aadhaar Card & PAN / Voter ID",
                "Chhattisgarh Domicile / Permanent Resident Certificate",
                "8th Class (or higher) Pass Marksheet & Age Proof",
                "Income Certificate from Tahsildar / Competent Revenue Authority (≤ ₹3,00,000/yr)",
                "Caste / PWD / Special Status Certificate (if claiming age/subsidy relaxation)",
                "Project Report / Business Plan (DPR), Bank Passbook & Passport-size Photographs",
            ],
        },
        "hi": {
            "eligibility": [
                "छत्तीसगढ़ राज्य का स्थायी मूल निवासी होना अनिवार्य।",
                "आयु 18–35 वर्ष (SC/ST/OBC, महिला, दिव्यांग, नक्सल-प्रभावित परिवार व भूतपूर्व सैनिकों को 5 वर्ष की छूट यानी 40 वर्ष तक); न्यूनतम 8वीं पास अनिवार्य।",
                "वार्षिक पारिवारिक आय ₹3,00,000 से अधिक न हो; एक परिवार से केवल 1 सदस्य पात्र; बैंक डिफॉल्टर न हो।",
            ],
            "documents": [
                "आधार कार्ड एवं पैन / मतदाता पहचान पत्र",
                "छत्तीसगढ़ राज्य का मूल निवास प्रमाण पत्र",
                "8वीं पास (या उच्च) अंकसूची एवं आयु प्रमाण पत्र",
                "तहसीलदार / सक्षम अधिकारी द्वारा जारी आय प्रमाण पत्र (≤ ₹3,00,000 वार्षिक)",
                "जाति / दिव्यांग / विशेष श्रेणी प्रमाण पत्र (यदि छूट हेतु लागू हो)",
                "परियोजना प्रतिवेदन (DPR), बैंक पासबुक एवं पासपोर्ट साइज फोटो",
            ],
        },
        "mr": {
            "eligibility": [
                "छत्तीसगढ राज्याचा कायमस्वरूपी रहिवासी असणे आवश्यक.",
                "वय 18–35 वर्षे (SC/ST/OBC, महिला व दिव्यांगांसाठी 40 वर्षांपर्यंत सवलत); किमान 8 वी उत्तीर्ण.",
                "वार्षिक कौटुंबिक उत्पन्न ₹3,00,000 च्या आत असावे; एका कुटुंबातून 1 सदस्य पात्र; थकबाकीदार नसावा.",
            ],
            "documents": [
                "आधार कार्ड व पॅन / मतदान कार्ड",
                "छत्तीसगढ अधिवास (Domicile) प्रमाणपत्र",
                "8 वी उत्तीर्ण गुणपत्रिका व वयाचा दाखला",
                "तहसीलदार / सक्षम अधिकाऱ्याचा उत्पन्न दाखला (≤ ₹3,00,000 वार्षिक)",
                "जात / दिव्यांग प्रमाणपत्र (लागू असल्यास)",
                "प्रकल्प अहवाल (DPR), बँक पासबुक व पासपोर्ट फोटो",
            ],
        },
        "ta": {
            "eligibility": [
                "சத்தீஸ்கர் மாநிலத்தின் நிரந்தர குடியிருப்பாளராக இருக்க வேண்டும்.",
                "வயது 18–35 (SC/ST/OBC, பெண்கள் & மாற்றுத்திறனாளிகளுக்கு 40 வயது வரை தளர்வு); குறைந்தபட்சம் 8-ஆம் வகுப்பு தேர்ச்சி.",
                "குடும்ப ஆண்டு வருமானம் ₹3,00,000-க்கு மிகாமல் இருக்க வேண்டும்; குடும்பத்தில் ஒருவர் மட்டுமே தகுதியானவர்.",
            ],
            "documents": [
                "ஆதார் அட்டை & பான் / வாக்காளர் அட்டை",
                "சத்தீஸ்கர் இருப்பிடச் சான்றிதழ் (Domicile)",
                "8-ஆம் வகுப்பு மதிப்பெண் பட்டியல் & வயதுச் சான்று",
                "தாசில்தார் வழங்கிய வருமானச் சான்றிதழ் (≤ ₹3,00,000)",
                "சாதி / மாற்றுத்திறனாளி சான்றிதழ் (பொருந்தினால்)",
                "திட்ட அறிக்கை (DPR), வங்கி பாஸ்புக் & பாஸ்போர்ட் புகைப்படங்கள்",
            ],
        },
    },
    "CG_UDYAM_KRANTI": {
        "official_source": "cg.gov.in • Directorate of Industries (DTIC)",
        "portal_link": "https://cmo.cg.gov.in",
        "en": {
            "eligibility": [
                "Permanent native resident / domicile of Chhattisgarh.",
                "Young entrepreneur aged 18–45 years with minimum 8th pass / relevant technical qualification.",
                "Must be establishing a new (greenfield) manufacturing, service, or business enterprise and not be a bank defaulter.",
            ],
            "documents": [
                "Aadhaar Card & PAN Card / Voter ID",
                "Chhattisgarh State Domicile / Resident Certificate",
                "Age Proof & 8th+ Educational Marksheets / Technical Certificates",
                "Bankable Detailed Project Report (DPR) with cost estimates",
                "Income & Caste Certificate (if claiming category concessions)",
                "Aadhaar-linked Bank Passbook & Passport-size Photographs",
            ],
        },
        "hi": {
            "eligibility": [
                "छत्तीसगढ़ राज्य का स्थायी मूल निवासी होना अनिवार्य।",
                "आयु 18–45 वर्ष तथा न्यूनतम 8वीं पास या संबंधित तकनीकी योग्यता।",
                "नया (Greenfield) विनिर्माण, सेवा या व्यवसाय उद्यम स्थापित करने हेतु पात्र; किसी बैंक का डिफॉल्टर न हो।",
            ],
            "documents": [
                "आधार कार्ड एवं पैन कार्ड / मतदाता पहचान पत्र",
                "छत्तीसगढ़ राज्य का मूल निवास प्रमाण पत्र",
                "आयु प्रमाण एवं 8वीं+ शैक्षणिक / तकनीकी अंकसूची",
                "लागत प्राक्कलन सहित बैंक-योग्य विस्तृत परियोजना प्रतिवेदन (DPR)",
                "आय एवं जाति प्रमाण पत्र (श्रेणीगत छूट हेतु, यदि लागू हो)",
                "आधार-लिंक्ड बैंक पासबुक एवं पासपोर्ट साइज फोटो",
            ],
        },
        "mr": {
            "eligibility": [
                "छत्तीसगढ राज्याचा कायमस्वरूपी रहिवासी.",
                "वय 18–45 वर्षे आणि किमान 8 वी उत्तीर्ण किंवा तांत्रिक पात्रता.",
                "नवीन (Greenfield) उत्पादन, सेवा किंवा व्यवसाय सुरू करण्यासाठी पात्र; थकबाकीदार नसावा.",
            ],
            "documents": [
                "आधार कार्ड व पॅन / मतदान कार्ड",
                "छत्तीसगढ अधिवास प्रमाणपत्र",
                "वयाचा दाखला व 8 वी+ शैक्षणिक गुणपत्रिका",
                "बँक-योग्य प्रकल्प अहवाल (DPR)",
                "उत्पन्न व जात प्रमाणपत्र (लागू असल्यास)",
                "आधार-लिंक्ड बँक पासबुक व पासपोर्ट फोटो",
            ],
        },
        "ta": {
            "eligibility": [
                "சத்தீஸ்கர் மாநிலத்தின் நிரந்தர குடியிருப்பாளர்.",
                "வயது 18–45 மற்றும் குறைந்தபட்சம் 8-ஆம் வகுப்பு அல்லது தொழில்நுட்பத் தகுதி.",
                "புதிய (Greenfield) உற்பத்தி, சேவை அல்லது வணிகம் தொடங்குவோர்; வங்கி நிலுவை தவறியவராக இருக்கக் கூடாது.",
            ],
            "documents": [
                "ஆதார் அட்டை & பான் / வாக்காளர் அட்டை",
                "சத்தீஸ்கர் இருப்பிடச் சான்றிதழ்",
                "வயதுச் சான்று & 8-ஆம் வகுப்பு+ மதிப்பெண் பட்டியல்",
                "விரிவான திட்ட அறிக்கை (DPR)",
                "வருமானம் & சாதிச் சான்றிதழ் (பொருந்தினால்)",
                "ஆதாருடன் இணைந்த வங்கி பாஸ்புக் & பாஸ்போர்ட் புகைப்படங்கள்",
            ],
        },
    },
    "MICRO_FINANCE": {
        "official_source": "RBI Priority Sector Lending (MSME) Guidelines",
        "portal_link": "https://www.rbi.org.in",
        "en": {
            "eligibility": [
                "Indian micro-entrepreneur with viable income-generating activity (project cost ≤ ₹1.40 Lakh; max institutional loan ₹1.25 Lakh).",
                "Minimum 10% own margin contribution; 3-year tenure with 3-month moratorium; clean credit record.",
            ],
            "documents": [
                "Aadhaar Card & PAN Card (KYC Identity Proof)",
                "Bank Passbook / Last 6 Months Savings Account Statement",
                "Address Proof (Aadhaar / Voter ID / Ration Card)",
                "2 Passport-size Photographs & Equipment Cost Estimate",
            ],
        },
        "hi": {
            "eligibility": [
                "व्यवहार्य आय-सृजन गतिविधि वाले ग्रामीण/शहरी सूक्ष्म उद्यमी (कुल परियोजना लागत ≤ ₹1.40 लाख; अधिकतम बैंक ऋण ₹1.25 लाख)।",
                "न्यूनतम 10% स्व-अंशदान मार्जिन; 3 वर्ष चुकौती अवधि (3 माह अधिस्थगन) व स्वच्छ ऋण रिकॉर्ड।",
            ],
            "documents": [
                "आधार कार्ड एवं पैन कार्ड (केवाईसी पहचान प्रमाण)",
                "बैंक पासबुक / विगत 6 माह का बचत खाता विवरण",
                "पता प्रमाण (आधार / मतदाता पत्र / राशन कार्ड)",
                "2 पासपोर्ट साइज फोटो एवं उपकरण लागत अनुमान",
            ],
        },
        "mr": {
            "eligibility": [
                "व्यवहार्य व्यवसाय असलेले सूक्ष्म उद्योजक (प्रकल्प खर्च ≤ ₹1.40 लाख; कमाल कर्ज ₹1.25 लाख).",
                "किमान 10% स्व-भांडवल; 3 वर्षे परतफेड मुदत (3 महिने सवलत काळ) व स्वच्छ कर्ज इतिहास.",
            ],
            "documents": [
                "आधार कार्ड व पॅन कार्ड (KYC ओळखपत्र)",
                "बँक पासबुक / मागील 6 महिन्यांचे खाते विवरण",
                "पत्त्याचा पुरावा (आधार / मतदान कार्ड / रेशन कार्ड)",
                "2 पासपोर्ट फोटो व खर्चाचा अंदाज",
            ],
        },
        "ta": {
            "eligibility": [
                "வருமானம் ஈட்டும் நுண் தொழில்முனைவோர் (திட்டச் செலவு ≤ ₹1.40 லட்சம்; அதிகபட்ச கடன் ₹1.25 லட்சம்).",
                "குறைந்தபட்சம் 10% சொந்த முதலீடு; 3 ஆண்டு காலம் (3 மாத சலுகைக் காலம்).",
            ],
            "documents": [
                "ஆதார் அட்டை & பான் அட்டை (KYC)",
                "வங்கி பாஸ்புக் / கடந்த 6 மாத கணக்கு அறிக்கை",
                "முகவரிச் சான்று (ஆதார் / வாக்காளர் / ரேஷன் அட்டை)",
                "2 பாஸ்போர்ட் புகைப்படங்கள் & செலவு மதிப்பீடு",
            ],
        },
    },
    "TERM_LOAN": {
        "official_source": "RBI Priority Sector Lending (MSME) Guidelines",
        "portal_link": "https://www.rbi.org.in",
        "en": {
            "eligibility": [
                "MSME / rural enterprise requiring medium-to-long-term capital for machinery, shed, or expansion (project cost ₹1.40L–₹50L).",
                "Minimum 10% own margin contribution; 7-year tenure with 6-month business setup moratorium; clean credit record.",
            ],
            "documents": [
                "Aadhaar Card & PAN Card (KYC Identity Proof)",
                "Bank Passbook / Last 6 Months Account Statement",
                "Address & Business Premises Proof (Aadhaar / Electricity Bill / Rent Agreement)",
                "Detailed Project Report (DPR) & Machinery Vendor Quotations",
                "Passport-size Photographs & Udyam Registration (if applicable)",
            ],
        },
        "hi": {
            "eligibility": [
                "मशीनरी, कार्यशाला या व्यवसाय विस्तार हेतु मियादी पूंजी की आवश्यकता वाले MSME उद्यमी (परियोजना लागत ₹1.40 लाख–₹50 लाख)।",
                "न्यूनतम 10% स्व-अंशदान मार्जिन; 7 वर्ष चुकौती अवधि (6 माह स्थापना अधिस्थगन) व स्वच्छ ऋण रिकॉर्ड।",
            ],
            "documents": [
                "आधार कार्ड एवं पैन कार्ड (केवाईसी पहचान प्रमाण)",
                "बैंक पासबुक / विगत 6 माह का खाता विवरण",
                "निवास एवं व्यवसाय स्थल प्रमाण (आधार / बिजली बिल / किराया अनुबंध)",
                "विस्तृत परियोजना प्रतिवेदन (DPR) एवं मशीनरी विक्रेता कोटेशन",
                "पासपोर्ट साइज फोटो एवं उद्यम पंजीकरण (यदि लागू हो)",
            ],
        },
        "mr": {
            "eligibility": [
                "मशिनरी किंवा व्यवसाय विस्तारासाठी मुदत भांडवल आवश्यक असलेले MSME उद्योजक (प्रकल्प खर्च ₹1.40 लाख–₹50 लाख).",
                "किमान 10% स्व-भांडवल; 7 वर्षे परतफेड मुदत (6 महिने सवलत काळ) व स्वच्छ कर्ज इतिहास.",
            ],
            "documents": [
                "आधार कार्ड व पॅन कार्ड (KYC ओळखपत्र)",
                "बँक पासबुक / मागील 6 महिन्यांचे खाते विवरण",
                "पत्ता व व्यवसाय जागेचा पुरावा (आधार / वीज बिल / भाडे करार)",
                "सविस्तर प्रकल्प अहवाल (DPR) व मशिनरी कोटेशन",
                "पासपोर्ट फोटो व उद्यम नोंदणी (लागू असल्यास)",
            ],
        },
        "ta": {
            "eligibility": [
                "இயந்திரங்கள் அல்லது தொழில் விரிவாக்கத்திற்கு நீண்ட கால மூலதனம் தேவைப்படும் MSME தொழில்முனைவோர் (₹1.40 லட்சம்–₹50 லட்சம்).",
                "குறைந்தபட்சம் 10% சொந்த முதலீடு; 7 ஆண்டு காலம் (6 மாத சலுகைக் காலம்).",
            ],
            "documents": [
                "ஆதார் அட்டை & பான் அட்டை (KYC)",
                "வங்கி பாஸ்புக் / கடந்த 6 மாத கணக்கு அறிக்கை",
                "முகவரி & தொழில் இடச் சான்று (ஆதார் / மின் கட்டணம் / வாடகை ஒப்பந்தம்)",
                "விரிவான திட்ட அறிக்கை (DPR) & இயந்திர விலைப்பட்டியல்",
                "பாஸ்போர்ட் புகைப்படங்கள் & உத்யம் பதிவு (பொருந்தினால்)",
            ],
        },
    },
}


def get_official_scheme_metadata(scheme_code: str, language: str = "hi") -> dict:
    """
    Returns localized official eligibility criteria, official document checklist,
    official portal source label, and portal link for the given scheme_code.
    """
    entry = OFFICIAL_SCHEME_METADATA.get(scheme_code)
    if not entry:
        return {
            "official_source": "Public MSME & RBI Credit Guidelines",
            "portal_link": None,
            "eligibility_criteria": [],
            "required_documents": [],
        }

    lang_code = (language or "hi").lower()
    localized = entry.get(lang_code)
    if not localized and lang_code == "hne":
        localized = entry.get("hi")
    if not localized:
        localized = entry.get("en") or {}
    return {
        "official_source": entry.get("official_source"),
        "portal_link": entry.get("portal_link"),
        "eligibility_criteria": list(localized.get("eligibility", [])),
        "required_documents": list(localized.get("documents", [])),
    }
