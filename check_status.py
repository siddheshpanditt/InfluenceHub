#!/usr/bin/env python3
"""
ICY Platform Status Checker
Verifies that all components are working correctly
"""

import requests
import json
import time
import sys
from datetime import datetime

# Colors for output
class Colors:
    GREEN = '\033[92m'
    RED = '\033[91m'
    YELLOW = '\033[93m'
    BLUE = '\033[94m'
    BOLD = '\033[1m'
    END = '\033[0m'

def print_status(message, status="info"):
    timestamp = datetime.now().strftime("%H:%M:%S")
    if status == "success":
        print(f"{Colors.GREEN}✅ [{timestamp}] {message}{Colors.END}")
    elif status == "error":
        print(f"{Colors.RED}❌ [{timestamp}] {message}{Colors.END}")
    elif status == "warning":
        print(f"{Colors.YELLOW}⚠️  [{timestamp}] {message}{Colors.END}")
    else:
        print(f"{Colors.BLUE}ℹ️  [{timestamp}] {message}{Colors.END}")

def check_backend():
    """Check if backend is running and healthy"""
    try:
        print_status("Checking backend health...")
        response = requests.get("http://localhost:8000/api/health", timeout=5)
        if response.status_code == 200:
            data = response.json()
            print_status(f"Backend is healthy - Version: {data.get('version', 'Unknown')}", "success")
            print_status(f"Influencers loaded: {data.get('influencers_loaded', 0)}", "info")
            return True
        else:
            print_status(f"Backend health check failed - Status: {response.status_code}", "error")
            return False
    except requests.exceptions.ConnectionError:
        print_status("Backend is not running on port 8000", "error")
        return False
    except Exception as e:
        print_status(f"Backend check failed: {str(e)}", "error")
        return False

def check_frontend():
    """Check if frontend is accessible"""
    try:
        print_status("Checking frontend accessibility...")
        response = requests.get("http://localhost:3000", timeout=5)
        if response.status_code == 200:
            print_status("Frontend is accessible", "success")
            return True
        else:
            print_status(f"Frontend check failed - Status: {response.status_code}", "error")
            return False
    except requests.exceptions.ConnectionError:
        print_status("Frontend is not running on port 3000", "error")
        return False
    except Exception as e:
        print_status(f"Frontend check failed: {str(e)}", "error")
        return False

def test_api_endpoints():
    """Test key API endpoints"""
    endpoints = [
        ("/", "Root endpoint"),
        ("/api/health", "Health check"),
        ("/docs", "API documentation"),
    ]
    
    print_status("Testing API endpoints...")
    all_passed = True
    
    for endpoint, description in endpoints:
        try:
            response = requests.get(f"http://localhost:8000{endpoint}", timeout=5)
            if response.status_code == 200:
                print_status(f"{description} - OK", "success")
            else:
                print_status(f"{description} - Failed ({response.status_code})", "error")
                all_passed = False
        except Exception as e:
            print_status(f"{description} - Error: {str(e)}", "error")
            all_passed = False
    
    return all_passed

def test_fraud_detection():
    """Test fraud detection endpoint"""
    try:
        print_status("Testing fraud detection...")
        payload = {
            "username": "test_user",
            "use_live_data": False
        }
        response = requests.post(
            "http://localhost:8000/api/ai/fraud-detect",
            json=payload,
            timeout=10
        )
        if response.status_code == 200:
            data = response.json()
            print_status(f"Fraud detection working - Risk score: {data.get('fraud_risk_score', 'N/A')}", "success")
            return True
        else:
            print_status(f"Fraud detection failed - Status: {response.status_code}", "warning")
            return False
    except Exception as e:
        print_status(f"Fraud detection test failed: {str(e)}", "warning")
        return False

def check_dependencies():
    """Check if all required dependencies are available"""
    print_status("Checking Python dependencies...")
    
    required_packages = [
        'fastapi',
        'uvicorn',
        'pydantic',
        'requests',
        'aiohttp',
        'bs4'
    ]
    
    missing_packages = []
    for package in required_packages:
        try:
            __import__(package)
            print_status(f"{package} - OK", "success")
        except ImportError:
            print_status(f"{package} - Missing", "error")
            missing_packages.append(package)
    
    if missing_packages:
        print_status(f"Missing packages: {', '.join(missing_packages)}", "error")
        print_status("Run: pip install -r backend/requirements.txt", "info")
        return False
    
    return True

def main():
    """Main status check function"""
    print(f"{Colors.BOLD}🎯 InfluenceHub Platform Status Check{Colors.END}")
    print("=" * 50)
    
    start_time = time.time()
    checks_passed = 0
    total_checks = 5
    
    # Check dependencies
    if check_dependencies():
        checks_passed += 1
    
    # Check backend
    if check_backend():
        checks_passed += 1
    
    # Check frontend
    if check_frontend():
        checks_passed += 1
    
    # Test API endpoints
    if test_api_endpoints():
        checks_passed += 1
    
    # Test fraud detection
    if test_fraud_detection():
        checks_passed += 1
    
    # Summary
    end_time = time.time()
    duration = round(end_time - start_time, 2)
    
    print("\n" + "=" * 50)
    print(f"{Colors.BOLD}Status Check Summary{Colors.END}")
    print(f"Checks passed: {checks_passed}/{total_checks}")
    print(f"Duration: {duration}s")
    
    if checks_passed == total_checks:
        print_status("🎉 All systems operational! InfluenceHub Platform is ready to use.", "success")
        print_status("Frontend: http://localhost:3000", "info")
        print_status("Backend: http://localhost:8000", "info")
        print_status("API Docs: http://localhost:8000/docs", "info")
        return 0
    elif checks_passed >= 3:
        print_status("⚠️  Platform is partially operational. Some features may not work.", "warning")
        return 1
    else:
        print_status("❌ Platform is not operational. Please check the errors above.", "error")
        return 2

if __name__ == "__main__":
    sys.exit(main())