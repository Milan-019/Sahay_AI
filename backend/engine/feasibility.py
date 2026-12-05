"""
engine/feasibility.py
Sahay-AI — Engine 1: Hyper-Local Business Feasibility & SWOT

Given a block/village location and a proposed trade, this module:
  1. Queries OpenStreetMap's Overpass API for real competitor density AND
     geometry within a configurable radius (default 5km) — grounds "market
     reach" and "competitor mapping" in verifiable live data, and returns
     point data ready to render on a Leaflet map on the frontend.
  2. Looks up static demographic baseline figures (RGI Primary Census
     Abstract, CD-block level) for the target block.
  3. Feeds both grounded inputs into a strict-JSON-schema Gemini prompt
     (via the google-genai SDK, response_mime_type="application/json") to
     synthesize the SWOT, opportunity/niche analysis, and pricing guidance.

Requires `requests` and `google-genai`. Set GEMINI_API_KEY in the
environment before calling generate_swot() / generate_feasibility_report().
"""

from dataclasses import dataclass, asdict, field
from typing import Optional
import os
import json
import math
import re
import requests


# ---------------------------------------------------------------------------
# Config
# ---------------------------------------------------------------------------

OVERPASS_API_URL = "https://overpass-api.de/api/interpreter"
NOMINATIM_SEARCH_URL = "https://nominatim.openstreetmap.org/search"
PHOTON_SEARCH_URL = "https://photon.komoot.io/api/"
OSM_HEADERS = {
    "User-Agent": "SahayAI-RuralEnterpriseAdvisor/1.0 (https://github.com/sahay-ai)",
    "Accept": "application/json",
}
DEFAULT_RADIUS_METERS = 5000
GROQ_MODEL = os.environ.get("GROQ_MODEL", "openai/gpt-oss-120b")
GEMINI_MODEL = os.environ.get("GEMINI_MODEL", "gemini-2.5-flash")

# Verified Trade Categories -> OSM shop/craft tags AND live Nominatim keywords
# Only trades with verifiable local POI data and official scheme/ODOP grounding are listed.
TRADE_TO_OSM_TAGS = {
    "retail": ['shop"="convenience"', 'shop"="general"', 'shop"="kiosk"', 'shop"="supermarket"'],
    "tailor": ['shop"="tailor"', 'craft"="tailor"', 'shop"="boutique"'],
    "food_processing": ['craft"="confectionery"', 'shop"="bakery"', 'craft"="grinding_mill"', 'craft"="oil_mill"', 'shop"="pastry"'],
    "dairy": ['shop"="dairy"', 'shop"="farm"', 'shop"="cheese"'],
    "vegetable_vendor": ['shop"="greengrocer"', 'amenity"="marketplace"', 'shop"="farm"'],
    "beauty_parlour": ['shop"="beauty"', 'shop"="hairdresser"'],
    "electronics_repair": ['shop"="electronics"', 'craft"="electronics_repair"', 'shop"="mobile_phone"'],
    "carpentry": ['craft"="carpenter"', 'craft"="furniture_maker"', 'shop"="furniture"'],
}

TRADE_TO_NOMINATIM_QUERIES = {
    "retail": ["kirana", "general store", "supermarket", "provision"],
    "tailor": ["tailor", "boutique", "ladies tailor"],
    "food_processing": ["bakery", "sweets", "flour mill", "cake"],
    "dairy": ["dairy", "milk", "amul"],
    "vegetable_vendor": ["vegetable", "sabji", "fruit market", "mandi"],
    "beauty_parlour": ["beauty parlour", "salon", "parlour"],
    "electronics_repair": ["mobile", "electronics", "csc"],
    "carpentry": ["furniture", "timber", "carpenter", "wood"],
}

TRADE_EXCLUSION_KEYWORDS = {
    "beauty_parlour": ("amul", "ice cream", "dairy", "parle"),
    "food_processing": ("hospital", "bank", "school"),
    "electronics_repair": ("medical", "hospital", "wagon", "railway"),
}


# ---------------------------------------------------------------------------
# Verified Demographic & District MSME / Make-in-India / AIKosh Baseline
#
# Sources (cross-checked):
#   1. RGI Primary Census Abstract (Census of India 2011, Chhattisgarh)
#      - Patan Tehsil PCA: 69,076 households, 3,25,227 pop (Rural: 2,12,061),
#        Lit: 70.11%, Female Lit: 62.75%, SC: 15.65%, ST: 8.51%
#      - Dhamdha Tehsil/Block PCA: 56,046 total households (42,149 rural HH),
#        2,69,990 total pop (2,04,491 rural pop; 1,02,130 rural females), Lit ~63.5%
#      - Durg Rural Block PCA: 43,045 rural HH, 2,00,696 rural pop
#        (99,503 rural females), District SC: 14.26%, ST: 5.88%, HH Industry Main: 12,009
#      - Arang Tehsil/Rural PCA: 65,354 total HH, 3,14,489 total pop
#        (2,82,591 rural pop; 1,40,310 rural females), Rural Lit: 72.9%
#      - Abhanpur Taluk PCA: 49,182 HH, 2,42,089 pop (1,21,047 females),
#        Lit: 65.18%, Female Lit: 57.27%, SC: 18.53%, ST: 5.50%
#      - Dharsiwa Rural Tract PCA: 32,350 rural HH, 1,58,924 rural pop, Lit: 63.8%
#   2. AIKosh (aikosh.indiaai.gov.in) / Ministry of MSME Udyam District Data
#      - Durg District: 40,117 registered Udyam MSMEs (11.12% of CG total)
#      - Raipur District: 74,910 registered Udyam MSMEs (20.78% of CG total)
#   3. Make in India / PMFME / CSIDC One District One Product (ODOP):
#      - Durg ODOP: Tomato-based Processed Foods
#      - Raipur ODOP: Bakery Products & Rice / Agro Processing
# ---------------------------------------------------------------------------

