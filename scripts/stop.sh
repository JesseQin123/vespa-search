#!/bin/bash

# CrownSync Asset Catalog - Stop Script
# Stops all services

PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$PROJECT_ROOT"

echo "========================================="
echo "CrownSync Asset Catalog - Stopping Services"
echo "========================================="

# Stop frontend
echo "Stopping frontend..."
if [ -f logs/frontend.pid ]; then
    FRONTEND_PID=$(cat logs/frontend.pid)
    kill $FRONTEND_PID 2>/dev/null || true
    rm logs/frontend.pid
    echo "Frontend stopped"
else
    lsof -ti:3000 | xargs kill 2>/dev/null || true
    echo "Frontend stopped (no PID file found)"
fi

# Stop API server
echo "Stopping API server..."
if [ -f logs/api_server.pid ]; then
    API_PID=$(cat logs/api_server.pid)
    kill $API_PID 2>/dev/null || true
    rm logs/api_server.pid
    echo "API server stopped"
else
    lsof -ti:3001 | xargs kill 2>/dev/null || true
    echo "API server stopped (no PID file found)"
fi

# Stop embedding service
echo "Stopping embedding service..."
if [ -f logs/embedding_service.pid ]; then
    EMBEDDING_PID=$(cat logs/embedding_service.pid)
    kill $EMBEDDING_PID 2>/dev/null || true
    rm logs/embedding_service.pid
    echo "Embedding service stopped"
else
    pkill -f "embedding_service.py" 2>/dev/null || true
    echo "Embedding service stopped (no PID file found)"
fi

# Stop Vespa container (but don't remove it to preserve data)
echo "Stopping Vespa container..."
docker stop vespa-asset-catalog 2>/dev/null || echo "Vespa container not running"

echo ""
echo "========================================="
echo "All services stopped"
echo "========================================="
echo ""
echo "To remove Vespa container and data:"
echo "  docker rm -f vespa-asset-catalog"
echo ""
echo "To restart services:"
echo "  ./scripts/start.sh"
echo "========================================="
echo ""
