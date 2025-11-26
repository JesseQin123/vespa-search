#!/bin/bash

# CrownSync Asset Catalog - Setup Script
# Installs all dependencies for the application

set -e

PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$PROJECT_ROOT"

echo "========================================="
echo "CrownSync Asset Catalog - Setup"
echo "========================================="

# Check prerequisites
echo "Checking prerequisites..."

# Check Docker
if ! command -v docker &> /dev/null; then
    echo "Error: Docker is not installed. Please install Docker Desktop."
    exit 1
fi
echo "  - Docker: OK"

# Check Node.js
if ! command -v node &> /dev/null; then
    echo "Error: Node.js is not installed. Please install Node.js 18+."
    exit 1
fi
NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    echo "Error: Node.js 18+ is required. Current version: $(node -v)"
    exit 1
fi
echo "  - Node.js: OK ($(node -v))"

# Check Python
if ! command -v python3 &> /dev/null; then
    echo "Error: Python 3 is not installed. Please install Python 3.8+."
    exit 1
fi
echo "  - Python: OK ($(python3 --version))"

# Check Vespa CLI
if ! command -v vespa &> /dev/null; then
    echo "Installing Vespa CLI..."
    if [[ "$OSTYPE" == "darwin"* ]]; then
        brew install vespa-cli
    else
        echo "Please install Vespa CLI manually: https://docs.vespa.ai/en/vespa-cli.html"
        exit 1
    fi
fi
echo "  - Vespa CLI: OK ($(vespa version | head -1))"

echo ""
echo "Installing dependencies..."

# Install frontend dependencies
echo "Installing frontend dependencies..."
cd frontend
npm install
cd ..

# Install server dependencies
echo "Installing server dependencies..."
cd server
npm install
cd ..

# Create server uploads directory
mkdir -p server/uploads

# Setup Python virtual environment
echo "Setting up Python environment..."
cd embedding-service
if [ ! -d "venv" ]; then
    python3 -m venv venv
fi
source venv/bin/activate
pip install --upgrade pip
pip install -r requirements.txt
deactivate
cd ..

# Create logs directory
mkdir -p logs

echo ""
echo "========================================="
echo "Setup complete!"
echo "========================================="
echo ""
echo "Next steps:"
echo "  1. Start services: ./scripts/start.sh"
echo "  2. Open browser: http://localhost:3000"
echo ""
echo "Note: First startup may take a few minutes to"
echo "download the CLIP model (~350MB)."
echo "========================================="