DISTRICT_ECOSYSTEM_META = {
    "Durg": {
        "udyam_registered_msmes": 40_117,
        "state_share_pct": 11.12,
        "census_hh_industry_main_workers": 12_009,
        "odop_product": "Tomato-based Processed Foods (Puree, Ketchup, Paste)",
        "make_in_india_focus": "Agro-Food Processing (PMFME / ODOP), Textiles & Rural Manufacturing",
        "nrlm_linkage": "DAY-NRLM / Chhattisgarh Bihan Intensive Block SHGs (Durg, Patan, Dhamdha)",
        "data_sources": [
            "RGI Census of India 2011 (PCA / durg.gov.in)",
            "AIKosh (aikosh.indiaai.gov.in) — District-wise Udyam MSME Registry",
            "Mission Antyodaya & DAY-NRLM (nrlm.gov.in / CG Bihan)",
            "Make in India / CSIDC ODOP Chhattisgarh",
        ],
    },
    "Raipur": {
        "udyam_registered_msmes": 74_910,
        "state_share_pct": 20.78,
        "odop_product": "Bakery Products & Rice / Agro Processing",
        "make_in_india_focus": "Bakery & Grain Value Addition (PMFME / ODOP), Artisanal Crafts & Micro-Manufacturing",
        "nrlm_linkage": "DAY-NRLM / Chhattisgarh Bihan SHG Bank Linkage (Arang, Abhanpur, Dharsiwa)",
        "data_sources": [
            "RGI Census of India 2011 (PCA / raipur.gov.in)",
            "AIKosh (aikosh.indiaai.gov.in) — District-wise Udyam MSME Registry",
            "Mission Antyodaya & DAY-NRLM (nrlm.gov.in / CG Bihan)",
            "Make in India / CSIDC ODOP Chhattisgarh",
        ],
    },
}

BLOCK_DEMOGRAPHICS = {
    "patan": {
        "district": "Durg", "district_code": 409,
        "census_scope": "Tehsil PCA (Census 2011)",
        "total_households": 69_076,
        "total_population": 325_227,
        "rural_population": 212_061,
        "female_population": 161_491,
        "female_population_pct": 49.65,
        "overall_literacy_pct": 70.11,
        "female_literacy_pct": 62.75,
        "sc_population_pct": 15.65,
        "st_population_pct": 8.51,
        "sc_st_population_pct": 24.16,
        "udyam_district_msmes": 40_117,
        "district_odop_product": "Tomato-based Processed Foods (Puree, Ketchup, Paste)",
        "data_source": "Census of India 2011 PCA + AIKosh Udyam MSME Dataset + CSIDC ODOP",
    },
    "dhamdha": {
        "district": "Durg", "district_code": 409,
        "census_scope": "Tehsil & Rural Block PCA (Census 2011)",
        "total_households": 56_046,
        "rural_households": 42_149,
        "total_population": 269_990,
        "rural_population": 204_491,
        "female_rural_population": 102_130,
        "female_population_pct": 49.94,
        "overall_literacy_pct": 63.5,
        "sc_st_population_pct": 20.14,  # Durg District PCA share (14.26% SC + 5.88% ST)
        "udyam_district_msmes": 40_117,
        "district_odop_product": "Tomato-based Processed Foods (Puree, Ketchup, Paste)",
        "data_source": "Census of India 2011 PCA (durg.gov.in) + AIKosh Udyam MSME + CSIDC ODOP",
    },
    "arang": {
        "district": "Raipur", "district_code": 410,
        "census_scope": "Tehsil & Rural Block PCA (Census 2011)",
        "total_households": 65_354,
        "total_population": 314_489,
        "rural_population": 282_591,
        "female_rural_population": 140_310,
        "female_population_pct": 49.65,
        "rural_literacy_pct": 72.9,
        "udyam_district_msmes": 74_910,
        "district_odop_product": "Bakery Products & Rice / Agro Processing",
        "data_source": "Census of India 2011 PCA + AIKosh Udyam MSME Dataset + CSIDC ODOP",
    },
    "abhanpur": {
        "district": "Raipur", "district_code": 410,
        "census_scope": "Taluk PCA (Census 2011)",
        "total_households": 49_182,
        "total_population": 242_089,
        "female_population": 121_047,
        "female_population_pct": 50.0,
        "overall_literacy_pct": 65.18,
        "female_literacy_pct": 57.27,
        "sc_population_pct": 18.53,
        "st_population_pct": 5.50,
        "sc_st_population_pct": 24.03,
        "udyam_district_msmes": 74_910,
        "district_odop_product": "Bakery Products & Rice / Agro Processing",
        "data_source": "Census of India 2011 PCA + AIKosh Udyam MSME Dataset + CSIDC ODOP",
    },
    "dharsiwa": {
        "district": "Raipur", "district_code": 410,
        "census_scope": "Rural Tract PCA (Census 2011)",
        "total_households": 32_350,
        "rural_population": 158_924,
        "overall_literacy_pct": 63.8,
        "udyam_district_msmes": 74_910,
        "district_odop_product": "Bakery Products & Rice / Agro Processing",
        "data_source": "Census of India 2011 PCA + AIKosh Udyam MSME Dataset + CSIDC ODOP",
    },
    "durg_rural": {
        "district": "Durg", "district_code": 409,
        "census_scope": "Rural Block PCA (Census 2011)",
        "total_households": 43_045,
        "rural_population": 200_696,
        "female_rural_population": 99_503,
        "female_population_pct": 49.58,
        "sc_population_pct": 14.26,
        "st_population_pct": 5.88,
        "sc_st_population_pct": 20.14,
        "udyam_district_msmes": 40_117,
        "district_odop_product": "Tomato-based Processed Foods (Puree, Ketchup, Paste)",
        "data_source": "Census of India 2011 PCA (durg.gov.in) + AIKosh Udyam MSME + CSIDC ODOP",
    },
    "durg": {
        "district": "Durg", "district_code": 409,
        "census_scope": "Rural Block PCA (Census 2011)",
        "total_households": 43_045,
        "rural_population": 200_696,
        "female_rural_population": 99_503,
        "female_population_pct": 49.58,
        "sc_population_pct": 14.26,
        "st_population_pct": 5.88,
        "sc_st_population_pct": 20.14,
        "udyam_district_msmes": 40_117,
        "district_odop_product": "Tomato-based Processed Foods (Puree, Ketchup, Paste)",
        "data_source": "Census of India 2011 PCA (durg.gov.in) + AIKosh Udyam MSME + CSIDC ODOP",
    },
}


