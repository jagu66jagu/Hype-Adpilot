"""
Google Ads Connector
Gerekli: google-ads Python kütüphanesi
pip install google-ads
"""

from google.ads.googleads.client import GoogleAdsClient
from google.ads.googleads.errors import GoogleAdsException
from datetime import datetime, timedelta
from typing import Optional
import logging

logger = logging.getLogger(__name__)


def get_client(credentials: dict) -> GoogleAdsClient:
    """
    credentials dict örneği:
    {
        "developer_token": "...",
        "client_id": "...",
        "client_secret": "...",
        "refresh_token": "...",
        "login_customer_id": "1234567890"  # MCC hesabı varsa
    }
    """
    return GoogleAdsClient.load_from_dict(credentials)


def fetch_campaign_performance(
    client: GoogleAdsClient,
    customer_id: str,
    date_from: Optional[str] = None,
    date_to: Optional[str] = None,
) -> list[dict]:
    """
    Kampanya bazlı performans verisi çeker.
    Döner: normalize edilmiş dict listesi
    """
    if not date_from:
        date_from = (datetime.now() - timedelta(days=30)).strftime("%Y-%m-%d")
    if not date_to:
        date_to = datetime.now().strftime("%Y-%m-%d")

    ga_service = client.get_service("GoogleAdsService")

    query = f"""
        SELECT
            campaign.id,
            campaign.name,
            campaign.status,
            metrics.impressions,
            metrics.clicks,
            metrics.cost_micros,
            metrics.conversions,
            metrics.conversions_value,
            segments.date
        FROM campaign
        WHERE segments.date BETWEEN '{date_from}' AND '{date_to}'
          AND campaign.status != 'REMOVED'
        ORDER BY segments.date DESC
    """

    results = []
    try:
        response = ga_service.search_stream(customer_id=customer_id, query=query)
        for batch in response:
            for row in batch.results:
                results.append({
                    "platform": "google_ads",
                    "customer_id": customer_id,
                    "date": row.segments.date,
                    "campaign_id": str(row.campaign.id),
                    "campaign_name": row.campaign.name,
                    "status": row.campaign.status.name,
                    "impressions": row.metrics.impressions,
                    "clicks": row.metrics.clicks,
                    "spend": round(row.metrics.cost_micros / 1_000_000, 2),  # micros → TL/USD
                    "conversions": row.metrics.conversions,
                    "conversion_value": round(row.metrics.conversions_value, 2),
                    "ctr": round(row.metrics.clicks / row.metrics.impressions * 100, 2)
                    if row.metrics.impressions > 0 else 0,
                    "cpc": round(row.metrics.cost_micros / 1_000_000 / row.metrics.clicks, 2)
                    if row.metrics.clicks > 0 else 0,
                    "cpa": round(row.metrics.cost_micros / 1_000_000 / row.metrics.conversions, 2)
                    if row.metrics.conversions > 0 else 0,
                    "roas": round(row.metrics.conversions_value / (row.metrics.cost_micros / 1_000_000), 2)
                    if row.metrics.cost_micros > 0 else 0,
                })
    except GoogleAdsException as ex:
        logger.error(f"Google Ads API hatası [{customer_id}]: {ex}")
        raise

    return results


def fetch_ad_group_performance(
    client: GoogleAdsClient,
    customer_id: str,
    date_from: Optional[str] = None,
    date_to: Optional[str] = None,
) -> list[dict]:
    """Ad group bazlı performans — daha granüler analiz için"""
    if not date_from:
        date_from = (datetime.now() - timedelta(days=30)).strftime("%Y-%m-%d")
    if not date_to:
        date_to = datetime.now().strftime("%Y-%m-%d")

    ga_service = client.get_service("GoogleAdsService")

    query = f"""
        SELECT
            campaign.id,
            campaign.name,
            ad_group.id,
            ad_group.name,
            metrics.impressions,
            metrics.clicks,
            metrics.cost_micros,
            metrics.conversions,
            segments.date
        FROM ad_group
        WHERE segments.date BETWEEN '{date_from}' AND '{date_to}'
        ORDER BY metrics.cost_micros DESC
        LIMIT 1000
    """

    results = []
    response = ga_service.search_stream(customer_id=customer_id, query=query)
    for batch in response:
        for row in batch.results:
            results.append({
                "platform": "google_ads",
                "level": "ad_group",
                "customer_id": customer_id,
                "date": row.segments.date,
                "campaign_id": str(row.campaign.id),
                "campaign_name": row.campaign.name,
                "ad_group_id": str(row.ad_group.id),
                "ad_group_name": row.ad_group.name,
                "impressions": row.metrics.impressions,
                "clicks": row.metrics.clicks,
                "spend": round(row.metrics.cost_micros / 1_000_000, 2),
                "conversions": row.metrics.conversions,
            })

    return results
