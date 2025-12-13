from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Dict, Any, Optional
from datetime import datetime, timedelta
import random

router = APIRouter()

# Dashboard Models
class CampaignSummary(BaseModel):
    id: str
    name: str
    status: str
    budget: float
    spent: float
    influencers: int
    messages_sent: int
    responses: int
    collaborations: int
    reach: int
    engagement: int
    roi: float
    start_date: str
    performance: List[Dict[str, Any]] = []

class CollaborationSummary(BaseModel):
    id: str
    brand: str
    campaign: str
    status: str
    payment: float
    deliverables: List[str]
    deadline: str
    engagement_target: int
    current_engagement: int
    brand_rating: float
    performance: List[Dict[str, Any]] = []

class DashboardStats(BaseModel):
    active_campaigns: int
    total_reach: int
    total_collaborations: int
    avg_roi: float
    this_month_earnings: float
    total_earnings: float
    pending_payment: float

# Mock data
MOCK_CAMPAIGNS = [
    {
        "id": "1",
        "name": "EcoGlow Summer Launch",
        "status": "active",
        "budget": 25000,
        "spent": 18500,
        "influencers": 12,
        "messages_sent": 45,
        "responses": 28,
        "collaborations": 8,
        "reach": 890000,
        "engagement": 67000,
        "roi": 4.2,
        "start_date": "2024-01-15",
        "performance": [
            {"day": "Mon", "reach": 120000, "engagement": 8500},
            {"day": "Tue", "reach": 135000, "engagement": 9200},
            {"day": "Wed", "reach": 145000, "engagement": 10100},
            {"day": "Thu", "reach": 158000, "engagement": 11200},
            {"day": "Fri", "reach": 162000, "engagement": 12000}
        ]
    },
    {
        "id": "2",
        "name": "Fitness Gear Campaign",
        "status": "active",
        "budget": 15000,
        "spent": 12200,
        "influencers": 8,
        "messages_sent": 32,
        "responses": 19,
        "collaborations": 5,
        "reach": 450000,
        "engagement": 38000,
        "roi": 3.8,
        "start_date": "2024-01-20",
        "performance": [
            {"day": "Mon", "reach": 85000, "engagement": 6200},
            {"day": "Tue", "reach": 92000, "engagement": 6800},
            {"day": "Wed", "reach": 98000, "engagement": 7400},
            {"day": "Thu", "reach": 105000, "engagement": 8100},
            {"day": "Fri", "reach": 110000, "engagement": 8500}
        ]
    }
]

MOCK_COLLABORATIONS = [
    {
        "id": "1",
        "brand": "EcoGlow Skincare",
        "campaign": "Summer Launch",
        "status": "active",
        "payment": 2500,
        "deliverables": ["2 Posts", "1 Story", "1 Reel"],
        "deadline": "2024-02-15",
        "engagement_target": 50000,
        "current_engagement": 42000,
        "brand_rating": 4.8,
        "performance": [
            {"day": "Mon", "views": 12000, "likes": 850, "comments": 120},
            {"day": "Tue", "views": 15000, "likes": 1200, "comments": 180},
            {"day": "Wed", "views": 18000, "likes": 1400, "comments": 220},
            {"day": "Thu", "views": 22000, "likes": 1800, "comments": 280},
            {"day": "Fri", "views": 25000, "likes": 2100, "comments": 320}
        ]
    },
    {
        "id": "2",
        "brand": "FitGear Pro",
        "campaign": "Fitness Equipment",
        "status": "completed",
        "payment": 1800,
        "deliverables": ["3 Posts", "2 Stories"],
        "deadline": "2024-01-30",
        "engagement_target": 35000,
        "current_engagement": 38500,
        "brand_rating": 4.6
    }
]

@router.get("/api/dashboard/company/stats")
async def get_company_stats():
    """Get company dashboard statistics"""
    active_campaigns = len([c for c in MOCK_CAMPAIGNS if c["status"] == "active"])
    total_reach = sum(c["reach"] for c in MOCK_CAMPAIGNS)
    total_collaborations = sum(c["collaborations"] for c in MOCK_CAMPAIGNS)
    avg_roi = sum(c["roi"] for c in MOCK_CAMPAIGNS) / len(MOCK_CAMPAIGNS)
    
    return DashboardStats(
        active_campaigns=active_campaigns,
        total_reach=total_reach,
        total_collaborations=total_collaborations,
        avg_roi=round(avg_roi, 1),
        this_month_earnings=0,
        total_earnings=0,
        pending_payment=0
    )

@router.get("/api/dashboard/company/campaigns")
async def get_company_campaigns():
    """Get company campaigns"""
    return [CampaignSummary(**campaign) for campaign in MOCK_CAMPAIGNS]

@router.get("/api/dashboard/influencer/stats")
async def get_influencer_stats():
    """Get influencer dashboard statistics"""
    active_collabs = len([c for c in MOCK_COLLABORATIONS if c["status"] == "active"])
    this_month = sum(c["payment"] for c in MOCK_COLLABORATIONS if c["status"] == "completed")
    total_earnings = sum(c["payment"] for c in MOCK_COLLABORATIONS)
    pending = sum(c["payment"] for c in MOCK_COLLABORATIONS if c["status"] == "pending")
    
    return DashboardStats(
        active_campaigns=active_collabs,
        total_reach=0,
        total_collaborations=len(MOCK_COLLABORATIONS),
        avg_roi=0,
        this_month_earnings=this_month,
        total_earnings=total_earnings,
        pending_payment=pending
    )

@router.get("/api/dashboard/influencer/collaborations")
async def get_influencer_collaborations():
    """Get influencer collaborations"""
    return [CollaborationSummary(**collab) for collab in MOCK_COLLABORATIONS]

@router.get("/api/dashboard/compare/{campaign_ids}")
async def compare_campaigns(campaign_ids: str):
    """Compare multiple campaigns"""
    ids = campaign_ids.split(",")
    campaigns = [c for c in MOCK_CAMPAIGNS if c["id"] in ids]
    
    if not campaigns:
        raise HTTPException(status_code=404, detail="Campaigns not found")
    
    return {
        "campaigns": campaigns,
        "comparison": {
            "total_reach": sum(c["reach"] for c in campaigns),
            "total_spent": sum(c["spent"] for c in campaigns),
            "avg_roi": sum(c["roi"] for c in campaigns) / len(campaigns),
            "total_collaborations": sum(c["collaborations"] for c in campaigns)
        }
    }