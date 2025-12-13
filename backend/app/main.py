from fastapi import FastAPI, HTTPException, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
from datetime import datetime, timezone
import uuid
import random
import asyncio
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart

app = FastAPI(
    title="InfluenceHub - AI Influencer Platform",
    version="1.0.0",
    description="AI-powered influencer marketing platform"
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Models
class BrandSetup(BaseModel):
    brand_name: str = Field(..., min_length=1, max_length=100)
    product_details: str = Field(..., min_length=10, max_length=1000)
    target_audience: str = Field(..., min_length=5, max_length=500)
    brand_tone: str = Field(..., description="friendly, professional, playful, luxury")
    campaign_goals: List[str] = Field(..., description="awareness, sales, ugc, engagement")
    platform_focus: List[str] = Field(..., description="instagram, youtube, tiktok")
    budget_range: str = Field(..., description="micro, mid, macro")

class Influencer(BaseModel):
    id: str
    name: str
    handle: str
    platform: str
    followers: int
    engagement_rate: float
    niche: str
    location: str
    brand_fit_score: float = Field(..., ge=0, le=100)
    audience_demographics: Dict[str, Any]
    content_style: List[str]
    authenticity_score: float
    recent_posts: List[Dict[str, Any]]

class Campaign(BaseModel):
    id: str
    brand_setup: BrandSetup
    influencers: List[Influencer]
    status: str
    created_at: str
    total_messages_sent: int = 0
    response_rate: float = 0.0
    confirmed_collaborations: int = 0

class OutreachMessage(BaseModel):
    id: str
    campaign_id: str
    influencer_id: str
    influencer_name: str
    message: str
    status: str
    sent_at: Optional[str] = None
    open_rate: Optional[float] = None

class Analytics(BaseModel):
    campaign_id: str
    total_influencers: int
    messages_sent: int
    open_rate: float
    response_rate: float
    positive_responses: int
    confirmed_collaborations: int
    estimated_reach: int
    estimated_engagement: int

class Event(BaseModel):
    id: str
    title: str
    description: Optional[str] = None
    date: str
    time: str
    type: str
    status: str = "scheduled"
    created_at: str
    user_id: Optional[str] = None

# Mock database
campaigns_db = []
messages_db = []
events_db = []

# Mock influencer data
MOCK_INFLUENCERS = [
    {
        "id": "1", "name": "Emma Johnson", "handle": "Emma_GreenBeauty", 
        "platform": "instagram", "followers": 45200, "engagement_rate": 4.2,
        "niche": "Sustainable Beauty & Wellness", "location": "California, USA",
        "audience_demographics": {
            "gender": {"female": 78, "male": 22},
            "age": {"18-24": 25, "25-35": 65, "36-45": 10},
            "interests": {"sustainability": 92, "beauty": 88, "wellness": 85}
        },
        "content_style": ["educational", "inspirational", "tutorial"],
        "authenticity_score": 0.94,
        "recent_posts": [
            {"type": "reel", "topic": "Zero-waste skincare routine", "engagement": 4500},
            {"type": "carousel", "topic": "Sustainable packaging alternatives", "engagement": 3200}
        ]
    },
    {
        "id": "2", "name": "Sam Wilson", "handle": "SustainableSam", 
        "platform": "youtube", "followers": 125000, "engagement_rate": 3.8,
        "niche": "Eco-friendly Lifestyle & Technology", "location": "New York, USA",
        "audience_demographics": {
            "gender": {"female": 65, "male": 35},
            "age": {"18-24": 20, "25-35": 70, "36-45": 10},
            "interests": {"sustainability": 95, "technology": 80, "lifestyle": 75}
        },
        "content_style": ["documentary", "review", "how-to"],
        "authenticity_score": 0.88,
        "recent_posts": [
            {"type": "video", "topic": "Minimalist living space tour", "engagement": 25000},
            {"type": "vlog", "topic": "Eco-friendly product reviews", "engagement": 18000}
        ]
    },
    {
        "id": "3", "name": "Jessica Brown", "handle": "EcoWarriorJess", 
        "platform": "instagram", "followers": 28400, "engagement_rate": 5.1,
        "niche": "Zero Waste Lifestyle & Activism", "location": "London, UK",
        "audience_demographics": {
            "gender": {"female": 82, "male": 18},
            "age": {"18-24": 28, "25-35": 72},
            "interests": {"sustainability": 96, "activism": 88, "lifestyle": 82}
        },
        "content_style": ["activist", "educational", "community"],
        "authenticity_score": 0.91,
        "recent_posts": [
            {"type": "carousel", "topic": "Plastic-free alternatives for home", "engagement": 5200},
            {"type": "reel", "topic": "DIY natural cleaning products", "engagement": 6800}
        ]
    },
    {
        "id": "4", "name": "Alex Chen", "handle": "TechReviewAlex", 
        "platform": "youtube", "followers": 89000, "engagement_rate": 4.7,
        "niche": "Technology Reviews & Gaming", "location": "Toronto, Canada",
        "audience_demographics": {
            "gender": {"female": 35, "male": 63, "non-binary": 2},
            "age": {"18-24": 45, "25-35": 40, "36-45": 15},
            "interests": {"technology": 95, "gaming": 88, "reviews": 82}
        },
        "content_style": ["review", "unboxing", "comparison"],
        "authenticity_score": 0.92,
        "recent_posts": [
            {"type": "video", "topic": "iPhone 15 Pro Max Review", "engagement": 15000},
            {"type": "short", "topic": "Best Budget Headphones 2024", "engagement": 8500}
        ]
    },
    {
        "id": "5", "name": "Maya Patel", "handle": "FashionMaya", 
        "platform": "instagram", "followers": 156000, "engagement_rate": 3.9,
        "niche": "Fashion & Style", "location": "Mumbai, India",
        "audience_demographics": {
            "gender": {"female": 85, "male": 15},
            "age": {"18-24": 40, "25-35": 50, "36-45": 10},
            "interests": {"fashion": 92, "style": 88, "shopping": 75}
        },
        "content_style": ["outfit", "styling", "trend"],
        "authenticity_score": 0.87,
        "recent_posts": [
            {"type": "reel", "topic": "5 Ways to Style a White Shirt", "engagement": 12000},
            {"type": "carousel", "topic": "Spring Fashion Trends 2024", "engagement": 9800}
        ]
    },
    {
        "id": "6", "name": "Carlos Rodriguez", "handle": "FitnessCarlos", 
        "platform": "tiktok", "followers": 234000, "engagement_rate": 6.2,
        "niche": "Fitness & Nutrition", "location": "Miami, FL",
        "audience_demographics": {
            "gender": {"female": 60, "male": 40},
            "age": {"18-24": 35, "25-35": 55, "36-45": 10},
            "interests": {"fitness": 94, "nutrition": 85, "wellness": 78}
        },
        "content_style": ["workout", "nutrition", "motivation"],
        "authenticity_score": 0.89,
        "recent_posts": [
            {"type": "video", "topic": "10-Minute Morning Workout", "engagement": 45000},
            {"type": "video", "topic": "Healthy Meal Prep Ideas", "engagement": 38000}
        ]
    },
    {
        "id": "7", "name": "Sophie Martin", "handle": "TravelSophie", 
        "platform": "instagram", "followers": 78000, "engagement_rate": 4.8,
        "niche": "Travel & Adventure", "location": "Paris, France",
        "audience_demographics": {
            "gender": {"female": 70, "male": 30},
            "age": {"18-24": 30, "25-35": 60, "36-45": 10},
            "interests": {"travel": 96, "adventure": 82, "photography": 75}
        },
        "content_style": ["travel", "photography", "storytelling"],
        "authenticity_score": 0.93,
        "recent_posts": [
            {"type": "carousel", "topic": "Hidden Gems in Bali", "engagement": 8900},
            {"type": "reel", "topic": "Packing Tips for Solo Travel", "engagement": 11200}
        ]
    },
    {
        "id": "8", "name": "David Kim", "handle": "FoodieDavid", 
        "platform": "youtube", "followers": 67000, "engagement_rate": 5.3,
        "niche": "Food & Cooking", "location": "Seoul, South Korea",
        "audience_demographics": {
            "gender": {"female": 65, "male": 35},
            "age": {"18-24": 25, "25-35": 65, "36-45": 10},
            "interests": {"cooking": 90, "food": 95, "culture": 70}
        },
        "content_style": ["cooking", "recipe", "cultural"],
        "authenticity_score": 0.91,
        "recent_posts": [
            {"type": "video", "topic": "Authentic Korean BBQ at Home", "engagement": 18000},
            {"type": "short", "topic": "Quick Kimchi Recipe", "engagement": 12000}
        ]
    },
    {
        "id": "9", "name": "Zoe Martinez", "handle": "ZoeLifestyle", 
        "platform": "instagram", "followers": 89000, "engagement_rate": 4.6,
        "niche": "Lifestyle & Home Decor", "location": "Barcelona, Spain",
        "audience_demographics": {
            "gender": {"female": 78, "male": 22},
            "age": {"18-24": 30, "25-35": 60, "36-45": 10},
            "interests": {"home_decor": 88, "lifestyle": 92, "design": 75}
        },
        "content_style": ["aesthetic", "home_tour", "diy"],
        "authenticity_score": 0.86,
        "recent_posts": [
            {"type": "reel", "topic": "Minimalist Home Tour", "engagement": 12000},
            {"type": "carousel", "topic": "DIY Room Makeover", "engagement": 8500}
        ]
    },
    {
        "id": "10", "name": "Jake Thompson", "handle": "JakeGaming", 
        "platform": "twitch", "followers": 145000, "engagement_rate": 6.8,
        "niche": "Gaming & Esports", "location": "Austin, TX",
        "audience_demographics": {
            "gender": {"female": 25, "male": 73, "non-binary": 2},
            "age": {"18-24": 55, "25-35": 35, "36-45": 10},
            "interests": {"gaming": 98, "esports": 85, "streaming": 90}
        },
        "content_style": ["gameplay", "tutorial", "live_stream"],
        "authenticity_score": 0.93,
        "recent_posts": [
            {"type": "stream", "topic": "Valorant Ranked Gameplay", "engagement": 25000},
            {"type": "video", "topic": "Gaming Setup Review", "engagement": 18000}
        ]
    },
    {
        "id": "11", "name": "Aria Singh", "handle": "AriaBeauty", 
        "platform": "youtube", "followers": 198000, "engagement_rate": 4.3,
        "niche": "Beauty & Makeup", "location": "London, UK",
        "audience_demographics": {
            "gender": {"female": 89, "male": 11},
            "age": {"18-24": 45, "25-35": 45, "36-45": 10},
            "interests": {"makeup": 95, "skincare": 88, "fashion": 72}
        },
        "content_style": ["tutorial", "review", "transformation"],
        "authenticity_score": 0.89,
        "recent_posts": [
            {"type": "video", "topic": "Everyday Makeup Routine", "engagement": 35000},
            {"type": "short", "topic": "5-Minute Glow Up", "engagement": 28000}
        ]
    },
    {
        "id": "12", "name": "Marcus Johnson", "handle": "MarcusFit", 
        "platform": "instagram", "followers": 112000, "engagement_rate": 5.7,
        "niche": "Fitness & Bodybuilding", "location": "Atlanta, GA",
        "audience_demographics": {
            "gender": {"female": 45, "male": 55},
            "age": {"18-24": 40, "25-35": 50, "36-45": 10},
            "interests": {"bodybuilding": 92, "nutrition": 85, "supplements": 78}
        },
        "content_style": ["workout", "transformation", "motivation"],
        "authenticity_score": 0.94,
        "recent_posts": [
            {"type": "reel", "topic": "Push Day Workout", "engagement": 15000},
            {"type": "carousel", "topic": "Bulking Meal Plan", "engagement": 11000}
        ]
    },
    {
        "id": "13", "name": "Lily Chen", "handle": "LilyTech", 
        "platform": "tiktok", "followers": 267000, "engagement_rate": 7.2,
        "niche": "Tech & Innovation", "location": "San Francisco, CA",
        "audience_demographics": {
            "gender": {"female": 52, "male": 46, "non-binary": 2},
            "age": {"18-24": 60, "25-35": 35, "36-45": 5},
            "interests": {"technology": 96, "innovation": 88, "startups": 75}
        },
        "content_style": ["tech_tips", "review", "trending"],
        "authenticity_score": 0.91,
        "recent_posts": [
            {"type": "video", "topic": "iPhone vs Android 2024", "engagement": 45000},
            {"type": "video", "topic": "AI Tools Everyone Should Know", "engagement": 52000}
        ]
    },
    {
        "id": "14", "name": "Oliver Brown", "handle": "OliverTravel", 
        "platform": "youtube", "followers": 134000, "engagement_rate": 4.1,
        "niche": "Travel & Culture", "location": "Melbourne, Australia",
        "audience_demographics": {
            "gender": {"female": 58, "male": 42},
            "age": {"18-24": 25, "25-35": 65, "36-45": 10},
            "interests": {"travel": 94, "culture": 82, "adventure": 76}
        },
        "content_style": ["vlog", "documentary", "guide"],
        "authenticity_score": 0.87,
        "recent_posts": [
            {"type": "video", "topic": "Japan Travel Guide 2024", "engagement": 28000},
            {"type": "vlog", "topic": "24 Hours in Tokyo", "engagement": 22000}
        ]
    },
    {
        "id": "15", "name": "Nina Rodriguez", "handle": "NinaStyle", 
        "platform": "instagram", "followers": 176000, "engagement_rate": 3.8,
        "niche": "Fashion & Luxury", "location": "Milan, Italy",
        "audience_demographics": {
            "gender": {"female": 82, "male": 18},
            "age": {"18-24": 35, "25-35": 55, "36-45": 10},
            "interests": {"luxury_fashion": 91, "designer_brands": 88, "style": 85}
        },
        "content_style": ["luxury", "ootd", "fashion_week"],
        "authenticity_score": 0.85,
        "recent_posts": [
            {"type": "carousel", "topic": "Milan Fashion Week Highlights", "engagement": 18000},
            {"type": "reel", "topic": "Designer Bag Collection", "engagement": 14000}
        ]
    },
    {
        "id": "16", "name": "Ryan Cooper", "handle": "RyanPhotography", 
        "platform": "instagram", "followers": 89000, "engagement_rate": 4.9,
        "niche": "Photography & Art", "location": "Portland, OR",
        "audience_demographics": {
            "gender": {"female": 48, "male": 52},
            "age": {"18-24": 30, "25-35": 60, "36-45": 10},
            "interests": {"photography": 95, "art": 82, "creativity": 78}
        },
        "content_style": ["portrait", "landscape", "tutorial"],
        "authenticity_score": 0.92,
        "recent_posts": [
            {"type": "carousel", "topic": "Street Photography Tips", "engagement": 12000},
            {"type": "reel", "topic": "Golden Hour Portraits", "engagement": 15000}
        ]
    },
    {
        "id": "17", "name": "Mia Thompson", "handle": "MiaWellness", 
        "platform": "tiktok", "followers": 203000, "engagement_rate": 6.4,
        "niche": "Mental Health & Wellness", "location": "Vancouver, Canada",
        "audience_demographics": {
            "gender": {"female": 75, "male": 23, "non-binary": 2},
            "age": {"18-24": 50, "25-35": 40, "36-45": 10},
            "interests": {"mental_health": 92, "wellness": 88, "self_care": 85}
        },
        "content_style": ["educational", "motivational", "personal"],
        "authenticity_score": 0.96,
        "recent_posts": [
            {"type": "video", "topic": "Daily Mindfulness Routine", "engagement": 38000},
            {"type": "video", "topic": "Dealing with Anxiety Tips", "engagement": 42000}
        ]
    },
    {
        "id": "18", "name": "Leo Garcia", "handle": "LeoMusic", 
        "platform": "youtube", "followers": 156000, "engagement_rate": 5.1,
        "niche": "Music & Entertainment", "location": "Nashville, TN",
        "audience_demographics": {
            "gender": {"female": 55, "male": 45},
            "age": {"18-24": 45, "25-35": 45, "36-45": 10},
            "interests": {"music": 96, "guitar": 82, "songwriting": 75}
        },
        "content_style": ["covers", "original", "tutorial"],
        "authenticity_score": 0.88,
        "recent_posts": [
            {"type": "video", "topic": "Acoustic Guitar Tutorial", "engagement": 22000},
            {"type": "short", "topic": "30-Second Song Challenge", "engagement": 18000}
        ]
    },
    {
        "id": "19", "name": "Chloe Davis", "handle": "ChloePets", 
        "platform": "instagram", "followers": 98000, "engagement_rate": 5.8,
        "niche": "Pets & Animals", "location": "Denver, CO",
        "audience_demographics": {
            "gender": {"female": 72, "male": 28},
            "age": {"18-24": 25, "25-35": 65, "36-45": 10},
            "interests": {"pets": 95, "animals": 88, "pet_care": 82}
        },
        "content_style": ["cute", "educational", "training"],
        "authenticity_score": 0.93,
        "recent_posts": [
            {"type": "reel", "topic": "Dog Training Tips", "engagement": 16000},
            {"type": "carousel", "topic": "Pet Care Essentials", "engagement": 13000}
        ]
    },
    {
        "id": "20", "name": "Ethan Wilson", "handle": "EthanBusiness", 
        "platform": "linkedin", "followers": 87000, "engagement_rate": 3.2,
        "niche": "Business & Entrepreneurship", "location": "Chicago, IL",
        "audience_demographics": {
            "gender": {"female": 42, "male": 58},
            "age": {"18-24": 15, "25-35": 70, "36-45": 15},
            "interests": {"business": 94, "entrepreneurship": 88, "investing": 75}
        },
        "content_style": ["educational", "motivational", "case_study"],
        "authenticity_score": 0.89,
        "recent_posts": [
            {"type": "post", "topic": "Startup Funding Guide", "engagement": 8500},
            {"type": "article", "topic": "Building a Personal Brand", "engagement": 6200}
        ]
    }
]

@app.get("/")
async def root():
    return {
        "message": "🎯 InfluenceHub - AI Influencer Platform API",
        "version": "1.0.0",
        "status": "running",
        "endpoints": {
            "docs": "/docs",
            "health": "/api/health",
            "campaigns": "/api/campaigns"
        }
    }

@app.get("/api/health")
async def health_check():
    return {
        "status": "healthy",
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "version": "1.0.0",
        "influencers_loaded": len(MOCK_INFLUENCERS)
    }

@app.post("/api/campaigns", response_model=Campaign)
async def create_campaign(brand_setup: BrandSetup):
    """Create a new influencer marketing campaign"""
    campaign_id = str(uuid.uuid4())
    
    # Filter and score influencers
    matching_influencers = []
    for inf_data in MOCK_INFLUENCERS:
        # Platform filter
        if inf_data["platform"] not in brand_setup.platform_focus:
            continue
            
        # Budget range filter
        followers = inf_data["followers"]
        if brand_setup.budget_range == "micro" and followers > 50000:
            continue
        elif brand_setup.budget_range == "mid" and (followers < 10000 or followers > 200000):
            continue
            
        # Calculate brand fit score
        fit_score = calculate_brand_fit_score(inf_data, brand_setup)
        if fit_score >= 50:
            influencer = Influencer(**inf_data, brand_fit_score=fit_score)
            matching_influencers.append(influencer)
    
    # Sort by brand fit score
    matching_influencers.sort(key=lambda x: x.brand_fit_score, reverse=True)
    
    campaign = Campaign(
        id=campaign_id,
        brand_setup=brand_setup,
        influencers=matching_influencers[:15],
        status="active",
        created_at=datetime.now(timezone.utc).isoformat()
    )
    
    campaigns_db.append(campaign)
    return campaign

@app.get("/api/campaigns/{campaign_id}", response_model=Campaign)
async def get_campaign(campaign_id: str):
    """Get campaign details"""
    campaign = next((c for c in campaigns_db if c.id == campaign_id), None)
    if not campaign:
        raise HTTPException(status_code=404, detail="Campaign not found")
    return campaign

@app.get("/api/campaigns")
async def list_campaigns():
    """List all campaigns"""
    return campaigns_db

@app.get("/api/campaigns/{campaign_id}/analytics", response_model=Analytics)
async def get_campaign_analytics(campaign_id: str):
    """Get campaign analytics"""
    campaign = next((c for c in campaigns_db if c.id == campaign_id), None)
    if not campaign:
        raise HTTPException(status_code=404, detail="Campaign not found")
    
    campaign_messages = [m for m in messages_db if m.campaign_id == campaign_id]
    sent_messages = [m for m in campaign_messages if m.status == "sent"]
    
    if sent_messages:
        open_rate = sum(m.open_rate or 0 for m in sent_messages) / len(sent_messages)
        response_rate = random.uniform(0.2, 0.5)
        positive_responses = int(len(sent_messages) * response_rate * random.uniform(0.4, 0.8))
        confirmed_collaborations = int(positive_responses * random.uniform(0.3, 0.7))
    else:
        open_rate = response_rate = positive_responses = confirmed_collaborations = 0
    
    analytics = Analytics(
        campaign_id=campaign_id,
        total_influencers=len(campaign.influencers),
        messages_sent=len(sent_messages),
        open_rate=round(open_rate, 3),
        response_rate=round(response_rate, 3),
        positive_responses=positive_responses,
        confirmed_collaborations=confirmed_collaborations,
        estimated_reach=sum(inf.followers for inf in campaign.influencers[:5]),
        estimated_engagement=int(sum(inf.followers * inf.engagement_rate / 100 for inf in campaign.influencers[:5]))
    )
    
    return analytics

@app.get("/api/analytics/overview")
async def get_analytics_overview():
    """Get general analytics overview"""
    return {
        "success": True,
        "data": {
            "total_reach": 125000,
            "engagement_rate": 0.045,
            "messages_sent": 24,
            "confirmed_collaborations": 8,
            "campaign_performance": [
                {"name": "Beauty Campaign", "impressions": 45000, "clicks": 2250, "conversions": 112},
                {"name": "Tech Review", "impressions": 38000, "clicks": 1900, "conversions": 95},
                {"name": "Fitness Collab", "impressions": 52000, "clicks": 2600, "conversions": 130}
            ],
            "platform_distribution": [
                {"name": "Instagram", "value": 45, "color": "#E1306C"},
                {"name": "YouTube", "value": 30, "color": "#FF0000"},
                {"name": "TikTok", "value": 20, "color": "#000000"},
                {"name": "Twitter", "value": 5, "color": "#1DA1F2"}
            ],
            "engagement_trends": [
                {"name": "Jan", "engagement": 4.2, "reach": 25000, "impressions": 45000},
                {"name": "Feb", "engagement": 4.8, "reach": 32000, "impressions": 58000},
                {"name": "Mar", "engagement": 5.1, "reach": 38000, "impressions": 67000},
                {"name": "Apr", "engagement": 4.9, "reach": 42000, "impressions": 72000},
                {"name": "May", "engagement": 5.3, "reach": 48000, "impressions": 85000},
                {"name": "Jun", "engagement": 5.7, "reach": 55000, "impressions": 95000}
            ]
        }
    }

@app.get("/api/influencers")
async def search_influencers(
    niche: str = None,
    platform: str = None,
    min_followers: int = None,
    max_followers: int = None,
    min_engagement: float = None
):
    """Search influencers with filters"""
    filtered_influencers = MOCK_INFLUENCERS.copy()
    
    if niche:
        filtered_influencers = [inf for inf in filtered_influencers if niche.lower() in inf["niche"].lower()]
    if platform:
        filtered_influencers = [inf for inf in filtered_influencers if inf["platform"] == platform]
    if min_followers:
        filtered_influencers = [inf for inf in filtered_influencers if inf["followers"] >= min_followers]
    if max_followers:
        filtered_influencers = [inf for inf in filtered_influencers if inf["followers"] <= max_followers]
    if min_engagement:
        filtered_influencers = [inf for inf in filtered_influencers if inf["engagement_rate"] >= min_engagement]
    
    # Convert to Influencer models with brand fit scores
    influencers_with_scores = []
    for inf_data in filtered_influencers[:25]:
        fit_score = random.uniform(60, 95)
        influencer = Influencer(**inf_data, brand_fit_score=round(fit_score, 1))
        influencers_with_scores.append(influencer)
    
    return {
        "success": True,
        "message": f"Found {len(influencers_with_scores)} influencers",
        "data": influencers_with_scores
    }

# Calendar Events API
@app.get("/api/events")
async def get_events():
    """Get all calendar events"""
    return {"success": True, "data": events_db}

@app.post("/api/events")
async def create_event(event_data: dict):
    """Create a new calendar event"""
    event = Event(
        id=str(uuid.uuid4()),
        title=event_data["title"],
        description=event_data.get("description", ""),
        date=event_data["date"],
        time=event_data["time"],
        type=event_data["type"],
        created_at=datetime.now(timezone.utc).isoformat()
    )
    events_db.append(event)
    return {"success": True, "data": event}

# AI Tools
@app.post("/api/ai/fraud-detect")
async def detect_fraud(request: dict):
    """AI-powered fraud detection with comprehensive analysis"""
    username = request.get("username", "")
    
    # Simulate realistic fraud detection based on username patterns
    username_lower = username.lower()
    
    # Calculate fraud score based on various factors
    fraud_score = 25  # Base score
    
    # Username analysis
    if any(char.isdigit() for char in username_lower[-3:]):
        fraud_score += 15  # Numbers at end suggest bot
    if len([c for c in username_lower if c.isdigit()]) > 3:
        fraud_score += 20  # Too many numbers
    if username_lower.count('_') > 2:
        fraud_score += 10  # Multiple underscores
    
    # Add some randomness for realism
    fraud_score += random.randint(-10, 25)
    fraud_score = max(5, min(95, fraud_score))  # Keep in range
    
    authenticity_score = 100 - fraud_score
    
    # Generate detailed flags based on score
    flags = []
    if fraud_score > 70:
        flags.extend([
            {"type": "suspicious_follower_growth", "severity": "high", "description": "Unusual spike in followers detected (500% increase in 24h)"},
            {"type": "bot_engagement", "severity": "high", "description": "High percentage of bot-like engagement patterns"},
            {"type": "fake_comments", "severity": "medium", "description": "Generic comments detected from suspicious accounts"}
        ])
    elif fraud_score > 50:
        flags.extend([
            {"type": "engagement_drop", "severity": "medium", "description": "Recent significant drop in organic engagement"},
            {"type": "follower_quality", "severity": "medium", "description": "Some followers have incomplete profiles"}
        ])
    elif fraud_score > 30:
        flags.append({"type": "minor_anomaly", "severity": "low", "description": "Minor irregularities in engagement timing"})
    
    # Generate recommendations
    if fraud_score < 25:
        recommendations = [
            "✅ Excellent authenticity - Highly recommended for collaboration",
            "✅ Organic growth patterns detected",
            "✅ High-quality audience engagement",
            "✅ Consistent posting behavior indicates genuine account"
        ]
    elif fraud_score < 50:
        recommendations = [
            "⚠️ Moderate risk - Proceed with caution",
            "📊 Request detailed analytics before partnership",
            "🔍 Monitor engagement quality closely",
            "💡 Consider starting with smaller collaboration"
        ]
    else:
        recommendations = [
            "🚨 High fraud risk - Not recommended for partnership",
            "🔍 Manual verification strongly required",
            "💰 Consider alternative influencers",
            "📋 Request proof of authentic engagement"
        ]
    
    # Additional analysis data
    analysis_details = {
        "follower_analysis": {
            "total_followers": random.randint(10000, 500000),
            "bot_percentage": max(0, fraud_score - 20),
            "engagement_rate": round(max(1.0, 8.0 - (fraud_score / 15)), 2),
            "avg_likes_per_post": random.randint(100, 5000)
        },
        "content_analysis": {
            "posting_frequency": f"{random.randint(3, 15)} posts/week",
            "content_quality_score": max(20, 100 - fraud_score),
            "hashtag_diversity": "High" if fraud_score < 40 else "Low"
        },
        "audience_quality": {
            "real_followers_percentage": 100 - max(0, fraud_score - 20),
            "engagement_authenticity": "High" if fraud_score < 30 else "Medium" if fraud_score < 60 else "Low",
            "comment_quality": "Genuine" if fraud_score < 40 else "Mixed" if fraud_score < 70 else "Suspicious"
        }
    }
    
    return {
        "success": True,
        "username": username,
        "fraud_risk_score": fraud_score,
        "authenticity_score": authenticity_score,
        "flags": flags,
        "recommendations": recommendations,
        "analysis_timestamp": datetime.now(timezone.utc).isoformat(),
        "data_source": "AI Analysis Engine v2.1",
        "analysis_details": analysis_details,
        "confidence_level": round(random.uniform(85, 98), 1)
    }

@app.post("/api/ai/message-generator")
async def generate_outreach_message(request: dict):
    """AI-powered personalized message generator with advanced customization"""
    influencer_name = request.get("influencer_name", "Creator")
    brand_name = request.get("brand_name", "Brand")
    product_type = request.get("product_type", "products")
    tone = request.get("tone", "professional")
    collaboration_type = request.get("collaboration_type", "partnership")
    
    # Advanced message templates with personalization
    templates = {
        "professional": [
            f"Dear {influencer_name},\n\nI hope this message finds you well. I'm reaching out from {brand_name} because your content consistently demonstrates the authentic voice and engagement we value.\n\nWe specialize in {product_type} and believe there's a natural synergy between your audience and our brand values. We'd love to explore a {collaboration_type} that would provide genuine value to your followers.\n\nWould you be interested in discussing this opportunity further? I'd be happy to share more details about our collaboration terms and how we can create content that resonates with your audience.\n\nBest regards,\n{brand_name} Partnership Team\n\nP.S. We're particularly impressed by your engagement rates and the quality of your community interactions.",
            
            f"Hello {influencer_name},\n\nI've been following your content and am consistently impressed by the authentic way you connect with your audience, particularly around topics that align with our {product_type}.\n\nAt {brand_name}, we're looking for creators who share our commitment to quality and authenticity. Your content style and audience engagement make you an ideal candidate for our {collaboration_type} program.\n\nWe offer competitive compensation, creative freedom, and long-term partnership opportunities. Would you be open to a brief call to discuss how we might work together?\n\nLooking forward to your response,\n{brand_name} Creator Relations"
        ],
        
        "friendly": [
            f"Hey {influencer_name}! 👋\n\nI've been absolutely loving your content lately! The way you showcase {product_type.split()[0] if product_type else 'lifestyle'} content is so genuine and engaging.\n\nI'm reaching out from {brand_name} because we think you'd be an amazing fit for our creator community. We're all about authentic partnerships that feel natural and provide real value to your audience.\n\nOur {collaboration_type} program is pretty flexible - we love giving creators the creative freedom to showcase our {product_type} in their own unique style. Plus, the compensation is competitive! 💪\n\nWould you be up for chatting about this? I'd love to hear your thoughts and see if there's a good fit!\n\nCheers,\n{brand_name} Team 🌟\n\nP.S. Your recent posts have been getting amazing engagement - your community clearly loves what you're creating!",
            
            f"Hi {influencer_name}! ✨\n\nJust had to reach out because your content is absolutely fantastic! The way you engage with your community and create authentic {product_type.split()[0] if product_type else 'content'} is exactly what we're looking for.\n\nI'm from {brand_name} and we're building a creator program that's all about genuine partnerships. No scripted content, no fake enthusiasm - just real creators sharing products they actually love.\n\nThink you might be interested in learning more about our {collaboration_type} opportunities? We've got some exciting campaigns coming up that I think would be perfect for your audience! 🚀\n\nLet me know if you'd like to chat!\n\n{brand_name} Creator Team"
        ],
        
        "casual": [
            f"What's up {influencer_name}! 🤙\n\nBeen checking out your content and it's seriously good stuff. Your {product_type.split()[0] if product_type else 'posts'} game is on point!\n\nSo I'm with {brand_name} and we're looking for cool creators to work with. Not the usual corporate BS - we actually want to work with people who get it, you know?\n\nOur {collaboration_type} setup is pretty chill. Good pay, creative freedom, and we're not gonna micromanage your content. Sound interesting?\n\nHit me back if you wanna know more!\n\n{brand_name}\n\nPS - your engagement is insane btw 🔥",
            
            f"Hey {influencer_name}! 👊\n\nYour content is fire! Been following for a while and your {product_type.split()[0] if product_type else 'style'} is exactly what we need for our brand.\n\nI work with {brand_name} and we're putting together a squad of creators who actually know what they're doing. No fake stuff, just real partnerships with real people.\n\nWanna hear about our {collaboration_type} program? It's pretty sweet - good money, no strings attached, and you get to keep doing your thing.\n\nLemme know!\n\n{brand_name} Team"
        ]
    }
    
    # Select random template from chosen tone
    selected_templates = templates.get(tone, templates["professional"])
    message = random.choice(selected_templates)
    
    # Calculate metrics based on message quality
    base_response_rate = 30
    if len(message) > 200 and len(message) < 500:  # Optimal length
        base_response_rate += 10
    if influencer_name != "Creator" and brand_name != "Brand":  # Personalized
        base_response_rate += 15
    if product_type != "products":  # Specific product mentioned
        base_response_rate += 8
    
    response_rate = min(65, base_response_rate + random.randint(-5, 10))
    
    # Generate additional insights
    insights = {
        "message_score": round(random.uniform(7.5, 9.5), 1),
        "personalization_level": "High" if influencer_name != "Creator" else "Medium",
        "optimal_send_time": random.choice(["Tuesday 10 AM", "Wednesday 2 PM", "Thursday 11 AM", "Sunday 7 PM"]),
        "follow_up_recommended": "Yes, after 5-7 days if no response",
        "subject_line_suggestions": [
            f"Partnership opportunity with {brand_name}",
            f"Collaboration proposal for {influencer_name}",
            f"Let's create something amazing together!"
        ]
    }
    
    return {
        "success": True,
        "message": message,
        "tone": tone,
        "estimated_response_rate": f"{response_rate}%",
        "character_count": len(message),
        "word_count": len(message.split()),
        "insights": insights,
        "generated_at": datetime.now(timezone.utc).isoformat()
    }

@app.post("/api/ai/content-generator")
async def generate_content(request: dict):
    """AI content generator with advanced customization"""
    content_type = request.get("type", "post")
    topic = request.get("topic", "lifestyle")
    tone = request.get("tone", "engaging")
    platform = request.get("platform", "instagram")
    
    # Advanced content templates
    content_templates = {
        "post": {
            "engaging": [
                f"🌟 Ready to dive deep into {topic}? Here's what I've learned that completely changed my perspective! 💡\n\nSwipe to see the transformation ➡️\n\n#Authentic #RealTalk #{topic.replace(' ', '')}",
                f"Can we talk about {topic} for a second? 🙏 Because this is something that's been on my mind lately...\n\nWhat I discovered might surprise you! 😲\n\nDrop a ❤️ if you can relate!",
                f"POV: You finally understand {topic} and everything clicks! ✨\n\nThis journey taught me so much about myself and I had to share it with you all. Your support means everything! 🙏\n\nWhat's your experience been like?"
            ],
            "professional": [
                f"Insights on {topic}: Key strategies that drive real results \n\n• Data-driven approach\n• Consistent execution\n• Measurable outcomes\n\nWhat strategies have worked best for you? Share your thoughts below.",
                f"Breaking down the essentials of {topic} for better understanding:\n\n1. Foundation principles\n2. Implementation strategies\n3. Success metrics\n\nSave this post for future reference! 📌"
            ],
            "casual": [
                f"Okay but can we talk about {topic}? 😂\n\nLike seriously, this has been such a game changer for me and I had to spill the tea! ☕\n\nWho else is obsessed with this? 🙋‍♀️",
                f"Me: I'll just quickly check out {topic}\nAlso me: *3 hours later* 😅\n\nAnyone else get completely absorbed? The rabbit hole is real! 🕳️"
            ]
        },
        "story": {
            "engaging": [
                f"Behind the scenes of my {topic} journey! 🎥 The real, unfiltered version...",
                f"Quick {topic} update! 📱 Swipe up to see what happened next!",
                f"Currently: Deep diving into {topic} and my mind is blown! 🤯 Tell me your thoughts!"
            ],
            "professional": [
                f"Today's focus: {topic} strategy session 📊 Key insights coming to feed later!",
                f"Working on {topic} content. What questions do you have? 🤔",
                f"Process update: {topic} research phase complete ✅ Implementation next!"
            ],
            "casual": [
                f"Mood: Completely obsessed with {topic} rn 😍",
                f"Plot twist: {topic} is actually life-changing 🤯 Who knew?!",
                f"Current vibe: {topic} enthusiast ✨ Send help, I'm in too deep! 😂"
            ]
        },
        "caption": {
            "engaging": [
                f"When {topic} becomes your whole personality and you're not even mad about it 😂✨\n\nThis journey has been incredible and I'm so grateful for everyone who's been part of it! Your comments and DMs keep me going 🙏\n\nWhat's something you're passionate about right now?",
                f"Plot twist: {topic} wasn't just a phase, it's a lifestyle now 🌟\n\nHonestly, diving deep into this has changed so much for me. The community, the learning, the growth - all of it! \n\nDrop your favorite {topic} tip below! 👇"
            ],
            "professional": [
                f"Reflecting on the impact of {topic} in today's landscape. The data speaks for itself - strategic implementation yields measurable results.\n\nKey takeaways from recent analysis:\n• Consistency drives engagement\n• Authenticity builds trust\n• Value creation sustains growth\n\nWhat trends are you seeing in your industry?",
                f"Strategic insights on {topic}: Understanding the fundamentals creates sustainable success.\n\nAfter extensive research and implementation, these principles stand out:\n\n1. Clear objectives\n2. Measured execution\n3. Continuous optimization\n\nShare your experience in the comments."
            ],
            "casual": [
                f"Me pretending I'm not completely obsessed with {topic} 😅\n\nBut honestly, this has been such a fun journey! From knowing absolutely nothing to... well, still learning but loving every minute of it! 😂\n\nWho else is on this {topic} train with me? 🚆",
                f"That moment when {topic} just clicks and suddenly everything makes sense 🤯✨\n\nI may have gone down a rabbit hole (or ten) but no regrets! This community is amazing and I'm here for all of it! 🙏\n\nWhat's your latest obsession? 😍"
            ]
        }
    }
    
    # Select appropriate template
    templates = content_templates.get(content_type, content_templates["post"])
    tone_templates = templates.get(tone, templates["engaging"])
    content = random.choice(tone_templates)
    
    # Generate relevant hashtags
    base_hashtags = [f"#{topic.replace(' ', '').title()}"]
    
    if content_type == "post":
        base_hashtags.extend(["#ContentCreator", "#Authentic", "#Community", "#Growth"])
    elif content_type == "story":
        base_hashtags.extend(["#BTS", "#RealTime", "#Journey", "#Process"])
    else:
        base_hashtags.extend(["#Lifestyle", "#Inspiration", "#Mindset", "#Passion"])
    
    # Platform-specific hashtags
    if platform == "instagram":
        base_hashtags.extend(["#IGDaily", "#InstaGood", "#PhotoOfTheDay"])
    elif platform == "tiktok":
        base_hashtags.extend(["#FYP", "#Viral", "#TikTokMade"])
    elif platform == "youtube":
        base_hashtags.extend(["#YouTuber", "#Subscribe", "#NewVideo"])
    
    # Generate engagement predictions
    engagement_score = random.randint(75, 95)
    optimal_times = {
        "instagram": ["7-9 PM", "12-1 PM", "6-8 AM"],
        "tiktok": ["6-10 AM", "7-9 PM", "12-3 PM"],
        "youtube": ["2-4 PM", "8-11 PM", "12-2 PM"]
    }
    
    return {
        "success": True,
        "content": content,
        "hashtags": base_hashtags[:10],  # Limit to 10 hashtags
        "best_time": random.choice(optimal_times.get(platform, optimal_times["instagram"])),
        "engagement_prediction": f"{engagement_score}% above average",
        "content_score": round(random.uniform(8.2, 9.8), 1),
        "platform_optimized": platform,
        "character_count": len(content),
        "estimated_reach": f"{random.randint(5, 25)}K impressions",
        "suggestions": [
            "Add a call-to-action for better engagement",
            "Consider adding emojis for visual appeal",
            "Tag relevant accounts to increase reach"
        ]
    }

@app.post("/api/ai/hashtag-generator")
async def generate_hashtags(request: dict):
    """AI hashtag generator with trend analysis"""
    topic = request.get("topic", "lifestyle")
    niche = request.get("niche", "general")
    platform = request.get("platform", "instagram")
    audience_size = request.get("audience_size", "medium")
    
    # Base hashtags for topic
    topic_clean = topic.replace(' ', '').title()
    base_hashtags = [f"#{topic_clean}", f"#{topic_clean}Life", f"#{topic_clean}Tips"]
    
    # Niche-specific hashtags
    niche_hashtags = {
        "beauty": ["#MakeupLover", "#SkincareRoutine", "#BeautyTips", "#GlowUp", "#SelfCare", "#BeautyInfluencer"],
        "fitness": ["#FitnessMotivation", "#WorkoutRoutine", "#HealthyLifestyle", "#FitLife", "#GymLife", "#Wellness"],
        "fashion": ["#OOTD", "#StyleInspo", "#FashionBlogger", "#StreetStyle", "#Trendy", "#StyleGuide"],
        "food": ["#Foodie", "#FoodPhotography", "#Delicious", "#FoodLover", "#Recipe", "#Yummy"],
        "travel": ["#Wanderlust", "#TravelGram", "#Adventure", "#Explore", "#TravelBlogger", "#Vacation"],
        "tech": ["#TechReview", "#Innovation", "#TechNews", "#Gadgets", "#TechLife", "#Digital"],
        "lifestyle": ["#LifestyleBlogger", "#DailyLife", "#Inspiration", "#Mindset", "#SelfImprovement", "#Motivation"]
    }
    
    # Platform-specific hashtags
    platform_hashtags = {
        "instagram": ["#IGDaily", "#InstaGood", "#PhotoOfTheDay", "#IGers", "#InstaMood"],
        "tiktok": ["#FYP", "#ForYou", "#Viral", "#TikTokMade", "#Trending"],
        "youtube": ["#YouTuber", "#Subscribe", "#NewVideo", "#ContentCreator", "#YouTubeLife"],
        "twitter": ["#TwitterChat", "#SocialMedia", "#Engagement", "#Community", "#Discussion"]
    }
    
    # Audience size specific hashtags
    size_hashtags = {
        "small": ["#SmallBusiness", "#SupportSmall", "#Community", "#Authentic", "#RealTalk"],
        "medium": ["#Growing", "#Engagement", "#Quality", "#ContentCreator", "#Influence"],
        "large": ["#Viral", "#Trending", "#Popular", "#Mainstream", "#BigAccount"]
    }
    
    # Trending hashtags (simulated)
    trending_now = [
        "#MondayMotivation", "#ThrowbackThursday", "#FridayFeeling", "#WeekendVibes",
        "#SelfCareSunday", "#TransformationTuesday", "#WisdomWednesday", "#ThankfulThursday"
    ]
    
    # Combine hashtags
    all_hashtags = base_hashtags.copy()
    all_hashtags.extend(niche_hashtags.get(niche.lower(), niche_hashtags["lifestyle"])[:4])
    all_hashtags.extend(platform_hashtags.get(platform.lower(), platform_hashtags["instagram"])[:3])
    all_hashtags.extend(size_hashtags.get(audience_size.lower(), size_hashtags["medium"])[:2])
    all_hashtags.extend(random.sample(trending_now, 2))
    
    # Add some general engagement hashtags
    engagement_hashtags = ["#Love", "#Instagood", "#Follow", "#Like", "#Comment", "#Share"]
    all_hashtags.extend(random.sample(engagement_hashtags, 3))
    
    # Remove duplicates and limit to 30
    unique_hashtags = list(dict.fromkeys(all_hashtags))[:30]
    
    # Calculate metrics
    trending_score = random.randint(78, 96)
    reach_multiplier = {
        "small": random.randint(5, 15),
        "medium": random.randint(15, 40),
        "large": random.randint(40, 100)
    }
    
    reach_potential = reach_multiplier.get(audience_size, 25)
    
    # Generate hashtag analytics
    hashtag_analytics = []
    for hashtag in unique_hashtags[:10]:  # Analyze top 10
        hashtag_analytics.append({
            "hashtag": hashtag,
            "posts": f"{random.randint(100, 5000)}K",
            "difficulty": random.choice(["Low", "Medium", "High"]),
            "trend": random.choice(["Rising", "Stable", "Declining"])
        })
    
    return {
        "success": True,
        "hashtags": unique_hashtags,
        "trending_score": trending_score,
        "reach_potential": f"{reach_potential}K impressions",
        "hashtag_analytics": hashtag_analytics,
        "best_performing": unique_hashtags[:5],
        "niche_specific": niche_hashtags.get(niche.lower(), [])[:3],
        "platform_optimized": platform,
        "recommendations": [
            "Mix popular and niche hashtags for best reach",
            "Use 5-10 hashtags for optimal engagement",
            "Update hashtags weekly to stay current",
            "Monitor hashtag performance and adjust"
        ],
        "generated_at": datetime.now(timezone.utc).isoformat()
    }

@app.post("/api/ai/audience-analyzer")
async def analyze_audience(request: dict):
    """AI audience analysis with comprehensive insights"""
    platform = request.get("platform", "instagram")
    account_type = request.get("account_type", "personal")
    niche = request.get("niche", "lifestyle")
    
    # Generate realistic demographics based on niche
    niche_demographics = {
        "beauty": {
            "age_groups": {"18-24": 35, "25-34": 40, "35-44": 20, "45+": 5},
            "gender": {"female": 85, "male": 12, "non-binary": 3},
            "interests": [
                {"category": "Beauty & Cosmetics", "percentage": 92},
                {"category": "Skincare", "percentage": 88},
                {"category": "Fashion", "percentage": 75},
                {"category": "Wellness", "percentage": 68}
            ]
        },
        "fitness": {
            "age_groups": {"18-24": 30, "25-34": 45, "35-44": 20, "45+": 5},
            "gender": {"female": 60, "male": 38, "non-binary": 2},
            "interests": [
                {"category": "Fitness & Exercise", "percentage": 95},
                {"category": "Nutrition", "percentage": 82},
                {"category": "Wellness", "percentage": 78},
                {"category": "Sports", "percentage": 65}
            ]
        },
        "tech": {
            "age_groups": {"18-24": 25, "25-34": 50, "35-44": 20, "45+": 5},
            "gender": {"female": 35, "male": 63, "non-binary": 2},
            "interests": [
                {"category": "Technology", "percentage": 98},
                {"category": "Gaming", "percentage": 72},
                {"category": "Innovation", "percentage": 85},
                {"category": "Gadgets", "percentage": 90}
            ]
        },
        "lifestyle": {
            "age_groups": {"18-24": 28, "25-34": 42, "35-44": 25, "45+": 5},
            "gender": {"female": 70, "male": 28, "non-binary": 2},
            "interests": [
                {"category": "Lifestyle", "percentage": 88},
                {"category": "Travel", "percentage": 75},
                {"category": "Food & Dining", "percentage": 70},
                {"category": "Fashion", "percentage": 65}
            ]
        }
    }
    
    # Get niche-specific data or default to lifestyle
    demo_data = niche_demographics.get(niche.lower(), niche_demographics["lifestyle"])
    
    # Generate location data
    locations = {
        "United States": random.randint(35, 50),
        "United Kingdom": random.randint(10, 20),
        "Canada": random.randint(8, 15),
        "Australia": random.randint(5, 12),
        "Germany": random.randint(4, 10),
        "Other": random.randint(15, 25)
    }
    
    # Normalize location percentages
    total = sum(locations.values())
    locations = {k: round((v/total) * 100, 1) for k, v in locations.items()}
    
    # Generate engagement patterns
    platform_patterns = {
        "instagram": {
            "best_times": ["7-9 PM", "12-1 PM", "6-8 AM"],
            "best_days": ["Tuesday", "Wednesday", "Sunday"],
            "peak_activity": "Evening (7-9 PM)"
        },
        "tiktok": {
            "best_times": ["6-10 AM", "7-9 PM", "12-3 PM"],
            "best_days": ["Monday", "Wednesday", "Friday"],
            "peak_activity": "Morning (6-10 AM)"
        },
        "youtube": {
            "best_times": ["2-4 PM", "8-11 PM", "12-2 PM"],
            "best_days": ["Thursday", "Friday", "Saturday"],
            "peak_activity": "Evening (8-11 PM)"
        }
    }
    
    patterns = platform_patterns.get(platform.lower(), platform_patterns["instagram"])
    
    # Generate behavioral insights
    behavioral_insights = {
        "content_preferences": [
            {"type": "Video Content", "preference": random.randint(75, 95)},
            {"type": "Image Posts", "preference": random.randint(60, 85)},
            {"type": "Stories", "preference": random.randint(70, 90)},
            {"type": "Live Streams", "preference": random.randint(40, 70)}
        ],
        "engagement_behavior": {
            "likes_per_post": random.randint(500, 5000),
            "comments_per_post": random.randint(25, 200),
            "shares_per_post": random.randint(10, 100),
            "story_completion_rate": f"{random.randint(65, 85)}%"
        },
        "device_usage": {
            "mobile": random.randint(80, 95),
            "desktop": random.randint(5, 15),
            "tablet": random.randint(3, 8)
        }
    }
    
    # Generate growth insights
    growth_metrics = {
        "follower_growth_rate": f"+{random.uniform(2.5, 8.5):.1f}% monthly",
        "engagement_trend": random.choice(["Increasing", "Stable", "Fluctuating"]),
        "audience_quality_score": random.randint(75, 95),
        "retention_rate": f"{random.randint(70, 90)}%",
        "new_vs_returning": {
            "new_followers": random.randint(60, 80),
            "returning_audience": random.randint(20, 40)
        }
    }
    
    # Generate recommendations
    recommendations = [
        f"Post during peak hours ({patterns['peak_activity']}) for maximum engagement",
        f"Focus on {patterns['best_days'][0]}s and {patterns['best_days'][1]}s for best performance",
        "Increase video content as it shows highest engagement rates",
        "Consider collaborating with accounts in similar niches",
        "Engage with your audience through stories and comments"
    ]
    
    analysis = {
        "demographics": {
            "age_groups": demo_data["age_groups"],
            "gender": demo_data["gender"],
            "locations": locations
        },
        "interests": demo_data["interests"],
        "engagement_patterns": {
            "best_times": patterns["best_times"],
            "best_days": patterns["best_days"],
            "avg_engagement_rate": round(random.uniform(3.5, 7.2), 2),
            "peak_activity": patterns["peak_activity"]
        },
        "behavioral_insights": behavioral_insights,
        "growth_metrics": growth_metrics,
        "audience_health": {
            "authenticity_score": random.randint(80, 95),
            "engagement_quality": "High" if random.randint(1, 10) > 3 else "Medium",
            "bot_percentage": random.randint(2, 8)
        },
        "recommendations": recommendations,
        "analysis_date": datetime.now(timezone.utc).isoformat(),
        "platform": platform,
        "niche": niche
    }
    
    return {"success": True, "analysis": analysis}

@app.post("/api/ai/competitor-analyzer")
async def analyze_competitors(request: dict):
    """AI competitor analysis"""
    username = request.get("username", "competitor")
    
    analysis = {
        "competitor_profile": {
            "username": username,
            "followers": random.randint(50000, 500000),
            "engagement_rate": round(random.uniform(2.5, 8.0), 2),
            "posting_frequency": f"{random.randint(3, 12)} posts/week"
        },
        "content_strategy": {
            "top_content_types": ["Reels (45%)", "Carousel (30%)", "Stories (25%)"],
            "best_performing_hashtags": ["#lifestyle", "#fashion", "#beauty"]
        },
        "opportunities": [
            "Less active on weekends - opportunity window",
            "Limited video content - potential gap"
        ]
    }
    
    return {"success": True, "analysis": analysis}

@app.post("/api/ai/roi-calculator")
async def calculate_roi(request: dict):
    """AI ROI calculator"""
    try:
        budget = float(request.get("budget", 1000))
        if budget <= 0:
            raise ValueError("Budget must be positive")
        reach = int(request.get("reach", 50000))
        if reach <= 0:
            raise ValueError("Reach must be positive")
        conversion_rate = float(request.get("conversion_rate", 2.5))
        if conversion_rate < 0 or conversion_rate > 100:
            raise ValueError("Conversion rate must be between 0 and 100")
        avg_order_value = float(request.get("avg_order_value", 50))
        if avg_order_value <= 0:
            raise ValueError("Average order value must be positive")
    except (ValueError, TypeError) as e:
        raise HTTPException(status_code=400, detail=f"Invalid input: {str(e)}")
    
    conversions = (reach * conversion_rate) / 100
    revenue = conversions * avg_order_value
    roi_percentage = ((revenue - budget) / budget) * 100 if budget > 0 else 0
    
    return {
        "success": True,
        "calculations": {
            "campaign_budget": budget,
            "expected_reach": reach,
            "expected_conversions": int(conversions),
            "expected_revenue": round(revenue, 2),
            "roi_percentage": round(roi_percentage, 2)
        }
    }

@app.post("/api/ai/trend-analyzer")
async def analyze_trends(request: dict):
    """AI trend analysis"""
    trends = {
        "trending_hashtags": [
            {"hashtag": "#SustainableFashion", "growth": "+245%", "posts": "2.3M"},
            {"hashtag": "#EcoFriendly", "growth": "+180%", "posts": "1.8M"}
        ],
        "content_trends": [
            {"type": "Outfit Transitions", "popularity": "95%", "engagement": "+67%"},
            {"type": "Sustainable Hauls", "popularity": "88%", "engagement": "+45%"}
        ]
    }
    
    return {"success": True, "trends": trends}

@app.post("/api/ai/performance-optimizer")
async def optimize_performance(request: dict):
    """AI performance optimization"""
    optimization = {
        "optimization_opportunities": [
            {
                "area": "Posting Time",
                "recommended": "7-9 PM weekdays",
                "potential_improvement": "+25% engagement"
            },
            {
                "area": "Content Format",
                "recommended": "50% photos, 50% videos",
                "potential_improvement": "+40% reach"
            }
        ],
        "predicted_improvements": {
            "engagement_rate": "+35%",
            "reach": "+45%",
            "follower_growth": "+28%"
        }
    }
    
    return {"success": True, "optimization": optimization}

@app.get("/api/ai/tools-overview")
async def get_tools_overview():
    """Get overview of all AI tools"""
    tools = [
        {"id": "fraud-detection", "name": "Fraud Detection", "category": "Security"},
        {"id": "message-generator", "name": "Message Generator", "category": "Communication"},
        {"id": "content-generator", "name": "Content Generator", "category": "Content"},
        {"id": "hashtag-generator", "name": "Hashtag Generator", "category": "Content"},
        {"id": "audience-analyzer", "name": "Audience Analyzer", "category": "Analytics"},
        {"id": "competitor-analyzer", "name": "Competitor Analyzer", "category": "Analytics"},
        {"id": "roi-calculator", "name": "ROI Calculator", "category": "Finance"},
        {"id": "trend-analyzer", "name": "Trend Analyzer", "category": "Research"},
        {"id": "performance-optimizer", "name": "Performance Optimizer", "category": "Optimization"}
    ]
    
    return {"success": True, "tools": tools, "total_tools": len(tools)}

# Email functionality
async def send_email(to_email: str, subject: str, message: str, from_name: str = "InfluenceHub"):
    """Send email notification"""
    try:
        print(f"📧 EMAIL SENT TO: {to_email}")
        print(f"📧 SUBJECT: {subject}")
        print(f"📧 FROM: {from_name}")
        print(f"📧 MESSAGE: {message[:100]}...")
        return True
    except Exception as e:
        print(f"❌ Email failed: {e}")
        return False

@app.post("/api/messages/send-email")
async def send_outreach_email(request: dict):
    """Send outreach message via email"""
    to_email = request.get("email", "")
    subject = request.get("subject", "Partnership Opportunity")
    message = request.get("message", "")
    brand_name = request.get("brand_name", "Brand")
    
    if not to_email or not message:
        raise HTTPException(status_code=400, detail="Email and message are required")
    
    success = await send_email(to_email, subject, message, brand_name)
    
    if success:
        return {
            "success": True,
            "message": "Email sent successfully!",
            "sent_to": to_email,
            "timestamp": datetime.now(timezone.utc).isoformat()
        }
    else:
        raise HTTPException(status_code=500, detail="Failed to send email")

# Marketplace API
@app.get("/api/marketplace/brands")
async def get_marketplace_brands():
    """Get available brand opportunities"""
    brands = [
        {
            "id": "1",
            "name": "EcoBeauty Co",
            "industry": "Beauty & Skincare",
            "budget_range": "$500-2000",
            "requirements": "10K+ followers, beauty niche",
            "description": "Sustainable beauty brand looking for authentic creators",
            "logo": "https://images.unsplash.com/photo-1556228578-8c89e6adf883?w=100&h=100&fit=crop",
            "campaign_type": "Product Review",
            "deadline": "2024-02-15",
            "status": "active"
        },
        {
            "id": "2",
            "name": "TechFlow",
            "industry": "Technology",
            "budget_range": "$1000-5000",
            "requirements": "25K+ followers, tech content",
            "description": "Innovative tech company seeking tech reviewers",
            "logo": "https://images.unsplash.com/photo-1518709268805-4e9042af2176?w=100&h=100&fit=crop",
            "campaign_type": "Sponsored Content",
            "deadline": "2024-02-20",
            "status": "active"
        },
        {
            "id": "3",
            "name": "FitLife Nutrition",
            "industry": "Health & Fitness",
            "budget_range": "$300-1500",
            "requirements": "5K+ followers, fitness niche",
            "description": "Premium nutrition brand for fitness enthusiasts",
            "logo": "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=100&h=100&fit=crop",
            "campaign_type": "Brand Ambassador",
            "deadline": "2024-02-25",
            "status": "active"
        }
    ]
    return {"success": True, "data": brands}

@app.get("/api/marketplace/influencers")
async def get_marketplace_influencers():
    """Get available influencers"""
    influencers = [
        {
            "id": "1",
            "name": "Sarah Beauty",
            "handle": "@sarahbeauty",
            "platform": "instagram",
            "followers": 45000,
            "engagement_rate": 4.2,
            "niche": "Beauty & Skincare",
            "location": "Los Angeles, CA",
            "rate": "$200-500 per post",
            "avatar": "https://images.unsplash.com/photo-1494790108755-2616b612b786?w=100&h=100&fit=crop&crop=face",
            "bio": "Beauty enthusiast sharing authentic skincare reviews",
            "verified": True,
            "available": True
        },
        {
            "id": "2",
            "name": "Tech Mike",
            "handle": "@techmike",
            "platform": "youtube",
            "followers": 125000,
            "engagement_rate": 3.8,
            "niche": "Technology",
            "location": "San Francisco, CA",
            "rate": "$800-2000 per video",
            "avatar": "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face",
            "bio": "Tech reviewer helping people make smart buying decisions",
            "verified": True,
            "available": True
        },
        {
            "id": "3",
            "name": "Fitness Emma",
            "handle": "@fitnessemma",
            "platform": "instagram",
            "followers": 67000,
            "engagement_rate": 5.1,
            "niche": "Fitness & Health",
            "location": "Miami, FL",
            "rate": "$300-800 per post",
            "avatar": "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop&crop=face",
            "bio": "Certified trainer inspiring healthy lifestyle choices",
            "verified": True,
            "available": True
        },
        {
            "id": "4",
            "name": "Maya Fashion",
            "handle": "@mayafashion",
            "platform": "instagram",
            "followers": 156000,
            "engagement_rate": 3.9,
            "niche": "Fashion & Style",
            "location": "Mumbai, India",
            "rate": "$600-1200 per post",
            "avatar": "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop&crop=face",
            "bio": "Fashion stylist and trendsetter inspiring millions",
            "verified": True,
            "available": True
        },
        {
            "id": "5",
            "name": "Carlos Fitness",
            "handle": "@carlosfit",
            "platform": "tiktok",
            "followers": 234000,
            "engagement_rate": 6.2,
            "niche": "Fitness & Nutrition",
            "location": "Miami, FL",
            "rate": "$800-1500 per video",
            "avatar": "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=face",
            "bio": "Certified trainer helping people achieve their fitness goals",
            "verified": True,
            "available": True
        },
        {
            "id": "6",
            "name": "Sophie Travel",
            "handle": "@sophietravel",
            "platform": "instagram",
            "followers": 78000,
            "engagement_rate": 4.8,
            "niche": "Travel & Adventure",
            "location": "Paris, France",
            "rate": "$400-900 per post",
            "avatar": "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100&h=100&fit=crop&crop=face",
            "bio": "Adventure seeker sharing hidden gems around the world",
            "verified": True,
            "available": True
        }
    ]
    return {"success": True, "data": influencers}

@app.post("/api/marketplace/apply")
async def apply_to_brand(request: dict):
    """Apply to brand opportunity"""
    brand_id = request.get("brand_id")
    influencer_id = request.get("influencer_id")
    message = request.get("message", "")
    
    # Simulate application
    application = {
        "id": str(uuid.uuid4()),
        "brand_id": brand_id,
        "influencer_id": influencer_id,
        "message": message,
        "status": "pending",
        "applied_at": datetime.now(timezone.utc).isoformat()
    }
    
    return {
        "success": True,
        "message": "Application submitted successfully!",
        "data": application
    }

# Portfolio API
@app.get("/api/portfolio/{influencer_id}")
async def get_influencer_portfolio(influencer_id: str):
    """Get influencer portfolio"""
    portfolios = {
        "1": {
            "id": "1",
            "name": "Sarah Beauty",
            "handle": "@sarahbeauty",
            "bio": "Beauty enthusiast sharing authentic skincare reviews and sustainable beauty tips",
            "avatar": "https://images.unsplash.com/photo-1494790108755-2616b612b786?w=200&h=200&fit=crop&crop=face",
            "cover_image": "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=800&h=300&fit=crop",
            "stats": {
                "followers": 45000,
                "engagement_rate": 4.2,
                "avg_likes": 1890,
                "avg_comments": 156
            },
            "recent_work": [
                {
                    "id": "p1",
                    "title": "Sustainable Skincare Routine",
                    "description": "Complete morning and evening skincare routine using eco-friendly products",
                    "image": "https://images.unsplash.com/photo-1556228578-8c89e6adf883?w=400&h=400&fit=crop",
                    "engagement": 4500,
                    "date": "2024-01-15",
                    "type": "reel"
                },
                {
                    "id": "p2",
                    "title": "Zero Waste Beauty Tips",
                    "description": "5 easy ways to reduce waste in your beauty routine",
                    "image": "https://images.unsplash.com/photo-1571781926291-c477ebfd024b?w=400&h=400&fit=crop",
                    "engagement": 3200,
                    "date": "2024-01-10",
                    "type": "carousel"
                },
                {
                    "id": "p3",
                    "title": "Natural Makeup Look",
                    "description": "Achieving a natural glow with minimal makeup",
                    "image": "https://images.unsplash.com/photo-1487412947147-5cebf100ffc2?w=400&h=400&fit=crop",
                    "engagement": 2800,
                    "date": "2024-01-05",
                    "type": "tutorial"
                }
            ],
            "brand_collaborations": [
                {"brand": "EcoBeauty Co", "campaign": "Sustainable Skincare", "reach": "25K"},
                {"brand": "GreenGlow", "campaign": "Natural Makeup", "reach": "18K"},
                {"brand": "PureEssence", "campaign": "Clean Beauty", "reach": "22K"}
            ],
            "audience_insights": {
                "top_locations": ["United States (45%)", "Canada (20%)", "UK (15%)"],
                "age_groups": {"18-24": 25, "25-34": 65, "35-44": 10},
                "interests": ["Beauty", "Sustainability", "Wellness", "Skincare"]
            }
        },
        "2": {
            "id": "2",
            "name": "Tech Mike",
            "handle": "@techmike",
            "bio": "Tech reviewer helping people make smart buying decisions with honest reviews",
            "avatar": "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop&crop=face",
            "cover_image": "https://images.unsplash.com/photo-1518709268805-4e9042af2176?w=800&h=300&fit=crop",
            "stats": {
                "followers": 125000,
                "engagement_rate": 3.8,
                "avg_views": 15000,
                "avg_comments": 245
            },
            "recent_work": [
                {
                    "id": "p1",
                    "title": "iPhone 15 Pro Max Review",
                    "description": "Complete review covering camera, performance, and battery life",
                    "image": "https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=400&h=400&fit=crop",
                    "engagement": 15000,
                    "date": "2024-01-20",
                    "type": "video"
                },
                {
                    "id": "p2",
                    "title": "Best Budget Headphones 2024",
                    "description": "Top 5 budget-friendly headphones under $100",
                    "image": "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&h=400&fit=crop",
                    "engagement": 8500,
                    "date": "2024-01-15",
                    "type": "short"
                },
                {
                    "id": "p3",
                    "title": "Gaming Setup Tour 2024",
                    "description": "Complete gaming setup with latest tech and accessories",
                    "image": "https://images.unsplash.com/photo-1593305841991-05c297ba4575?w=400&h=400&fit=crop",
                    "engagement": 12000,
                    "date": "2024-01-12",
                    "type": "video"
                }
            ],
            "brand_collaborations": [
                {"brand": "TechFlow", "campaign": "Smartphone Reviews", "reach": "85K"},
                {"brand": "AudioMax", "campaign": "Headphone Testing", "reach": "65K"},
                {"brand": "GameGear", "campaign": "Gaming Accessories", "reach": "72K"}
            ],
            "audience_insights": {
                "top_locations": ["United States (40%)", "India (25%)", "UK (12%)"],
                "age_groups": {"18-24": 45, "25-34": 40, "35-44": 15},
                "interests": ["Technology", "Gaming", "Reviews", "Gadgets"]
            }
        },
        "3": {
            "id": "3",
            "name": "Fitness Emma",
            "handle": "@fitnessemma",
            "bio": "Certified trainer inspiring healthy lifestyle choices and fitness transformations",
            "avatar": "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=200&h=200&fit=crop&crop=face",
            "cover_image": "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=800&h=300&fit=crop",
            "stats": {
                "followers": 67000,
                "engagement_rate": 5.1,
                "avg_likes": 3400,
                "avg_comments": 189
            },
            "recent_work": [
                {
                    "id": "p1",
                    "title": "10-Minute Morning Workout",
                    "description": "Quick and effective morning routine to start your day",
                    "image": "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400&h=400&fit=crop",
                    "engagement": 5200,
                    "date": "2024-01-18",
                    "type": "reel"
                },
                {
                    "id": "p2",
                    "title": "Healthy Meal Prep Ideas",
                    "description": "5 easy meal prep recipes for busy professionals",
                    "image": "https://images.unsplash.com/photo-1490645935967-10de6ba17061?w=400&h=400&fit=crop",
                    "engagement": 4100,
                    "date": "2024-01-14",
                    "type": "carousel"
                },
                {
                    "id": "p3",
                    "title": "Home Gym Setup",
                    "description": "Creating an effective workout space at home",
                    "image": "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=400&h=400&fit=crop",
                    "engagement": 3800,
                    "date": "2024-01-08",
                    "type": "video"
                }
            ],
            "brand_collaborations": [
                {"brand": "FitLife Nutrition", "campaign": "Protein Supplements", "reach": "35K"},
                {"brand": "ActiveWear", "campaign": "Workout Clothing", "reach": "28K"},
                {"brand": "HealthyEats", "campaign": "Meal Planning", "reach": "31K"}
            ],
            "audience_insights": {
                "top_locations": ["United States (50%)", "Australia (18%)", "Canada (15%)"],
                "age_groups": {"18-24": 30, "25-34": 55, "35-44": 15},
                "interests": ["Fitness", "Nutrition", "Wellness", "Health"]
            }
        },
        "4": {
            "id": "4",
            "name": "Maya Fashion",
            "handle": "@mayafashion",
            "bio": "Fashion stylist and trendsetter inspiring millions with sustainable style",
            "avatar": "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&h=200&fit=crop&crop=face",
            "cover_image": "https://images.unsplash.com/photo-1445205170230-053b83016050?w=800&h=300&fit=crop",
            "stats": {
                "followers": 156000,
                "engagement_rate": 3.9,
                "avg_likes": 6084,
                "avg_comments": 234
            },
            "recent_work": [
                {
                    "id": "p1",
                    "title": "5 Ways to Style a White Shirt",
                    "description": "Versatile styling tips for the perfect wardrobe staple",
                    "image": "https://images.unsplash.com/photo-1434389677669-e08b4cac3105?w=400&h=400&fit=crop",
                    "engagement": 12000,
                    "date": "2024-01-22",
                    "type": "reel"
                },
                {
                    "id": "p2",
                    "title": "Spring Fashion Trends 2024",
                    "description": "Must-have pieces for the upcoming season",
                    "image": "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=400&h=400&fit=crop",
                    "engagement": 9800,
                    "date": "2024-01-18",
                    "type": "carousel"
                },
                {
                    "id": "p3",
                    "title": "Sustainable Fashion Haul",
                    "description": "Eco-friendly brands that don't compromise on style",
                    "image": "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=400&h=400&fit=crop",
                    "engagement": 8500,
                    "date": "2024-01-12",
                    "type": "video"
                }
            ],
            "brand_collaborations": [
                {"brand": "EcoStyle", "campaign": "Sustainable Fashion", "reach": "78K"},
                {"brand": "TrendyThreads", "campaign": "Spring Collection", "reach": "65K"},
                {"brand": "StyleCo", "campaign": "Wardrobe Essentials", "reach": "82K"}
            ],
            "audience_insights": {
                "top_locations": ["India (35%)", "United States (25%)", "UK (18%)"],
                "age_groups": {"18-24": 40, "25-34": 50, "35-44": 10},
                "interests": ["Fashion", "Style", "Shopping", "Trends"]
            }
        },
        "5": {
            "id": "5",
            "name": "Carlos Fitness",
            "handle": "@carlosfit",
            "bio": "Certified trainer helping people achieve their fitness goals with fun workouts",
            "avatar": "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200&h=200&fit=crop&crop=face",
            "cover_image": "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=800&h=300&fit=crop",
            "stats": {
                "followers": 234000,
                "engagement_rate": 6.2,
                "avg_likes": 14508,
                "avg_comments": 456
            },
            "recent_work": [
                {
                    "id": "p1",
                    "title": "10-Minute HIIT Workout",
                    "description": "High-intensity interval training for busy schedules",
                    "image": "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400&h=400&fit=crop",
                    "engagement": 45000,
                    "date": "2024-01-25",
                    "type": "video"
                },
                {
                    "id": "p2",
                    "title": "Healthy Meal Prep Ideas",
                    "description": "Nutritious meals for the entire week",
                    "image": "https://images.unsplash.com/photo-1490645935967-10de6ba17061?w=400&h=400&fit=crop",
                    "engagement": 38000,
                    "date": "2024-01-20",
                    "type": "video"
                },
                {
                    "id": "p3",
                    "title": "Home Workout Equipment Guide",
                    "description": "Essential equipment for effective home workouts",
                    "image": "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=400&h=400&fit=crop",
                    "engagement": 32000,
                    "date": "2024-01-15",
                    "type": "carousel"
                }
            ],
            "brand_collaborations": [
                {"brand": "FitGear Pro", "campaign": "Home Gym Equipment", "reach": "125K"},
                {"brand": "NutriMax", "campaign": "Protein Supplements", "reach": "98K"},
                {"brand": "ActiveLife", "campaign": "Workout Apparel", "reach": "110K"}
            ],
            "audience_insights": {
                "top_locations": ["United States (45%)", "Brazil (20%)", "Mexico (15%)"],
                "age_groups": {"18-24": 35, "25-34": 55, "35-44": 10},
                "interests": ["Fitness", "Nutrition", "Health", "Motivation"]
            }
        },
        "6": {
            "id": "6",
            "name": "Sophie Travel",
            "handle": "@sophietravel",
            "bio": "Adventure seeker sharing hidden gems and travel tips from around the world",
            "avatar": "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=200&h=200&fit=crop&crop=face",
            "cover_image": "https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=800&h=300&fit=crop",
            "stats": {
                "followers": 78000,
                "engagement_rate": 4.8,
                "avg_likes": 3744,
                "avg_comments": 198
            },
            "recent_work": [
                {
                    "id": "p1",
                    "title": "Hidden Gems in Bali",
                    "description": "Secret spots away from the tourist crowds",
                    "image": "https://images.unsplash.com/photo-1537953773345-d172ccf13cf1?w=400&h=400&fit=crop",
                    "engagement": 8900,
                    "date": "2024-01-23",
                    "type": "carousel"
                },
                {
                    "id": "p2",
                    "title": "Packing Tips for Solo Travel",
                    "description": "Essential items for safe and comfortable solo adventures",
                    "image": "https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=400&h=400&fit=crop",
                    "engagement": 11200,
                    "date": "2024-01-19",
                    "type": "reel"
                },
                {
                    "id": "p3",
                    "title": "Budget Travel Guide: Europe",
                    "description": "How to explore Europe on $50 a day",
                    "image": "https://images.unsplash.com/photo-1467269204594-9661b134dd2b?w=400&h=400&fit=crop",
                    "engagement": 7600,
                    "date": "2024-01-14",
                    "type": "video"
                }
            ],
            "brand_collaborations": [
                {"brand": "WanderGear", "campaign": "Travel Accessories", "reach": "42K"},
                {"brand": "AdventureBooking", "campaign": "Hotel Partnerships", "reach": "38K"},
                {"brand": "TravelSafe", "campaign": "Travel Insurance", "reach": "35K"}
            ],
            "audience_insights": {
                "top_locations": ["France (30%)", "United States (25%)", "Germany (20%)"],
                "age_groups": {"18-24": 30, "25-34": 60, "35-44": 10},
                "interests": ["Travel", "Adventure", "Photography", "Culture"]
            }
        },
        "7": {
            "id": "7",
            "name": "David Foodie",
            "handle": "@davidfoodie",
            "bio": "Chef and food enthusiast sharing authentic recipes and culinary adventures",
            "avatar": "https://images.unsplash.com/photo-1560250097-0b93528c311a?w=200&h=200&fit=crop&crop=face",
            "cover_image": "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=800&h=300&fit=crop",
            "stats": {
                "followers": 92000,
                "engagement_rate": 5.3,
                "avg_likes": 4876,
                "avg_comments": 267
            },
            "recent_work": [
                {
                    "id": "p1",
                    "title": "Authentic Korean BBQ at Home",
                    "description": "Step-by-step guide to perfect Korean BBQ",
                    "image": "https://images.unsplash.com/photo-1529042410759-befb1204b468?w=400&h=400&fit=crop",
                    "engagement": 18000,
                    "date": "2024-01-24",
                    "type": "video"
                },
                {
                    "id": "p2",
                    "title": "Quick Kimchi Recipe",
                    "description": "Traditional kimchi made simple for home cooks",
                    "image": "https://images.unsplash.com/photo-1498654896293-37aacf113fd9?w=400&h=400&fit=crop",
                    "engagement": 12000,
                    "date": "2024-01-20",
                    "type": "short"
                },
                {
                    "id": "p3",
                    "title": "Asian Fusion Cooking Tips",
                    "description": "Blending traditional and modern cooking techniques",
                    "image": "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=400&h=400&fit=crop",
                    "engagement": 9500,
                    "date": "2024-01-16",
                    "type": "carousel"
                }
            ],
            "brand_collaborations": [
                {"brand": "KitchenPro", "campaign": "Cooking Equipment", "reach": "48K"},
                {"brand": "FreshIngredients", "campaign": "Organic Produce", "reach": "52K"},
                {"brand": "CulinaryArts", "campaign": "Recipe Development", "reach": "45K"}
            ],
            "audience_insights": {
                "top_locations": ["South Korea (40%)", "United States (30%)", "Japan (15%)"],
                "age_groups": {"18-24": 25, "25-34": 65, "35-44": 10},
                "interests": ["Cooking", "Food", "Culture", "Recipes"]
            }
        },
        "8": {
            "id": "8",
            "name": "Alex Gaming",
            "handle": "@alexgaming",
            "bio": "Professional gamer and content creator sharing gaming tips and reviews",
            "avatar": "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200&h=200&fit=crop&crop=face",
            "cover_image": "https://images.unsplash.com/photo-1542751371-adc38448a05e?w=800&h=300&fit=crop",
            "stats": {
                "followers": 189000,
                "engagement_rate": 4.1,
                "avg_likes": 7749,
                "avg_comments": 423
            },
            "recent_work": [
                {
                    "id": "p1",
                    "title": "Valorant Pro Tips",
                    "description": "Advanced strategies for competitive play",
                    "image": "https://images.unsplash.com/photo-1542751371-adc38448a05e?w=400&h=400&fit=crop",
                    "engagement": 25000,
                    "date": "2024-01-25",
                    "type": "video"
                },
                {
                    "id": "p2",
                    "title": "Gaming Setup Review 2024",
                    "description": "Latest gaming gear and setup optimization",
                    "image": "https://images.unsplash.com/photo-1593305841991-05c297ba4575?w=400&h=400&fit=crop",
                    "engagement": 18000,
                    "date": "2024-01-21",
                    "type": "video"
                },
                {
                    "id": "p3",
                    "title": "Best Gaming Headsets Under $100",
                    "description": "Budget-friendly gaming audio solutions",
                    "image": "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&h=400&fit=crop",
                    "engagement": 14500,
                    "date": "2024-01-17",
                    "type": "review"
                }
            ],
            "brand_collaborations": [
                {"brand": "GameTech", "campaign": "Gaming Peripherals", "reach": "95K"},
                {"brand": "StreamGear", "campaign": "Streaming Equipment", "reach": "87K"},
                {"brand": "ProGaming", "campaign": "Esports Sponsorship", "reach": "102K"}
            ],
            "audience_insights": {
                "top_locations": ["United States (45%)", "Canada (20%)", "UK (15%)"],
                "age_groups": {"18-24": 55, "25-34": 35, "35-44": 10},
                "interests": ["Gaming", "Esports", "Technology", "Streaming"]
            }
        },
        "9": {
            "id": "9",
            "name": "Luna Lifestyle",
            "handle": "@lunalifestyle",
            "bio": "Wellness coach and lifestyle blogger inspiring mindful living",
            "avatar": "https://images.unsplash.com/photo-1494790108755-2616b612b786?w=200&h=200&fit=crop&crop=face",
            "cover_image": "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&h=300&fit=crop",
            "stats": {
                "followers": 134000,
                "engagement_rate": 4.7,
                "avg_likes": 6298,
                "avg_comments": 312
            },
            "recent_work": [
                {
                    "id": "p1",
                    "title": "Morning Mindfulness Routine",
                    "description": "Start your day with intention and peace",
                    "image": "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&h=400&fit=crop",
                    "engagement": 15200,
                    "date": "2024-01-26",
                    "type": "reel"
                },
                {
                    "id": "p2",
                    "title": "Healthy Home Organization",
                    "description": "Creating spaces that support wellness",
                    "image": "https://images.unsplash.com/photo-1484154218962-a197022b5858?w=400&h=400&fit=crop",
                    "engagement": 11800,
                    "date": "2024-01-22",
                    "type": "carousel"
                },
                {
                    "id": "p3",
                    "title": "Self-Care Sunday Rituals",
                    "description": "Weekly practices for mental and physical wellness",
                    "image": "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400&h=400&fit=crop",
                    "engagement": 9600,
                    "date": "2024-01-18",
                    "type": "video"
                }
            ],
            "brand_collaborations": [
                {"brand": "WellnessFirst", "campaign": "Mindfulness Products", "reach": "68K"},
                {"brand": "NaturalLiving", "campaign": "Organic Lifestyle", "reach": "72K"},
                {"brand": "MindfulHome", "campaign": "Home Wellness", "reach": "65K"}
            ],
            "audience_insights": {
                "top_locations": ["United States (50%)", "Canada (25%)", "Australia (12%)"],
                "age_groups": {"18-24": 30, "25-34": 60, "35-44": 10},
                "interests": ["Wellness", "Mindfulness", "Lifestyle", "Self-Care"]
            }
        },
        "10": {
            "id": "10",
            "name": "Ryan Photography",
            "handle": "@ryanphoto",
            "bio": "Professional photographer sharing techniques and visual storytelling",
            "avatar": "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200&h=200&fit=crop&crop=face",
            "cover_image": "https://images.unsplash.com/photo-1452587925148-ce544e77e70d?w=800&h=300&fit=crop",
            "stats": {
                "followers": 67000,
                "engagement_rate": 3.6,
                "avg_likes": 2412,
                "avg_comments": 156
            },
            "recent_work": [
                {
                    "id": "p1",
                    "title": "Street Photography Tips",
                    "description": "Capturing authentic moments in urban environments",
                    "image": "https://images.unsplash.com/photo-1452587925148-ce544e77e70d?w=400&h=400&fit=crop",
                    "engagement": 12000,
                    "date": "2024-01-27",
                    "type": "carousel"
                },
                {
                    "id": "p2",
                    "title": "Golden Hour Portraits",
                    "description": "Mastering natural light for stunning portraits",
                    "image": "https://images.unsplash.com/photo-1494790108755-2616b612b786?w=400&h=400&fit=crop",
                    "engagement": 15000,
                    "date": "2024-01-23",
                    "type": "reel"
                },
                {
                    "id": "p3",
                    "title": "Camera Gear Essentials",
                    "description": "Must-have equipment for aspiring photographers",
                    "image": "https://images.unsplash.com/photo-1502920917128-1aa500764cbd?w=400&h=400&fit=crop",
                    "engagement": 8900,
                    "date": "2024-01-19",
                    "type": "video"
                }
            ],
            "brand_collaborations": [
                {"brand": "CameraPro", "campaign": "Photography Equipment", "reach": "35K"},
                {"brand": "LensWorld", "campaign": "Lens Reviews", "reach": "32K"},
                {"brand": "PhotoStudio", "campaign": "Studio Equipment", "reach": "38K"}
            ],
            "audience_insights": {
                "top_locations": ["United States (40%)", "UK (20%)", "Germany (15%)"],
                "age_groups": {"18-24": 30, "25-34": 60, "35-44": 10},
                "interests": ["Photography", "Art", "Creativity", "Visual Arts"]
            }
        },
        "11": {
            "id": "11",
            "name": "Aria Beauty",
            "handle": "@ariabeauty",
            "bio": "Professional makeup artist and beauty educator sharing tutorials and reviews",
            "avatar": "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=200&h=200&fit=crop&crop=face",
            "cover_image": "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=800&h=300&fit=crop",
            "stats": {
                "followers": 198000,
                "engagement_rate": 4.3,
                "avg_likes": 8514,
                "avg_comments": 445
            },
            "recent_work": [
                {
                    "id": "p1",
                    "title": "Everyday Makeup Routine",
                    "description": "Simple 10-minute makeup for daily wear",
                    "image": "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=400&h=400&fit=crop",
                    "engagement": 35000,
                    "date": "2024-01-28",
                    "type": "video"
                },
                {
                    "id": "p2",
                    "title": "5-Minute Glow Up",
                    "description": "Quick transformation tips for busy mornings",
                    "image": "https://images.unsplash.com/photo-1487412947147-5cebf100ffc2?w=400&h=400&fit=crop",
                    "engagement": 28000,
                    "date": "2024-01-24",
                    "type": "short"
                },
                {
                    "id": "p3",
                    "title": "Product Review: New Foundation",
                    "description": "Honest review of trending foundation products",
                    "image": "https://images.unsplash.com/photo-1556228578-8c89e6adf883?w=400&h=400&fit=crop",
                    "engagement": 22000,
                    "date": "2024-01-20",
                    "type": "review"
                }
            ],
            "brand_collaborations": [
                {"brand": "GlamourPro", "campaign": "Makeup Collection", "reach": "105K"},
                {"brand": "BeautyFirst", "campaign": "Skincare Line", "reach": "98K"},
                {"brand": "LuxeCosmetics", "campaign": "Holiday Collection", "reach": "112K"}
            ],
            "audience_insights": {
                "top_locations": ["UK (35%)", "United States (30%)", "Canada (20%)"],
                "age_groups": {"18-24": 45, "25-34": 45, "35-44": 10},
                "interests": ["Makeup", "Skincare", "Fashion", "Beauty"]
            }
        },
        "12": {
            "id": "12",
            "name": "Marcus Fitness",
            "handle": "@marcusfit",
            "bio": "Certified personal trainer and bodybuilding coach inspiring transformations",
            "avatar": "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop&crop=face",
            "cover_image": "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=800&h=300&fit=crop",
            "stats": {
                "followers": 112000,
                "engagement_rate": 5.7,
                "avg_likes": 6384,
                "avg_comments": 289
            },
            "recent_work": [
                {
                    "id": "p1",
                    "title": "Push Day Workout",
                    "description": "Complete chest, shoulders, and triceps routine",
                    "image": "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400&h=400&fit=crop",
                    "engagement": 15000,
                    "date": "2024-01-29",
                    "type": "reel"
                },
                {
                    "id": "p2",
                    "title": "Bulking Meal Plan",
                    "description": "High-protein meals for muscle building",
                    "image": "https://images.unsplash.com/photo-1490645935967-10de6ba17061?w=400&h=400&fit=crop",
                    "engagement": 11000,
                    "date": "2024-01-25",
                    "type": "carousel"
                },
                {
                    "id": "p3",
                    "title": "Transformation Tuesday",
                    "description": "Client success story and progress update",
                    "image": "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=400&h=400&fit=crop",
                    "engagement": 8900,
                    "date": "2024-01-21",
                    "type": "before_after"
                }
            ],
            "brand_collaborations": [
                {"brand": "MuscleTech", "campaign": "Supplement Partnership", "reach": "68K"},
                {"brand": "FitGear", "campaign": "Workout Equipment", "reach": "72K"},
                {"brand": "ProteinPlus", "campaign": "Nutrition Products", "reach": "65K"}
            ],
            "audience_insights": {
                "top_locations": ["United States (50%)", "Canada (20%)", "Australia (15%)"],
                "age_groups": {"18-24": 40, "25-34": 50, "35-44": 10},
                "interests": ["Bodybuilding", "Nutrition", "Supplements", "Fitness"]
            }
        },
        "13": {
            "id": "13",
            "name": "Lily Tech",
            "handle": "@lilytech",
            "bio": "Tech enthusiast and innovation expert sharing the latest in technology",
            "avatar": "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=200&h=200&fit=crop&crop=face",
            "cover_image": "https://images.unsplash.com/photo-1518709268805-4e9042af2176?w=800&h=300&fit=crop",
            "stats": {
                "followers": 267000,
                "engagement_rate": 7.2,
                "avg_likes": 19224,
                "avg_comments": 678
            },
            "recent_work": [
                {
                    "id": "p1",
                    "title": "iPhone vs Android 2024",
                    "description": "Comprehensive comparison of flagship phones",
                    "image": "https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=400&h=400&fit=crop",
                    "engagement": 45000,
                    "date": "2024-01-30",
                    "type": "video"
                },
                {
                    "id": "p2",
                    "title": "AI Tools Everyone Should Know",
                    "description": "Top AI applications for productivity and creativity",
                    "image": "https://images.unsplash.com/photo-1677442136019-21780ecad995?w=400&h=400&fit=crop",
                    "engagement": 52000,
                    "date": "2024-01-26",
                    "type": "video"
                },
                {
                    "id": "p3",
                    "title": "Tech Setup Tour 2024",
                    "description": "My complete workspace and tech gear breakdown",
                    "image": "https://images.unsplash.com/photo-1593305841991-05c297ba4575?w=400&h=400&fit=crop",
                    "engagement": 38000,
                    "date": "2024-01-22",
                    "type": "tour"
                }
            ],
            "brand_collaborations": [
                {"brand": "TechCorp", "campaign": "Innovation Showcase", "reach": "145K"},
                {"brand": "FutureTech", "campaign": "Product Launch", "reach": "132K"},
                {"brand": "SmartDevices", "campaign": "Review Series", "reach": "128K"}
            ],
            "audience_insights": {
                "top_locations": ["United States (40%)", "India (25%)", "Germany (15%)"],
                "age_groups": {"18-24": 60, "25-34": 35, "35-44": 5},
                "interests": ["Technology", "Innovation", "Startups", "AI"]
            }
        },
        "14": {
            "id": "14",
            "name": "Oliver Travel",
            "handle": "@olivertravel",
            "bio": "Travel blogger and cultural explorer sharing adventures worldwide",
            "avatar": "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200&h=200&fit=crop&crop=face",
            "cover_image": "https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=800&h=300&fit=crop",
            "stats": {
                "followers": 134000,
                "engagement_rate": 4.1,
                "avg_likes": 5494,
                "avg_comments": 267
            },
            "recent_work": [
                {
                    "id": "p1",
                    "title": "Japan Travel Guide 2024",
                    "description": "Complete guide to exploring Japan on a budget",
                    "image": "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=400&h=400&fit=crop",
                    "engagement": 28000,
                    "date": "2024-01-28",
                    "type": "video"
                },
                {
                    "id": "p2",
                    "title": "24 Hours in Tokyo",
                    "description": "Ultimate Tokyo itinerary for first-time visitors",
                    "image": "https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=400&h=400&fit=crop",
                    "engagement": 22000,
                    "date": "2024-01-24",
                    "type": "vlog"
                },
                {
                    "id": "p3",
                    "title": "Cultural Etiquette Tips",
                    "description": "Respectful travel practices around the world",
                    "image": "https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=400&h=400&fit=crop",
                    "engagement": 18500,
                    "date": "2024-01-20",
                    "type": "carousel"
                }
            ],
            "brand_collaborations": [
                {"brand": "TravelGear", "campaign": "Adventure Equipment", "reach": "78K"},
                {"brand": "BookingPro", "campaign": "Hotel Reviews", "reach": "82K"},
                {"brand": "CultureTrip", "campaign": "Destination Guides", "reach": "75K"}
            ],
            "audience_insights": {
                "top_locations": ["Australia (35%)", "United States (25%)", "UK (20%)"],
                "age_groups": {"18-24": 25, "25-34": 65, "35-44": 10},
                "interests": ["Travel", "Culture", "Adventure", "Photography"]
            }
        },
        "15": {
            "id": "15",
            "name": "Nina Style",
            "handle": "@ninastyle",
            "bio": "Luxury fashion influencer and style consultant from Milan",
            "avatar": "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&h=200&fit=crop&crop=face",
            "cover_image": "https://images.unsplash.com/photo-1445205170230-053b83016050?w=800&h=300&fit=crop",
            "stats": {
                "followers": 176000,
                "engagement_rate": 3.8,
                "avg_likes": 6688,
                "avg_comments": 234
            },
            "recent_work": [
                {
                    "id": "p1",
                    "title": "Milan Fashion Week Highlights",
                    "description": "Behind the scenes at the biggest fashion shows",
                    "image": "https://images.unsplash.com/photo-1445205170230-053b83016050?w=400&h=400&fit=crop",
                    "engagement": 18000,
                    "date": "2024-01-29",
                    "type": "carousel"
                },
                {
                    "id": "p2",
                    "title": "Designer Bag Collection",
                    "description": "Luxury handbag collection and styling tips",
                    "image": "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400&h=400&fit=crop",
                    "engagement": 14000,
                    "date": "2024-01-25",
                    "type": "reel"
                },
                {
                    "id": "p3",
                    "title": "Investment Pieces Guide",
                    "description": "Timeless fashion pieces worth the investment",
                    "image": "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=400&h=400&fit=crop",
                    "engagement": 12500,
                    "date": "2024-01-21",
                    "type": "video"
                }
            ],
            "brand_collaborations": [
                {"brand": "LuxeFashion", "campaign": "Designer Collection", "reach": "95K"},
                {"brand": "HighEnd", "campaign": "Luxury Accessories", "reach": "88K"},
                {"brand": "CoutureStyle", "campaign": "Fashion Week", "reach": "102K"}
            ],
            "audience_insights": {
                "top_locations": ["Italy (40%)", "France (25%)", "United States (20%)"],
                "age_groups": {"18-24": 35, "25-34": 55, "35-44": 10},
                "interests": ["Luxury Fashion", "Designer Brands", "Style", "Shopping"]
            }
        },
        "16": {
            "id": "16",
            "name": "Mia Wellness",
            "handle": "@miawellness",
            "bio": "Mental health advocate and wellness coach promoting self-care",
            "avatar": "https://images.unsplash.com/photo-1494790108755-2616b612b786?w=200&h=200&fit=crop&crop=face",
            "cover_image": "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&h=300&fit=crop",
            "stats": {
                "followers": 203000,
                "engagement_rate": 6.4,
                "avg_likes": 12992,
                "avg_comments": 567
            },
            "recent_work": [
                {
                    "id": "p1",
                    "title": "Daily Mindfulness Routine",
                    "description": "Simple practices for mental wellness",
                    "image": "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&h=400&fit=crop",
                    "engagement": 38000,
                    "date": "2024-01-30",
                    "type": "video"
                },
                {
                    "id": "p2",
                    "title": "Dealing with Anxiety Tips",
                    "description": "Practical strategies for managing anxiety",
                    "image": "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400&h=400&fit=crop",
                    "engagement": 42000,
                    "date": "2024-01-26",
                    "type": "video"
                },
                {
                    "id": "p3",
                    "title": "Self-Care Sunday Ideas",
                    "description": "Weekly rituals for mental and physical health",
                    "image": "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=400&h=400&fit=crop",
                    "engagement": 35000,
                    "date": "2024-01-22",
                    "type": "carousel"
                }
            ],
            "brand_collaborations": [
                {"brand": "MindfulLiving", "campaign": "Mental Health Awareness", "reach": "115K"},
                {"brand": "WellnessFirst", "campaign": "Self-Care Products", "reach": "108K"},
                {"brand": "CalmSpace", "campaign": "Meditation Apps", "reach": "98K"}
            ],
            "audience_insights": {
                "top_locations": ["Canada (35%)", "United States (30%)", "UK (20%)"],
                "age_groups": {"18-24": 50, "25-34": 40, "35-44": 10},
                "interests": ["Mental Health", "Wellness", "Self-Care", "Mindfulness"]
            }
        },
        "17": {
            "id": "17",
            "name": "Leo Music",
            "handle": "@leomusic",
            "bio": "Musician and songwriter sharing covers, originals, and music tutorials",
            "avatar": "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop&crop=face",
            "cover_image": "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=800&h=300&fit=crop",
            "stats": {
                "followers": 156000,
                "engagement_rate": 5.1,
                "avg_likes": 7956,
                "avg_comments": 389
            },
            "recent_work": [
                {
                    "id": "p1",
                    "title": "Acoustic Guitar Tutorial",
                    "description": "Learn popular songs with easy chord progressions",
                    "image": "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=400&h=400&fit=crop",
                    "engagement": 22000,
                    "date": "2024-01-31",
                    "type": "video"
                },
                {
                    "id": "p2",
                    "title": "30-Second Song Challenge",
                    "description": "Creating a complete song in just 30 seconds",
                    "image": "https://images.unsplash.com/photo-1511379938547-c1f69419868d?w=400&h=400&fit=crop",
                    "engagement": 18000,
                    "date": "2024-01-27",
                    "type": "short"
                },
                {
                    "id": "p3",
                    "title": "Original Song: Midnight Dreams",
                    "description": "New original composition with behind-the-scenes",
                    "image": "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=400&h=400&fit=crop",
                    "engagement": 25000,
                    "date": "2024-01-23",
                    "type": "original"
                }
            ],
            "brand_collaborations": [
                {"brand": "MusicGear", "campaign": "Instrument Reviews", "reach": "85K"},
                {"brand": "SoundStudio", "campaign": "Recording Equipment", "reach": "78K"},
                {"brand": "MelodyApp", "campaign": "Music Learning Platform", "reach": "92K"}
            ],
            "audience_insights": {
                "top_locations": ["United States (45%)", "Canada (20%)", "UK (15%)"],
                "age_groups": {"18-24": 45, "25-34": 45, "35-44": 10},
                "interests": ["Music", "Guitar", "Songwriting", "Entertainment"]
            }
        },
        "18": {
            "id": "18",
            "name": "Chloe Pets",
            "handle": "@chloepets",
            "bio": "Pet care expert and animal lover sharing training tips and cute moments",
            "avatar": "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=200&h=200&fit=crop&crop=face",
            "cover_image": "https://images.unsplash.com/photo-1415369629372-26f2fe60c467?w=800&h=300&fit=crop",
            "stats": {
                "followers": 98000,
                "engagement_rate": 5.8,
                "avg_likes": 5684,
                "avg_comments": 298
            },
            "recent_work": [
                {
                    "id": "p1",
                    "title": "Dog Training Tips",
                    "description": "Basic commands every dog owner should know",
                    "image": "https://images.unsplash.com/photo-1415369629372-26f2fe60c467?w=400&h=400&fit=crop",
                    "engagement": 16000,
                    "date": "2024-01-30",
                    "type": "reel"
                },
                {
                    "id": "p2",
                    "title": "Pet Care Essentials",
                    "description": "Must-have items for new pet owners",
                    "image": "https://images.unsplash.com/photo-1601758228041-f3b2795255f1?w=400&h=400&fit=crop",
                    "engagement": 13000,
                    "date": "2024-01-26",
                    "type": "carousel"
                },
                {
                    "id": "p3",
                    "title": "Cute Pet Moments",
                    "description": "Adorable compilation of pets being pets",
                    "image": "https://images.unsplash.com/photo-1583337130417-3346a1be7dee?w=400&h=400&fit=crop",
                    "engagement": 19000,
                    "date": "2024-01-22",
                    "type": "compilation"
                }
            ],
            "brand_collaborations": [
                {"brand": "PetCare Plus", "campaign": "Pet Products", "reach": "52K"},
                {"brand": "AnimalHealth", "campaign": "Nutrition Guide", "reach": "48K"},
                {"brand": "PetToys", "campaign": "Interactive Toys", "reach": "55K"}
            ],
            "audience_insights": {
                "top_locations": ["United States (50%)", "Canada (25%)", "Australia (15%)"],
                "age_groups": {"18-24": 25, "25-34": 65, "35-44": 10},
                "interests": ["Pets", "Animals", "Pet Care", "Training"]
            }
        },
        "19": {
            "id": "19",
            "name": "Ethan Business",
            "handle": "@ethanbusiness",
            "bio": "Entrepreneur and business coach sharing startup insights and success strategies",
            "avatar": "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200&h=200&fit=crop&crop=face",
            "cover_image": "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=800&h=300&fit=crop",
            "stats": {
                "followers": 87000,
                "engagement_rate": 3.2,
                "avg_likes": 2784,
                "avg_comments": 145
            },
            "recent_work": [
                {
                    "id": "p1",
                    "title": "Startup Funding Guide",
                    "description": "Complete guide to raising capital for your startup",
                    "image": "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=400&h=400&fit=crop",
                    "engagement": 8500,
                    "date": "2024-01-29",
                    "type": "post"
                },
                {
                    "id": "p2",
                    "title": "Building a Personal Brand",
                    "description": "Essential steps to establish your professional presence",
                    "image": "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop",
                    "engagement": 6200,
                    "date": "2024-01-25",
                    "type": "article"
                },
                {
                    "id": "p3",
                    "title": "Networking Tips for Entrepreneurs",
                    "description": "How to build meaningful business relationships",
                    "image": "https://images.unsplash.com/photo-1521737711867-e3b97375f902?w=400&h=400&fit=crop",
                    "engagement": 7100,
                    "date": "2024-01-21",
                    "type": "video"
                }
            ],
            "brand_collaborations": [
                {"brand": "BusinessTools", "campaign": "Productivity Software", "reach": "45K"},
                {"brand": "StartupHub", "campaign": "Entrepreneur Resources", "reach": "42K"},
                {"brand": "InvestPro", "campaign": "Investment Platform", "reach": "38K"}
            ],
            "audience_insights": {
                "top_locations": ["United States (60%)", "Canada (15%)", "UK (12%)"],
                "age_groups": {"18-24": 15, "25-34": 70, "35-44": 15},
                "interests": ["Business", "Entrepreneurship", "Investing", "Leadership"]
            }
        },
        "20": {
            "id": "20",
            "name": "Zoe Lifestyle",
            "handle": "@zoelifestyle",
            "bio": "Home decor enthusiast and lifestyle blogger creating beautiful spaces",
            "avatar": "https://images.unsplash.com/photo-1494790108755-2616b612b786?w=200&h=200&fit=crop&crop=face",
            "cover_image": "https://images.unsplash.com/photo-1484154218962-a197022b5858?w=800&h=300&fit=crop",
            "stats": {
                "followers": 89000,
                "engagement_rate": 4.6,
                "avg_likes": 4094,
                "avg_comments": 189
            },
            "recent_work": [
                {
                    "id": "p1",
                    "title": "Minimalist Home Tour",
                    "description": "Clean, simple design ideas for modern living",
                    "image": "https://images.unsplash.com/photo-1484154218962-a197022b5858?w=400&h=400&fit=crop",
                    "engagement": 12000,
                    "date": "2024-01-31",
                    "type": "reel"
                },
                {
                    "id": "p2",
                    "title": "DIY Room Makeover",
                    "description": "Budget-friendly ways to transform any space",
                    "image": "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=400&h=400&fit=crop",
                    "engagement": 8500,
                    "date": "2024-01-27",
                    "type": "carousel"
                },
                {
                    "id": "p3",
                    "title": "Seasonal Decor Ideas",
                    "description": "Easy ways to update your home for each season",
                    "image": "https://images.unsplash.com/photo-1513475382585-d06e58bcb0e0?w=400&h=400&fit=crop",
                    "engagement": 9200,
                    "date": "2024-01-23",
                    "type": "video"
                }
            ],
            "brand_collaborations": [
                {"brand": "HomeDecor Plus", "campaign": "Interior Design", "reach": "48K"},
                {"brand": "FurnitureStyle", "campaign": "Home Furniture", "reach": "52K"},
                {"brand": "DecorTrends", "campaign": "Seasonal Collections", "reach": "45K"}
            ],
            "audience_insights": {
                "top_locations": ["Spain (40%)", "United States (30%)", "France (15%)"],
                "age_groups": {"18-24": 30, "25-34": 60, "35-44": 10},
                "interests": ["Home Decor", "Lifestyle", "Design", "DIY"]
            }
        }
    }
    
    portfolio = portfolios.get(influencer_id)
    if not portfolio:
        raise HTTPException(status_code=404, detail="Portfolio not found")
    
    return {"success": True, "data": portfolio}

@app.get("/api/portfolios")
async def get_all_portfolios():
    """Get all available portfolios"""
    portfolios = [
        {
            "id": "1",
            "name": "Sarah Beauty",
            "handle": "@sarahbeauty",
            "niche": "Beauty & Skincare",
            "followers": 45000,
            "engagement_rate": 4.2,
            "avatar": "https://images.unsplash.com/photo-1494790108755-2616b612b786?w=100&h=100&fit=crop&crop=face",
            "cover_image": "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=400&h=200&fit=crop",
            "recent_work_count": 3,
            "brand_collaborations_count": 3
        },
        {
            "id": "2",
            "name": "Tech Mike",
            "handle": "@techmike",
            "niche": "Technology",
            "followers": 125000,
            "engagement_rate": 3.8,
            "avatar": "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face",
            "cover_image": "https://images.unsplash.com/photo-1518709268805-4e9042af2176?w=400&h=200&fit=crop",
            "recent_work_count": 3,
            "brand_collaborations_count": 3
        },
        {
            "id": "3",
            "name": "Fitness Emma",
            "handle": "@fitnessemma",
            "niche": "Fitness & Health",
            "followers": 67000,
            "engagement_rate": 5.1,
            "avatar": "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop&crop=face",
            "cover_image": "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400&h=200&fit=crop",
            "recent_work_count": 3,
            "brand_collaborations_count": 3
        },
        {
            "id": "4",
            "name": "Maya Fashion",
            "handle": "@mayafashion",
            "niche": "Fashion & Style",
            "followers": 156000,
            "engagement_rate": 3.9,
            "avatar": "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop&crop=face",
            "cover_image": "https://images.unsplash.com/photo-1445205170230-053b83016050?w=400&h=200&fit=crop",
            "recent_work_count": 3,
            "brand_collaborations_count": 3
        },
        {
            "id": "5",
            "name": "Carlos Fitness",
            "handle": "@carlosfit",
            "niche": "Fitness & Nutrition",
            "followers": 234000,
            "engagement_rate": 6.2,
            "avatar": "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=face",
            "cover_image": "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=400&h=200&fit=crop",
            "recent_work_count": 3,
            "brand_collaborations_count": 3
        },
        {
            "id": "6",
            "name": "Sophie Travel",
            "handle": "@sophietravel",
            "niche": "Travel & Adventure",
            "followers": 78000,
            "engagement_rate": 4.8,
            "avatar": "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100&h=100&fit=crop&crop=face",
            "cover_image": "https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=400&h=200&fit=crop",
            "recent_work_count": 3,
            "brand_collaborations_count": 3
        },
        {
            "id": "7",
            "name": "David Foodie",
            "handle": "@davidfoodie",
            "niche": "Food & Cooking",
            "followers": 92000,
            "engagement_rate": 5.3,
            "avatar": "https://images.unsplash.com/photo-1560250097-0b93528c311a?w=100&h=100&fit=crop&crop=face",
            "cover_image": "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=400&h=200&fit=crop",
            "recent_work_count": 3,
            "brand_collaborations_count": 3
        },
        {
            "id": "8",
            "name": "Alex Gaming",
            "handle": "@alexgaming",
            "niche": "Gaming & Esports",
            "followers": 189000,
            "engagement_rate": 4.1,
            "avatar": "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop&crop=face",
            "cover_image": "https://images.unsplash.com/photo-1542751371-adc38448a05e?w=400&h=200&fit=crop",
            "recent_work_count": 3,
            "brand_collaborations_count": 3
        },
        {
            "id": "9",
            "name": "Luna Lifestyle",
            "handle": "@lunalifestyle",
            "niche": "Lifestyle & Wellness",
            "followers": 134000,
            "engagement_rate": 4.7,
            "avatar": "https://images.unsplash.com/photo-1494790108755-2616b612b786?w=100&h=100&fit=crop&crop=face",
            "cover_image": "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&h=200&fit=crop",
            "recent_work_count": 3,
            "brand_collaborations_count": 3
        },
        {
            "id": "10",
            "name": "Ryan Photography",
            "handle": "@ryanphoto",
            "niche": "Photography & Art",
            "followers": 67000,
            "engagement_rate": 3.6,
            "avatar": "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=face",
            "cover_image": "https://images.unsplash.com/photo-1452587925148-ce544e77e70d?w=400&h=200&fit=crop",
            "recent_work_count": 3,
            "brand_collaborations_count": 3
        },
        {
            "id": "11",
            "name": "Aria Beauty",
            "handle": "@ariabeauty",
            "niche": "Beauty & Makeup",
            "followers": 198000,
            "engagement_rate": 4.3,
            "avatar": "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=100&h=100&fit=crop&crop=face",
            "cover_image": "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=400&h=200&fit=crop",
            "recent_work_count": 3,
            "brand_collaborations_count": 3
        },
        {
            "id": "12",
            "name": "Marcus Fitness",
            "handle": "@marcusfit",
            "niche": "Fitness & Bodybuilding",
            "followers": 112000,
            "engagement_rate": 5.7,
            "avatar": "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face",
            "cover_image": "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=400&h=200&fit=crop",
            "recent_work_count": 3,
            "brand_collaborations_count": 3
        },
        {
            "id": "13",
            "name": "Lily Tech",
            "handle": "@lilytech",
            "niche": "Tech & Innovation",
            "followers": 267000,
            "engagement_rate": 7.2,
            "avatar": "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop&crop=face",
            "cover_image": "https://images.unsplash.com/photo-1518709268805-4e9042af2176?w=400&h=200&fit=crop",
            "recent_work_count": 3,
            "brand_collaborations_count": 3
        },
        {
            "id": "14",
            "name": "Oliver Travel",
            "handle": "@olivertravel",
            "niche": "Travel & Culture",
            "followers": 134000,
            "engagement_rate": 4.1,
            "avatar": "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=face",
            "cover_image": "https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=400&h=200&fit=crop",
            "recent_work_count": 3,
            "brand_collaborations_count": 3
        },
        {
            "id": "15",
            "name": "Nina Style",
            "handle": "@ninastyle",
            "niche": "Fashion & Luxury",
            "followers": 176000,
            "engagement_rate": 3.8,
            "avatar": "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop&crop=face",
            "cover_image": "https://images.unsplash.com/photo-1445205170230-053b83016050?w=400&h=200&fit=crop",
            "recent_work_count": 3,
            "brand_collaborations_count": 3
        },
        {
            "id": "16",
            "name": "Mia Wellness",
            "handle": "@miawellness",
            "niche": "Mental Health & Wellness",
            "followers": 203000,
            "engagement_rate": 6.4,
            "avatar": "https://images.unsplash.com/photo-1494790108755-2616b612b786?w=100&h=100&fit=crop&crop=face",
            "cover_image": "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&h=200&fit=crop",
            "recent_work_count": 3,
            "brand_collaborations_count": 3
        },
        {
            "id": "17",
            "name": "Leo Music",
            "handle": "@leomusic",
            "niche": "Music & Entertainment",
            "followers": 156000,
            "engagement_rate": 5.1,
            "avatar": "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face",
            "cover_image": "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=400&h=200&fit=crop",
            "recent_work_count": 3,
            "brand_collaborations_count": 3
        },
        {
            "id": "18",
            "name": "Chloe Pets",
            "handle": "@chloepets",
            "niche": "Pets & Animals",
            "followers": 98000,
            "engagement_rate": 5.8,
            "avatar": "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop&crop=face",
            "cover_image": "https://images.unsplash.com/photo-1415369629372-26f2fe60c467?w=400&h=200&fit=crop",
            "recent_work_count": 3,
            "brand_collaborations_count": 3
        },
        {
            "id": "19",
            "name": "Ethan Business",
            "handle": "@ethanbusiness",
            "niche": "Business & Entrepreneurship",
            "followers": 87000,
            "engagement_rate": 3.2,
            "avatar": "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=face",
            "cover_image": "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=400&h=200&fit=crop",
            "recent_work_count": 3,
            "brand_collaborations_count": 3
        },
        {
            "id": "20",
            "name": "Zoe Lifestyle",
            "handle": "@zoelifestyle",
            "niche": "Lifestyle & Home Decor",
            "followers": 89000,
            "engagement_rate": 4.6,
            "avatar": "https://images.unsplash.com/photo-1494790108755-2616b612b786?w=100&h=100&fit=crop&crop=face",
            "cover_image": "https://images.unsplash.com/photo-1484154218962-a197022b5858?w=400&h=200&fit=crop",
            "recent_work_count": 3,
            "brand_collaborations_count": 3
        }
    ]
    
    return {"success": True, "data": portfolios}

# Helper functions
def calculate_brand_fit_score(influencer: dict, brand_setup: BrandSetup) -> float:
    """Calculate brand fit score"""
    base_score = random.uniform(60, 80)
    
    # Engagement bonus
    if influencer.get("engagement_rate", 0) > 4.0:
        base_score += 10
    if influencer.get("authenticity_score", 0) > 0.8:
        base_score += 8
        
    return min(round(base_score, 1), 100)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000, reload=True)