"""
Database Models - SQLAlchemy
Desteklenen DB: PostgreSQL (production) / SQLite (local test)
pip install sqlalchemy psycopg2-binary
"""

from sqlalchemy import (
    create_engine, Column, String, Float, Integer,
    DateTime, ForeignKey, Text, UniqueConstraint
)
from sqlalchemy.orm import declarative_base, relationship, Session
from datetime import datetime
import os

Base = declarative_base()

DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///hype_adpilot.db")
engine = create_engine(DATABASE_URL, echo=False)


# ─── Müşteri (Client) ────────────────────────────────────────────────────────

class Client(Base):
    __tablename__ = "clients"

    id = Column(String, primary_key=True)          # slug: "marka-xyz"
    name = Column(String, nullable=False)
    industry = Column(String)
    currency = Column(String, default="TRY")
    created_at = Column(DateTime, default=datetime.utcnow)

    accounts = relationship("AdAccount", back_populates="client")
    campaigns = relationship("CampaignPerformance", back_populates="client")


# ─── Reklam Hesabı ───────────────────────────────────────────────────────────

class AdAccount(Base):
    __tablename__ = "ad_accounts"

    id = Column(String, primary_key=True)          # platform account id
    client_id = Column(String, ForeignKey("clients.id"), nullable=False)
    platform = Column(String, nullable=False)      # google_ads | meta | tiktok | dv360
    account_name = Column(String)
    is_active = Column(Integer, default=1)

    client = relationship("Client", back_populates="accounts")


# ─── Kampanya Performansı (günlük) ──────────────────────────────────────────

class CampaignPerformance(Base):
    __tablename__ = "campaign_performance"

    id = Column(Integer, primary_key=True, autoincrement=True)
    client_id = Column(String, ForeignKey("clients.id"), nullable=False)
    platform = Column(String, nullable=False)
    account_id = Column(String, nullable=False)
    date = Column(String, nullable=False)          # YYYY-MM-DD
    campaign_id = Column(String, nullable=False)
    campaign_name = Column(String)
    status = Column(String)

    # Core metrics
    impressions = Column(Integer, default=0)
    clicks = Column(Integer, default=0)
    spend = Column(Float, default=0.0)
    conversions = Column(Float, default=0.0)
    conversion_value = Column(Float, default=0.0)

    # Calculated KPIs
    ctr = Column(Float, default=0.0)
    cpc = Column(Float, default=0.0)
    cpa = Column(Float, default=0.0)
    roas = Column(Float, default=0.0)

    fetched_at = Column(DateTime, default=datetime.utcnow)

    client = relationship("Client", back_populates="campaigns")

    __table_args__ = (
        UniqueConstraint("platform", "account_id", "campaign_id", "date",
                         name="uq_campaign_day"),
    )


# ─── AI Insight Geçmişi ──────────────────────────────────────────────────────

class InsightLog(Base):
    __tablename__ = "insight_logs"

    id = Column(Integer, primary_key=True, autoincrement=True)
    client_id = Column(String, ForeignKey("clients.id"), nullable=False)
    period_from = Column(String)
    period_to = Column(String)
    insight_text = Column(Text)
    model = Column(String, default="claude-sonnet-4-20250514")
    created_at = Column(DateTime, default=datetime.utcnow)


# ─── Anomali Logları ─────────────────────────────────────────────────────────

class AnomalyLog(Base):
    __tablename__ = "anomaly_logs"

    id = Column(Integer, primary_key=True, autoincrement=True)
    client_id = Column(String, ForeignKey("clients.id"), nullable=False)
    platform = Column(String)
    campaign_id = Column(String)
    campaign_name = Column(String)
    anomaly_type = Column(String)   # spend_spike | cpa_spike | ctr_drop | zero_impression
    metric = Column(String)
    current_value = Column(Float)
    baseline_value = Column(Float)
    change_pct = Column(Float)
    severity = Column(String)       # low | medium | high | critical
    detected_at = Column(DateTime, default=datetime.utcnow)
    resolved = Column(Integer, default=0)


# ─── Setup ───────────────────────────────────────────────────────────────────

def init_db():
    """Tabloları oluşturur. İlk çalıştırmada bir kez çağır."""
    Base.metadata.create_all(engine)
    print("✅ Hype-Adpilot DB başlatıldı.")


def get_session() -> Session:
    return Session(engine)


if __name__ == "__main__":
    init_db()
