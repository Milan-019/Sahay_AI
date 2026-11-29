"use client";

import React, { useState, useEffect } from "react";
import Navbar from "../../components/Navbar";
import Link from "next/link";

const FAQ_DATA = {
  hi: {
    pageTitle: "सहायता केंद्र एवं प्रश्नोत्तर (Help Center & FAQs)",
    pageSubtitle: "ग्रामीण उद्यमियों, महिला स्व-सहायता समूहों (SHG) एवं CSC संचालकों हेतु सरल डिजिटल मार्गदर्शिका।",
    searchPlaceholder: "किसी भी योजना, दस्तावेज अथवा प्रक्रिया के बारे में खोजें...",
    allTab: "सभी प्रश्न (All)",
    catProcess: "कार्यप्रणाली गाइड",
    catSchemes: "योजनाएं व सब्सिडी",
    catDocs: "डिजीलॉकर व सत्यापन",
    catBanking: "बैंक शाखा व ARN",
    catVoice: "आवाज़ व नेटवर्क",
    noResults: "आपकी खोज के अनुसार कोई प्रश्न नहीं मिला। कृपया अन्य शब्द लिखकर खोजें।",
    helplineTitle: "सीधी सहायता की आवश्यकता है?",
    helplineDesc: "हमारे टोल-फ्री ग्रामीण वित्तीय हेल्पलाइन अथवा अपने निकटतम ग्राम पंचायत बैंक सखी से संपर्क करें।",
    helplineCall: "हेल्पलाइन कॉल करें: 1800-202-0044",
    items: [
      // 1. Process Walkthroughs
      {
        id: "p1",
        category: "process",
        q: "योजना चयन (Scheme Matcher) का उपयोग कैसे करें?",
        a: "योजना चयन पृष्ठ पर जाकर: 1) अपना जिला व ब्लॉक चुनें, 2) 12 ग्रामीण व्यवसायों में से अपना व्यापार चुनें, 3) अपनी उपलब्ध बचत पूंजी (उदा. ₹35,000) दर्ज करें, 4) महिला उद्यमी (1% छूट) अथवा SC/ST (0.5% छूट) कोटा चुनें, और 5) 'योजना खोजें' दबाएं। प्रणाली 10% पूंजी + 90% बैंक ऋण संरचना के आधार पर सबसे उपयुक्त योजना (मुद्रा, PMEGP, MMYSY आदि) और निकटतम बैंक शाखा का आवंटन कर ARN पर्ची तैयार करती है।",
      },
      {
        id: "p2",
        category: "process",
        q: "व्यापार सलाहकार (Business Advisor) से दुकान की व्यवहार्यता कैसे जांचें?",
        a: "व्यापार सलाहकार पृष्ठ पर: 1) ब्लॉक व व्यवसाय दर्ज करें, 2) 'व्यवहार्यता विश्लेषण करें' पर क्लिक करें। प्रणाली 2011 जनगणना से उस ब्लॉक की कुल जनसंख्या, महिला आबादी व कार्यबल की मांग जांचती है, 5 किमी दायरे में ओपनस्ट्रीटमैप से प्रतिस्पर्धी दुकानों की संख्या गिनती है, स्थानीय SWOT मैट्रिक्स (शक्तियां व कमजोरियां) तैयार करती है, और मासिक बैंक किश्त को 'दैनिक भौतिक उत्पादन' (जैसे प्रतिदिन 4 सूट सिलाई अथवा 6 लीटर दूध) में बदल देती है। आप इसे ग्रामीण ऑडियो में भी सुन सकते हैं।",
      },
      {
        id: "p3",
        category: "process",
        q: "ऋण साथी (Loan Companion) में दैनिक हिसाब व किश्त गुल्लक कैसे काम करता है?",
        a: "ऋण प्राप्त होने के बाद: 1) प्रतिदिन तैयार किए गए माल/सेवा की संख्या और दर दर्ज करें (उदा. 4 सूट × ₹250 = ₹1,000), 2) 'हिसाब गणना करें' दबाएं। प्रणाली स्वतः ₹160/दिन (₹4,800 मासिक किश्त ÷ 30 दिन) बैंक किश्त गुल्लक में सुरक्षित रूप से अलग कर देती है। शेष शुद्ध राशि (₹840) आपके घर खर्च हेतु पूरी तरह स्वतंत्र रहती है। यदि किसी दिन बिक्री शून्य हो, तो 'घाटा परीक्षण' दबाकर अलर्ट व सुधार मार्गदर्शन देख सकते हैं।",
      },

      // 2. Schemes & Subsidies
      {
        id: "s1",
        category: "schemes",
        q: "क्या ₹10 लाख तक के ऋण हेतु कोई जमीन या संपत्ति गिरवी (Collateral) रखनी होगी?",
        a: "नहीं। प्रधानमंत्री मुद्रा योजना (PMMY) एवं PMEGP के अंतर्गत ₹10 लाख तक के सूक्ष्म ऋण पूरी तरह बंधक-मुक्त (Collateral-Free) होते हैं। इनकी गारंटी भारत सरकार के क्रेडिट गारंटी फंड (CGTMSE / CGFMU) द्वारा बैंक को सीधे दी जाती है।",
      },
      {
        id: "s2",
        category: "schemes",
        q: "10% स्वयं का अंशदान (Own Margin) क्या होता है?",
        a: "सरकारी ऋण नियमावली के अनुसार परियोजना लागत का 10% हिस्सा आवेदक को स्वयं लगाना होता है (उदा. ₹3.5 लाख के प्रोजेक्ट में ₹35,000 आपका)। शेष 90% राशि (₹3.15 लाख) बैंक द्वारा सावधि ऋण अथवा कार्यशील पूंजी के रूप में स्वीकृत की जाती है।",
      },
      {
        id: "s3",
        category: "schemes",
        q: "मुद्रा योजना के शिशु, किशोर और तरुण ऋण में क्या अंतर है?",
        a: "मुद्रा योजना में तीन श्रेणियां हैं: 1) शिशु: ₹50,000 तक (छोटे फेरीवाले व नए कारीगर), 2) किशोर: ₹50,000 से ₹5,00,000 तक (सिलाई मशीन, डेयरी पशु, दुकान सेटअप), 3) तरुण: ₹5,00,000 से ₹10,00,000 तक (व्यवसाय विस्तार व बड़ी मशीनरी)।",
      },
      {
        id: "s4",
        category: "schemes",
        q: "छत्तीसगढ़ राज्य की 'उद्यम क्रांति योजना' और 'MMYSY' में क्या लाभ हैं?",
        a: "छत्तीसगढ़ उद्यम क्रांति योजना में शिक्षित युवाओं को नए व्यवसाय हेतु 50% तक सब्सिडी व ब्याज अनुदान मिलता है। वहीं मुख्यमंत्री युवा स्वरोजगार योजना (MMYSY) में विनिर्माण हेतु ₹25 लाख व सेवा हेतु ₹10 लाख तक ऋण मिलता है, जिसमें सामान्य वर्ग को 5% तथा आरक्षित वर्ग/महिलाओं को 5 वर्षों तक 8% वार्षिक ब्याज सब्सिडी प्रदान की जाती है।",
      },
      {
        id: "s5",
        category: "schemes",
        q: "महिला उद्यमियों और SC/ST वर्ग को क्या विशेष ब्याज छूट मिलती है?",
        a: "महिला उद्यमियों को स्टैंड-अप इंडिया व मुद्रा अंतर्गत 100 बेसिस प्वाइंट (1.00% वार्षिक) ब्याज छूट प्राप्त होती है। वहीं SC/ST वर्ग के आवेदकों को विशेष घटक योजना (SCA) अंतर्गत 0.50% अतिरिक्त ब्याज रियायत और प्राथमिकता ऋण कोटा मिलता है।",
      },

      // 3. DigiLocker & Sovereign Verification
      {
        id: "d1",
        category: "docs",
        q: "क्या सहाय-AI में डिजीलॉकर का उपयोग सुरक्षित है? क्या मेरा आधार सुरक्षित रहेगा?",
        a: "हाँ, पूरी तरह सुरक्षित है। सहाय-AI भारत सरकार के डिजीलॉकर और UIDAI संप्रभु ई-केवाईसी सैंडबॉक्स मानकों पर कार्य करता है। आपके दस्तावेज सीधे अधिकृत सरकारी डाटाबेस से ऑन-डिवाइस सत्यापित होते हैं। आपका बायोमेट्रिक डाटा अथवा निजी फाइलें किसी बाहरी सर्वर को नहीं भेजी जातीं।",
      },
      {
        id: "d2",
        category: "docs",
        q: "यदि मेरा बैंक पासबुक या जाति प्रमाण पत्र डिजीलॉकर में न मिले तो क्या करें?",
        a: "यदि कोई दस्तावेज डिजीलॉकर में उपलब्ध नहीं है, तो आप अपने मोबाइल कैमरे से भौतिक पासबुक अथवा प्रमाण पत्र का स्पष्ट फोटो अपलोड कर सकते हैं। सहाय-AI का ऑन-प्रिमाइसेस ओसीआर (OCR) इंजन स्वतः नाम, खाता संख्या और आईएफएससी का मिलान कर लेता है।",
      },

      // 4. Bank Branch, ARN & Bank Sakhi
      {
        id: "b1",
        category: "banking",
        q: "ARN (आवेदन संदर्भ संख्या) क्या है और बैंक शाखा में इसका क्या उपयोग है?",
        a: "ARN (जैसे SHY-CG409-8472K-APBCI) एक अद्वितीय, सुरक्षित संदर्भ कोड है जो योजना मिलान पूर्ण होने पर उत्पन्न होता है। जब आप बैंक शाखा जाते हैं, तो बैंक प्रबंधक 'बैंक डेस्क (/banker)' में यह ARN प्रविष्ट करके आपकी ई-केवाईसी, जनसांख्यिकी मांग स्कोर और ऋण पात्रता का तुरंत सत्यापन कर सैद्धांतिक स्वीकृति प्रदान कर सकते हैं।",
      },
      {
        id: "b2",
        category: "banking",
        q: "बैंक सखी (Bank Sakhi) कौन हैं और वे मेरी सहायता कैसे करती हैं?",
        a: "बैंक सखी राज्य ग्रामीण आजीविका मिशन (SRLM) द्वारा आपके ग्राम पंचायत में नियुक्त प्रमाणित वित्तीय समन्वयक हैं। वे आपके घर आकर भौतिक सत्यापन, बायोमेट्रिक प्रमाणीकरण, पासबुक प्रविष्टि और बैंक शाखा में आवेदन अग्रेषित करने में प्रत्यक्ष सहायता प्रदान करती हैं।",
      },
      {
        id: "b3",
        category: "banking",
        q: "बैंक शाखा में सैद्धांतिक स्वीकृति (In-Principle Sanction) के बाद क्या प्रक्रिया होती है?",
        a: "सैद्धांतिक स्वीकृति मिलने के उपरांत बैंक सखी आपके कार्यस्थल का भौतिक निरीक्षण करती हैं। मशीनरी कोटेशन सत्यापित होते ही ऋण राशि सीधे आपके बचत/चालू खाते में क्रेडिट कर दी जाती है और यूटीआर (UTR) जारी होता है।",
      },

      // 5. Voice & Low-Network Operation
      {
        id: "v1",
        category: "voice",
        q: "क्या मैं बिना टाइप किए केवल बोलकर फॉर्म भर सकता/सकती हूँ?",
        a: "हाँ। इनपुट फॉर्म के पास दिए गए बड़े माइक बटन को दबाएं और अपनी भाषा (हिन्दी, छत्तीसगढ़ी, मराठी अथवा तमिल) में बोलें। भाषिणी (Bhashini) वाणी प्रणाली आपकी आवाज़ सुनकर स्वतः राशि, व्यवसाय और विवरण फॉर्म में भर देती है।",
      },
      {
        id: "v2",
        category: "voice",
        q: "क्या गांव में कमजोर 2G/3G नेटवर्क होने पर भी यह वेबसाइट काम करेगी?",
        a: "हाँ। सहाय-AI को विशेष रूप से ग्रामीण नेटवर्क हेतु तैयार किया गया है। भारी बाहरी स्क्रिप्ट्स हटा दी गई हैं, तत्काल स्केलेटन स्क्रीन लोडिंग दी गई है, और ऑडियो संदेशों को छोटे टुकड़ों (Chunks) में स्ट्रीम किया जाता है ताकि कमजोर इंटरनेट पर भी आवाज़ बिना रुके तुरंत सुनाई दे।",
      },
    ],
  },
  en: {
    pageTitle: "Help Center & Knowledge Base (FAQ)",
    pageSubtitle: "Clear step-by-step guidance for rural micro-entrepreneurs, SHG women, and CSC VLEs.",
    searchPlaceholder: "Search any scheme, document, or process...",
    allTab: "All Questions",
    catProcess: "Process Walkthroughs",
    catSchemes: "Schemes & Subsidies",
    catDocs: "DigiLocker & Verification",
    catBanking: "Bank Branches & ARN",
    catVoice: "Voice & Connectivity",
    noResults: "No questions matched your query. Please try different keywords.",
    helplineTitle: "Need Direct Assistance?",
    helplineDesc: "Contact our toll-free rural financial helpline or your Gram Panchayat assigned Bank Sakhi.",
    helplineCall: "Call Helpline: 1800-202-0044",
    items: [
      {
        id: "p1",
        category: "process",
        q: "How do I use the Scheme Matcher to find the right government loan?",
        a: "On the Scheme Matcher page: 1) Select your District and Block location, 2) Choose your trade from 12 rural enterprises, 3) Enter your available savings/margin capital (e.g. ₹35,000), 4) Select quota preferences (Women 1% rebate, SC/ST 0.5% subvention, Greenfield), and 5) Click 'Find Matching Loan Schemes'. The system calculates the 10% margin + 90% loan structure, ranks matching central & state schemes (PMMY, PMEGP, MMYSY), and allocates your nearest servicing lead bank branch with an official ARN slip.",
      },
      {
        id: "p2",
        category: "process",
        q: "How does the Business Advisor evaluate local enterprise viability?",
        a: "On the Business Advisor page: 1) Input block location, trade category, and budget, 2) Click 'Generate Feasibility Report'. The system computes the target consumer base from Census 2011, checks live competitor density within a 5-km radius using OpenStreetMap, generates a localized field SWOT matrix, and converts the abstract monthly EMI into tangible 'daily output units' (e.g. stitch 4 suits/day or sell 6 liters of milk). You can also listen to the audio summary spoken in rural dialect.",
      },
      {
        id: "p3",
        category: "process",
        q: "How does the Loan Companion secure my daily repayment jar?",
        a: "After loan disbursement: 1) Enter today's completed production units and average price earned (e.g. 4 suits × ₹250 = ₹1,000), 2) Click 'Calculate Cashflow'. The system automatically secures ₹160/day (₹4,800 monthly EMI ÷ 30 days) into a locked virtual bank repayment jar. The remaining surplus (₹840) is free for household expenses. You can also simulate zero-sale days to view shortfall recovery advice.",
      },
      {
        id: "s1",
        category: "schemes",
        q: "Do I need collateral (land or property mortgage) for loans up to ₹10 Lakhs?",
        a: "No. Under the Pradhan Mantri Mudra Yojana (PMMY) and PMEGP, micro-loans up to ₹10 Lakhs are completely collateral-free. Credit guarantee coverage is directly provided to the lending bank by Government of India guarantee funds (CGTMSE / CGFMU).",
      },
      {
        id: "s2",
        category: "schemes",
        q: "What is the 10% Own Margin requirement?",
        a: "Government lending frameworks require the applicant to contribute 10% of the total project cost as personal equity (e.g. ₹35,000 on a ₹3,50,000 project). The remaining 90% (₹3,15,000) is financed by the bank as a term loan or working capital.",
      },
      {
        id: "s3",
        category: "schemes",
        q: "What is the difference between Mudra Shishu, Kishore, and Tarun loans?",
        a: "Mudra loans are divided into three stages: 1) Shishu: up to ₹50,000 for early street vendors, 2) Kishore: from ₹50,000 to ₹5,00,000 for sewing machines, livestock, or shop equipment, and 3) Tarun: from ₹5,00,000 to ₹10,00,000 for business expansion.",
      },
      {
        id: "s4",
        category: "schemes",
        q: "What benefits are offered under Chhattisgarh state schemes (Udyam Kranti & MMYSY)?",
        a: "The Chhattisgarh Udyam Kranti Yojana offers educated youth up to 50% subsidy and interest-subsidized credit. Mukhyamantri Yuva Swarojgar Yojana (MMYSY) provides up to ₹25 Lakhs for manufacturing and ₹10 Lakhs for services, with 5% interest subsidy for General category and 8% for SC/ST/women for 5 years.",
      },
      {
        id: "s5",
        category: "schemes",
        q: "What interest concessions are provided for women entrepreneurs and SC/ST applicants?",
        a: "Women entrepreneurs receive a 100 bps (1.00% annual) interest rebate under Stand-Up India and Mudra. SC/ST applicants receive an additional 0.50% interest subvention under Special Central Assistance (SCA) alongside dedicated priority lending quotas.",
      },
      {
        id: "d1",
        category: "docs",
        q: "Is DigiLocker integration secure? Will my Aadhaar data be protected?",
        a: "Yes, completely. Sahay-AI operates under sovereign DigiLocker and UIDAI e-KYC consent architecture. Records are verified cryptographically on-device against central registries. No raw biometric credentials or personal files are ever uploaded or sold.",
      },
      {
        id: "d2",
        category: "docs",
        q: "What if my bank passbook or caste certificate is not found on DigiLocker?",
        a: "If a document is unavailable on DigiLocker, you can take a clear smartphone photograph of your physical passbook or certificate. Sahay-AI's on-premise OCR engine parses and matches your name, account number, and IFSC directly.",
      },
      {
        id: "b1",
        category: "banking",
        q: "What is an ARN and how does the bank branch use it?",
        a: "The ARN (Application Reference Number, e.g. SHY-CG409-8472K-APBCI) is a tamper-proof sovereign code generated upon scheme matching. When you visit the bank, the branch manager enters this ARN on the Institutional Banker Desk (/banker) to verify your e-KYC, market score, and grant in-principle sanction.",
      },
      {
        id: "b2",
        category: "banking",
        q: "Who is a Bank Sakhi and how does she help rural borrowers?",
        a: "A Bank Sakhi is an accredited woman financial coordinator appointed under the State Rural Livelihood Mission (SRLM) in your Gram Panchayat. She provides doorstep KYC verification, passbook printing, and assists in forwarding your loan application to the branch.",
      },
      {
        id: "b3",
        category: "banking",
        q: "What happens after In-Principle Sanction at the bank branch?",
        a: "After in-principle sanction, the Bank Sakhi completes physical asset verification. Once machinery quotations are verified, the loan amount is credited directly to your savings/current account and a UTR number is generated.",
      },
      {
        id: "v1",
        category: "voice",
        q: "Can I use Sahay-AI by speaking instead of typing?",
        a: "Yes. Tap the large microphone button on any form and speak naturally in Hindi, Chhattisgarhi, Marathi, or Tamil. The Bhashini Indic speech engine transcribes your voice and populates the fields automatically.",
      },
      {
        id: "v2",
        category: "voice",
        q: "Will this website work on weak 2G or 3G rural network connections?",
        a: "Yes. Sahay-AI is specifically optimized for rural networks: heavy external scripts have been eliminated, skeleton loading states prevent blank screens, and audio speech is split into short phrases (chunks) so playback begins immediately even over low-bandwidth signals.",
      },
    ],
  },
  mr: {
    pageTitle: "मदत केंद्र आणि सामान्य प्रश्न (Help Center & FAQs)",
    pageSubtitle: "ग्रामीण उद्योजक, महिला बचत गट आणि CSC चालकांसाठी सुलभ मार्गदर्शिका.",
    searchPlaceholder: "कोणतीही योजना, कागदपत्र किंवा प्रक्रिया शोधा...",
    allTab: "सर्व प्रश्न (All)",
    catProcess: "कार्यपद्धती मार्गदर्शिका",
    catSchemes: "योजना व सबसिडी",
    catDocs: "डिजीलॉकर व पडताळणी",
    catBanking: "बँक शाखा व ARN",
    catVoice: "आवाज व नेटवर्क",
    noResults: "आपल्या शोधशब्दांशी जुळणारे प्रश्न सापडले नाहीत.",
    helplineTitle: "थेट मदतीची आवश्यकता आहे?",
    helplineDesc: "आमच्या टोल-फ्री ग्रामीण आर्थिक हेल्पलाइनशी किंवा आपल्या ग्रामपंचायतीच्या बँक सखींशी संपर्क साधा.",
    helplineCall: "हेल्पलाइन कॉल: 1800-202-0044",
    items: [
      {
        id: "p1",
        category: "process",
        q: "योजना निवड (Scheme Matcher) कशी वापरावी?",
        a: "योजना निवड पृष्ठावर: १) तालुका निवडा, २) १२ ग्रामीण व्यवसायांमधून आपला व्यवसाय निवडा, ३) स्वतःचे भांडवल (उदा. ₹३५,०००) प्रविष्ट करा, ४) महिला (१% सवलत) किंवा SC/ST (०.५% सवलत) कोटा निवडा, आणि ५) 'योजना शोधा' वर क्लिक करा. प्रणाली १०% भांडवल + ९०% बँक कर्ज संरचनेनुसार सर्वात योग्य योजना आणि जवळची बँक शाखा वाटप करून ARN पावती देते.",
      },
      {
        id: "p2",
        category: "process",
        q: "व्यवसाय सल्लागार (Business Advisor) द्वारे व्यवहार्यता कशी तपासावी?",
        a: "व्यवसाय सल्लागार पृष्ठावर: १) तालुका व व्यवसाय निवडा, २) 'व्यवहार्यता विश्लेषण करा' वर क्लिक करा. प्रणाली २०११ जनगणनेनुसार ग्राहक संख्या, ५ किमी परिसरातील इतर दुकानांची संख्या, SWOT विश्लेषण आणि मासिक हप्त्यासाठी दैनिक आवश्यक उत्पादन (उदा. दररोज ४ सूट किंवा ६ लिटर दूध) दर्शवते. हे आपण ऑडिओमध्येही ऐकू शकता.",
      },
      {
        id: "p3",
        category: "process",
        q: "कर्ज मित्र (Loan Companion) मध्ये हप्ता गुल्लक कसा कार्य करतो?",
        a: "कर्ज मंजूर झाल्यानंतर: १) आज तयार केलेले उत्पादन आणि विक्री दर नोंदवा (उदा. ४ सूट × ₹२५० = ₹१,०००), २) 'हिशोब करा' दाबा. प्रणाली आपोआप ₹१६०/दिवस (₹४,८०० मासिक हप्ता ÷ ३० दिवस) हप्ता गुल्लकमध्ये बाजूला ठेवते. उर्वरित ₹८४० घरखर्चासाठी उपलब्ध राहतात.",
      },
      {
        id: "s1",
        category: "schemes",
        q: "₹१० लाखांपर्यंतच्या कर्जासाठी तारण (Collateral) आवश्यक आहे का?",
        a: "नाही. मुद्रा योजना (PMMY) आणि PMEGP अंतर्गत ₹१० लाखांपर्यंतचे कर्ज पूर्णपणे विनातारण असते. केंद्र शासनाच्या क्रेडिट गॅरंटी फंडद्वारे बँकांना हमी दिली जाते.",
      },
      {
        id: "s2",
        category: "schemes",
        q: "१०% स्वतःचे भांडवल (Own Margin) म्हणजे काय?",
        a: "प्रकल्प खर्चाच्या १०% रक्कम अर्जदाराने स्वतः गुंतवणे आवश्यक असते (उदा. ₹३.५ लाख प्रकल्पासाठी ₹३५,०००). उर्वरित ९०% रक्कम (₹३.१५ लाख) बँकेमार्फत मंजूर केली जाते.",
      },
      {
        id: "d1",
        category: "docs",
        q: "डिजीलॉकर पडताळणी सुरक्षित आहे का?",
        a: "होय, पूर्णपणे सुरक्षित आहे. सर्व कागदपत्रे केंद्र शासनाच्या अधिकृत डिजीलॉकर मानकांनुसार ऑन-डिव्हाइस सत्यापित होतात.",
      },
      {
        id: "b1",
        category: "banking",
        q: "ARN म्हणजे काय आणि बँकेत त्याचा काय उपयोग होतो?",
        a: "ARN (उदा. SHY-CG409-XXXXX) हा अधिकृत संदर्भ क्रमांक आहे. बँक शाखा व्यवस्थापक बँक डेस्क (/banker) मध्ये हा क्रमांक टाकून आपली ई-केवायसी व स्कोअर तपासून तात्काळ सैद्धांतिक मंजुरी देऊ शकतात.",
      },
      {
        id: "v1",
        category: "voice",
        q: "मी न लिहिता फक्त बोलून फॉर्म भरू शकतो/शकते का?",
        a: "होय. फॉर्मवरील माइक बटण दाबा आणि मराठीत बोला. भाषिणी व्हॉइस प्रणाली ऐकून आपोआप फॉर्म भरते.",
      },
    ],
  },
  ta: {
    pageTitle: "உதவி மையம் & பொதுவான கேள்விகள் (Help Center & FAQs)",
    pageSubtitle: "கிராமப்புற தொழில்முனைவோர் மற்றும் மகளிர் குழுக்களுக்கான எளிய வழிகாட்டி.",
    searchPlaceholder: "ஏதேனும் திட்டம் அல்லது ஆவணம் பற்றி தேடவும்...",
    allTab: "அனைத்து கேள்விகள் (All)",
    catProcess: "செயல்முறை வழிகாட்டிகள்",
    catSchemes: "திட்டங்கள் & மானியம்",
    catDocs: "டிஜிலாக்கர் & சரிபார்ப்பு",
    catBanking: "வங்கி கிளை & ARN",
    catVoice: "குரல் & இணைப்பு",
    noResults: "உங்கள் தேடலுக்கு பொருத்தமான கேள்விகள் கிடைக்கவில்லை.",
    helplineTitle: "நேரடி உதவி தேவையா?",
    helplineDesc: "எங்கள் கட்டணமில்லா உதவி எண் அல்லது உங்கள் கிராம வங்கி சகியை தொடர்பு கொள்ளவும்.",
    helplineCall: "உதவி எண்: 1800-202-0044",
    items: [
      {
        id: "p1",
        category: "process",
        q: "திட்ட தேர்வு (Scheme Matcher) பக்கத்தை எவ்வாறு பயன்படுத்துவது?",
        a: "திட்ட தேர்வு பக்கத்தில்: 1) வட்டம் மற்றும் தொழிலைத் தேர்வு செய்யவும், 2) முதலீட்டுத் தொகையை உள்ளிடவும், 3) மகளிர் (1% சலுகை) அல்லது SC/ST (0.5% சலுகை) பிரிவைத் தேர்வு செய்யவும், 4) 'திட்டங்களைத் தேடு' என்பதைக் கிளிக் செய்யவும். 10% சொந்த முதலீடு + 90% வங்கி கடன் அடிப்படையில் சரியான திட்டம் மற்றும் அருகிலுள்ள வங்கி கிளை ஒதுக்கீடு செய்யப்படும்.",
      },
      {
        id: "p2",
        category: "process",
        q: "வணிக ஆலோசகர் (Business Advisor) மூலம் சாத்தியக்கூறை எவ்வாறு அறிவது?",
        a: "வணிக ஆலோசகர் பக்கத்தில்: 1) இடம் மற்றும் தொழிலை உள்ளிடவும், 2) மக்கள் தொகை தேவை, 5 கி.மீ போட்டி அளவு மற்றும் தினசரி உற்பத்தி இலக்கை அறிந்து ஆடியோ வழிகாட்டலைக் கேட்கவும்.",
      },
      {
        id: "p3",
        category: "process",
        q: "கடன் தோழன் (Loan Companion) இல் தினசரி தவணை சேமிப்பு எவ்வாறு செயல்படுகிறது?",
        a: "கடன் பெற்ற பிறகு: 1) இன்றைய உற்பத்தி மற்றும் விற்பனை விலையை உள்ளிடவும், 2) கணினி தானாக ₹160/நாளை தவணைக்காக ஒதுக்கி மீதமுள்ள லாபத்தை குடும்பச் செலவுக்கு பாதுகாக்கும்.",
      },
      {
        id: "s1",
        category: "schemes",
        q: "₹10 லட்சம் வரையிலான கடனுக்கு சொத்து அடமானம் தேவையா?",
        a: "இல்லை. முத்ரா மற்றும் PMEGP திட்டங்களின் கீழ் ₹10 லட்சம் வரையிலான கடன்களுக்கு எந்தவித சொத்து அடமானமும் தேவையில்லை. மத்திய அரசு இதற்கான உத்தரவாதத்தை வழங்குகிறது.",
      },
      {
        id: "d1",
        category: "docs",
        q: "டிஜிலாக்கர் சரிபார்ப்பு பாதுகாப்பானதா?",
        a: "ஆம், முற்றிலும் பாதுகாப்பானது. மத்திய அரசின் அதிகாரப்பூர்வ டிஜிலாக்கர் விதிமுறைகளின்படி ஆவணங்கள் நேரடியாக சரிபார்க்கப்படுகின்றன.",
      },
      {
        id: "b1",
        category: "banking",
        q: "ARN என்றால் என்ன, வங்கியில் அதன் பயன் என்ன?",
        a: "ARN என்பது திட்ட ஒப்புதலின் போது உருவாக்கப்படும் தனித்துவமான எண். வங்கி மேலாளர் இந்த எண்ணைப் பயன்படுத்தி கடன் ஒப்புதலை வழங்க முடியும்.",
      },
      {
        id: "v1",
        category: "voice",
        q: "நான் தட்டச்சு செய்யாமல் பேசி மட்டுமே படிவத்தை நிரப்ப முடியுமா?",
        a: "ஆம். மைக் பொத்தானை அழுத்தி தமிழில் பேசவும். பாஷினி குரல் அமைப்பு உங்கள் பேச்சைக் கேட்டு விவரங்களை நிரப்பும்.",
      },
    ],
  },
};

