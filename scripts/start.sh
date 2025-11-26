#!/bin/bash

# CrownSync Asset Catalog - Start Script
# Starts Vespa, embedding service, API server, and React dev server

set -e

PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$PROJECT_ROOT"

echo "========================================="
echo "CrownSync Asset Catalog - Starting Services"
echo "========================================="

# Create required directories
mkdir -p logs
mkdir -p server/uploads

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    echo "Error: Docker is not running. Please start Docker Desktop."
    exit 1
fi

# Start Vespa container
echo "Starting Vespa..."
if docker ps -a --format '{{.Names}}' | grep -q '^vespa-asset-catalog$'; then
    echo "Vespa container exists. Starting..."
    docker start vespa-asset-catalog
else
    echo "Creating new Vespa container..."
    docker run --detach --name vespa-asset-catalog \
        --hostname vespa-container \
        --publish 127.0.0.1:8080:8080 \
        --publish 127.0.0.1:19071:19071 \
        vespaengine/vespa
fi

# Wait for Vespa to be ready
echo "Waiting for Vespa to be ready..."
vespa config set target local
max_wait=300
elapsed=0
while ! vespa status deploy --wait 1 > /dev/null 2>&1; do
    sleep 2
    elapsed=$((elapsed + 2))
    if [ $elapsed -ge $max_wait ]; then
        echo "Error: Vespa did not become ready in time"
        exit 1
    fi
    echo "Waiting... (${elapsed}s)"
done

echo "Vespa is ready!"

# Deploy application
echo "Deploying Vespa application..."
vespa deploy --wait 300 vespa-app

echo "Vespa application deployed!"

# Start Python embedding service
echo "Starting Python embedding service..."
cd embedding-service

# Kill any existing embedding service
pkill -f "embedding_service.py" 2>/dev/null || true

# Create venv if it doesn't exist
if [ ! -d "venv" ]; then
    echo "Creating Python virtual environment..."
    python3 -m venv venv
    source venv/bin/activate
    echo "Installing Python dependencies (this may take a few minutes)..."
    pip install --upgrade pip
    pip install -r requirements.txt
    deactivate
    echo "Python environment setup complete!"
fi

# Activate venv and start service in background
source venv/bin/activate
nohup python3 embedding_service.py > ../logs/embedding_service.log 2>&1 &
EMBEDDING_PID=$!
echo $EMBEDDING_PID > ../logs/embedding_service.pid
deactivate
echo "Embedding service started (PID: $EMBEDDING_PID)"

cd ..

# Wait for embedding service to be ready
echo "Waiting for embedding service to be ready..."
max_wait=120
elapsed=0
while ! curl -s http://localhost:5000/health > /dev/null 2>&1; do
    sleep 2
    elapsed=$((elapsed + 2))
    if [ $elapsed -ge $max_wait ]; then
        echo "Warning: Embedding service did not become ready in time"
        echo "Check logs/embedding_service.log for details"
        break
    fi
    echo "  Loading CLIP model... (${elapsed}s)"
done

if curl -s http://localhost:5000/health > /dev/null 2>&1; then
    echo "Embedding service is ready!"
fi

# Start Node.js API server
echo "Starting API server..."
cd server

# Install dependencies if node_modules doesn't exist
if [ ! -d "node_modules" ]; then
    echo "Installing server dependencies..."
    npm install
fi

# Kill any existing server on port 3001
lsof -ti:3001 | xargs kill 2>/dev/null || true
sleep 1

nohup node server.js > ../logs/api_server.log 2>&1 &
API_PID=$!
echo $API_PID > ../logs/api_server.pid
echo "API server started (PID: $API_PID)"

cd ..

# Wait for API server to be ready
echo "Waiting for API server to be ready..."
max_wait=30
elapsed=0
while ! curl -s http://localhost:3001/api/health > /dev/null 2>&1; do
    sleep 1
    elapsed=$((elapsed + 1))
    if [ $elapsed -ge $max_wait ]; then
        echo "Warning: API server did not become ready in time"
        echo "Check logs/api_server.log for details"
        break
    fi
done

if curl -s http://localhost:3001/api/health > /dev/null 2>&1; then
    echo "API server is ready!"
fi

# Start React dev server
echo "Starting React dev server..."
cd frontend

# Install dependencies if node_modules doesn't exist
if [ ! -d "node_modules" ]; then
    echo "Installing frontend dependencies..."
    npm install
fi

# Kill any existing server on port 3000
lsof -ti:3000 | xargs kill 2>/dev/null || true
sleep 1

nohup npm run dev > ../logs/frontend.log 2>&1 &
FRONTEND_PID=$!
echo $FRONTEND_PID > ../logs/frontend.pid
echo "React dev server started (PID: $FRONTEND_PID)"

cd ..

# Wait for frontend to be ready
echo "Waiting for frontend to be ready..."
max_wait=30
elapsed=0
while ! curl -s http://localhost:3000 > /dev/null 2>&1; do
    sleep 1
    elapsed=$((elapsed + 1))
    if [ $elapsed -ge $max_wait ]; then
        echo "Note: Frontend may still be starting..."
        break
    fi
done

echo ""
echo "========================================="
echo "All services started!"
echo "========================================="
echo ""
echo "Services:"
echo "  - Vespa:              http://localhost:8080"
echo "  - Embedding Service:  http://localhost:5000"
echo "  - API Server:         http://localhost:3001"
echo "  - Web Interface:      http://localhost:3000"
echo ""
echo "Logs:"
echo "  - Embedding Service:  logs/embedding_service.log"
echo "  - API Server:         logs/api_server.log"
echo "  - Frontend:           logs/frontend.log"
echo ""
echo "To stop: ./scripts/stop.sh"
echo "========================================="
echo ""
