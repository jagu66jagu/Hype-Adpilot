"""
Meta Ads (Facebook/Instagram) Connector
Gerekli: facebook-business SDK
pip install facebook-business
"""

from facebook_business.api import FacebookAdsApi
from facebook_business.adobjects.adaccount import AdAccount
from facebook_business.adobjects.adsinsights import AdsInsights
from datetime import datetime, timedelta
from typing import Optional
import logging

logger = logging.getLogger(__name__)


def get_client(access_token: str, app_id: str, app_secret: str) -> None:
    """Meta API client başlatır. Sonraki çağrılar otomatik bu session'ı kullanır."""
    FacebookAdsApi.init(app_id=app_id, app_secret=app_secret, access_token=access_token)


def fetch_campaign_performance(
    ad_account_id: str,
    date_from: Optional[str] = None,
    date_to: Optional[str] = None,
) -> list[dict]:
    """
    Meta kampanya performansı çeker.
    ad_account_id: "act_123456789" formatında
    """
    if not date_from:
        date_from = (datetime.now() - timedelta(days=30)).strftime("%Y-%m-%d")
    if not date_to:
        date_to = datetime.now().strftime("%Y-%m-%d")

    account = AdAccount(ad_account_id)

    fields = [
        AdsInsights.Field.campaign_id,
        AdsInsights.Field.campaign_name,
        AdsInsights.Field.impressions,
        AdsInsights.Field.clicks,
        AdsInsights.Field.spend,
        AdsInsights.Field.actions,           # conversions burada
        AdsInsights.Field.action_values,     # conversion value
        AdsInsights.Field.ctr,
        AdsInsights.Field.cpc,
        AdsInsights.Field.date_start,
    ]

    params = {
        "time_range": {"since": date_from, "until": date_to},
        "level": "campaign",
        "time_increment": 1,  # günlük breakdown
        "limit": 500,
    }

    insights = account.get_insights(fields=fields, params=params)

    results = []
    for row in insights:
        # Conversion sayısını actions içinden çek
        conversions = 0
        conversion_value = 0.0
        for action in row.get("actions", []):
            if action["action_type"] in ["purchase", "lead", "complete_registration"]:
                conversions += int(action.get("value", 0))
        for av in row.get("action_values", []):
            if av["action_type"] == "purchase":
                conversion_value += float(av.get("value", 0))

        spend = float(row.get("spend", 0))
        results.append({
            "platform": "meta",
            "account_id": ad_account_id,
            "date": row.get("date_start"),
            "campaign_id": row.get("campaign_id"),
            "campaign_name": row.get("campaign_name"),
            "impressions": int(row.get("impressions", 0)),
            "clicks": int(row.get("clicks", 0)),
            "spend": round(spend, 2),
            "conversions": conversions,
            "conversion_value": round(conversion_value, 2),
            "ctr": float(row.get("ctr", 0)),
            "cpc": float(row.get("cpc", 0)),
            "cpa": round(spend / conversions, 2) if conversions > 0 else 0,
            "roas": round(conversion_value / spend, 2) if spend > 0 else 0,
        })

    return results


def fetch_adset_performance(
    ad_account_id: str,
    date_from: Optional[str] = None,
    date_to: Optional[str] = None,
) -> list[dict]:
    """Ad set (hedefleme) bazlı performans"""
    if not date_from:
        date_from = (datetime.now() - timedelta(days=30)).strftime("%Y-%m-%d")
    if not date_to:
        date_to = datetime.now().strftime("%Y-%m-%d")

    account = AdAccount(ad_account_id)

    fields = [
        AdsInsights.Field.campaign_id,
        AdsInsights.Field.campaign_name,
        AdsInsights.Field.adset_id,
        AdsInsights.Field.adset_name,
        AdsInsights.Field.impressions,
        AdsInsights.Field.clicks,
        AdsInsights.Field.spend,
        AdsInsights.Field.actions,
        AdsInsights.Field.date_start,
    ]

    params = {
        "time_range": {"since": date_from, "until": date_to},
        "level": "adset",
        "time_increment": 1,
        "limit": 500,
    }

    insights = account.get_insights(fields=fields, params=params)

    results = []
    for row in insights:
        conversions = sum(
            int(a.get("value", 0))
            for a in row.get("actions", [])
            if a["action_type"] in ["purchase", "lead"]
        )
        results.append({
            "platform": "meta",
            "level": "adset",
            "account_id": ad_account_id,
            "date": row.get("date_start"),
            "campaign_id": row.get("campaign_id"),
            "campaign_name": row.get("campaign_name"),
            "adset_id": row.get("adset_id"),
            "adset_name": row.get("adset_name"),
            "impressions": int(row.get("impressions", 0)),
            "clicks": int(row.get("clicks", 0)),
            "spend": round(float(row.get("spend", 0)), 2),
            "conversions": conversions,
        })

    return results
