# Vespa Multimodal Search - Implementation Guide

**Quick Start Guide for Developers**

This guide provides step-by-step instructions for implementing the Vespa multimodal search feature described in [PRD-VESPA-MULTIMODAL-SEARCH.md](./PRD-VESPA-MULTIMODAL-SEARCH.md).

---

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [Quick Start](#quick-start)
3. [Step-by-Step Implementation](#step-by-step-implementation)
4. [Testing](#testing)
5. [Troubleshooting](#troubleshooting)
6. [Reference](#reference)

---

## Prerequisites

### Required Software

- **Docker Desktop** (10GB RAM recommended)
- **Node.js** 18+ and npm
- **Python** 3.8+
- **Git**

### Required Knowledge

- React + TypeScript
- Node.js/Express
- Basic understanding of vector embeddings
- Docker basics

### Project Structure

```
asset-catalogy/
├── frontend/                    # Existing React frontend
├── backend/                     # New: API server (to create)
│   ├── server.js
│   ├── routes/
│   │   └── search.js
│   ├── services/
│   │   ├── vespaClient.js
│   │   └── embeddingClient.js
│   └── package.json
├── vespa/                       # New: Vespa configuration
│   ├── app/
│   │   ├── schemas/
│   │   │   └── brand_asset.sd
│   │   └── services.xml
│   └── docker-compose.yml
├── embedding-service/           # New: Python CLIP service
│   ├── server.py
│   ├── requirements.txt
│   └── Dockerfile
└── docs/
    ├── PRD-VESPA-MULTIMODAL-SEARCH.md
    └── IMPLEMENTATION-GUIDE.md (this file)
```

---

## Quick Start

### Option 1: Use Reference Implementation

Copy structure from the multimodal-search sample app:

```bash
# Copy Vespa schema
cp /Users/jesseqin/Documents/Explore/sample-apps/multimodal-search/app/schemas/multimodal.sd \
   vespa/app/schemas/brand_asset.sd

# Copy services config
cp /Users/jesseqin/Documents/Explore/sample-apps/multimodal-search/app/services.xml \
   vespa/app/services.xml

# Copy embedding service
cp /Users/jesseqin/Documents/Explore/sample-apps/multimodal-search/web/embedding_service.py \
   embedding-service/server.py
```

Then customize for CrownSync data model.

### Option 2: Build from Scratch

Follow the step-by-step guide below.

---

## Step-by-Step Implementation

### Phase 1: Vespa Setup

#### Step 1.1: Create Vespa Schema

Create `vespa/app/schemas/brand_asset.sd`:

```
schema brand_asset {
  document brand_asset {

    field id type string {
      indexing: summary | attribute
      attribute: fast-search
    }

    field content_type type string {
      indexing: summary | attribute
      attribute: fast-search
    }

    # Collection fields
    field collection_name type string {
      indexing: index | summary
      index: enable-bm25
    }

    field collection_description type string {
      indexing: index | summary
      index: enable-bm25
    }

    field status type string {
      indexing: summary | attribute
      attribute: fast-search
    }

    field tags type array<string> {
      indexing: index | summary
      index: enable-bm25
    }

    # Image embedding
    field image_embedding type tensor<float>(x[512]) {
      indexing: attribute | index
      attribute {
        distance-metric: angular
      }
      index {
        hnsw {
          max-links-per-node: 16
          neighbors-to-explore-at-insert: 200
        }
      }
    }

    field created_at type long {
      indexing: summary | attribute
      attribute: fast-search
    }
  }

  # Text search ranking
  rank-profile text_search {
    first-phase {
      expression {
        bm25(collection_name) * 2.0 +
        bm25(collection_description) +
        bm25(tags)
      }
    }
  }

  # Image search ranking
  rank-profile image_search {
    inputs {
      query(image_embedding) tensor<float>(x[512])
    }
    first-phase {
      expression: closeness(field, image_embedding)
    }
  }

  # Hybrid ranking
  rank-profile hybrid {
    inputs {
      query(image_embedding) tensor<float>(x[512])
      query(text_weight) double: 0.5
      query(image_weight) double: 0.5
    }

    function text_score() {
      expression {
        bm25(collection_name) * 2.0 +
        bm25(collection_description) +
        bm25(tags)
      }
    }

    function image_score() {
      expression {
        if (isNan(attribute(image_embedding)),
          0,
          closeness(field, image_embedding)
        )
      }
    }

    first-phase {
      expression {
        query(text_weight) * text_score() +
        query(image_weight) * image_score()
      }
    }
  }
}
```

#### Step 1.2: Create Services Configuration

Create `vespa/app/services.xml`:

```xml
<?xml version="1.0" encoding="UTF-8"?>
<services version="1.0">
  <container id="default" version="1.0">
    <search />
    <document-api />
  </container>

  <content id="brand_assets" version="1.0">
    <redundancy>1</redundancy>
    <documents>
      <document type="brand_asset" mode="index" />
    </documents>
    <nodes>
      <node distribution-key="0" hostalias="node1" />
    </nodes>
  </content>
</services>
```

#### Step 1.3: Create Docker Compose

Create `vespa/docker-compose.yml`:

```yaml
version: '3.8'

services:
  vespa:
    image: vespaengine/vespa:8
    container_name: crownsync-vespa
    ports:
      - "8080:8080"
      - "19071:19071"
    volumes:
      - ./app:/app
      - vespa-data:/opt/vespa/var
    environment:
      - VESPA_CONFIGSERVERS=localhost
    deploy:
      resources:
        limits:
          memory: 4G

  embedding-service:
    build: ../embedding-service
    container_name: crownsync-clip
    ports:
      - "5000:5000"
    deploy:
      resources:
        limits:
          memory: 3G
    environment:
      - PYTHONUNBUFFERED=1

volumes:
  vespa-data:
```

#### Step 1.4: Start Vespa

```bash
cd vespa
docker-compose up -d

# Wait for Vespa to be ready
docker logs -f crownsync-vespa
# Wait for "Container.com.yahoo.container.jdisc.ConfiguredApplication: Switching to the latest deployed set of configurations and components"

# Deploy application
vespa deploy --wait 300 app
```

Verify:
```bash
curl http://localhost:8080/state/v1/health
# Should return: {"status":{"code":"up"}}
```

---

### Phase 2: CLIP Embedding Service

#### Step 2.1: Create Python Service

Create `embedding-service/server.py`:

```python
from flask import Flask, request, jsonify
from flask_cors import CORS
from PIL import Image
import torch
import clip
import io
import logging

app = Flask(__name__)
CORS(app)

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Load CLIP model
logger.info("Loading CLIP model...")
device = "cuda" if torch.cuda.is_available() else "cpu"
model, preprocess = clip.load("ViT-B/32", device=device)
logger.info(f"CLIP model loaded on {device}")

@app.route('/health', methods=['GET'])
def health():
    return jsonify({
        "status": "healthy",
        "model": "ViT-B/32",
        "device": device
    })

@app.route('/embed', methods=['POST'])
def embed_image():
    """Generate CLIP embedding for uploaded image"""
    try:
        if 'image' not in request.files:
            return jsonify({"error": "No image provided"}), 400

        image_file = request.files['image']

        # Load and preprocess image
        image = Image.open(io.BytesIO(image_file.read())).convert("RGB")
        image_input = preprocess(image).unsqueeze(0).to(device)

        # Generate embedding
        with torch.no_grad():
            image_features = model.encode_image(image_input)
            image_features /= image_features.norm(dim=-1, keepdim=True)

        # Convert to list
        embedding = image_features.cpu().numpy().flatten().tolist()

        return jsonify({
            "embedding": embedding,
            "dimensions": len(embedding)
        })

    except Exception as e:
        logger.error(f"Error generating embedding: {str(e)}")
        return jsonify({"error": str(e)}), 500

@app.route('/embed/text', methods=['POST'])
def embed_text():
    """Generate CLIP embedding for text query"""
    try:
        data = request.json
        text = data.get('text', '')

        if not text:
            return jsonify({"error": "No text provided"}), 400

        # Tokenize and encode
        text_input = clip.tokenize([text]).to(device)

        with torch.no_grad():
            text_features = model.encode_text(text_input)
            text_features /= text_features.norm(dim=-1, keepdim=True)

        embedding = text_features.cpu().numpy().flatten().tolist()

        return jsonify({
            "embedding": embedding,
            "dimensions": len(embedding)
        })

    except Exception as e:
        logger.error(f"Error generating text embedding: {str(e)}")
        return jsonify({"error": str(e)}), 500

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000)
```

#### Step 2.2: Create Requirements

Create `embedding-service/requirements.txt`:

```
flask==2.3.0
flask-cors==4.0.0
torch==2.0.0
torchvision==0.15.0
ftfy==6.1.1
regex==2023.6.3
Pillow==9.5.0
git+https://github.com/openai/CLIP.git
```

#### Step 2.3: Create Dockerfile

Create `embedding-service/Dockerfile`:

```dockerfile
FROM python:3.10-slim

WORKDIR /app

# Install dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy application
COPY server.py .

EXPOSE 5000

CMD ["python", "server.py"]
```

#### Step 2.4: Test Service

```bash
cd embedding-service
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
python server.py

# In another terminal:
curl http://localhost:5000/health
# Should return: {"status": "healthy", "model": "ViT-B/32", "device": "cpu"}
```

---

### Phase 3: Backend API

#### Step 3.1: Initialize Node.js Project

```bash
mkdir backend
cd backend
npm init -y
npm install express cors axios multer dotenv
npm install --save-dev nodemon
```

#### Step 3.2: Create Vespa Client

Create `backend/services/vespaClient.js`:

```javascript
const axios = require('axios');

const VESPA_URL = process.env.VESPA_URL || 'http://localhost:8080';

/**
 * Search Vespa index
 */
async function search(query) {
  const yql = buildYQL(query);
  const rankingFeatures = buildRankingFeatures(query);

  const requestBody = {
    yql,
    ranking: query.rankingProfile || 'text_search',
    hits: query.limit || 20,
    offset: query.offset || 0,
    ...rankingFeatures
  };

  console.log('Vespa Query:', JSON.stringify(requestBody, null, 2));

  const response = await axios.post(`${VESPA_URL}/search/`, requestBody);

  return formatResults(response.data);
}

/**
 * Build YQL query string
 */
function buildYQL(query) {
  const conditions = [];

  // Text search
  if (query.text) {
    conditions.push(`userQuery()`);
  }

  // Filters
  if (query.filters) {
    if (query.filters.status && query.filters.status.length > 0) {
      const statusList = query.filters.status.map(s => `"${s}"`).join(',');
      conditions.push(`status in (${statusList})`);
    }

    if (query.filters.assetType && query.filters.assetType.length > 0) {
      const typeList = query.filters.assetType.map(t => `"${t}"`).join(',');
      conditions.push(`asset_type in (${typeList})`);
    }

    if (query.filters.dateRange) {
      const start = new Date(query.filters.dateRange.start).getTime();
      const end = new Date(query.filters.dateRange.end).getTime();
      conditions.push(`created_at >= ${start} and created_at <= ${end}`);
    }
  }

  const where = conditions.length > 0
    ? `where ${conditions.join(' and ')}`
    : 'where true';

  return `select * from brand_asset ${where}`;
}

/**
 * Build ranking features (for image/hybrid search)
 */
function buildRankingFeatures(query) {
  const features = {};

  if (query.text) {
    features.query = query.text;
  }

  if (query.imageEmbedding) {
    features['ranking.features.query(image_embedding)'] = JSON.stringify(query.imageEmbedding);
  }

  if (query.textWeight !== undefined) {
    features['ranking.features.query(text_weight)'] = query.textWeight;
  }

  if (query.imageWeight !== undefined) {
    features['ranking.features.query(image_weight)'] = query.imageWeight;
  }

  return features;
}

/**
 * Format Vespa response
 */
function formatResults(vespaResponse) {
  const hits = vespaResponse.root?.children || [];

  const results = hits.map(hit => ({
    id: hit.fields.id,
    type: hit.fields.content_type,
    relevance: hit.relevance,
    fields: hit.fields,
    highlights: hit.fields.sddocname ? extractHighlights(hit) : {}
  }));

  return {
    results,
    total: vespaResponse.root?.fields?.totalCount || results.length,
    latency: vespaResponse.timing?.searchtime || 0
  };
}

function extractHighlights(hit) {
  // TODO: Implement highlight extraction
  return {};
}

/**
 * Index a document in Vespa
 */
async function indexDocument(docId, document) {
  const url = `${VESPA_URL}/document/v1/brand_assets/brand_asset/docid/${docId}`;

  await axios.post(url, {
    fields: document
  });

  return { success: true, documentId: docId };
}

/**
 * Delete a document from Vespa
 */
async function deleteDocument(docId) {
  const url = `${VESPA_URL}/document/v1/brand_assets/brand_asset/docid/${docId}`;
  await axios.delete(url);
  return { success: true, documentId: docId };
}

/**
 * Get document count
 */
async function getStats() {
  const yql = 'select * from brand_asset where true limit 0';
  const response = await axios.post(`${VESPA_URL}/search/`, { yql });

  return {
    total: response.data.root?.fields?.totalCount || 0
  };
}

module.exports = {
  search,
  indexDocument,
  deleteDocument,
  getStats
};
```

#### Step 3.3: Create Embedding Client

Create `backend/services/embeddingClient.js`:

```javascript
const axios = require('axios');
const FormData = require('form-data');

const EMBEDDING_URL = process.env.EMBEDDING_URL || 'http://localhost:5000';

/**
 * Generate CLIP embedding for image file
 */
async function embedImage(imageBuffer, filename) {
  const formData = new FormData();
  formData.append('image', imageBuffer, filename);

  const response = await axios.post(`${EMBEDDING_URL}/embed`, formData, {
    headers: formData.getHeaders()
  });

  return response.data.embedding;
}

/**
 * Generate CLIP embedding for text
 */
async function embedText(text) {
  const response = await axios.post(`${EMBEDDING_URL}/embed/text`, {
    text
  });

  return response.data.embedding;
}

/**
 * Check embedding service health
 */
async function checkHealth() {
  const response = await axios.get(`${EMBEDDING_URL}/health`, {
    timeout: 2000
  });

  return response.data;
}

module.exports = {
  embedImage,
  embedText,
  checkHealth
};
```

#### Step 3.4: Create Search API

Create `backend/routes/search.js`:

```javascript
const express = require('express');
const multer = require('multer');
const vespaClient = require('../services/vespaClient');
const embeddingClient = require('../services/embeddingClient');

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

/**
 * POST /api/search
 * Search with text and/or image
 */
router.post('/search', upload.single('image'), async (req, res) => {
  try {
    const query = {
      text: req.body.text,
      rankingProfile: req.body.rankingProfile || 'text_search',
      limit: parseInt(req.body.limit) || 20,
      offset: parseInt(req.body.offset) || 0,
      filters: req.body.filters ? JSON.parse(req.body.filters) : {}
    };

    // If image provided, generate embedding
    if (req.file) {
      console.log('Generating embedding for uploaded image...');
      const embedding = await embeddingClient.embedImage(
        req.file.buffer,
        req.file.originalname
      );
      query.imageEmbedding = embedding;

      // Switch to image or hybrid ranking if not specified
      if (!req.body.rankingProfile) {
        query.rankingProfile = query.text ? 'hybrid' : 'image_search';
      }
    }

    // Execute search
    const results = await vespaClient.search(query);

    res.json(results);

  } catch (error) {
    console.error('Search error:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * POST /api/index/collection
 * Index a collection document
 */
router.post('/index/collection', async (req, res) => {
  try {
    const { collection } = req.body;

    // Generate embedding from collection image
    let embedding = null;
    if (collection.image) {
      // Fetch image and generate embedding
      const axios = require('axios');
      const imageResponse = await axios.get(collection.image, {
        responseType: 'arraybuffer'
      });
      embedding = await embeddingClient.embedImage(
        Buffer.from(imageResponse.data),
        'collection.jpg'
      );
    }

    // Build Vespa document
    const document = {
      id: `collection_${collection.id}`,
      content_type: 'collection',
      collection_name: collection.name,
      collection_description: collection.description || '',
      status: collection.status,
      asset_type: collection.type,
      tags: collection.tags || [],
      image_url: collection.image,
      image_embedding: embedding,
      created_at: new Date(collection.date).getTime()
    };

    // Index in Vespa
    await vespaClient.indexDocument(`collection_${collection.id}`, document);

    res.json({
      success: true,
      documentId: `collection_${collection.id}`,
      embedding: { dimensions: embedding ? embedding.length : 0 }
    });

  } catch (error) {
    console.error('Indexing error:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/stats
 * Get index statistics
 */
router.get('/stats', async (req, res) => {
  try {
    const stats = await vespaClient.getStats();
    const embeddingHealth = await embeddingClient.checkHealth();

    res.json({
      indexed: stats,
      embeddingService: embeddingHealth
    });

  } catch (error) {
    console.error('Stats error:', error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
```

#### Step 3.5: Create Server

Create `backend/server.js`:

```javascript
const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const searchRoutes = require('./routes/search');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4000;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api', searchRoutes);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'healthy' });
});

app.listen(PORT, () => {
  console.log(`Backend API running on http://localhost:${PORT}`);
});
```

#### Step 3.6: Test Backend

```bash
cd backend
node server.js

# In another terminal:
curl http://localhost:4000/health
# Should return: {"status": "healthy"}
```

---

### Phase 4: Frontend Integration

#### Step 4.1: Create Search Hook

Create `frontend/src/hooks/useSearch.ts`:

```typescript
import { useState, useCallback } from 'react';
import { searchApi } from '../services/searchApi';
import { SearchQuery, SearchResponse } from '../types/search';

export const useSearch = () => {
  const [results, setResults] = useState<SearchResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const search = useCallback(async (query: SearchQuery) => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await searchApi.search(query);
      setResults(response);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Search failed');
      console.error('Search error:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const clear = useCallback(() => {
    setResults(null);
    setError(null);
  }, []);

  return {
    results,
    isLoading,
    error,
    search,
    clear
  };
};
```

#### Step 4.2: Create Search API Client

Create `frontend/src/services/searchApi.ts`:

```typescript
import axios from 'axios';
import { SearchQuery, SearchResponse } from '../types/search';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

export const searchApi = {
  async search(query: SearchQuery): Promise<SearchResponse> {
    const formData = new FormData();

    if (query.text) {
      formData.append('text', query.text);
    }

    if (query.imageFile) {
      formData.append('image', query.imageFile);
    }

    formData.append('rankingProfile', query.rankingProfile || 'text_search');
    formData.append('limit', String(query.limit || 20));
    formData.append('offset', String(query.offset || 0));

    if (query.filters) {
      formData.append('filters', JSON.stringify(query.filters));
    }

    const response = await axios.post(`${API_URL}/search`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });

    return response.data;
  },

  async indexCollection(collection: any) {
    const response = await axios.post(`${API_URL}/index/collection`, {
      collection
    });
    return response.data;
  },

  async getStats() {
    const response = await axios.get(`${API_URL}/stats`);
    return response.data;
  }
};
```

#### Step 4.3: Update Search Bar Component

Update `frontend/src/views/BrandAssetsView.tsx`:

```typescript
import React, { useState } from 'react';
import { Search, Camera, X } from 'lucide-react';
import { useSearch } from '../hooks/useSearch';

export const BrandAssetsView: React.FC = () => {
  const [query, setQuery] = useState('');
  const [showImageUpload, setShowImageUpload] = useState(false);
  const { results, isLoading, search } = useSearch();

  const handleTextSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      await search({ text: query, rankingProfile: 'text_search' });
    }
  };

  const handleImageSearch = async (file: File) => {
    await search({
      imageFile: file,
      rankingProfile: 'image_search'
    });
    setShowImageUpload(false);
  };

  return (
    <div className="max-w-[1400px] mx-auto space-y-6">
      {/* Search Bar */}
      <div className="relative">
        <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400" size={24} />
        <form onSubmit={handleTextSearch}>
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search collections by name, tag, or date..."
            className="w-full pl-14 pr-16 py-4 bg-white border border-gray-200 rounded-2xl"
          />
        </form>

        {/* Image Search Button */}
        <button
          onClick={() => setShowImageUpload(true)}
          className="absolute right-5 top-1/2 -translate-y-1/2"
        >
          <Camera size={24} className="text-slate-400 hover:text-blue-600" />
        </button>

        {/* Loading */}
        {isLoading && (
          <div className="absolute right-14 top-1/2 -translate-y-1/2">
            <div className="animate-spin h-5 w-5 border-2 border-blue-600 border-t-transparent rounded-full" />
          </div>
        )}
      </div>

      {/* Image Upload Modal */}
      {showImageUpload && (
        <ImageUploadModal
          onUpload={handleImageSearch}
          onClose={() => setShowImageUpload(false)}
        />
      )}

      {/* Search Results */}
      {results && (
        <div>
          <p className="text-sm text-slate-600 mb-4">
            Found {results.total} results in {results.latency}ms
          </p>
          {/* Render results */}
        </div>
      )}
    </div>
  );
};
```

---

## Testing

### Test Plan

#### 1. Unit Tests

```bash
# Backend tests
cd backend
npm test