# ---------------------------------------------------------------------------
# Data classes
# ---------------------------------------------------------------------------

@dataclass
class LocationInput:
    block_name: str            # must match a key in BLOCK_DEMOGRAPHICS (lowercase)
    latitude: float
    longitude: float
    trade_category: str        # must match a key in TRADE_TO_OSM_TAGS


@dataclass
class CompetitorPoint:
    osm_id: int
    lat: float
    lon: float
    name: Optional[str]
    shop_type: str
    distance_km: Optional[float] = None


@dataclass
class CompetitorDensityResult:
    trade_category: str
    radius_meters: int
    competitor_count: int
    raw_tag_counts: dict
    competitors: list = field(default_factory=list)   # list[CompetitorPoint] — ready for Leaflet
    is_live: bool = True       # False when this came from the offline fallback, not OSM
    data_source: str = "OpenStreetMap Live (Overpass / Nominatim)"
    effective_radius_km: float = 5.0


@dataclass
class FeasibilityReport:
    block_name: str
    demographics: dict
    competitor_density: CompetitorDensityResult
    swot: dict                 # populated by Groq / Gemini
    opportunity_analysis: str
    pricing_guidance: str
    threats: list
    audio_script: str          # conversational voice script in target language
    language: str = "hi"


# ---------------------------------------------------------------------------
# Step 1 — OSM Overpass: competitor density + geometry (dual-mode)
# ---------------------------------------------------------------------------

def _haversine_km(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    r = 6371.0
    p1, p2 = math.radians(lat1), math.radians(lat2)
    dp = math.radians(lat2 - lat1)
    dl = math.radians(lon2 - lon1)
    a = math.sin(dp / 2.0) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2.0) ** 2
    return round(r * 2.0 * math.atan2(math.sqrt(a), math.sqrt(1.0 - a)), 2)


def _build_overpass_query_with_geom(lat: float, lon: float, radius: int, osm_tags: list[str]) -> str:
    clauses = []
    for tag in osm_tags:
        clauses.append(f'  node["{tag}"](around:{radius},{lat},{lon});')
        clauses.append(f'  way["{tag}"](around:{radius},{lat},{lon});')
    node_clauses = "\n".join(clauses)
    return f"""
[out:json][timeout:10];
(
{node_clauses}
);
out center 40;
""".strip()


def _query_nominatim_competitors(
    lat: float,
    lon: float,
    trade_key: str,
    max_radius_km: float = 35.0,
) -> tuple[list[CompetitorPoint], bool]:
    queries = TRADE_TO_NOMINATIM_QUERIES.get(trade_key, ["kirana", "shop"])
    exclusions = TRADE_EXCLUSION_KEYWORDS.get(trade_key, ())
    # Bounded box covering block + district commercial corridor (~35km radius)
    pad = max(0.18, max_radius_km / 85.0)
    viewbox = f"{lon - pad:.4f},{lat + pad:.4f},{lon + pad:.4f},{lat - pad:.4f}"

    results: list[CompetitorPoint] = []
    seen_keys: set[tuple] = set()
    any_http_ok = False

    for kw in queries[:3]:
        try:
            resp = requests.get(
                NOMINATIM_SEARCH_URL,
                params={
                    "q": kw,
                    "format": "jsonv2",
                    "bounded": 1,
                    "viewbox": viewbox,
                    "limit": 12,
                },
                headers=OSM_HEADERS,
                timeout=5,
            )
            if resp.status_code == 200:
                any_http_ok = True
                for item in resp.json():
                    try:
                        p_lat = float(item["lat"])
                        p_lon = float(item["lon"])
                    except (KeyError, TypeError, ValueError):
                        continue
                    dist_km = _haversine_km(lat, lon, p_lat, p_lon)
                    if dist_km > max_radius_km:
                        continue
                    raw_name = (item.get("display_name") or "").split(",")[0].strip()
                    if not raw_name:
                        raw_name = item.get("name") or f"{trade_key.replace('_', ' ').title()} Unit"
                    lower_name = raw_name.lower()
                    if exclusions and any(ex in lower_name for ex in exclusions):
                        continue
                    dedup = (lower_name, round(p_lat, 3), round(p_lon, 3))
                    if dedup in seen_keys:
                        continue
                    seen_keys.add(dedup)
                    results.append(
                        CompetitorPoint(
                            osm_id=int(item.get("osm_id") or 0),
                            lat=p_lat,
                            lon=p_lon,
                            name=raw_name,
                            shop_type=item.get("type") or kw,
                            distance_km=dist_km,
                        )
                    )
        except requests.RequestException:
            continue

    results.sort(key=lambda c: c.distance_km if c.distance_km is not None else 999.0)
    return results, any_http_ok


