"""
Hype-Adpilot Backend API
FastAPI ile Next.js frontend'e veri sağlar.

pip install fastapi uvicorn apscheduler python-dotenv
Çalıştır: uvicorn main:app --reload --port 8000
"""

from fastapi import FastAPI, HTTPException, BackgroundTasks, Query
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import func, text
from datetime import datetime, timedelta
from typing import Optional
import os
from dotenv import load_dotenv

load_dotenv()

from models import (
    get_session, init_db,
    Client, AdAccount, CampaignPerformance, InsightLog, AnomalyLog
)
from pipeline import run_sync
from apscheduler.schedulers.background import BackgroundScheduler

app = FastAPI(title="Hype-Adpilot API", version="1.0.0")

# CORS - Next.js'e izin ver
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        os.getenv("FRONTEND_URL", "http://localhost:3000"),
        "https://hype-adpilot.vercel.app",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ─── Scheduler ───────────────────────────────────────────────────────────────

scheduler = BackgroundScheduler()

@app.on_event("startup")
def startup():
    init_db()
    # Her sabah 06:00'da otomatik sync
    scheduler.add_job(run_sync, "cron", hour=6, minute=0, args=[3])
    scheduler.start()

@app.on_event("shutdown")
def shutdown():
    scheduler.shutdown()


# ─── Health ──────────────────────────────────────────────────────────────────

@app.get("/health")
def health():
    return {"status": "ok", "time": datetime.utcnow().isoformat()}


# ─── Clients ─────────────────────────────────────────────────────────────────

@app.get("/clients")
def list_clients():
    session = get_session()
    clients = session.query(Client).all()
    return [{"id": c.id, "name": c.name, "industry": c.industry, "currency": c.currency}
            for c in clients]


@app.get("/clients/{client_id}")
def get_client(client_id: str):
    session = get_session()
    client = session.query(Client).filter_by(id=client_id).first()
    if not client:
        raise HTTPException(404, "Müşteri bulunamadı")
    accounts = session.query(AdAccount).filter_by(client_id=client_id).all()
    return {
        "id": client.id,
        "name": client.name,
        "industry": client.industry,
        "currency": client.currency,
        "accounts": [{"id": a.id, "platform": a.platform, "name": a.account_name}
                     for a in accounts],
    }


# ─── Performance ─────────────────────────────────────────────────────────────

@app.get("/performance/{client_id}")
def get_performance(
    client_id: str,
    date_from: Optional[str] = Query(None),
    date_to: Optional[str] = Query(None),
    platform: Optional[str] = Query(None),
):
    """Kampanya bazlı performans verisi. Opsiyonel platform filtresi."""
    if not date_from:
        date_from = (datetime.now() - timedelta(days=30)).strftime("%Y-%m-%d")
    if not date_to:
        date_to = datetime.now().strftime("%Y-%m-%d")

    session = get_session()
    query = session.query(CampaignPerformance).filter(
        CampaignPerformance.client_id == client_id,
        CampaignPerformance.date >= date_from,
        CampaignPerformance.date <= date_to,
    )
    if platform:
        query = query.filter(CampaignPerformance.platform == platform)

    rows = query.order_by(CampaignPerformance.date.desc()).all()

    return [
        {
            "date": r.date,
            "platform": r.platform,
            "campaign_name": r.campaign_name,
            "impressions": r.impressions,
            "clicks": r.clicks,
            "spend": r.spend,
            "conversions": r.conversions,
            "ctr": r.ctr,
            "cpc": r.cpc,
            "cpa": r.cpa,
            "roas": r.roas,
        }
        for r in rows
    ]