export default function FaqPage() {
  const [lang, setLang] = useState("hi");
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("all");
  const [expandedId, setExpandedId] = useState("p1");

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

  const t = FAQ_DATA[lang] || FAQ_DATA.hi;

  // Filter items based on category and search query
  const filteredItems = t.items.filter((item) => {
    const matchesCategory = activeCategory === "all" || item.category === activeCategory;
    const query = searchQuery.trim().toLowerCase();
    const matchesQuery = !query || item.q.toLowerCase().includes(query) || item.a.toLowerCase().includes(query);
    return matchesCategory && matchesQuery;
  });

  const categories = [
    { key: "all", label: t.allTab },
    { key: "process", label: t.catProcess },
    { key: "schemes", label: t.catSchemes },
    { key: "docs", label: t.catDocs },
    { key: "banking", label: t.catBanking },
    { key: "voice", label: t.catVoice },
  ];

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-800 antialiased">
      <Navbar activePage="faq" lang={lang} setLang={handleSetLang} />

      <main className="max-w-5xl mx-auto px-4 pt-24 sm:pt-28 pb-20">
        {/* Header Desk Banner (Clean, crisp, institutional civic fintech style) */}
        <div className="bg-white rounded-2xl border border-slate-200/90 p-6 sm:p-8 shadow-sm mb-8 flex flex-col gap-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#fff4ed] text-[#d95c2e] rounded-full text-xs font-bold mb-2 border border-[#fed7aa]">
                <span className="material-symbols-outlined text-[16px]">help_center</span>
                Sahay-AI Helpdesk & Knowledge Base
              </div>
              <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight">
                {t.pageTitle}
              </h1>
              <p className="text-slate-500 text-xs sm:text-sm mt-1 max-w-2xl leading-relaxed">
                {t.pageSubtitle}
              </p>
            </div>
          </div>

          {/* Interactive Search Bar */}
          <div className="pt-4 border-t border-slate-100">
            <div className="relative max-w-2xl">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <span className="material-symbols-outlined text-[20px]">search</span>
              </span>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.searchPlaceholder}
                className="w-full pl-10 pr-10 py-3 bg-slate-50 border border-slate-300 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#d95c2e]/20 focus:border-[#d95c2e] transition-all shadow-2xs"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[18px]">close</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Quick 3-Tool Process Summary Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <Link
            href="/scheme-matcher"
            className="p-5 bg-white rounded-2xl border border-slate-200 hover:border-[#d95c2e]/60 shadow-xs hover:shadow-sm transition-all group"
          >
            <div className="flex items-center gap-2.5 mb-2">
              <span className="w-7 h-7 rounded-lg bg-[#fff4ed] text-[#d95c2e] flex items-center justify-center font-bold text-xs">
                1
              </span>
              <span className="font-bold text-sm text-slate-900 group-hover:text-[#d95c2e] transition-colors">
                {lang === "en" ? "Scheme Matcher" : lang === "mr" ? "योजना निवड" : lang === "ta" ? "திட்ட தேர்வு" : "योजना चयन"}
              </span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              {lang === "en"
                ? "Match 90% loan eligibility with highest subsidies and allocated lead bank."
                : lang === "mr"
                ? "९०% बँक कर्ज, अनुदान आणि जवळची बँक शाखा वाटप तपासा."
                : lang === "ta"
                ? "90% கடன் தகுதி, மானியம் மற்றும் வங்கி கிளையை அறியவும்."
                : "90% बैंक ऋण, अधिकतम सब्सिडी एवं निकटतम आवंटित बैंक शाखा प्राप्त करें।"}
            </p>
          </Link>

          <Link
            href="/business-advisor"
            className="p-5 bg-white rounded-2xl border border-slate-200 hover:border-[#d95c2e]/60 shadow-xs hover:shadow-sm transition-all group"
          >
            <div className="flex items-center gap-2.5 mb-2">
              <span className="w-7 h-7 rounded-lg bg-[#fff4ed] text-[#d95c2e] flex items-center justify-center font-bold text-xs">
                2
              </span>
              <span className="font-bold text-sm text-slate-900 group-hover:text-[#d95c2e] transition-colors">
                {lang === "en" ? "Business Advisor" : lang === "mr" ? "व्यवसाय सल्लागार" : lang === "ta" ? "வணிக ஆலோசகர்" : "व्यापार सलाहकार"}
              </span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              {lang === "en"
                ? "Evaluate Census demand, 5km competitor density, and daily physical output units."
                : lang === "mr"
                ? "जनगणना ग्राहक संख्या, ५ किमी स्पर्धा आणि दैनिक उत्पादन लक्ष्य तपासा."
                : lang === "ta"
                ? "மக்கள் தொகை தேவை, 5 கி.மீ போட்டி மற்றும் தினசரி உற்பத்தி இலக்கை அறியவும்."
                : "जनगणना मांग, 5 किमी प्रतिस्पर्धी घनत्व एवं दैनिक उत्पादन लक्ष्य समझें।"}
            </p>
          </Link>

          <Link
            href="/companion"
            className="p-5 bg-white rounded-2xl border border-slate-200 hover:border-[#d95c2e]/60 shadow-xs hover:shadow-sm transition-all group"
          >
            <div className="flex items-center gap-2.5 mb-2">
              <span className="w-7 h-7 rounded-lg bg-[#fff4ed] text-[#d95c2e] flex items-center justify-center font-bold text-xs">
                3
              </span>
              <span className="font-bold text-sm text-slate-900 group-hover:text-[#d95c2e] transition-colors">
                {lang === "en" ? "Loan Companion" : lang === "mr" ? "कर्ज मित्र" : lang === "ta" ? "கடன் தோழன்" : "ऋण साथी"}
              </span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              {lang === "en"
                ? "Daily ledger isolating the ₹160/day bank jar from take-home household surplus."
                : lang === "mr"
                ? "दैनिक कमाईतून ₹१६०/दिवस हप्ता गुल्लक वेगळा करून घरखर्च सुरक्षित ठेवा."
                : lang === "ta"
                ? "தினசரி வருமானத்திலிருந்து ₹160/நாள் வங்கி தவணையை பாதுகாக்கவும்."
                : "दैनिक बिक्री में से ₹160/दिन किश्त गुल्लक अलग कर शुद्ध घर खर्च सुरक्षित रखें।"}
            </p>
          </Link>
        </div>

        {/* Category Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-6 no-scrollbar">
          {categories.map((cat) => {
            const isActive = activeCategory === cat.key;
            return (
              <button
                key={cat.key}
                type="button"
                onClick={() => setActiveCategory(cat.key)}
                className={`px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-all duration-150 cursor-pointer border ${
                  isActive
                    ? "bg-[#d95c2e] text-white border-[#d95c2e] shadow-xs"
                    : "bg-white text-slate-700 border-slate-200 hover:border-slate-300 hover:bg-slate-50"
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        {/* FAQ Accordion List */}
        <div className="space-y-3.5 mb-10">
          {filteredItems.length === 0 ? (
            <div className="p-8 text-center bg-white rounded-2xl border border-slate-200 text-sm text-slate-500">
              {t.noResults}
            </div>
          ) : (
            filteredItems.map((item) => {
              const isExpanded = expandedId === item.id;
              return (
                <div
                  key={item.id}
                  className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs hover:border-slate-300 transition-all"
                >
                  <button
                    type="button"
                    onClick={() => setExpandedId(isExpanded ? null : item.id)}
                    className="w-full text-left p-5 flex items-start justify-between gap-4 cursor-pointer hover:bg-slate-50/50 transition-colors"
                  >
                    <span className="font-bold text-sm sm:text-base text-slate-900 leading-snug">
                      {item.q}
                    </span>
                    <span
                      className="material-symbols-outlined text-slate-500 text-[20px] shrink-0 transition-transform duration-200 mt-0.5"
                      style={{ transform: isExpanded ? "rotate(180deg)" : "none" }}
                    >
                      expand_more
                    </span>
                  </button>

                  {isExpanded && (
                    <div className="px-5 pb-5 pt-1 text-xs sm:text-sm text-slate-700 leading-relaxed border-t border-slate-100 bg-slate-50/30">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Bottom Helpdesk Helpline Card */}
        <div className="p-6 sm:p-7 bg-white border border-slate-200 rounded-2xl shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-[#fff4ed] text-[#d95c2e] border border-[#fed7aa] flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[22px]">contact_support</span>
            </div>
            <div>
              <h3 className="font-bold text-sm sm:text-base text-slate-900">
                {t.helplineTitle}
              </h3>
              <p className="text-xs text-slate-500 mt-0.5 max-w-xl leading-relaxed">
                {t.helplineDesc}
              </p>
            </div>
          </div>
          <a
            href="tel:18002020044"
            className="px-5 py-2.5 bg-[#d95c2e] hover:bg-[#c24e23] text-white font-bold text-xs rounded-xl shadow-xs transition-colors shrink-0 flex items-center gap-1.5 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[16px]">call</span>
            <span>{t.helplineCall}</span>
          </a>
        </div>
      </main>
    </div>
  );
}
