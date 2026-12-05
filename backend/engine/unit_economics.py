"""
engine/unit_economics.py
Sahay-AI — Deterministic Project Setup Cost, Unit Pricing & Break-Even Engine

Grounds financial projections strictly in deterministic, auditable math rather than
LLM guesses. Baseline ratios and unit economics reflect published Indian institutional
model DPR norms:
  - KVIC PMEGP Model Project Profiles (kviconline.gov.in)
  - MoFPI PMFME Chhattisgarh ODOP Model DPRs (pmfme.mofpi.gov.in)
  - NABARD Model Unit Cost Guidelines & RBI/SBI MSME DSCR Appraisal Norms
"""

from __future__ import annotations

import math
from typing import Any, Optional


WORKING_DAYS_30 = {"retail", "dairy", "vegetable_vendor"}


def _t(mapping: dict[str, str], lang: str = "hi") -> str:
    code = (lang or "hi").lower()
    if code in mapping:
        return mapping[code]
    if code == "hne" and "hi" in mapping:
        return mapping["hi"]
    return mapping.get("en") or mapping.get("hi") or next(iter(mapping.values()))


# ---------------------------------------------------------------------------
# Authentic KVIC / PMFME / NABARD Trade Economic Profiles
# ---------------------------------------------------------------------------
# Note on scale & weights:
#   - default_project_cost: Representative micro-enterprise setup budget (INR)
#   - capex_items / wc_items: Relative share weights summing to 1.0 of total_project_cost
#   - working_days_per_month: Typical active days in rural CG blocks
#   - base_monthly_fixed_cost: Shop rent, electricity & routine maintenance at baseline scale
#   - rent_share_of_fixed: Fraction attributable to rented shop premises (0 if home-based)
#   - expected_daily_units_base: Baseline daily customer bills/units at default_project_cost
# ---------------------------------------------------------------------------