# Frontend tests
cd frontend
npm test
```

#### 2. Integration Tests

**Test Vespa Indexing**:
```bash
curl -X POST http://localhost:4000/api/index/collection \
  -H "Content-Type: application/json" \
  -d '{
    "collection": {
      "id": 1,
      "name": "Test Collection",
      "description": "Test description",
      "status": "Valid Indefinitely",
      "image": "https://images.unsplash.com/photo-1523170335258-f5ed11844a49",
      "type": "watch",
      "date": "2025-11-19",
      "tags": ["test", "watch"]
    }
  }'
```

**Test Text Search**:
```bash
curl -X POST http://localhost:4000/api/search \
  -H "Content-Type: application/json" \
  -d '{
    "text": "test",
    "rankingProfile": "text_search",
    "limit": 10
  }'
```

**Test Image Search**:
```bash
curl -X POST http://localhost:4000/api/search \
  -F "image=@test.jpg" \
  -F "rankingProfile=image_search" \
  -F "limit=10"
```

#### 3. Load Testing

```bash
# Install Apache Bench
brew install apache-bench

# Test search endpoint
ab -n 1000 -c 10 -p search.json -T application/json \
  http://localhost:4000/api/search
```

---

## Troubleshooting

### Vespa Issues

**Problem**: Vespa container won't start
```bash
# Check logs
docker logs crownsync-vespa