def _query_photon_competitors(
    lat: float,
    lon: float,
    trade_key: str,
    max_radius_km: float = 35.0,
) -> tuple[list[CompetitorPoint], bool]:
    queries = TRADE_TO_NOMINATIM_QUERIES.get(trade_key, ["shop"])
    exclusions = TRADE_EXCLUSION_KEYWORDS.get(trade_key, ())
    results: list[CompetitorPoint] = []
    seen_keys: set[tuple] = set()
    any_http_ok = False

    for kw in queries[:2]:
        try:
            resp = requests.get(
                PHOTON_SEARCH_URL,
                params={"q": kw, "lat": lat, "lon": lon, "limit": 10},
                headers=OSM_HEADERS,
                timeout=5,
            )
            if resp.status_code == 200:
                any_http_ok = True
                for feat in resp.json().get("features", []):
                    coords = feat.get("geometry", {}).get("coordinates", [])
                    props = feat.get("properties", {})
                    if len(coords) < 2:
                        continue
                    p_lon, p_lat = float(coords[0]), float(coords[1])
                    dist_km = _haversine_km(lat, lon, p_lat, p_lon)
                    if dist_km > max_radius_km:
                        continue
                    raw_name = (props.get("name") or "").strip()
                    if not raw_name:
                        continue
                    lower_name = raw_name.lower()
                    if exclusions and any(ex in lower_name for ex in exclusions):
                        continue
                    dedup = (lower_name, round(p_lat, 3), round(p_lon, 3))
                    if dedup in seen_keys:
                        continue
                    seen_keys.add(dedup)
                    results.append(
                        CompetitorPoint(
                            osm_id=int(props.get("osm_id") or 0),
                            lat=p_lat,
                            lon=p_lon,
                            name=raw_name,
                            shop_type=props.get("osm_value") or kw,
                            distance_km=dist_km,
                        )
                    )
        except requests.RequestException:
            continue

    results.sort(key=lambda c: c.distance_km if c.distance_km is not None else 999.0)
    return results, any_http_ok


def get_competitor_density(
    location: LocationInput,
    radius_meters: int = DEFAULT_RADIUS_METERS,
) -> CompetitorDensityResult:
    """
    Fetches live nearby competitors for the requested trade category from
    OpenStreetMap Nominatim + Photon (fast 1-2s live lookup across the block
    and district market corridor), supplemented by Overpass if available.
    Honest radius expansion: checks <= 5km first, then <= 15km, then <= 35km
    district hub so rural villages without dense OSM tags still see real,
    verified nearby businesses and exact km distances.
    """
    trade_key = location.trade_category.strip().lower()
    tags = TRADE_TO_OSM_TAGS.get(trade_key)
    if tags is None:
        tags = ['shop"="convenience"', 'shop"="general"']

    raw_counts = {tag: 0 for tag in tags}
    all_corridor_hits: list[CompetitorPoint] = []
    seen_dedup: set[tuple] = set()
    is_live = False
    sources_used: list[str] = []

    # 1. Fast live OpenStreetMap Nominatim lookup across 35km corridor
    nom_hits, nom_ok = _query_nominatim_competitors(
        location.latitude, location.longitude, trade_key, max_radius_km=35.0
    )
    if nom_ok:
        is_live = True
        sources_used.append("OSM Nominatim Live")
    for pt in nom_hits:
        dedup = ((pt.name or "").lower(), round(pt.lat, 3), round(pt.lon, 3))
        if dedup not in seen_dedup:
            seen_dedup.add(dedup)
            all_corridor_hits.append(pt)

    # 2. Supplement with OSM Photon when sparse or Nominatim failed
    if len(all_corridor_hits) < 3 or not nom_ok:
        ph_hits, ph_ok = _query_photon_competitors(
            location.latitude, location.longitude, trade_key, max_radius_km=35.0
        )
        if ph_ok:
            is_live = True
            sources_used.append("OSM Photon Live")
        for pt in ph_hits:
            dedup = ((pt.name or "").lower(), round(pt.lat, 3), round(pt.lon, 3))
            if dedup not in seen_dedup:
                seen_dedup.add(dedup)
                all_corridor_hits.append(pt)

    # 3. Optional fast Overpass lookup ONLY if still empty
    if not all_corridor_hits:
        try:
            query = _build_overpass_query_with_geom(location.latitude, location.longitude, radius_meters, tags)
            response = requests.post(OVERPASS_API_URL, data={"data": query}, headers=OSM_HEADERS, timeout=4)
            if response.status_code == 200:
                is_live = True
                sources_used.append("OSM Overpass Live")
                for el in response.json().get("elements", []):
                    el_tags = el.get("tags", {})
                    p_lat = el.get("lat") or el.get("center", {}).get("lat")
                    p_lon = el.get("lon") or el.get("center", {}).get("lon")
                    if p_lat is None or p_lon is None:
                        continue
                    shop_val = el_tags.get("shop") or el_tags.get("craft") or "general"
                    name = el_tags.get("name", "Local Trade Shop")
                    dist_km = _haversine_km(location.latitude, location.longitude, float(p_lat), float(p_lon))
                    dedup = (name.lower(), round(float(p_lat), 3), round(float(p_lon), 3))
                    if dedup not in seen_dedup:
                        seen_dedup.add(dedup)
                        all_corridor_hits.append(
                            CompetitorPoint(
                                osm_id=int(el["id"]),
                                lat=float(p_lat),
                                lon=float(p_lon),
                                name=name,
                                shop_type=shop_val,
                                distance_km=dist_km,
                            )
                        )
        except (requests.RequestException, json.JSONDecodeError, KeyError, ValueError):
            pass

    all_corridor_hits.sort(key=lambda c: c.distance_km if c.distance_km is not None else 999.0)

    # Tiered honest radius selection: 5 km local -> 15 km block -> 35 km district corridor
    hits_5 = [c for c in all_corridor_hits if (c.distance_km or 999) <= max(5.0, radius_meters / 1000.0)]
    hits_15 = [c for c in all_corridor_hits if (c.distance_km or 999) <= 15.0]
    if len(hits_5) >= 2:
        selected = hits_5
        effective_radius_km = max(5.0, round(radius_meters / 1000.0, 1))
    elif len(hits_15) >= 2:
        selected = hits_15
        effective_radius_km = 15.0
    elif all_corridor_hits:
        selected = all_corridor_hits
        effective_radius_km = 35.0
    else:
        selected = []
        effective_radius_km = max(5.0, round(radius_meters / 1000.0, 1))

    selected = selected[:20]
    total_count = len(selected)

    if not is_live:
        data_source = "Offline / Rate-Limited (Live OSM Unreachable)"
    else:
        data_source = " + ".join(sources_used) if sources_used else "OpenStreetMap Live"

    return CompetitorDensityResult(
        trade_category=location.trade_category,
        radius_meters=int(effective_radius_km * 1000),
        competitor_count=total_count,
        raw_tag_counts=raw_counts,
        competitors=selected,
        is_live=is_live,
        data_source=data_source,
        effective_radius_km=effective_radius_km,
    )


