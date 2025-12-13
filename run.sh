#!/bin/bash

# Kill existing processes
pkill -f "uvicorn" 2>/dev/null || true
pkill -f "vite" 2>/dev/null || true

# Start backend
cd /Users/sid/Downloads/icy-hackathon-winning/backend
pip3 install fastapi uvicorn pydantic python-multipart --break-system-packages 2>/dev/null || pip3 install fastapi uvicorn pydantic python-multipart
python3 -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload &

# Start frontend  
cd /Users/sid/Downloads/icy-hackathon-winning/frontend
npm install 2>/dev/null || true
npx vite --port 3000 &

echo "🎯 InfluenceHub is starting..."
echo "🌐 Frontend: http://localhost:3000"
echo "🔧 Backend: http://localhost:8000"
echo ""
echo "Press Ctrl+C to stop"

wait