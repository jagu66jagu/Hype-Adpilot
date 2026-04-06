"""
TikTok Ads Connector
Gerekli: requests
pip install requests
TikTok Business API v1.3
"""

import requests
from datetime import datetime, timedelta
from typing import Optional
import logging

logger = logging.getLogger(__name__)

BASE_URL = "https://business-api.tiktok.com/open_api/v1.3"


def get_headers(access_token: str) -> dict:
    return {
        "Access-Token": access_token,
        "Content-Type": "application/json",
    }


def fetch_campaign_performance(
    access_token: str,
    advertiser_id: str,
    date_from: Optional[str] = None,
    date_to: Optional[str] = None,
) -> list[dict]:
    """
    TikTok kampanya performansı çeker.
    """
    if not date_from:
        date_from = (datetime.now() - timedelta(days=30)).strftime("%Y-%m-%d")
    if not date_to:
        date_to = datetime.now().strftime("%Y-%m-%d")

    url = f"{BASE_URL}/report/integrated/get/"

    payload = {
        "advertiser_id": advertiser_id,
        "report_type": "BASIC",
        "dimensions": ["campaign_id", "stat_time_day"],
        "metrics": [
            "campaign_name",
            "impressions",
            "clicks",
            "spend",
            "conversions",
            "conversion_rate",
            "ctr",
            "cpc",
            "cpa",
            "real_time_conversion",
        ],
        "data_level": "AUCTION_CAMPAIGN",
        "start_date": date_from,
        "end_date": date_to,
        "page_size": 200,
        "page": 1,
    }

    results = []
    page = 1

    while True:
        payload["page"] = page
        response = requests.post(url, json=payload, headers=get_headers(access_token))
        data = response.json()

        if data.get("code") != 0:
            logger.error(f"TikTok API hatası: {data.get('message')}")
            raise Exception(f"TikTok API Error: {data.get('message')}")

        rows = data.get("data", {}).get("list", [])
        if not rows:
            break

        for row in rows:
            dims = row.get("dimensions", {})
            metrics = row.get("metrics", {})
            spend = float(metrics.get("spend", 0))
            conversions = float(metrics.get("conversions", 0))

            results.append({
                "platform": "tiktok",
                "advertiser_id": advertiser_id,
                "date": dims.get("stat_time_day", "")[:10],
                "campaign_id": dims.get("campaign_id"),
                "campaign_name": metrics.get("campaign_name"),
                "impressions": int(metrics.get("impressions", 0)),
                "clicks": int(metrics.get("clicks", 0)),
                "spend": round(spend, 2),
                "conversions": conversions,
                "ctr": float(metrics.get("ctr", 0)),
                "cpc": float(metrics.get("cpc", 0)),
                "cpa": round(spend / conversions, 2) if conversions > 0 else 0,
            })

        total_pages = data.get("data", {}).get("page_info", {}).get("total_page", 1)
        if page >= total_pages:
            break
        page += 1

    return results
