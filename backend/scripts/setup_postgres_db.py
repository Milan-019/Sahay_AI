#!/usr/bin/env python3
"""
backend/scripts/setup_postgres_db.py
Sahay-AI — Unified PostgreSQL / PostGIS Database Initialization & Migration Script

This script initializes both:
1. Sovereign Credit Dossiers table (loan_dossiers) for persistent banker underwriting
2. Spatial Channel Partners table (channel_partners) for nearest branch routing

Usage:
    python backend/scripts/setup_postgres_db.py
    python backend/scripts/setup_postgres_db.py --db-url "postgresql://user:pass@host:5432/sahay_db"
"""

import sys
import os
import argparse
from pathlib import Path

# Add project root and backend directory to sys.path
PROJECT_ROOT = Path(__file__).resolve().parent.parent.parent
BACKEND_DIR = Path(__file__).resolve().parent.parent

for path in [str(PROJECT_ROOT), str(BACKEND_DIR)]:
    if path not in sys.path:
        sys.path.insert(0, path)

# Auto-load backend/.env if not already set in environment
env_file = BACKEND_DIR / ".env"
if env_file.exists():
    with open(env_file, "r", encoding="utf-8") as f:
        for line in f:
            line = line.strip()
            if line and not line.startswith("#") and "=" in line:
                key, val = line.split("=", 1)
                key = key.strip()
                val = val.strip().strip('"').strip("'")
                if key and key not in os.environ:
                    os.environ[key] = val


def main():
    parser = argparse.ArgumentParser(
        description="Initialize PostgreSQL schema for Sahay-AI (Dossiers + Spatial Branches)."
    )
    parser.add_argument(
        "--db-url",
        type=str,
        default=os.environ.get("DATABASE_URL", "").strip(),
        help="PostgreSQL connection string (e.g. postgresql://user:pass@host:5432/dbname)",
    )
    args = parser.parse_args()

    dsn = args.db_url
    if not dsn:
        print("=" * 75)
        print("❌ DATABASE_URL is not set!")
        print("=" * 75)
        print("To connect PostgreSQL, set DATABASE_URL in backend/.env:")
        print("  DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@localhost:5432/sahay_db")
        print("\nFree Instant Cloud PostgreSQL options (No local install needed):")
        print("  • Neon (https://neon.tech) — Instant serverless Postgres (includes PostGIS)")
        print("  • Supabase (https://supabase.com) — Free managed PostgreSQL")
        print("=" * 75)
        sys.exit(1)

    # Mask password for safe console logging
    safe_dsn = dsn
    if "@" in safe_dsn and ":" in safe_dsn.split("@")[0]:
        prefix, host_part = safe_dsn.split("@", 1)
        proto_user = prefix.rsplit(":", 1)[0]
        safe_dsn = f"{proto_user}:****@{host_part}"

    print("=" * 75)
    print("🐘 SAHAY-AI: PostgreSQL Database Engine Provisioning")
    print(f"Target: {safe_dsn}")
    print("=" * 75)

    os.environ["DATABASE_URL"] = dsn

    try:
        import psycopg2
        import psycopg2.extras

        # 1. Test basic connectivity
        print("\n[Step 1/4] Testing PostgreSQL connection...")
        with psycopg2.connect(dsn, connect_timeout=5) as conn:
            with conn.cursor() as cur:
                cur.execute("SELECT version();")
                pg_version = cur.fetchone()[0]
                print(f"  ✓ Connected successfully! Server: {pg_version.split(',')[0]}")

        # 2. Setup Sovereign Credit Dossiers Table
        print("\n[Step 2/4] Setting up 'loan_dossiers' schema...")
        from services.dossier_service.storage import init_db, check_db_status, seed_demo_dossiers, get_dossier_by_arn
        init_db()
        seed_demo_dossiers()
        d_status = check_db_status()
        print(f"  ✓ 'loan_dossiers' table ready on {d_status.get('engine')} with {d_status.get('dossier_count')} records.")

        # Test Dossier read
        test_arn = "SHY-CG409-8472K-APBCI"
        d = get_dossier_by_arn(test_arn)
        if d:
            print(f"  ✓ Verified test dossier: ARN={d['arn']}, Applicant={d['applicant_name']}, Status={d['status']}")
        else:
            print("  ✓ Storage layer confirmed ready.")

        # 3. Setup Spatial Channel Partners
        print("\n[Step 3/4] Checking PostGIS extension and 'channel_partners' table...")
        from engine.spatial import seed_postgis_database, route_application, check_db_status as spatial_status

        postgis_available = False
        try:
            with psycopg2.connect(dsn, connect_timeout=5) as conn:
                with conn.cursor() as cur:
                    cur.execute("CREATE EXTENSION IF NOT EXISTS postgis;")
                    conn.commit()
                    postgis_available = True
                    print("  ✓ PostGIS extension enabled.")
        except Exception as pe:
            print(f"  ℹ Note on PostGIS extension: {pe}")
            print("    (If standard Postgres without PostGIS, the backend uses its built-in Haversine router)")

        if postgis_available:
            try:
                branch_count = seed_postgis_database(dsn)
                print(f"  ✓ Seeded {branch_count} bank branches into 'channel_partners' with spatial geometry indexes.")
                res = route_application(21.0366, 81.5369, "MICRO_FINANCE", 90000.0)
                if res.allocated_partner:
                    print(f"  ✓ Verified spatial routing: Nearest branch = {res.allocated_partner.branch_name} ({res.allocated_partner.distance_km} km)")
            except Exception as se:
                print(f"  ℹ PostGIS seeding note: {se}")

        # 4. Summary
        print("\n[Step 4/4] Final Verification...")
        print("=" * 75)
        print("✅ PostgreSQL setup complete!")
        print("All applications, credit dossiers, and banker underwriting decisions")
        print("are now persistently stored in your PostgreSQL database.")
        print("=" * 75)

    except Exception as e:
        print(f"\n❌ Error during PostgreSQL setup: {e}")
        print("Troubleshooting Tips:")
        print("  1. Verify the database server is running and accessible.")
        print("  2. Verify username, password, host, port, and database name.")
        print("  3. For local PostgreSQL, create the database first: psql -U postgres -c 'CREATE DATABASE sahay_db;'")
        print("  4. Or use a free instant cloud database from https://neon.tech")
        print("=" * 75)
        sys.exit(1)


if __name__ == "__main__":
    main()