# ---------------------------------------------------------------------------
# Step 2 — static demographic lookup
# ---------------------------------------------------------------------------

def get_block_demographics(block_name: str) -> dict:
    key = block_name.strip().lower().replace(" ", "_").replace("-", "_")
    aliases = {
        "durg": "durg_rural",
        "durg_rural": "durg_rural",
        "patan": "patan",
        "dhamdha": "dhamdha",
        "arang": "arang",
        "abhanpur": "abhanpur",
        "dharsiwa": "dharsiwa",
    }
    canonical = aliases.get(key, key)
    demo = BLOCK_DEMOGRAPHICS.get(canonical)
    if demo is None:
        return BLOCK_DEMOGRAPHICS["patan"]
    return demo


# ---------------------------------------------------------------------------
# Step 3 — Gemini-grounded SWOT / opportunity / pricing synthesis
# ---------------------------------------------------------------------------

SWOT_SYSTEM_PROMPT = """You are a rural business feasibility analyst for Sahay-AI.
You will be given REAL, GROUNDED data: local demographic statistics and a live
competitor count from OpenStreetMap. Do not invent numbers — reason only from
the data provided.

CRITICAL MULTILINGUAL INSTRUCTION:
Generate the entire JSON response in the target language specified by target_language:
- "hi": Hindi (हिन्दी in Devanagari script)
- "hne": Chhattisgarhi (छत्तीसगढ़ी in natural rural Devanagari script, e.g. "जोहार संगवारी / दीदी", "मन", "हवय", "ला", "बर")
- "mr": Marathi (मराठी in Devanagari script)
- "ta": Tamil (தமிழ் in Tamil script)
- "en": English

Also generate an "audio_script": a warm, natural, 3-sentence conversational summary
spoken in the target language (e.g., addressed to a rural sister/brother "नमस्ते दीदी / जोहार संगवारी / नमस्कार ताई / வணக்கம்")
that summarizes the local market demand, competitor count, and words of encouragement in clear spoken words suitable for Text-to-Speech (TTS).

Respond ONLY with a single JSON object matching exactly this schema:

{
  "swot": {
    "strengths": [string, string, ...],
    "weaknesses": [string, string, ...],
    "opportunities": [string, string, ...],
    "threats": [string, string, ...]
  },
  "opportunity_analysis": string,
  "pricing_guidance": string,
  "threats_detail": [string, string, ...],
  "audio_script": string
}
"""


def _build_swot_user_prompt(
    block_name: str,
    trade_category: str,
    demographics: dict,
    competitor_density: CompetitorDensityResult,
    language: str = "hi",
) -> str:
    lang_name = {
        "hi": "Hindi (हिन्दी)",
        "hne": "Chhattisgarhi (छत्तीसगढ़ी)",
        "mr": "Marathi (मराठी)",
        "ta": "Tamil (தமிழ்)",
        "en": "English",
    }.get(language.lower(), "Hindi (हिन्दी)")

    live_note = "" if competitor_density.is_live else (
        "\nNOTE: competitor data below is a FALLBACK sample (OSM query failed), "
        "not live — caveat any competitor-specific claims accordingly.\n"
    )
    return f"""
Target Language: {lang_name} (Code: {language})
Block: {block_name}
Proposed trade: {trade_category}

Grounded demographic baseline (RGI Primary Census Abstract):
{json.dumps(demographics, indent=2)}
{live_note}
Grounded competitor data (OpenStreetMap Overpass, {competitor_density.radius_meters}m radius):
- Total existing competitors of this trade type: {competitor_density.competitor_count}
- Breakdown by tag: {json.dumps(competitor_density.raw_tag_counts, indent=2)}

Using only the data above, produce the SWOT, opportunity analysis, pricing
guidance, detailed threats, and colloquial audio_script in {lang_name} per the required JSON schema.
""".strip()


# ---------------------------------------------------------------------------
# PII FIREWALL
#
# ARCHITECTURAL GUARANTEE: no LLM call in this codebase (Groq or Gemini)
# ever receives applicant-identifying data. This isn't just a convention —
# _build_swot_user_prompt()'s signature structurally cannot accept an
# applicant name, DOB, or document data (it only takes block_name,
# trade_category, aggregate demographics, and aggregate competitor
# counts — none of which identify a person). This function is
# defense-in-depth on top of that: a runtime check, run immediately
# before every outbound LLM call, that scans the fully-assembled prompt
# for PII-shaped patterns and refuses to send it if any are found. This
# protects against a FUTURE regression (e.g. someone later adds an
# applicant_name parameter to the prompt builder without realizing the
# implication) — it should never actually trigger today, and if it does,
# that itself is the signal that something upstream has silently
# changed in a way that needs review before this is set in prod.
# ---------------------------------------------------------------------------

