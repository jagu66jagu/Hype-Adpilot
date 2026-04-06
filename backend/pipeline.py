"""
ETL Pipeline
Platform'lardan veri çeker, normalize eder, DB'ye yazar.
Scheduler (APScheduler) ile otomatik çalışır.
"""

import os
import logging
from datetime import datetime, timedelta
from sqlalchemy.dialects.sqlite import insert as sqlite_insert
from sqlalchemy.dialects.postgresql import insert as pg_insert

from models import get_session, CampaignPerformance, AdAccount, Client, init_db
from connectors import google_ads, meta, tiktok

logger = logging.getLogger(__name__)
logging.basicConfig(level=logging.INFO)


# ─── Upsert Helper ───────────────────────────────────────────────────────────

def upsert_campaigns(session, rows: list[dict]):
    """Duplicate önleme: aynı (platform, account, campaign, date) varsa güncelle."""
    if not rows:
        return

    db_url = os.getenv("DATABASE_URL", "sqlite:///hype_adpilot.db")
    is_postgres = db_url.startswith("postgresql")

    for row in rows:
        if is_postgres:
            stmt = pg_insert(CampaignPerformance).values(**row)
            stmt = stmt.on_conflict_do_update(
                constraint="uq_campaign_day",
                set_={k: v for k, v in row.items() if k not in
                      ("platform", "account_id", "campaign_id", "date")}
            )
        else:
            stmt = sqlite_insert(CampaignPerformance).values(**row)
            stmt = stmt.on_conflict_do_nothing()

        session.execute(stmt)

    session.commit()


# ─── Per-Platform Sync ───────────────────────────────────────────────────────

def sync_google_ads(client_id: str, account: AdAccount, date_from: str, date_to: str):
    creds = {
        "developer_token": os.getenv("GOOGLE_ADS_DEVELOPER_TOKEN"),
        "client_id": os.getenv("GOOGLE_ADS_CLIENT_ID"),
        "client_secret": os.getenv("GOOGLE_ADS_CLIENT_SECRET"),
        "refresh_token": os.getenv(f"GOOGLE_ADS_REFRESH_TOKEN_{account.id}"),
        "use_proto_plus": True,
    }
    gads_client = google_ads.get_client(creds)
    rows = google_ads.fetch_campaign_performance(
        gads_client, account.id, date_from, date_to
    )
    for row in rows:
        row["client_id"] = client_id
    return rows


def sync_meta(client_id: str, account: AdAccount, date_from: str, date_to: str):
    meta.get_client(
        access_token=os.getenv(f"META_ACCESS_TOKEN_{account.id}"),
        app_id=os.getenv("META_APP_ID"),
        app_secret=os.getenv("META_APP_SECRET"),
    )
    rows = meta.fetch_campaign_performance(account.id, date_from, date_to)
    for row in rows:
        row["client_id"] = client_id
    return rows


def sync_tiktok(client_id: str, account: AdAccount, date_from: str, date_to: str):
    rows = tiktok.fetch_campaign_performance(
        access_token=os.getenv(f"TIKTOK_ACCESS_TOKEN_{account.id}"),
        advertiser_id=account.id,
        date_from=date_from,
        date_to=date_to,
    )
    for row in rows:
        row["client_id"] = client_id
    return rows


# ─── Ana Sync Fonksiyonu ─────────────────────────────────────────────────────

def run_sync(days_back: int = 3):
    """
    Tüm aktif hesapları sync eder.
    days_back=3: Son 3 günü yenile (geç gelen conversion'lar için)
    """
    date_to = datetime.now().strftime("%Y-%m-%d")
    date_from = (datetime.now() - timedelta(days=days_back)).strftime("%Y-%m-%d")

    session = get_session()
    accounts = session.query(AdAccount).filter_by(is_active=1).all()

    logger.info(f"🚀 Sync başladı | {len(accounts)} hesap | {date_from} → {date_to}")

    for account in accounts:
        try:
            logger.info(f"  ⏳ {account.platform} | {account.account_name} ({account.id})")

            if account.platform == "google_ads":
                rows = sync_google_ads(account.client_id, account, date_from, date_to)
            elif account.platform == "meta":
                rows = sync_meta(account.client_id, account, date_from, date_to)
            elif account.platform == "tiktok":
                rows = sync_tiktok(account.client_id, account, date_from, date_to)
            else:
                logger.warning(f"  ⚠️ Bilinmeyen platform: {account.platform}")
                continue

            upsert_campaigns(session, rows)
            logger.info(f"  ✅ {len(rows)} kayıt yazıldı")

        except Exception as e:
            logger.error(f"  ❌ Hata [{account.id}]: {e}")
            session.rollback()

    session.close()
    logger.info("✅ Sync tamamlandı.")


if __name__ == "__main__":
    init_db()
    run_sync(days_back=7)