TRADE_PROFILES: dict[str, dict[str, Any]] = {
    "tailor": {
        "benchmark_source": "KVIC PMEGP Readymade Garments & Tailoring Unit Profile",
        "benchmark_url": "https://www.kviconline.gov.in/pmegpeportal/jsp/pmegponline.jsp",
        "default_project_cost": 150_000,
        "working_days_per_month": 26,
        "rent_share_of_fixed": 0.62,
        "base_monthly_fixed_cost": 4_200,  # ₹2,600 shop rent + ₹900 power + ₹700 upkeep
        "unit_label": {
            "en": "stitched garment / suit",
            "hi": "सिला हुआ सूट / परिधान",
            "hne": "सिले सूट / कपड़ा",
            "mr": "शिवलेला ड्रेस / कपडा",
            "ta": "தைக்கப்பட்ட ஆடை",
        },
        "pricing": {
            "floor": 180,
            "recommended": 250,
            "premium": 380,
            "variable_cost": 95,  # thread, lining/bukram, needles, minor trims, power/piece
        },
        "expected_daily_units_base": 3.8,
        "capacity_elasticity": 0.45,
        "capex_items": [
            {
                "share": 0.36,
                "label": {
                    "en": "Heavy-duty & Overlock Sewing Machines",
                    "hi": "सिलाई व इंटरलॉक (पीको/ओवरलॉक) मशीनें",
                    "hne": "सिलाई अउ ओवरलॉक मशीन",
                    "mr": "शिलाई व ओव्हरलॉक मशीन",
                    "ta": "தையல் & ஓவர்லாக் இயந்திரங்கள்",
                },
            },
            {
                "share": 0.14,
                "label": {
                    "en": "Cutting Table, Steam Iron & Tailoring Tools",
                    "hi": "कटिंग टेबल, स्टीम प्रेस व कैंची-मापन उपकरण",
                    "hne": "कटिंग टेबल, प्रेस अउ सिलाई औजार",
                    "mr": "कटिंग टेबल, इस्त्री व साधने",
                    "ta": "கட்டிங் மேசை & தையல் கருவிகள்",
                },
            },
            {
                "share": 0.12,
                "label": {
                    "en": "Shop Racks, Display Trial Setup & Udyam Registration",
                    "hi": "रैक-फर्नीचर, ट्रायल सेटअप व उद्यम पंजीकरण",
                    "hne": "दुकान रैक-फर्नीचर अउ उद्यम पंजीयन",
                    "mr": "रॅक, फर्निचर व उद्यम नोंदणी",
                    "ta": "அலமாரி & உதயம் பதிவு",
                },
            },
        ],
        "wc_items": [
            {
                "share": 0.24,
                "label": {
                    "en": "Initial Fabric, Lining, Zippers & Thread Stock (2 Mo)",
                    "hi": "प्रारंभिक कपड़ा, अस्तर, धागा व बटन स्टॉक (2 माह)",
                    "hne": "कपड़ा, अस्तर, धागा अउ सामान स्टॉक (2 महीना)",
                    "mr": "प्रारंभिक कापड, अस्तर व दोरा साठा (2 महिने)",
                    "ta": "துணி, நூல் & ஜிப் ஆரம்ப இருப்பு (2 மாதம்)",
                },
            },
            {
                "share": 0.14,
                "label": {
                    "en": "Working Capital Float (Shop Rent Deposit & Electricity)",
                    "hi": "कार्यशील पूंजी (दुकान अग्रिम व बिजली खर्च)",
                    "hne": "चालू पूंजी (भाड़ा अउ बिजली खर्च)",
                    "mr": "खेळते भांडवल (भाडे व वीज ठेव)",
                    "ta": "நடைமுறை மூலதனம் (வாடகை & மின்சாரம்)",
                },
            },
        ],
    },
    "dairy": {
        "benchmark_source": "NABARD Model Dairy Entrepreneurship Scheme (2-4 Milch Animal Unit)",
        "benchmark_url": "https://www.nabard.org",
        "default_project_cost": 220_000,
        "working_days_per_month": 30,
        "rent_share_of_fixed": 0.35,
        "base_monthly_fixed_cost": 4_800,  # ₹1,700 shed upkeep/lease + ₹1,300 vet/water + ₹1,800 labour/misc
        "unit_label": {
            "en": "litre fresh milk",
            "hi": "लीटर ताज़ा दूध",
            "hne": "लीटर ताजा गोरस (दूध)",
            "mr": "लिटर ताजे दूध",
            "ta": "லிட்டர் புதிய பால்",
        },
        "pricing": {
            "floor": 48,
            "recommended": 56,
            "premium": 68,  # A2 / paneer / ghee value-added blend
            "variable_cost": 31,  # green/dry fodder, mineral mix & chilling per litre
        },
        "expected_daily_units_base": 22.0,
        "capacity_elasticity": 0.65,
        "capex_items": [
            {
                "share": 0.56,
                "label": {
                    "en": "High-Yield Milch Cows / Murrah Buffaloes (Tagged & Insured)",
                    "hi": "दुधारू गाय / भैंस क्रय (टैगिंग एवं पशु बीमा सहित)",
                    "hne": "दूधारू गाय / भैंस खरीदी (बीमा सहित)",
                    "mr": "दुभती जनावरे खरेदी (विमा व टॅगिंगसह)",
                    "ta": "கறவை மாடுகள் / எருமைகள் (காப்பீட்டுடன்)",
                },
            },
            {
                "share": 0.16,
                "label": {
                    "en": "Low-Cost Cattle Shed, Manger & Chaff Cutter",
                    "hi": "पशु शेड निर्माण, नांद एवं चारा काटने की मशीन",
                    "hne": "कोठा (शेड) निर्माण अउ चारा काटे के मशीन",
                    "mr": "गोठा शेड व कडबा कुट्टी यंत्र",
                    "ta": "மாட்டுத் தொழுவம் & தீவன வெட்டும் இயந்திரம்",
                },
            },
            {
                "share": 0.08,
                "label": {
                    "en": "SS Milk Cans, Lactometer & Weighing Scale",
                    "hi": "स्टील मिल्क केन, लैक्टोमीटर व डिजिटल काँटा",
                    "hne": "स्टील दूध केन, लैक्टोमीटर अउ काँटा",
                    "mr": "स्टील दूध कॅन, लॅक्टोमीटर व वजन काटा",
                    "ta": "பால் கேன்கள், லாக்டோமீட்டர் & தராசு",
                },
            },
        ],
        "wc_items": [
            {
                "share": 0.14,
                "label": {
                    "en": "1-Month Fodder, Concentrate & Mineral Feed Reserve",
                    "hi": "1 माह का हरा-सूखा चारा, दाना व मिनरल मिश्रण",
                    "hne": "1 महीना के चारा, खली अउ दाना स्टॉक",
                    "mr": "1 महिन्याचा चारा व पशुखाद्य साठा",
                    "ta": "1 மாத தீவனம் & தாது உப்பு இருப்பு",
                },
            },
            {
                "share": 0.06,
                "label": {
                    "en": "Veterinary Buffer & Daily Delivery Float",
                    "hi": "पशु चिकित्सा व दैनिक दुग्ध वितरण पूंजी",
                    "hne": "दवाई-पशु डॉक्टर अउ वितरण खर्च",
                    "mr": "पशुवैद्यकीय व वितरण तरतूद",
                    "ta": "கால்நடை மருத்துவம் & விநியோக செலவு",
                },
            },
        ],
    },
    "retail": {
        "benchmark_source": "KVIC PMEGP Village Retail Kirana & FMCG Model Profile",
        "benchmark_url": "https://www.kviconline.gov.in/pmegpeportal/jsp/pmegponline.jsp",
        "default_project_cost": 180_000,
        "working_days_per_month": 30,
        "rent_share_of_fixed": 0.65,
        "base_monthly_fixed_cost": 5_200,  # ₹3,400 shop rent + ₹1,100 electricity/fridge + ₹700 local transport
        "unit_label": {
            "en": "customer kirana basket",
            "hi": "किराना ग्राहक बिल/टोकरी",
            "hne": "किराना ग्राहक बिल",
            "mr": "किराणा ग्राहक बिल",
            "ta": "மளிகை வாடிக்கையாளர் பில்",
        },
        "pricing": {
            "floor": 180,
            "recommended": 220,
            "premium": 280,
            "variable_cost": 172,  # typical wholesale COGS ~78% -> 22% retail margin
        },
        "expected_daily_units_base": 14.0,
        "capacity_elasticity": 0.55,
        "capex_items": [
            {
                "share": 0.16,
                "label": {
                    "en": "Display Racks, Counter & Storage Bins",
                    "hi": "दुकान रैक, काउंटर व अनाज भंडारण डिब्बे",
                    "hne": "दुकान रैक, काउंटर अउ ड्रम-डिब्बा",
                    "mr": "दुकान रॅक, काउंटर व साठवणूक",
                    "ta": "கடை அலமாரிகள் & கவுண்டர்",
                },
            },
            {
                "share": 0.14,
                "label": {
                    "en": "Digital Weighing Scale, Deep Freezer & UPI QR Stand",
                    "hi": "डिजिटल काँटा, डीप फ्रीज़र (दूध/दही) व UPI सेटअप",
                    "hne": "डिजिटल काँटा, फ्रीज़र अउ UPI सेटअप",
                    "mr": "डिजिटल काटा, डीप फ्रीझर व UPI सेटअप",
                    "ta": "டிஜிட்டல் தராசு, ஃப்ரீசர் & UPI",
                },
            },
        ],
        "wc_items": [
            {
                "share": 0.56,
                "label": {
                    "en": "Opening Inventory (Grains, Pulses, Oil, FMCG Essentials)",
                    "hi": "प्रारंभिक राशन स्टॉक (अनाज, दाल, तेल व दैनिक सामान)",
                    "hne": "राशन सामान स्टॉक (चावल, दाल, तेल, साबुन)",
                    "mr": "प्रारंभिक किराणा मालसाठा (धान्य, तेल, FMCG)",
                    "ta": "தொடக்க மளிகை சரக்கு (தானியம், எண்ணெய், FMCG)",
                },
            },
            {
                "share": 0.14,
                "label": {
                    "en": "Shop Deposit & Monthly Restocking Float",
                    "hi": "दुकान अग्रिम व साप्ताहिक री-स्टॉक नगदी",
                    "hne": "दुकान बयाना अउ हफ्तावारी माल खरीदी नगदी",
                    "mr": "दुकान ठेव व माल भरणा तरतूद",
                    "ta": "கடை முன்பணம் & வாராந்திர சரக்கு கையிருப்பு",
                },
            },
        ],
    },
    "vegetable_vendor": {
        "benchmark_source": "MoHUA PM SVANidhi & NABARD Agri-Produce Vending Unit Norms",
        "benchmark_url": "https://pmsvanidhi.mohua.gov.in",
        "default_project_cost": 60_000,
        "working_days_per_month": 30,
        "rent_share_of_fixed": 0.45,
        "base_monthly_fixed_cost": 2_400,  # ₹1,100 haat/stall fee + ₹900 mandi auto freight + ₹400 ice/bags
        "unit_label": {
            "en": "kg fresh vegetables/fruits",
            "hi": "किलो ताज़ी सब्ज़ी/फल",
            "hne": "किलो ताजा साग-भाजी/फल",
            "mr": "किलो ताजी भाजीपाला/फळे",
            "ta": "கிலோ புதிய காய்கறி/பழங்கள்",
        },
        "pricing": {
            "floor": 38,
            "recommended": 46,
            "premium": 58,
            "variable_cost": 31,  # mandi wholesale + 6-8% spoilage shrinkage allowance
        },
        "expected_daily_units_base": 45.0,
        "capacity_elasticity": 0.50,
        "capex_items": [
            {
                "share": 0.34,
                "label": {
                    "en": "Push Cart / E-Cart Modification & Shade Umbrella",
                    "hi": "ठेला / विक्रय स्टॉल एवं तिरपाल-छतरी सेटअप",
                    "hne": "ठेला / पसरा अउ छतरी-तिरपाल सेटअप",
                    "mr": "हातगाडी / स्टॉल व छत्री सेटअप",
                    "ta": "தள்ளுவண்டி / கடை & குடை அமைப்பு",
                },
            },
            {
                "share": 0.14,
                "label": {
                    "en": "Plastic Crates, Electronic Scale & Mist Sprayer",
                    "hi": "प्लास्टिक क्रेट, इलेक्ट्रॉनिक काँटा व पानी स्प्रेयर",
                    "hne": "प्लास्टिक क्रेट, काँटा अउ टोकरी",
                    "mr": "प्लास्टिक क्रेट्स व इलेक्ट्रॉनिक वजन काटा",
                    "ta": "பிளாஸ்டிக் கூடைகள் & மின்னணு தராசு",
                },
            },
        ],
        "wc_items": [
            {
                "share": 0.40,
                "label": {
                    "en": "Revolving Mandi Procurement Stock (15–20 Days)",
                    "hi": "मंडी से ताज़ी सब्ज़ी खरीद पूंजी (15–20 दिन)",
                    "hne": "मंडी ले साग-भाजी खरीदी चालू पूंजी",
                    "mr": "मंडई खरेदी खेळते भांडवल (15–20 दिवस)",
                    "ta": "மண்டி கொள்முதல் நடைமுறை மூலதனம்",
                },
            },
            {
                "share": 0.12,
                "label": {
                    "en": "Transport & Spoilage Buffer Reserve",
                    "hi": "परिवहन व खराब उपज सुरक्षा बफर",
                    "hne": "भाड़ा-परिवहन अउ नुकसान सुरक्षा पूंजी",
                    "mr": "वाहतूक व नासाडी राखीव निधी",
                    "ta": "போக்குவரத்து & சேத பாதுகாப்பு நிதி",
                },
            },
        ],
    },
    "beauty_parlour": {
        "benchmark_source": "KVIC PMEGP Beauty Parlour & Herbal Care Unit Profile",
        "benchmark_url": "https://www.kviconline.gov.in/pmegpeportal/jsp/pmegponline.jsp",
        "default_project_cost": 160_000,
        "working_days_per_month": 26,
        "rent_share_of_fixed": 0.60,
        "base_monthly_fixed_cost": 4_600,  # ₹2,750 shop rent + ₹1,100 AC/geyser power + ₹750 linen/sanitation
        "unit_label": {
            "en": "client grooming session",
            "hi": "श्रृंगार / पार्लर सेवा सत्र",
            "hne": "सिंगार / पार्लर सेवा काम",
            "mr": "ब्यूटी पार्लर सेवा सत्र",
            "ta": "அழகு நிலைய சேவை",
        },
        "pricing": {
            "floor": 220,
            "recommended": 300,
            "premium": 500,
            "variable_cost": 85,  # facial creams, waxing, consumables, disposable towels
        },
        "expected_daily_units_base": 3.4,
        "capacity_elasticity": 0.45,
        "capex_items": [
            {
                "share": 0.30,
                "label": {
                    "en": "Hydraulic Salon Chair, Mirror Unit, Facial Bed & Steamer",
                    "hi": "सैलून कुर्सी, बड़े दर्पण, फेशियल बेड व स्टीमर",
                    "hne": "सैलून कुर्सी, आईना, फेशियल बेड अउ स्टीमर",
                    "mr": "सलून खुर्ची, आरसे, फेशियल बेड व स्टीमर",
                    "ta": "சலூன் நாற்காலி, கண்ணாடி & ஃபேஷியல் படுக்கை",
                },
            },
            {
                "share": 0.22,
                "label": {
                    "en": "Hair Dryer, Straightener, Wax Heater & Inverter Setup",
                    "hi": "हेयर ड्रायर, स्ट्रेटनर, वैक्स हीटर व इन्वर्टर बैकअप",
                    "hne": "ड्रायर, वैक्स हीटर अउ इन्वर्टर सेटअप",
                    "mr": "हेअर ड्रायर, वॅक्स हीटर व इन्व्हर्टर",
                    "ta": "ஹேர் டிரையர், வாக்ஸ் ஹீட்டர் & இன்வெர்ட்டர்",
                },
            },
            {
                "share": 0.10,
                "label": {
                    "en": "Shop Interior, Lighting & Reception Seating",
                    "hi": "पार्लर इंटीरियर, लाइटिंग व प्रतीक्षा बैठक",
                    "hne": "पार्लर सजावट, लाइट अउ कुर्सी",
                    "mr": "इंटीरियर, लाइटिंग व बैठक व्यवस्था",
                    "ta": "உள் அலங்காரம் & விளக்குகள்",
                },
            },
        ],
        "wc_items": [
            {
                "share": 0.24,
                "label": {
                    "en": "Initial Branded Cosmetics, Bridal Kits & Herbal Stock",
                    "hi": "प्रारंभिक कॉस्मेटिक्स, ब्राइडल किट व हर्बल उत्पाद",
                    "hne": "सिंगार सामान, दुल्हन किट अउ क्रीम स्टॉक",
                    "mr": "कॉस्मेटिक्स व ब्रायडल किट साठा",
                    "ta": "அழகுசாதன பொருட்கள் & மணப்பெண் கிட்",
                },
            },
            {
                "share": 0.14,
                "label": {
                    "en": "Shop Deposit & 2-Month Utility Working Float",
                    "hi": "दुकान अग्रिम व 2 माह बिजली-सफाई पूंजी",
                    "hne": "दुकान बयाना अउ 2 महीना बिजली खर्च",
                    "mr": "दुकान ठेव व 2 महिने खेळते भांडवल",
                    "ta": "கடை முன்பணம் & 2 மாத செலவு நிதி",
                },
            },
        ],
    },
    "electronics_repair": {
        "benchmark_source": "KVIC PMEGP Mobile/Electronics Repair & CSC Service Profile",
        "benchmark_url": "https://www.kviconline.gov.in/pmegpeportal/jsp/pmegponline.jsp",
        "default_project_cost": 170_000,
        "working_days_per_month": 26,
        "rent_share_of_fixed": 0.58,
        "base_monthly_fixed_cost": 4_500,  # ₹2,600 rent + ₹1,100 internet/power + ₹800 tools wear
        "unit_label": {
            "en": "device repair / tech service",
            "hi": "डिवाइस मरम्मत / डिजिटल सेवा",
            "hne": "मोबाइल-मशीन सुधार / ऑनलाइन काम",
            "mr": "उपकरण दुरुस्ती / टेक सेवा",
            "ta": "சாதன பழுதுபார்ப்பு / சேவை",
        },
        "pricing": {
            "floor": 200,
            "recommended": 280,
            "premium": 450,
            "variable_cost": 95,  # replacement screen/IC/connector/spare part average
        },
        "expected_daily_units_base": 3.8,
        "capacity_elasticity": 0.45,
        "capex_items": [
            {
                "share": 0.28,
                "label": {
                    "en": "SMD Rework Station, Microscope, DC Supply & Multimeter",
                    "hi": "SMD रिपेयर मशीन, माइक्रोस्कोप, DC सप्लाई व टेस्टिंग किट",
                    "hne": "SMD मशीन, माइक्रोस्कोप अउ जांच औजार",
                    "mr": "SMD रिपेअर स्टेशन, मायक्रोस्कोप व टेस्टिंग किट",
                    "ta": "SMD பழுது இயந்திரம், மைக்ரோஸ்கோப் & மீட்டர்",
                },
            },
            {
                "share": 0.26,
                "label": {
                    "en": "Flashing PC/Laptop, Multifunction Printer & UPS Backup",
                    "hi": "सर्विसिंग लैपटॉप, प्रिंटर/स्कैनर व इन्वर्टर-UPS",
                    "hne": "लैपटॉप, प्रिंटर अउ इन्वर्टर-UPS",
                    "mr": "लॅपटॉप, प्रिंटर व UPS बॅकअप",
                    "ta": "மடிக்கணினி, பிரிண்டர் & UPS",
                },
            },
            {
                "share": 0.10,
                "label": {
                    "en": "ESD Workbench, Glass Counter & Security Storage",
                    "hi": "एंटी-स्टैटिक वर्कबेंच व कांच काउंटर",
                    "hne": "काम करे के टेबल अउ कांच काउंटर",
                    "mr": "वर्कबेंच व काचेचा काउंटर",
                    "ta": "வேலை மேசை & கண்ணாடி கவுண்டர்",
                },
            },
        ],
        "wc_items": [
            {
                "share": 0.24,
                "label": {
                    "en": "Fast-Moving Spares (Batteries, Screens, Chargers, ICs)",
                    "hi": "प्रारंभिक स्पेयर पार्ट्स (स्क्रीन, बैटरी, चार्जर, IC)",
                    "hne": "स्पेयर पार्ट्स (स्क्रीन, बैटरी, चार्जर, केबल)",
                    "mr": "स्पेअर पार्ट्स साठा (स्क्रीन, बॅटरी, चार्जर)",
                    "ta": "உதிரிபாக இருப்பு (திரை, பேட்டரி, சார்ஜர்)",
                },
            },
            {
                "share": 0.12,
                "label": {
                    "en": "Shop Deposit & 2-Month Broadband/Utility Reserve",
                    "hi": "दुकान अग्रिम व इंटरनेट-बिजली कार्यशील पूंजी",
                    "hne": "दुकान बयाना अउ नेट-बिजली खर्च",
                    "mr": "दुकान ठेव व ब्रॉडबँड-वीज तरतूद",
                    "ta": "கடை முன்பணம் & இணைய/மின்சார செலவு",
                },
            },
        ],
    },
    "carpentry": {
        "benchmark_source": "PM Vishwakarma / KVIC PMEGP Wooden Furniture & Carpentry Unit Profile",
        "benchmark_url": "https://pmvishwakarma.gov.in",
        "default_project_cost": 200_000,
        "working_days_per_month": 26,
        "rent_share_of_fixed": 0.50,
        "base_monthly_fixed_cost": 5_000,  # ₹2,500 workshop rent + ₹1,500 3-phase power + ₹1,000 blade sharpening/helper
        "unit_label": {
            "en": "custom furniture / woodwork job",
            "hi": "फर्नीचर / काष्ठ निर्माण कार्य",
            "hne": "फर्नीचर / लकड़ी के समान काम",
            "mr": "लाकडी फर्निचर / सुतारकाम",
            "ta": "மர தளபாடம் / தச்சு வேலை",
        },
        "pricing": {
            "floor": 420,
            "recommended": 550,
            "premium": 850,
            "variable_cost": 260,  # seasoned timber/ply, adhesive, varnish, hinges/screws
        },
        "expected_daily_units_base": 2.4,
        "capacity_elasticity": 0.45,
        "capex_items": [
            {
                "share": 0.34,
                "label": {
                    "en": "Electric Planer, Circular Saw, Router & Drill Machine Set",
                    "hi": "इलेक्ट्रिक रंदा, कटर/आरा मशीन, राउटर व ड्रिल सेट",
                    "hne": "बिजली रंदा, कटर मशीन अउ ड्रिल सेट",
                    "mr": "इलेक्ट्रिक प्लॅनर, कटर, राउटर व ड्रिल संच",
                    "ta": "மின்சார ரம்பம், பிளேனர் & துளையிடும் கருவி",
                },
            },
            {
                "share": 0.16,
                "label": {
                    "en": "Heavy Workbench, Clamps & Traditional Chisel Toolkit",
                    "hi": "कार्यशाला बेंच, क्लैम्प व पारंपरिक बढ़ईगीरी औजार",
                    "hne": "काम टेबल, क्लैम्प अउ रंदा-बसूला औजार",
                    "mr": "कार्यशाळा बेंच व सुतारकाम साधने",
                    "ta": "தச்சு மேசை & கைக் கருவிகள்",
                },
            },
        ],
        "wc_items": [
            {
                "share": 0.36,
                "label": {
                    "en": "Seasoned Timber, Plywood, Laminate & Hardware Stock",
                    "hi": "लकड़ी, प्लाईवुड, सनमाइका व कील-पेंच स्टॉक",
                    "hne": "लकड़ी, प्लाई, सनमाइका अउ हार्डवेयर स्टॉक",
                    "mr": "लाकूड, प्लायवूड व हार्डवेअर साठा",
                    "ta": "மரம், பிளைவுட் & வன்பொருள் இருப்பு",
                },
            },
            {
                "share": 0.14,
                "label": {
                    "en": "Workshop Shed Deposit & 3-Phase Power Float",
                    "hi": "कार्यशाला अग्रिम व बिजली/परिवहन कार्यशील पूंजी",
                    "hne": "कारखाना बयाना अउ बिजली-भाड़ा पूंजी",
                    "mr": "कार्यशाळा ठेव व वीज-वाहतूक तरतूद",
                    "ta": "பட்டறை முன்பணம் & மின்சார செலவு",
                },
            },
        ],
    },
    "food_processing": {
        "benchmark_source": "MoFPI PMFME Chhattisgarh ODOP Model DPR (Bakery, Tomato & Agro-Milling)",
        "benchmark_url": "https://pmfme.mofpi.gov.in",
        "default_project_cost": 250_000,
        "working_days_per_month": 26,
        "rent_share_of_fixed": 0.48,
        "base_monthly_fixed_cost": 5_800,  # ₹2,800 shed/shop rent + ₹2,000 commercial power/LPG + ₹1,000 hygiene/helper
        "unit_label": {
            "en": "kg/pack processed food (atta/spices/bakery)",
            "hi": "किलो/पैकेट प्रसंस्कृत उत्पाद (आटा/मसाला/बेकरी)",
            "hne": "किलो/पैकेट मसाला-आटा या बेकरी सामान",
            "mr": "किलो/पॅकेट प्रक्रिया अन्न (पीठ/मसाले/बेकरी)",
            "ta": "கிலோ பதப்படுத்தப்பட்ட உணவு (மாவு/மசாலா/பேக்கரி)",
        },
        "pricing": {
            "floor": 95,
            "recommended": 120,
            "premium": 160,
            "variable_cost": 72,  # raw grain/tomato/flour, oil/spices, food-grade pouch + label
        },
        "expected_daily_units_base": 15.0,
        "capacity_elasticity": 0.55,
        "capex_items": [
            {
                "share": 0.42,
                "label": {
                    "en": "SS Pulverizer / Bakery Deck Oven / Mixer Machinery",
                    "hi": "स्टेनलेस स्टील पल्दराइज़र / बेकरी ओवन / मिक्सर मशीन",
                    "hne": "चक्की / बेकरी ओवन / मसाला पीसे के मशीन",
                    "mr": "SS पल्दराझर / बेकरी ओव्हन / मिक्सर यंत्र",
                    "ta": "மாவு/மசாலா அரைக்கும் இயந்திரம் / பேக்கரி ஓவன்",
                },
            },
            {
                "share": 0.14,
                "label": {
                    "en": "Band Sealer, Digital Scale, FSSAI Registration & Racks",
                    "hi": "पैकेट सीलर, डिजिटल काँटा, FSSAI लाइसेंस व रैक",
                    "hne": "पैकेट सील मशीन, काँटा अउ FSSAI पंजीयन",
                    "mr": "पॅकेट सीलर, वजन काटा व FSSAI नोंदणी",
                    "ta": "சீலிங் இயந்திரம், தராசு & FSSAI பதிவு",
                },
            },
        ],
        "wc_items": [
            {
                "share": 0.30,
                "label": {
                    "en": "Raw Grains / Spices / Tomato Pulp & Food-Grade Pouches",
                    "hi": "कच्चा अनाज/मसाला/टमाटर एवं फूड-ग्रेड पैकेजिंग स्टॉक",
                    "hne": "कच्चा अनाज, मसाला, टमाटर अउ पैकिंग पन्नी स्टॉक",
                    "mr": "कच्चा माल (धान्य/मसाले/टोमॅटो) व पॅकेजिंग साठा",
                    "ta": "மூலப்பொருட்கள் & உணவு பேக்கேஜிங் பைகள்",
                },
            },
            {
                "share": 0.14,
                "label": {
                    "en": "Utility Reserve (Commercial Power, LPG & Distribution)",
                    "hi": "बिजली-गैस एवं स्थानीय दुकान सप्लाई कार्यशील पूंजी",
                    "hne": "बिजली-गैस अउ दुकान सप्लाई चालू पूंजी",
                    "mr": "वीज-गॅस व पुरवठा खेळते भांडवल",
                    "ta": "மின்சாரம், எரிவாயு & விநியோக நிதி",
                },
            },
        ],
    },
}