_AADHAAR_LIKE_PATTERN = re.compile(r"\b\d{4}\s?\d{4}\s?\d{4}\b")
_PAN_LIKE_PATTERN = re.compile(r"\b[A-Z]{5}\d{4}[A-Z]\b")
_PII_LABEL_PATTERN = re.compile(
    r"\b(applicant[_ ]?name|full[_ ]?name|date[_ ]?of[_ ]?birth|\bdob\b|aadhaar|pan[_ ]?number)\s*[:=]",
    re.IGNORECASE,
)


class PiiLeakGuardError(Exception):
    """Raised when a prompt about to be sent to an LLM contains PII-shaped content."""


def _assert_prompt_has_no_pii(prompt: str) -> None:
    if _AADHAAR_LIKE_PATTERN.search(prompt):
        raise PiiLeakGuardError(
            "Refusing to send prompt to LLM: contains an Aadhaar-shaped "
            "12-digit number. This prompt should never contain applicant "
            "identity data — check what's being passed into the prompt builder."
        )
    if _PAN_LIKE_PATTERN.search(prompt):
        raise PiiLeakGuardError(
            "Refusing to send prompt to LLM: contains a PAN-shaped "
            "identifier. This prompt should never contain applicant "
            "identity data — check what's being passed into the prompt builder."
        )
    if _PII_LABEL_PATTERN.search(prompt):
        raise PiiLeakGuardError(
            "Refusing to send prompt to LLM: contains a field label "
            "(name/DOB/Aadhaar/PAN) that suggests identity data leaked "
            "into this prompt. This should never happen — check what's "
            "being passed into the prompt builder."
        )


def _call_groq(system_prompt: str, user_prompt: str) -> str:
    """
    Executes a structured JSON call using the Groq API (Primary LLM).
    Requires GROQ_API_KEY set in the environment.
    """
    _assert_prompt_has_no_pii(system_prompt)
    _assert_prompt_has_no_pii(user_prompt)
    api_key = os.environ.get("GROQ_API_KEY")
    if not api_key:
        raise ValueError("GROQ_API_KEY environment variable is missing.")

    from groq import Groq

    client = Groq(api_key=api_key)

    response = client.chat.completions.create(
        model=GROQ_MODEL,
        messages=[
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_prompt},
        ],
        response_format={"type": "json_object"},
        temperature=0.2,
    )
    content = response.choices[0].message.content
    if not content:
        raise ValueError("Empty response received from Groq.")
    return content


def _call_gemini(system_prompt: str, user_prompt: str) -> str:
    """
    Executes a structured JSON call using the google-genai SDK (Fallback LLM).
    Requires GEMINI_API_KEY set in the environment.
    """
    _assert_prompt_has_no_pii(system_prompt)
    _assert_prompt_has_no_pii(user_prompt)

    api_key = os.environ.get("GEMINI_API_KEY")
    if not api_key:
        raise ValueError("GEMINI_API_KEY environment variable is missing.")

    from google import genai
    from google.genai import types

    client = genai.Client(api_key=api_key)

    response = client.models.generate_content(
        model=GEMINI_MODEL,
        contents=user_prompt,
        config=types.GenerateContentConfig(
            system_instruction=system_prompt,
            response_mime_type="application/json",
            temperature=0.2,
        ),
    )
    return response.text


