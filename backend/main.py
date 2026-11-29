"""
main.py
Sahay-AI FastAPI entrypoint. Wires the scheme-matching and
advisory routers together, both ultimately calling into the
three engines in engine/.

Run locally with: uvicorn main:app --reload --port 8000
Requires environment variables: GEMINI_API_KEY (Engine 1), DATABASE_URL
(Engine 3's real path — optional, falls back to in-memory routing).
"""

import sys
import os
from dotenv import load_dotenv
from fastapi import FastAPI, Response
from fastapi.responses import RedirectResponse
from fastapi.middleware.cors import CORSMiddleware

# Ensure both backend and project root directory are in sys.path
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
PROJECT_ROOT = os.path.dirname(BASE_DIR)
for p in (BASE_DIR, PROJECT_ROOT):
    if p not in sys.path:
        sys.path.insert(0, p)

# Load environment variables from .env
load_dotenv()

from routers import schemes, advisory, voice, dossiers

app = FastAPI(
    title="Sahay-AI API",
    description="AI-powered business advisory and credit navigation for rural entrepreneurs.",
    version="0.1.0",
)

# Development configuration; tighten allow_origins to the deployed
# frontend URL(s) before this goes anywhere near production.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(schemes.router)
app.include_router(advisory.router)
app.include_router(voice.router)
app.include_router(dossiers.router)


@app.get("/")
def root():
    return {
        "message": "Welcome to Sahay-AI API",
        "version": "0.1.0",
        "docs_url": "/docs",
        "health_url": "/health",
        "endpoints": {
            "scheme_matching": "/api/schemes/match",
            "emi_calculation": "/api/schemes/match/{scheme_code}/emi",
            "digilocker_auth": "/api/schemes/digilocker/authorize",
            "document_readiness": "/api/schemes/document-readiness",
            "feasibility_advisory": "/api/advisory/feasibility",
            "full_advisory_report": "/api/advisory/full-report",
            "voice_tts": "/api/voice/tts",
            "voice_status": "/api/voice/status",
        }
    }


@app.get("/doc", include_in_schema=False)
def doc_redirect():
    return RedirectResponse(url="/docs")


@app.get("/favicon.ico", include_in_schema=False)
def favicon():
    return Response(status_code=204)


@app.get("/health")
def health_check():
    return {"status": "ok"}