@app.get("/summary/{client_id}")
def get_summary(
    client_id: str,
    date_from: Optional[str] = Query(None),
    date_to: Optional[str] = Query(None),
):
    """Platform bazlı özet KPI'lar (dashboard kartları için)"""
    if not date_from:
        date_from = (datetime.now() - timedelta(days=30)).strftime("%Y-%m-%d")
    if not date_to:
        date_to = datetime.now().strftime("%Y-%m-%d")

    session = get_session()
    rows = (
        session.query(
            CampaignPerformance.platform,
            func.sum(CampaignPerformance.impressions).label("impressions"),
            func.sum(CampaignPerformance.clicks).label("clicks"),
            func.sum(CampaignPerformance.spend).label("spend"),
            func.sum(CampaignPerformance.conversions).label("conversions"),
            func.sum(CampaignPerformance.conversion_value).label("conversion_value"),
        )
        .filter(
            CampaignPerformance.client_id == client_id,
            CampaignPerformance.date >= date_from,
            CampaignPerformance.date <= date_to,
        )
        .group_by(CampaignPerformance.platform)
        .all()
    )

    result = {}
    total = {"impressions": 0, "clicks": 0, "spend": 0, "conversions": 0}

    for r in rows:
        spend = float(r.spend or 0)
        conversions = float(r.conversions or 0)
        clicks = int(r.clicks or 0)
        impressions = int(r.impressions or 0)

        result[r.platform] = {
            "impressions": impressions,
            "clicks": clicks,
            "spend": round(spend, 2),
            "conversions": conversions,
            "conversion_value": round(float(r.conversion_value or 0), 2),
            "ctr": round(clicks / impressions * 100, 2) if impressions > 0 else 0,
            "cpc": round(spend / clicks, 2) if clicks > 0 else 0,
            "cpa": round(spend / conversions, 2) if conversions > 0 else 0,
            "roas": round(float(r.conversion_value or 0) / spend, 2) if spend > 0 else 0,
        }
        for k in total:
            total[k] += result[r.platform][k]

    return {"by_platform": result, "total": total}


# ─── Daily Trend ─────────────────────────────────────────────────────────────

@app.get("/trend/{client_id}")
def get_trend(
    client_id: str,
    metric: str = Query("spend"),
    date_from: Optional[str] = Query(None),
    date_to: Optional[str] = Query(None),
):
    """Günlük trend verisi — chart için"""
    if not date_from:
        date_from = (datetime.now() - timedelta(days=30)).strftime("%Y-%m-%d")
    if not date_to:
        date_to = datetime.now().strftime("%Y-%m-%d")

    allowed_metrics = ["spend", "clicks", "impressions", "conversions", "cpa", "roas"]
    if metric not in allowed_metrics:
        raise HTTPException(400, f"Geçerli metrikler: {allowed_metrics}")

    session = get_session()
    col = getattr(CampaignPerformance, metric)

    rows = (
        session.query(
            CampaignPerformance.date,
            CampaignPerformance.platform,
            func.sum(col).label("value"),
        )
        .filter(
            CampaignPerformance.client_id == client_id,
            CampaignPerformance.date >= date_from,
            CampaignPerformance.date <= date_to,
        )
        .group_by(CampaignPerformance.date, CampaignPerformance.platform)
        .order_by(CampaignPerformance.date)
        .all()
    )

    return [{"date": r.date, "platform": r.platform, "value": round(float(r.value or 0), 2)}
            for r in rows]


# ─── Anomalies ───────────────────────────────────────────────────────────────

@app.get("/anomalies/{client_id}")
def get_anomalies(client_id: str, resolved: bool = False):
    session = get_session()
    rows = (
        session.query(AnomalyLog)
        .filter_by(client_id=client_id, resolved=int(resolved))
        .order_by(AnomalyLog.detected_at.desc())
        .limit(50)
        .all()
    )
    return [
        {
            "id": r.id,
            "platform": r.platform,
            "campaign_name": r.campaign_name,
            "anomaly_type": r.anomaly_type,
            "metric": r.metric,
            "current_value": r.current_value,
            "baseline_value": r.baseline_value,
            "change_pct": r.change_pct,
            "severity": r.severity,
            "detected_at": r.detected_at.isoformat(),
        }
        for r in rows
    ]


# ─── Manual Sync Trigger ─────────────────────────────────────────────────────

@app.post("/sync")
def trigger_sync(background_tasks: BackgroundTasks, days_back: int = 3):
    """Frontend'den manuel sync tetikler."""
    background_tasks.add_task(run_sync, days_back)
    return {"message": f"Sync başlatıldı (son {days_back} gün)"}


# ─── Insights ────────────────────────────────────────────────────────────────

@app.get("/insights/{client_id}")
def get_insights(client_id: str, limit: int = 5):
    session = get_session()
    rows = (
        session.query(InsightLog)
        .filter_by(client_id=client_id)
        .order_by(InsightLog.created_at.desc())
        .limit(limit)
        .all()
    )
    return [
        {
            "id": r.id,
            "period_from": r.period_from,
            "period_to": r.period_to,
            "insight_text": r.insight_text,
            "created_at": r.created_at.isoformat(),
        }
        for r in rows
    ]