# Aliases for trades mapped cleanly to verified model templates
TRADE_ALIASES = {
    "textiles": "tailor",
    "handicrafts": "carpentry",
    "incense_craft": "food_processing",
    "poultry": "dairy",
    "welding_fabrication": "carpentry",
}


def resolve_trade_profile(trade_category: str) -> tuple[str, dict[str, Any]]:
    key = (trade_category or "tailor").strip().lower()
    canonical = TRADE_ALIASES.get(key, key)
    if canonical not in TRADE_PROFILES:
        canonical = "tailor"
    return canonical, TRADE_PROFILES[canonical]


def _scheme_capital_subsidy_amount(
    scheme_code: Optional[str],
    project_cost: float,
    loan_amount: float,
    is_women: bool = False,
    is_sc_st: bool = False,
    is_rural: bool = True,
) -> tuple[float, float, str]:
    """
    Estimate institutional capital margin subsidy (not interest subvention, which is
    already embedded in effective interest rate / EMI).
    Returns: (subsidy_amount_inr, subsidy_pct_of_project, note)
    """
    code = (scheme_code or "").upper()
    if code == "PMEGP":
        pct = 0.35 if (is_rural and (is_women or is_sc_st)) else (0.25 if is_rural else 0.15)
        amt = min(round(project_cost * pct), loan_amount)
        return amt, round(pct * 100, 1), f"PMEGP {int(pct * 100)}% rural margin money subsidy"
    if code == "PM_VISHWAKARMA":
        amt = min(15_000.0, project_cost * 0.25)
        pct = round((amt / max(project_cost, 1.0)) * 100, 1)
        return round(amt), pct, "PM Vishwakarma ₹15,000 toolkit grant voucher"
    if code == "CG_UDYAM_KRANTI":
        # CG Udyam Kranti provides interest subsidy / margin support on eligible machinery projects;
        # cap conservative modeling at 20% effective capital relief unless exact DIC sanction letter specifies more.
        pct = 0.20
        amt = min(round(project_cost * pct), loan_amount)
        return amt, 20.0, "CG Udyam Kranti / PMFME linked capital assistance estimate"
    return 0.0, 0.0, "Interest subvention / low APR already reflected in monthly EMI"