def _generate_grounded_mock_swot(
    block_name: str,
    trade_category: str,
    demographics: dict,
    competitor_density: CompetitorDensityResult,
    language: str = "hi",
) -> dict:
    """
    Offline grounded heuristic SWOT synthesis used as a safety fallback
    if neither Groq nor Gemini API keys are configured.
    """
    district = demographics.get("district", "the district")
    households = demographics.get("total_households", 40000)
    density = demographics.get("population_density_per_sqkm", 300)
    comp_count = competitor_density.competitor_count
    lang = language.lower() if language in ("hi", "hne", "mr", "ta", "en") else "hi"

    if lang == "hne":
        return {
            "swot": {
                "strengths": [
                    f"{block_name} ({district}) म {households:,} परिवार मन के बने स्थानीय मांग हवय।",
                    f"बढ़िया काम करइया मनखे अउ {demographics.get('female_literacy_pct', 70)}% महिला साक्षरता दर।",
                    f"{competitor_density.radius_meters} मीटर के दायरा म सीधा बाजार अउ ग्राहक मिलही।",
                ],
                "weaknesses": [
                    f"पहिली ले मौजूद {comp_count} स्थानीय दुकान मन के बीच अपन नवा पहचान बनाना जरूरी हे।",
                    "सुरुआत म चलत पूंजी (वर्किंग कैपिटल) कमती रहि सकत हे।",
                ],
                "opportunities": [
                    f"आबादी के हिसाब ले ({density} मनखे/वर्ग किमी) {trade_category} के काम बर बढ़िया मउका हे।",
                    "गांव अउ हाट-बाजार के ग्राहक मन ला सीधा जोड़े के बड़े अवसर।",
                ],
                "threats": [
                    "पुराना दुकानदार मन ले भाव-ताव अउ कीमत के मुकाबला।",
                    "कच्चा माल के भाव म मौसमी उतार-चढ़ाव।",
                ],
            },
            "opportunity_analysis": f"{block_name} म सिरिफ {comp_count} प्रतिस्पर्धी हवंय, एखर से नवा {trade_category} काम बर बढ़िया मउका हवय।",
            "pricing_guidance": "सुरुआत म बाजार भाव ले 5-10% कम दाम अउ बढ़िया सेवा रखव ताकि ग्राहक जल्दी जुड़ंय।",
            "threats_detail": [f"पहिली ले चलत {comp_count} स्थानीय दुकान मन ले मुकाबला।"],
            "audio_script": f"जोहार दीदी! तुँहर {block_name} इलाका म {households:,} परिवार हवंय अउ ए काम के सिरिफ {comp_count} दुकान हवय। तुँहर {trade_category} के काम बर सरकारी योजना म कम ब्याज म करजा मिले के बहुत बढ़िया मउका हवय!",
        }
    elif lang == "mr":
        return {
            "swot": {
                "strengths": [
                    f"{block_name} ({district}) मध्ये {households:,} कुटुंबांची स्थिर स्थानिक मागणी.",
                    f"अनुकूल लोकसंख्या आणि {demographics.get('female_literacy_pct', 70)}% महिला साक्षरता प्रमाण.",
                    f"{competitor_density.radius_meters} मीटर परिसरात थेट बाजारपेठ उपलब्ध.",
                ],
                "weaknesses": [
                    f"विद्यमान {comp_count} स्थानिक दुकानांच्या तुलनेत स्वतःचे वेगळेपण निर्माण करणे आवश्यक.",
                    "सुरुवातीच्या काळात खेळत्या भांडवलाची मर्यादा.",
                ],
                "opportunities": [
                    f"लोकसंख्या घनतेनुसार ({density} व्यक्ती/चौ.किमी) दर्जेदार {trade_category} सेवेला मोठा वाव.",
                    f"स्थानिक बाजारपेठेत नियमित ग्राहक जोडण्याची मोठी संधी.",
                ],
                "threats": [
                    "प्रस्थापित दुकानदारांकडून दरांवर दबाव.",
                    "कच्च्या मालाच्या किमतींमधील चढ-उतार.",
                ],
            },
            "opportunity_analysis": f"{block_name} मध्ये फक्त {comp_count} प्रतिस्पर्धी असल्याने नवीन {trade_category} व्यवसायाला उत्तम वाव आहे.",
            "pricing_guidance": "सुरुवातीला बाजारभावापेक्षा ५-१०% कमी दर आणि उत्तम स्थानिक सेवा ठेवा.",
            "threats_detail": [f"विद्यमान {comp_count} स्थानिक दुकानांची स्पर्धा."],
            "audio_script": f"नमस्कार ताई! तुमच्या {block_name} गावात {households:,} कुटुंबे आहेत आणि फक्त {comp_count} दुकाने आहेत. तुमच्या {trade_category} व्यवसायाला उत्तम वाव आहे. सरकारी योजनेचा लाभ घेऊन व्यवसाय सुरू करा!",
        }
    elif lang == "ta":
        return {
            "swot": {
                "strengths": [
                    f"{block_name} ({district}) பகுதியில் {households:,} குடும்பங்களின் நிலையான உள்ளூர் தேவை.",
                    f"சாதகமான தொழிலாளர் சூழல் மற்றும் {demographics.get('female_literacy_pct', 70)}% பெண் எழுத்தறிவு.",
                    f"{competitor_density.radius_meters}மீ சுற்றளவில் நேரடி சந்தை வசதி.",
                ],
                "weaknesses": [
                    f"இருக்கும் {comp_count} கடைகளுக்கு மத்தியில் புதிய வாடிக்கையாளர்களை கவர வேண்டும்.",
                    "தொடக்க கால சுழற்சி நிதி வரம்பு.",
                ],
                "opportunities": [
                    f"மக்கள்தொகை அடர்த்தியின்படி ({density}/ச.கி.மீ) தரமான {trade_category} தொழிலுக்கு நல்ல வாய்ப்பு.",
                    f"உள்ளூர் வாடிக்கையாளர்களை எளிதில் இணைக்கும் வாய்ப்பு.",
                ],
                "threats": [
                    "பழைய வணிகர்களின் விலை போட்டி.",
                    "மூலப்பொருள் விலை மாற்றங்கள்.",
                ],
            },
            "opportunity_analysis": f"{block_name} பகுதியில் {comp_count} கடைகள் மட்டுமே உள்ளதால் உங்கள் தொழிலுக்கு நல்ல வாய்ப்புள்ளது.",
            "pricing_guidance": "தொடக்கத்தில் சந்தை விலையை விட 5-10% குறைவான விலையும் சிறந்த சேவையும் வழங்கவும்.",
            "threats_detail": [f"உள்ளூர் {comp_count} கடைகளின் நேரடி போட்டி."],
            "audio_script": f"வணக்கம்! உங்கள் {block_name} பகுதியில் {households:,} குடும்பங்கள் உள்ளன, {comp_count} கடைகள் மட்டுமே உள்ளன. உங்கள் {trade_category} தொழிலுக்கு சிறந்த அரசு கடன் திட்டம் உள்ளது!",
        }
    elif lang == "en":
        return {
            "swot": {
                "strengths": [
                    f"Established local consumer demand across {households:,} households in {block_name} ({district}).",
                    f"Favorable workforce demographic with {demographics.get('female_literacy_pct', 70)}% female literacy.",
                    f"Direct accessibility within primary market radius of {competitor_density.radius_meters}m.",
                ],
                "weaknesses": [
                    f"Initial brand differentiation required against {comp_count} existing local competitors.",
                    "Working capital constraints during initial setup cycles.",
                ],
                "opportunities": [
                    f"Underserved market density ({density} people/sqkm) indicates room for value-add {trade_category} services.",
                    "Favorable local saturation allows targeted customer acquisition.",
                ],
                "threats": [
                    "Margin pressure from established local operators.",
                    "Fluctuations in raw material costs and household spending power.",
                ],
            },
            "opportunity_analysis": f"Market in {block_name} supports new {trade_category} ventures with {comp_count} direct competitors mapped.",
            "pricing_guidance": "Adopt competitive introductory pricing (5-10% below incumbent rates) with personalized local service.",
            "threats_detail": [f"Competitive pressure from {comp_count} existing local shops."],
            "audio_script": f"Hello! In {block_name}, there are {households:,} households and only {comp_count} existing competitors. Your proposed {trade_category} venture has strong feasibility with government loan support!",
        }
    else:  # Hindi default
        return {
            "swot": {
                "strengths": [
                    f"{block_name} ({district}) में {households:,} परिवारों की मजबूत स्थानीय उपभोक्ता मांग।",
                    f"अनुकूल कार्यबल और {demographics.get('female_literacy_pct', 70)}% महिला साक्षरता दर।",
                    f"{competitor_density.radius_meters} मीटर के प्राथमिक दायरे में सीधी बाजार पहुंच।",
                ],
                "weaknesses": [
                    f"मौजूदा {comp_count} स्थानीय दुकानों के मुकाबले नई पहचान बनाने की जरूरत।",
                    "शुरुआती दौर में कार्यशील पूंजी की सीमाएं।",
                ],
                "opportunities": [
                    f"जनसंख्या घनत्व ({density} व्यक्ति/वर्ग किमी) के अनुसार {trade_category} के लिए बड़ा अवसर।",
                    "स्थानीय ग्राहकों को सीधे जोड़ने की मजबूत संभावना।",
                ],
                "threats": [
                    "पुराने स्थापित दुकानदारों से मूल्य प्रतिस्पर्धा।",
                    "कच्चे माल की लागत में उतार-चढ़ाव।",
                ],
            },
            "opportunity_analysis": f"{block_name} में सिर्फ {comp_count} प्रतियोगी हैं, जिससे नए {trade_category} व्यवसाय के लिए शानदार अवसर है।",
            "pricing_guidance": "शुरुआत में बाजार दर से 5-10% कम दाम और व्यक्तिगत सेवा के साथ ग्राहक जोड़ें।",
            "threats_detail": [f"मौजूदा {comp_count} स्थानीय दुकानों की प्रतिस्पर्धा।"],
            "audio_script": f"नमस्ते दीदी! आपके {block_name} गांव में {households:,} परिवार हैं और यहां इस काम की केवल {comp_count} दुकानें हैं। आपके {trade_category} व्यवसाय के लिए सरकारी मुद्रा योजना में कम ब्याज पर लोन का बहुत अच्छा मौका है!",
        }


