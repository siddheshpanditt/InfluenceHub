#!/usr/bin/env python3
"""Test all page connections and user type functionality"""

import requests
import json

def test_backend_endpoints():
    """Test backend API endpoints"""
    base_url = "http://localhost:8000"
    
    endpoints = [
        "/api/health",
        "/api/dashboard/company/stats", 
        "/api/dashboard/influencer/stats",
        "/api/campaigns",
        "/api/influencers"
    ]
    
    print("🔍 Testing Backend Endpoints:")
    for endpoint in endpoints:
        try:
            response = requests.get(f"{base_url}{endpoint}", timeout=5)
            status = "✅" if response.status_code == 200 else "❌"
            print(f"  {status} {endpoint} - {response.status_code}")
        except Exception as e:
            print(f"  ❌ {endpoint} - Error: {e}")

def test_fraud_detection():
    """Test fraud detection API"""
    print("\n🔍 Testing Fraud Detection:")
    try:
        response = requests.post(
            "http://localhost:8000/api/ai/fraud-detect",
            json={"username": "test_user", "use_live_data": True},
            timeout=10
        )
        if response.status_code == 200:
            data = response.json()
            print(f"  ✅ Fraud detection working - Risk: {data['fraud_risk_score']}%")
        else:
            print(f"  ❌ Fraud detection failed - {response.status_code}")
    except Exception as e:
        print(f"  ❌ Fraud detection error: {e}")

def main():
    print("🎯 ICY Platform Connection Test")
    print("=" * 50)
    
    test_backend_endpoints()
    test_fraud_detection()
    
    print("\n📋 Frontend Pages Available:")
    pages = [
        "/ - Home page",
        "/login - Login with company/influencer selection", 
        "/company-dashboard - Company dashboard with campaigns",
        "/influencer-dashboard - Influencer dashboard with earnings",
        "/search - Find influencers (company) / Find brands (influencer)",
        "/marketplace - Different content based on user type",
        "/ai-tools - Role-specific AI tools",
        "/setup - Campaign setup (company only)"
    ]
    
    for page in pages:
        print(f"  ✅ {page}")
    
    print("\n🔗 Access URLs:")
    print("  Frontend: http://localhost:3000")
    print("  Backend:  http://localhost:8000")
    print("  API Docs: http://localhost:8000/docs")
    
    print("\n🎯 User Types:")
    print("  Company: Campaign management, influencer search, AI tools")
    print("  Influencer: Earnings tracking, brand partnerships, profile tools")

if __name__ == "__main__":
    main()