def compute_unit_economics(
    trade_category: str = "tailor",
    project_cost: Optional[float] = None,
    available_margin: Optional[float] = None,
    monthly_emi: Optional[float] = None,
    loan_amount: Optional[float] = None,
    moratorium_months: int = 3,
    scheme_code: Optional[str] = None,
    scheme_name: Optional[str] = None,
    is_women: bool = False,
    is_sc_st: bool = False,
    is_rural: bool = True,
    competitor_count: int = 0,
    custom_selling_price: Optional[float] = None,
    home_based: bool = False,
    language: str = "hi",
) -> dict[str, Any]:
    """
    Compute itemized project setup cost (CAPEX + Working Capital), competition-aware
    pricing guidance, contribution margin, dual break-even (daily operating + monthly
    payback), Conservative vs Expected scenarios, and Bank DSCR.
    """
    canonical_trade, profile = resolve_trade_profile(trade_category)
    lang = (language or "hi").lower()

    # Resolve project cost deterministically (10% promoter margin convention unless overridden)
    if project_cost and project_cost > 0:
        resolved_project_cost = float(project_cost)
    elif available_margin and available_margin > 0:
        resolved_project_cost = round(float(available_margin) / 0.10)
    else:
        resolved_project_cost = float(profile["default_project_cost"])

    resolved_margin = (
        float(available_margin)
        if available_margin and available_margin > 0
        else round(resolved_project_cost * 0.10)
    )
    resolved_loan = (
        float(loan_amount)
        if loan_amount is not None and loan_amount >= 0
        else max(0.0, resolved_project_cost - resolved_margin)
    )

    # Estimate baseline EMI if not already supplied by Scheme Matcher / Engine 2
    emi_is_estimated = False
    if monthly_emi is not None and monthly_emi >= 0:
        resolved_emi = float(monthly_emi)
    else:
        emi_is_estimated = True
        annual_rate = 0.065 if (is_women or is_sc_st) else 0.085
        r_m = annual_rate / 12.0
        n_m = 36 if resolved_loan <= 150_000 else 60
        if resolved_loan <= 0:
            resolved_emi = 0.0
        else:
            resolved_emi = round(
                resolved_loan * r_m * ((1 + r_m) ** n_m) / (((1 + r_m) ** n_m) - 1),
                2,
            )

    # 1. Itemized Setup Breakdown (CAPEX + Initial Working Capital)
    capex_breakdown = []
    capex_total = 0.0
    for item in profile["capex_items"]:
        amt = round(resolved_project_cost * item["share"])
        capex_total += amt
        capex_breakdown.append({
            "label": _t(item["label"], lang),
            "amount": amt,
            "share_pct": round(item["share"] * 100),
        })

    wc_breakdown = []
    wc_total = 0.0
    for idx, item in enumerate(profile["wc_items"]):
        if idx == len(profile["wc_items"]) - 1:
            # Absorb rounding difference cleanly into final float item
            amt = max(0.0, round(resolved_project_cost - capex_total - wc_total))
        else:
            amt = round(resolved_project_cost * item["share"])
        wc_total += amt
        wc_breakdown.append({
            "label": _t(item["label"], lang),
            "amount": amt,
            "share_pct": round(item["share"] * 100),
        })

    # 2. Competition-aware Pricing Guidance
    p_band = profile["pricing"]
    floor_price = float(p_band["floor"])
    rec_base = float(p_band["recommended"])
    premium_price = float(p_band["premium"])
    variable_cost = float(p_band["variable_cost"])

    if competitor_count <= 3:
        # Underserved local market: room for slight value pricing without overcharging
        market_recommended_price = round(rec_base + (premium_price - rec_base) * 0.25)
        pricing_stance = "low_competition"
    elif competitor_count <= 10:
        market_recommended_price = round(rec_base)
        pricing_stance = "balanced_competition"
    else:
        # Crowded radius: recommend sharp competitive pricing slightly below base midpoint
        market_recommended_price = round(floor_price + (rec_base - floor_price) * 0.65)
        pricing_stance = "high_competition"

    active_selling_price = (
        float(custom_selling_price)
        if custom_selling_price is not None and custom_selling_price > 0
        else float(market_recommended_price)
    )
    contribution_margin = round(active_selling_price - variable_cost, 2)
    gross_margin_pct = (
        round((contribution_margin / active_selling_price) * 100, 1)
        if active_selling_price > 0
        else 0.0
    )

    # 3. Monthly Fixed Operating Cost (scaled mildly with setup size, optional 0 rent)
    scale_ratio = max(0.55, min(2.2, resolved_project_cost / profile["default_project_cost"]))
    fixed_scale = math.pow(scale_ratio, 0.35)
    raw_fixed = profile["base_monthly_fixed_cost"] * fixed_scale
    rent_portion = round(raw_fixed * profile["rent_share_of_fixed"])
    utilities_other = round(raw_fixed - rent_portion)
    monthly_rent = 0 if home_based else rent_portion
    monthly_fixed_opex = round(monthly_rent + utilities_other)
    working_days = int(profile["working_days_per_month"])

    # 4. Daily Operating Volume (Conservative vs Expected)
    # Slightly dampened when local competitor density is already high
    density_factor = 1.0 if competitor_count <= 6 else (0.92 if competitor_count <= 14 else 0.85)
    elasticity = profile["capacity_elasticity"]
    expected_daily_units = round(
        profile["expected_daily_units_base"] * (scale_ratio ** elasticity) * density_factor,
        1,
    )
    # Price elasticity nudge if user edits price significantly above/below recommended
    if active_selling_price != market_recommended_price and market_recommended_price > 0:
        price_ratio = market_recommended_price / max(active_selling_price, 1.0)
        expected_daily_units = round(expected_daily_units * (price_ratio ** 0.45), 1)
    expected_daily_units = max(0.5, expected_daily_units)
    conservative_daily_units = round(max(0.4, expected_daily_units * 0.72), 1)

    # 5. Break-Even Point (Operating Daily + Investment Payback Months)
    is_viable = contribution_margin > 0
    if is_viable:
        bep_units_before_emi_month = math.ceil(monthly_fixed_opex / contribution_margin)
        bep_units_with_emi_month = math.ceil((monthly_fixed_opex + resolved_emi) / contribution_margin)
        bep_units_before_emi_day = round(bep_units_before_emi_month / working_days, 1)
        bep_units_with_emi_day = round(bep_units_with_emi_month / working_days, 1)
        bep_monthly_revenue = round(bep_units_with_emi_month * active_selling_price)
        bep_daily_revenue = round(bep_units_with_emi_day * active_selling_price)
    else:
        bep_units_before_emi_month = None
        bep_units_with_emi_month = None
        bep_units_before_emi_day = None
        bep_units_with_emi_day = None
        bep_monthly_revenue = None
        bep_daily_revenue = None

    def _build_scenario(daily_units: float) -> dict[str, Any]:
        monthly_units = round(daily_units * working_days, 1)
        monthly_revenue = round(monthly_units * active_selling_price)
        monthly_variable_cost = round(monthly_units * variable_cost)
        monthly_gross_profit = monthly_revenue - monthly_variable_cost
        monthly_surplus_before_emi = round(monthly_gross_profit - monthly_fixed_opex)
        monthly_net_after_emi = round(monthly_surplus_before_emi - resolved_emi)
        dscr = (
            round(monthly_surplus_before_emi / resolved_emi, 2)
            if resolved_emi > 0
            else None
        )
        return {
            "daily_units": daily_units,
            "monthly_units": monthly_units,
            "monthly_revenue": monthly_revenue,
            "monthly_variable_cost": monthly_variable_cost,
            "monthly_fixed_opex": monthly_fixed_opex,
            "monthly_surplus_before_emi": monthly_surplus_before_emi,
            "monthly_emi": round(resolved_emi),
            "monthly_net_profit": monthly_net_after_emi,
            "dscr": dscr,
        }

    conservative_sc = _build_scenario(conservative_daily_units)
    expected_sc = _build_scenario(expected_daily_units)

    # 6. Subsidy-Adjusted Setup Payback Period (Months)
    subsidy_amount, subsidy_pct, subsidy_note = _scheme_capital_subsidy_amount(
        scheme_code=scheme_code,
        project_cost=resolved_project_cost,
        loan_amount=resolved_loan,
        is_women=is_women,
        is_sc_st=is_sc_st,
        is_rural=is_rural,
    )
    net_effective_investment = max(resolved_margin, round(resolved_project_cost - subsidy_amount))

    def _calc_payback_months(scenario: dict[str, Any], target_capital: float) -> Optional[float]:
        # Monthly operating cash generation before EMI pays down total capital outlay;
        # we check after-EMI cashflow positivity too so predatory/unviable prices aren't masked.
        operating_surplus = scenario["monthly_surplus_before_emi"]
        if not is_viable or operating_surplus <= 0 or scenario["monthly_net_profit"] <= 0:
            return None
        # Account conservatively for 1-month initial market ramp-up + payback of total invested capital
        months = (target_capital / operating_surplus) + 1.0
        return round(months, 1)

    payback_gross_expected = _calc_payback_months(expected_sc, resolved_project_cost)
    payback_net_expected = _calc_payback_months(expected_sc, net_effective_investment)
    payback_gross_conservative = _calc_payback_months(conservative_sc, resolved_project_cost)
    payback_net_conservative = _calc_payback_months(conservative_sc, net_effective_investment)

    # Margin-payback specifically for promoter's own cash contribution
    promoter_payback_expected = _calc_payback_months(expected_sc, resolved_margin)

    # Bank DSCR Rating
    exp_dscr = expected_sc["dscr"]
    if exp_dscr is None:
        dscr_status = "no_debt"
    elif exp_dscr >= 1.5:
        dscr_status = "strong"
    elif exp_dscr >= 1.25:
        dscr_status = "bankable"
    else:
        dscr_status = "marginal"

    unit_name = _t(profile["unit_label"], lang)
    summary_text = _build_localized_summary(
        lang=lang,
        resolved_project_cost=resolved_project_cost,
        capex_total=capex_total,
        wc_total=wc_total,
        active_selling_price=active_selling_price,
        contribution_margin=contribution_margin,
        unit_name=unit_name,
        bep_day=bep_units_with_emi_day,
        payback_exp=payback_net_expected,
        payback_cons=payback_net_conservative,
        is_viable=is_viable,
    )

    return {
        "trade_category": canonical_trade,
        "unit_label": unit_name,
        "working_days_per_month": working_days,
        "setup_cost": {
            "total_project_cost": round(resolved_project_cost),
            "promoter_margin": round(resolved_margin),
            "loan_amount": round(resolved_loan),
            "capex_total": round(capex_total),
            "working_capital_total": round(wc_total),
            "capex_items": capex_breakdown,
            "working_capital_items": wc_breakdown,
            "subsidy_amount": round(subsidy_amount),
            "subsidy_pct": subsidy_pct,
            "subsidy_note": subsidy_note,
            "net_effective_cost": net_effective_investment,
            "scheme_code": scheme_code,
            "scheme_name": scheme_name,
        },
        "pricing": {
            "floor_price": round(floor_price),
            "recommended_price": round(market_recommended_price),
            "premium_price": round(premium_price),
            "active_selling_price": round(active_selling_price),
            "variable_cost_per_unit": round(variable_cost),
            "contribution_margin_per_unit": round(contribution_margin, 2),
            "gross_margin_pct": gross_margin_pct,
            "pricing_stance": pricing_stance,
            "competitor_count": competitor_count,
        },
        "operating_costs": {
            "home_based": home_based,
            "monthly_rent": round(monthly_rent),
            "monthly_utilities_other": round(utilities_other),
            "monthly_fixed_opex": round(monthly_fixed_opex),
            "monthly_emi": round(resolved_emi),
            "emi_is_estimated": emi_is_estimated,
            "moratorium_months": moratorium_months,
        },
        "break_even": {
            "is_viable": is_viable and (payback_net_expected is not None),
            "margin_positive": is_viable,
            "units_per_day_before_emi": bep_units_before_emi_day,
            "units_per_day_with_emi": bep_units_with_emi_day,
            "units_per_month_with_emi": bep_units_with_emi_month,
            "monthly_break_even_revenue": bep_monthly_revenue,
            "daily_break_even_revenue": bep_daily_revenue,
            "payback_months_gross_expected": payback_gross_expected,
            "payback_months_net_expected": payback_net_expected,
            "payback_months_gross_conservative": payback_gross_conservative,
            "payback_months_net_conservative": payback_net_conservative,
            "promoter_margin_payback_months": promoter_payback_expected,
        },
        "scenarios": {
            "conservative": conservative_sc,
            "expected": expected_sc,
        },
        "bankability": {
            "expected_dscr": exp_dscr,
            "conservative_dscr": conservative_sc["dscr"],
            "dscr_status": dscr_status,
            "min_bank_dscr": 1.25,
        },
        "summary_text": summary_text,
        "benchmark_source": profile["benchmark_source"],
        "benchmark_url": profile["benchmark_url"],
        "language": lang,
    }


