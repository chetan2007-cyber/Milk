"""Mandya District (MANMUL) regional setup & real Open-Meteo weather importer.

Creates a dedicated Mandya organization (`MANDYA_MANMUL`) containing the 7 real
Mandya district taluk centres with real geographic coordinates and the Gejjalagere
Product Dairy plant, then fetches genuine observed + forecast weather from Open-Meteo.

Granular daily shift-level milk procurement records are NOT publicly published by
MANMUL/KMF, so this script never fabricates "real" milk volumes. Upload genuine
collection CSVs via `POST /api/v1/collections/import` or the Collection History UI.
"""
from __future__ import annotations

import argparse
import os
import sys
from pathlib import Path

BACKEND_DIR = Path(__file__).resolve().parent.parent / "backend"
sys.path.insert(0, str(BACKEND_DIR))

from sqlalchemy import delete, select

from app.core.config import get_settings
from app.database.session import SessionLocal
from app.models import (
    CollectionCentre,
    Organization,
    OrganizationSettings,
    ProcessingPlant,
    Role,
    User,
    VillageSociety,
)
from app.security.crypto import hash_password
from app.services.weather import sync_open_meteo_weather
from app.utils.common import local_today

MANDYA_TALUKS = [
    ("MDY-MANDYA", "Mandya Taluk Chilling Centre", "Mandya", 12.5218, 76.8951, 180000),
    ("MDY-MADDUR", "Maddur Taluk Chilling Centre", "Maddur", 12.5842, 77.0439, 165000),
    ("MDY-MALAVALLI", "Malavalli Taluk Chilling Centre", "Malavalli", 12.3879, 77.0583, 140000),
    ("MDY-SRIRANGAPATNA", "Srirangapatna Taluk Chilling Centre", "Srirangapatna", 12.4181, 76.6947, 130000),
    ("MDY-PANDAVAPURA", "Pandavapura Taluk Chilling Centre", "Pandavapura", 12.4951, 76.6687, 135000),
    ("MDY-KRPETE", "K.R. Pete Taluk Chilling Centre", "Krishnarajapete", 12.6606, 76.4894, 150000),
    ("MDY-NAGAMANGALA", "Nagamangala Taluk Chilling Centre", "Nagamangala", 12.8209, 76.7544, 130000),
]


def seed_mandya(reset: bool = False) -> None:
    settings = get_settings()
    if settings.ENVIRONMENT == "production":
        raise SystemExit("Refusing to run Mandya reference setup in ENVIRONMENT=production.")

    admin_pw = os.environ.get("MANDYA_ADMIN_PASSWORD", "MandyaAdmin!2026")
    with SessionLocal() as db:
        existing = db.scalar(select(Organization).where(Organization.code == "MANDYA_MANMUL"))
        if existing:
            if not reset:
                print("MANDYA_MANMUL already exists. Pass --reset to recreate.")
                return
            db.execute(delete(Organization).where(Organization.id == existing.id))
            db.commit()

        org = Organization(
            name="Mandya District Cooperative Milk Union (MANMUL Profile)",
            code="MANDYA_MANMUL",
            contact_email="admin@mandya.milkcast.org",
            address="Gejjalagere, Maddur Taluk, Mandya District, Karnataka 571428",
            is_demo=True,
        )
        db.add(org)
        db.flush()

        db.add(
            OrganizationSettings(
                organization_id=org.id,
                timezone="Asia/Kolkata",
                date_format="DD-MM-YYYY",
                default_forecast_method="SEASONAL_MULTI_FACTOR",
                standard_tanker_capacity_l=10000.0,
                default_daily_commitment_l=350000.0,
            )
        )

        plant = ProcessingPlant(
            organization_id=org.id,
            plant_code="PLANT-GEJJALAGERE",
            name="Gejjalagere Product Dairy (Mandya)",
            location="Gejjalagere, NH-275",
            district="Mandya",
            daily_processing_capacity_l=1000000.0,
            chilling_capacity_l=1100000.0,
            notes="Real MANMUL dairy location; capacity & collections require operational CSV/ERP inputs.",
        )
        db.add(plant)
        db.flush()

        admin_user = User(
            organization_id=org.id,
            name="Mandya Union Admin",
            email="admin@mandya.milkcast.org",
            password_hash=hash_password(admin_pw),
            role=Role.ADMIN.value,
            is_active=True,
            must_change_password=False,
        )
        db.add(admin_user)

        centres = []
        for idx, (code, name, taluk, lat, lon, cap_l) in enumerate(MANDYA_TALUKS, start=1):
            soc = VillageSociety(
                organization_id=org.id,
                society_code=f"SOC-{taluk.upper()[:6]}-{idx:02d}",
                name=f"{taluk} Taluk Dairy Societies Cluster",
                village=taluk,
                taluk=taluk,
                district="Mandya",
                daily_limit_l=cap_l,
            )
            db.add(soc)
            db.flush()

            centre = CollectionCentre(
                organization_id=org.id,
                society_id=soc.id,
                processing_plant_id=plant.id,
                centre_code=code,
                name=name,
                location=f"{taluk} Taluk, Mandya",
                district="Mandya",
                state="Karnataka",
                installed_capacity_l=cap_l,
                daily_collection_limit_l=cap_l,
                latitude=lat,
                longitude=lon,
                is_active=True,
            )
            db.add(centre)
            db.flush()
            centres.append(centre)

        db.commit()

        weather_synced = 0
        today = local_today("Asia/Kolkata")
        for c in centres:
            res = sync_open_meteo_weather(
                db,
                organization_id=org.id,
                centre=c,
                latitude=c.latitude,
                longitude=c.longitude,
                today=today,
                days_forecast=7,
                monsoon_spike_mm=25.0,
                user_id=admin_user.id,
            )
            if res.get("status") == "OK":
                weather_synced += 1
        db.commit()

        print(f"Created MANDYA_MANMUL with {len(centres)} real Mandya taluk centres.")
        print(f"Open-Meteo real weather synced for {weather_synced}/{len(centres)} centres.")
        print(f"Admin login: admin@mandya.milkcast.org / {admin_pw}")
        print("Next: import your real MANMUL collection CSV via Collection History -> Import CSV.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Setup Mandya (MANMUL) regional profile + real weather")
    parser.add_argument("--reset", action="store_true", help="Recreate MANDYA_MANMUL organization")
    args = parser.parse_args()
    seed_mandya(reset=args.reset)
