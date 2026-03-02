#!/bin/bash

echo "========================================"
echo "   Starting Meanjoy Project"
echo "========================================"
echo ""

# Check if backend is already running
if curl -s http://localhost:8000/api/products > /dev/null 2>&1; then
    echo "✓ Backend is already running on port 8000"
else
    echo "Starting Backend..."
    cd /Applications/meanjoy-2026/backend
    source .venv/bin/activate
    nohup uvicorn server:app --reload --port 8000 > /tmp/meanjoy_backend.log 2>&1 &
    BACKEND_PID=$!
    echo "✓ Backend started (PID: $BACKEND_PID)"
    sleep 3
fi

# Check if frontend is already running
if curl -s http://localhost:3000 > /dev/null 2>&1; then
    echo "✓ Frontend is already running on port 3000"
else
    echo "Starting Frontend..."
    cd /Applications/meanjoy-2026/frontend
    nohup npm start > /tmp/meanjoy_frontend.log 2>&1 &
    FRONTEND_PID=$!
    echo "✓ Frontend started (PID: $FRONTEND_PID)"
fi

echo ""
echo "========================================"
echo "   Meanjoy is Starting!"
echo "========================================"
echo ""
echo "Open in your browser:"
echo "  • Login:   http://localhost:3000/login"
echo "  • Admin:   http://localhost:3000/admin"
echo ""
echo "Credentials:"
echo "  • Email:    admin@meanjoy.com"
echo "  • Password: Admin@123"
echo ""
echo "To check logs:"
echo "  • Backend:  tail -f /tmp/meanjoy_backend.log"
echo "  • Frontend: tail -f /tmp/meanjoy_frontend.log"
echo "========================================"