# Common fixes:
# 1. Increase Docker memory to 10GB
# 2. Check port conflicts: lsof -i :8080
# 3. Remove old data: docker volume rm vespa_vespa-data
```

**Problem**: Schema deployment fails
```bash
# Validate schema syntax
vespa validate app/schemas/brand_asset.sd

# Deploy with debug
vespa deploy --wait 300 app --verbose
```

### Embedding Service Issues

**Problem**: CLIP model fails to load
```bash
# Check logs
docker logs crownsync-clip

# Download model manually
python -c "import clip; clip.load('ViT-B/32')"
```

**Problem**: Out of memory
```bash
# Reduce batch size or use smaller model
# Edit server.py to use ViT-B/16 instead
```

### API Issues

**Problem**: Search returns no results
```bash
# Check Vespa health
curl http://localhost:8080/state/v1/health

# Check document count
curl http://localhost:4000/api/stats

# Re-index all data
node scripts/reindex.js
```

---

## Reference

### Useful Commands

```bash
# Start all services
docker-compose up -d

# View logs
docker logs -f crownsync-vespa
docker logs -f crownsync-clip

# Stop all services
docker-compose down

# Remove all data
docker-compose down -v

# Query Vespa directly
vespa query "select * from brand_asset where true" hits=10

# Check Vespa metrics
curl http://localhost:8080/state/v1/metrics
```

### Environment Variables

Create `.env` in backend/:
```
PORT=4000
VESPA_URL=http://localhost:8080
EMBEDDING_URL=http://localhost:5000
```

Create `.env` in frontend/:
```
VITE_API_URL=http://localhost:4000/api
```

---

## Next Steps

1. ✅ Complete Phase 1: Infrastructure Setup
2. ⏭️ Start Phase 2: Backend API Development
3. ⏭️ Import existing collections
4. ⏭️ Build frontend UI components
5. ⏭️ Test and optimize

---

**Need Help?**
- [Vespa Documentation](https://docs.vespa.ai)
- [CLIP GitHub](https://github.com/openai/CLIP)
- [Reference Implementation](file:///Users/jesseqin/Documents/Explore/sample-apps/multimodal-search)
