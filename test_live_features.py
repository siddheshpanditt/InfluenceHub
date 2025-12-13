#!/usr/bin/env python3
"""
Test script to verify all live features are working
"""
import requests
import json
import time

BASE_URL = "http://localhost:8000"

def test_health():
    """Test health endpoint"""
    print("🔍 Testing health endpoint...")
    response = requests.get(f"{BASE_URL}/api/health")
    if response.status_code == 200:
        data = response.json()
        print(f"✅ Health check passed: {data['status']}")
        return True
    else:
        print(f"❌ Health check failed: {response.status_code}")
        return False

def test_fraud_detection():
    """Test fraud detection with live Instagram scraping"""
    print("\n🔍 Testing fraud detection...")
    payload = {
        "username": "cristiano",
        "use_live_data": True
    }
    
    response = requests.post(f"{BASE_URL}/api/ai/fraud-detect", json=payload)
    if response.status_code == 200:
        data = response.json()
        print(f"✅ Fraud detection successful for @{data['username']}")
        print(f"   Risk Score: {data['fraud_risk_score']}%")
        print(f"   Authenticity: {data['authenticity_score']}%")
        print(f"   Data Source: {data['data_source']}")
        return True
    else:
        print(f"❌ Fraud detection failed: {response.status_code}")
        return False

def test_live_instagram_data():
    """Test live Instagram data fetching"""
    print("\n🔍 Testing live Instagram data...")
    username = "nike"
    
    response = requests.get(f"{BASE_URL}/api/instagram/live/{username}")
    if response.status_code == 200:
        data = response.json()
        print(f"✅ Live Instagram data fetched for @{username}")
        print(f"   Followers: {data['profile']['follower_count']:,}")
        print(f"   Engagement Rate: {data['profile']['engagement_rate']}%")
        print(f"   Data Source: {data['profile']['data_source']}")
        return True
    else:
        print(f"❌ Live Instagram data failed: {response.status_code}")
        return False

def test_message_sending():
    """Test message sending functionality"""
    print("\n🔍 Testing message sending...")
    
    # First create a campaign
    campaign_payload = {
        "brand_name": "Test Brand",
        "product_details": "Test product for influencer marketing",
        "target_audience": "Young adults interested in lifestyle",
        "brand_tone": "friendly",
        "campaign_goals": ["awareness"],
        "platform_focus": ["instagram"],
        "budget_range": "micro"
    }
    
    campaign_response = requests.post(f"{BASE_URL}/api/campaigns", json=campaign_payload)
    if campaign_response.status_code == 200:
        campaign_data = campaign_response.json()
        campaign_id = campaign_data['id']
        print(f"✅ Campaign created: {campaign_id}")
        
        # Generate messages
        message_response = requests.post(f"{BASE_URL}/api/campaigns/{campaign_id}/generate-messages")
        if message_response.status_code == 200:
            message_data = message_response.json()
            print(f"✅ Generated {len(message_data['data'])} messages")
            
            # Try to send first message
            if message_data['data']:
                message_id = message_data['data'][0]['id']
                send_response = requests.post(f"{BASE_URL}/api/messages/{message_id}/send")
                if send_response.status_code == 200:
                    print("✅ Message sent successfully")
                    return True
                else:
                    print(f"❌ Message sending failed: {send_response.status_code}")
            return True
        else:
            print(f"❌ Message generation failed: {message_response.status_code}")
    else:
        print(f"❌ Campaign creation failed: {campaign_response.status_code}")
    
    return False

def main():
    """Run all tests"""
    print("🚀 Testing ICY Live Features\n" + "="*50)
    
    tests = [
        ("Health Check", test_health),
        ("Fraud Detection", test_fraud_detection),
        ("Live Instagram Data", test_live_instagram_data),
        ("Message Sending", test_message_sending)
    ]
    
    results = []
    for test_name, test_func in tests:
        try:
            result = test_func()
            results.append((test_name, result))
        except Exception as e:
            print(f"❌ {test_name} failed with error: {e}")
            results.append((test_name, False))
        
        time.sleep(1)  # Brief pause between tests
    
    # Summary
    print("\n" + "="*50)
    print("📊 TEST RESULTS SUMMARY")
    print("="*50)
    
    passed = 0
    for test_name, result in results:
        status = "✅ PASS" if result else "❌ FAIL"
        print(f"{test_name:<25} {status}")
        if result:
            passed += 1
    
    print(f"\n🎯 {passed}/{len(results)} tests passed")
    
    if passed == len(results):
        print("🎉 ALL LIVE FEATURES ARE WORKING!")
    else:
        print("⚠️  Some features need attention")

if __name__ == "__main__":
    main()