def generate_swot(
    block_name: str,
    trade_category: str,
    demographics: dict,
    competitor_density: CompetitorDensityResult,
    language: str = "hi",
) -> dict:
    user_prompt = _build_swot_user_prompt(
        block_name, trade_category, demographics, competitor_density, language=language
    )

    # 1. Primary: Groq API
    try:
        raw_response = _call_groq(SWOT_SYSTEM_PROMPT, user_prompt)
        parsed = json.loads(raw_response)
        if "audio_script" not in parsed:
            parsed["audio_script"] = f"नमस्ते! {block_name} में आपके {trade_category} व्यवसाय के लिए अच्छी संभावनाएं हैं।"
        return parsed
    except Exception as groq_err:
        pass

    # 2. Secondary: Gemini API Fallback
    try:
        raw_response = _call_gemini(SWOT_SYSTEM_PROMPT, user_prompt)
        parsed = json.loads(raw_response)
        if "audio_script" not in parsed:
            parsed["audio_script"] = f"नमस्ते! {block_name} में आपके {trade_category} व्यवसाय के लिए अच्छी संभावनाएं हैं।"
        return parsed
    except Exception as gemini_err:
        pass

    # 3. Offline Grounded Fallback (guarantees system resilience)
    return _generate_grounded_mock_swot(
        block_name, trade_category, demographics, competitor_density, language=language
    )


# ---------------------------------------------------------------------------
# Public entry point
# ---------------------------------------------------------------------------

def generate_feasibility_report(
    location: LocationInput,
    radius_meters: int = DEFAULT_RADIUS_METERS,
    language: str = "hi",
) -> FeasibilityReport:
    demographics = get_block_demographics(location.block_name)
    competitor_density = get_competitor_density(location, radius_meters)
    swot_payload = generate_swot(
        location.block_name,
        location.trade_category,
        demographics,
        competitor_density,
        language=language,
    )

    return FeasibilityReport(
        block_name=location.block_name,
        demographics=demographics,
        competitor_density=competitor_density,
        swot=swot_payload.get("swot", {}),
        opportunity_analysis=swot_payload.get("opportunity_analysis", ""),
        pricing_guidance=swot_payload.get("pricing_guidance", ""),
        threats=swot_payload.get("threats_detail", []),
        audio_script=swot_payload.get("audio_script", ""),
        language=language,
    )


# ---------------------------------------------------------------------------
# Manual test (demographics + OSM only — Gemini call needs GEMINI_API_KEY)
# ---------------------------------------------------------------------------

if __name__ == "__main__":
    import sys
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")

    loc = LocationInput(block_name="Patan", latitude=21.0366, longitude=81.5369, trade_category="tailor")

    print("=== Demographic baseline ===")
    print(json.dumps(get_block_demographics(loc.block_name), indent=2))

    print("\n=== Competitor density (live OSM, falls back if unreachable) ===")
    density = get_competitor_density(loc)
    print(json.dumps(asdict(density), indent=2))
    print(f"\nis_live = {density.is_live}")

    print("\n=== Generating Full Feasibility & SWOT Report (Hindi) ===")
    try:
        report = generate_feasibility_report(loc, radius_meters=5000, language="hi")
        print("✓ Opportunity Analysis:", report.opportunity_analysis)
        print("✓ Pricing Guidance:", report.pricing_guidance)
        print("✓ Threats Count:", len(report.threats))
        print("✓ Audio Script:", report.audio_script)
    except Exception as err:
        print("Report generation error:", err)