def _build_localized_summary(
    lang: str,
    resolved_project_cost: float,
    capex_total: float,
    wc_total: float,
    active_selling_price: float,
    contribution_margin: float,
    unit_name: str,
    bep_day: Optional[float],
    payback_exp: Optional[float],
    payback_cons: Optional[float],
    is_viable: bool,
) -> str:
    pc = f"₹{round(resolved_project_cost):,}"
    cx = f"₹{round(capex_total):,}"
    wc = f"₹{round(wc_total):,}"
    sp = f"₹{round(active_selling_price):,}"
    cm = f"₹{round(contribution_margin):,}"

    if not is_viable or bep_day is None or payback_exp is None:
        if lang == "en":
            return f"Total setup budget {pc} (CAPEX {cx} + Working Capital {wc}). Current selling price {sp} does not leave sufficient surplus to reach break-even — raise price or lower rent."
        if lang == "hne":
            return f"कुल लागत {pc} (मशीन {cx} + चालू पूंजी {wc})। अभी के भाव {sp} म मुनाफा कम हे — भाव बढ़ावव या भाड़ा कम करव।"
        return f"कुल सेटअप लागत {pc} (मशीन/सेटअप {cx} + कार्यशील पूंजी {wc})। वर्तमान विक्रय मूल्य {sp} पर ब्रेक-ईवन पर्याप्त नहीं है — मूल्य या क्षमता बढ़ाएँ।"

    pb_range = f"{payback_exp}–{payback_cons}" if payback_cons and payback_cons != payback_exp else f"{payback_exp}"
    if lang == "en":
        return (
            f"Setup cost {pc} (CAPEX {cx} + Working Capital {wc}). "
            f"Sell at {sp}/{unit_name} ({cm} net margin/unit). "
            f"Break-even at {bep_day} units/day; investment recovers in {pb_range} months."
        )
    if lang == "hne":
        return (
            f"कुल लागत {pc} (मशीन {cx} + चालू पूंजी {wc})। "
            f"{sp} प्रति {unit_name} म बेंचे ले {cm} बचत होही। "
            f"रोज {bep_day} बिक्री म सबो खर्च + किश्त निकल जाही अउ {pb_range} महीना म पूंजी वापस मिल जाही।"
        )
    if lang == "mr":
        return (
            f"एकूण सेटअप खर्च {pc} (मशीनरी {cx} + खेळते भांडवल {wc}). "
            f"{sp}/{unit_name} दराने विकल्यास प्रति युनिट {cm} नफा मिळतो. "
            f"दररोज {bep_day} युनिट विक्रीवर ब्रेक-ईवन व {pb_range} महिन्यांत गुंतवणूक परतफेड."
        )
    if lang == "ta":
        return (
            f"மொத்த அமைப்பு செலவு {pc} (இயந்திரம் {cx} + நடைமுறை மூலதனம் {wc}). "
            f"{sp}/{unit_name} விலையில் விற்றால் {cm} நிகர லாபம். "
            f"தினமும் {bep_day} விற்பனையில் சமநிலை மற்றும் {pb_range} மாதங்களில் முதலீடு திரும்பும்."
        )
    return (
        f"कुल सेटअप लागत {pc} (मशीन/स्थापना {cx} + कार्यशील पूंजी {wc})। "
        f"{sp} प्रति {unit_name} की दर से बेचने पर शुद्ध बचत {cm}/इकाई होगी। "
        f"रोज़ {bep_day} बिक्री पर खर्च व EMI पूरी होगी और {pb_range} माह में पूंजी वापस आ जाएगी।"
    )
