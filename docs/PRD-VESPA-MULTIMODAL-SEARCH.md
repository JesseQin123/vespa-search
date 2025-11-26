# Product Requirements Document: Vespa Multimodal Search for CrownSync AI

**Version**: 1.0
**Date**: November 19, 2025
**Status**: Draft
**Author**: Product Team
**Stakeholders**: Engineering, Product, Design, Brand Management

---

## Table of Contents

1. [Executive Summary](#executive-summary)
2. [Background & Problem Statement](#background--problem-statement)
3. [Goals & Objectives](#goals--objectives)
4. [User Personas & Use Cases](#user-personas--use-cases)
5. [Functional Requirements](#functional-requirements)
6. [Technical Architecture](#technical-architecture)
7. [Data Model & Schema](#data-model--schema)
8. [API Specification](#api-specification)
9. [UI/UX Requirements](#uiux-requirements)
10. [Implementation Plan](#implementation-plan)
11. [Success Metrics](#success-metrics)
12. [Risk Assessment & Mitigation](#risk-assessment--mitigation)
13. [Future Enhancements](#future-enhancements)
14. [Appendices](#appendices)

---

## Executive Summary

### Overview

This PRD defines the implementation of **Vespa-powered multimodal search** for the CrownSync AI brand asset management platform. The feature will enable users to search brand assets using both **text queries** and **image similarity**, providing a unified, intelligent search experience across collections, campaigns, and digital assets.

### Key Benefits

- **Unified Search Experience**: Search across text metadata and visual content simultaneously
- **AI-Powered Image Search**: CLIP embeddings enable semantic image similarity search
- **Sub-200ms Search Latency**: Vespa's performance ensures instant results
- **Scalable Architecture**: Handle millions of assets without performance degradation
- **Enhanced Discoverability**: Find assets by visual similarity, not just keywords

### Success Criteria

- ✅ Search returns results in <200ms (p95)
- ✅ 80%+ user satisfaction with search relevance
- ✅ 40% reduction in "no results" searches
- ✅ Support for 100,000+ assets without performance degradation
- ✅ Enable image-to-image search with >90% relevance

---

## Background & Problem Statement

### Current State

**CrownSync AI** is a brand asset management platform for luxury goods (watches, jewelry). The current implementation includes:

- **Collections**: Brand asset collections (Land-Dweller, Day-Date, Sky-Dweller, etc.)
- **Assets**: Digital files (images, videos, documents) associated with collections
- **Campaigns**: Marketing campaigns linked to collections
- **Analytics**: View/download tracking and retailer statistics

**Current Search Limitations**:
```typescript
// Current implementation (frontend/src/views/BrandAssetsView.tsx:38-42)
<input
  type="text"
  placeholder="Search collections by name, tag, or date..."
  className="..."
/>
```

The search input is **non-functional** and limited to:
- ❌ No backend implementation
- ❌ Client-side filtering only
- ❌ Text-based keyword matching
- ❌ No visual similarity search
- ❌ No semantic understanding

### Problem Statement

**Brand managers and marketing teams need to:**

1. **Find similar product images** without knowing exact names/tags
2. **Search across both metadata and visual content** (e.g., "blue dial watch")
3. **Discover related assets** based on visual characteristics
4. **Filter assets by multiple criteria** (status, date, type, visual similarity)
5. **Search efficiently across thousands of assets** with instant results

**Current gaps**:
- No way to find "watches similar to this one"
- Can't search using image characteristics (color, style, composition)
- Limited to exact keyword matches
- No ranking/relevance scoring
- Poor performance with large datasets

### Why Vespa?

Based on analysis of the [multimodal-search reference implementation](file:///Users/jesseqin/Documents/Explore/sample-apps/multimodal-search):

- ✅ **Unified Schema**: Single index for text + image data
- ✅ **Native Vector Search**: HNSW indexing for CLIP embeddings
- ✅ **Hybrid Ranking**: Combine text (BM25) and image (cosine similarity) scores
- ✅ **Real-time Indexing**: Assets searchable immediately after upload
- ✅ **Proven Performance**: <200ms p95 latency on 8,000+ images
- ✅ **Flexible Ranking**: Configurable weights for text vs. image relevance

---

## Goals & Objectives

### Primary Goals

1. **Enable Multimodal Search**: Users can search using text, image upload, or both
2. **Improve Search Relevance**: AI-powered ranking vs. simple keyword matching
3. **Reduce Time-to-Find**: Cut average search time from 3+ minutes to <30 seconds
4. **Increase Asset Discoverability**: Expose underutilized assets through visual similarity
5. **Scale for Growth**: Support 100K+ assets with consistent performance

### Non-Goals (Out of Scope)

- ❌ Search inside video content (frame-by-frame)
- ❌ OCR text extraction from images
- ❌ Real-time collaboration features
- ❌ Mobile app integration (web-only for v1)
- ❌ Multi-language search (English only for v1)

### Success Metrics

| Metric | Current | Target | Measurement |
|--------|---------|--------|-------------|
| **Search Latency (p95)** | N/A | <200ms | Server logs |
| **Search Success Rate** | ~40% | >85% | Analytics |
| **Assets Found/Search** | 2-3 | 8-10 | Analytics |
| **User Satisfaction** | N/A | >4.0/5.0 | Survey |
| **Search Usage** | 0 searches/day | 500+/day | Analytics |

---

## User Personas & Use Cases

### Primary Personas

#### 1. Brand Manager (Sarah)
- **Role**: Oversees brand asset library for luxury watch brand
- **Pain Points**:
  - Spends hours finding specific product images
  - Can't find similar assets for new campaigns
  - Relies on manual tagging (often incomplete)
- **Goals**:
  - Find all watches with blue dials
  - Locate assets similar to competitor products
  - Quickly assemble campaign asset packages

#### 2. Marketing Coordinator (James)
- **Role**: Creates marketing campaigns across channels
- **Pain Points**:
  - Doesn't know exact product names/SKUs
  - Needs visually consistent assets for campaigns
  - Current search returns irrelevant results
- **Goals**:
  - Search by describing visual characteristics
  - Find matching sets of images
  - Filter by campaign availability

#### 3. Retailer Partner (Lisa)
- **Role**: Manages regional marketing for authorized dealer
- **Pain Points**:
  - Limited knowledge of brand's full catalog
  - Needs to find assets matching in-store inventory
  - Can't search by uploading reference images
- **Goals**:
  - Upload product photo → find official brand assets
  - Search by visual style ("sporty", "elegant")
  - Download assets for local campaigns

### Use Cases

#### UC-1: Text-Based Collection Search
**Actor**: Brand Manager
**Precondition**: User is on Brand Assets page
**Flow**:
1. User types "Submariner blue" in search bar
2. System queries Vespa with text search (BM25)
3. Results show collections matching "Submariner" + "blue" metadata
4. Results ranked by relevance score
5. User clicks collection to view details

**Success Criteria**: Returns 5+ relevant results in <200ms

---

#### UC-2: Image Similarity Search
**Actor**: Marketing Coordinator
**Precondition**: User has a reference image (competitor product)
**Flow**:
1. User clicks "Search by Image" button
2. User uploads/pastes image
3. System sends image to CLIP embedding service
4. Vespa searches by vector similarity (HNSW)
5. Results show visually similar assets
6. User reviews and selects assets

**Success Criteria**: Returns 10+ similar images with >80% visual relevance

---

#### UC-3: Hybrid Search (Text + Image)
**Actor**: Retailer Partner
**Precondition**: User knows product category but not exact model
**Flow**:
1. User types "watch" and uploads wrist photo
2. System generates text query + image embedding
3. Vespa uses hybrid ranking profile
4. Results combine text match (metadata) + visual similarity
5. Results weighted 50% text / 50% image
6. User filters by status, date range

**Success Criteria**: Combines both signals for improved relevance

---

#### UC-4: Filtering & Faceted Search
**Actor**: Brand Manager
**Precondition**: User has performed a search
**Flow**:
1. User searches "gold watch"
2. System returns 50+ results
3. User applies filters:
   - Status: "Valid Indefinitely"
   - Date: "Last 6 months"
   - Type: "watch"
4. Results update in real-time
5. User toggles grid/list view

**Success Criteria**: Filters apply without new page load

---

#### UC-5: No Results → Recommendations
**Actor**: Marketing Coordinator
**Precondition**: User search returns 0 results
**Flow**:
1. User searches "purple watch"
2. No exact matches found
3. System shows:
   - "Did you mean: blue watch?"
   - "Similar searches: blue dial, navy watch"
   - "Browse by category: All Watches"
4. User clicks suggestion
5. Results appear

**Success Criteria**: Reduce "no results" by 40%

---

## Functional Requirements

### FR-1: Text Search

| ID | Requirement | Priority | Acceptance Criteria |
|----|-------------|----------|---------------------|
| **FR-1.1** | Users can search collections by name | P0 | Searching "Submariner" returns all Submariner collections |
| **FR-1.2** | Search supports metadata fields (tags, description, type) | P0 | Searching "blue" matches description/tags |
| **FR-1.3** | Search is case-insensitive | P0 | "ROLEX" = "rolex" = "Rolex" |
| **FR-1.4** | Search supports partial matches | P1 | "Sub" matches "Submariner" |
| **FR-1.5** | Search ranks by BM25 relevance | P0 | Most relevant results appear first |

### FR-2: Image Search

| ID | Requirement | Priority | Acceptance Criteria |
|----|-------------|----------|---------------------|
| **FR-2.1** | Users can upload image for similarity search | P0 | Upload button triggers file picker |
| **FR-2.2** | Support JPG, PNG, WebP formats | P0 | All common image formats accepted |
| **FR-2.3** | Generate CLIP embeddings for uploaded images | P0 | 512-dim vector returned in <3s |
| **FR-2.4** | Search by cosine similarity in embedding space | P0 | Returns top 20 similar images |
| **FR-2.5** | Display similarity score for each result | P1 | "85% similar" shown on cards |

### FR-3: Hybrid Search

| ID | Requirement | Priority | Acceptance Criteria |
|----|-------------|----------|---------------------|
| **FR-3.1** | Combine text + image search in single query | P0 | Both signals used for ranking |
| **FR-3.2** | Configurable weights (text vs. image) | P1 | Slider adjusts text:image ratio |
| **FR-3.3** | Default weights: 50% text / 50% image | P0 | Equal weighting by default |
| **FR-3.4** | Show score breakdown (text score + image score) | P2 | Debug info in results |

### FR-4: Filtering

| ID | Requirement | Priority | Acceptance Criteria |
|----|-------------|----------|---------------------|
| **FR-4.1** | Filter by status (Valid/Expired) | P0 | Only matching statuses shown |
| **FR-4.2** | Filter by date range | P1 | "Last 30 days", "Custom range" |
| **FR-4.3** | Filter by asset type (watch, jewelry) | P1 | Checkboxes for each type |
| **FR-4.4** | Filters combine with AND logic | P0 | All active filters must match |
| **FR-4.5** | Show result count per filter | P2 | "Valid (12) / Expired (3)" |

### FR-5: Search Results

| ID | Requirement | Priority | Acceptance Criteria |
|----|-------------|----------|---------------------|
| **FR-5.1** | Display results in grid or list view | P0 | Toggle button switches views |
| **FR-5.2** | Pagination (20 results per page) | P0 | "Load more" or pagination controls |
| **FR-5.3** | Highlight matching text in snippets | P1 | Search terms bolded |
| **FR-5.4** | Sort by relevance, date, name | P1 | Dropdown to change sort |
| **FR-5.5** | Empty state with suggestions | P0 | "No results" shows recommendations |

### FR-6: Performance

| ID | Requirement | Priority | Acceptance Criteria |
|----|-------------|----------|---------------------|
| **FR-6.1** | Search results return in <200ms (p95) | P0 | Measured via APM |
| **FR-6.2** | CLIP embedding generation <3s | P0 | Measured via API logs |
| **FR-6.3** | Support 100,000+ assets | P0 | Load testing validates |
| **FR-6.4** | Index new assets in <5s | P1 | Upload → searchable in 5s |
| **FR-6.5** | Handle 100 concurrent searches | P1 | Load testing validates |

### FR-7: Data Management

| ID | Requirement | Priority | Acceptance Criteria |
|----|-------------|----------|---------------------|
| **FR-7.1** | Auto-index assets on upload | P0 | New assets searchable immediately |
| **FR-7.2** | Update index on metadata changes | P0 | Edits reflected in search within 5s |
| **FR-7.3** | Delete from index when asset removed | P0 | Deleted assets don't appear |
| **FR-7.4** | Bulk import existing assets | P0 | CLI tool imports all assets |
| **FR-7.5** | Re-generate embeddings on demand | P2 | Admin tool to re-index |

---

## Technical Architecture

### System Overview

```
┌─────────────────────────────────────────────────────────────┐
│                     CrownSync AI Frontend                    │
│                   (React + TypeScript)                       │
│                                                              │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │ Search UI    │  │ Upload UI    │  │ Results UI   │      │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘      │
│         │                  │                  │              │
└─────────┼──────────────────┼──────────────────┼──────────────┘
          │                  │                  │
          ▼                  ▼                  ▼
┌─────────────────────────────────────────────────────────────┐
│              Backend API Server (Node.js/Express)            │
│                                                              │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │ Search API   │  │ Upload API   │  │ Index API    │      │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘      │
│         │                  │                  │              │
└─────────┼──────────────────┼──────────────────┼──────────────┘
          │                  │                  │
          ▼                  │                  ▼
┌──────────────────┐         │         ┌──────────────────┐
│   Vespa Engine   │         │         │   File Storage   │
│   (Port 8080)    │         │         │   (S3 / Local)   │
│                  │         │         │                  │
│ ┌──────────────┐ │         │         └──────────────────┘
│ │ Text Index   │ │         │
│ │   (BM25)     │ │         │
│ └──────────────┘ │         │
│                  │         │
│ ┌──────────────┐ │         │
│ │ Vector Index │ │         │
│ │   (HNSW)     │ │         │
│ └──────────────┘ │         │
└──────────────────┘         │
                             │
                             ▼
                    ┌──────────────────┐
                    │ CLIP Embedding   │
                    │    Service       │
                    │  (Python/Flask)  │
                    │   (Port 5000)    │
                    └──────────────────┘
```

### Component Architecture

#### 1. Frontend (React + TypeScript)

**Location**: `/Users/jesseqin/Documents/Temp/asset-catalogy/frontend/src`

**New Components**:
```
src/
├── components/
│   └── Search/
│       ├── SearchBar.tsx              # Main search input
│       ├── ImageSearchUpload.tsx      # Image upload for search
│       ├── SearchFilters.tsx          # Filter controls
│       ├── SearchResults.tsx          # Results container
│       └── SearchResultCard.tsx       # Individual result
├── hooks/
│   ├── useSearch.ts                   # Search state & logic
│   └── useImageUpload.ts              # Image upload handling
├── services/
│   ├── searchApi.ts                   # Vespa API client
│   └── embeddingApi.ts                # CLIP service client
└── types/
    └── search.ts                      # Search-related types
```

**New Types**:
```typescript
// src/types/search.ts
export interface SearchQuery {
  text?: string;
  imageFile?: File;
  contentType?: 'all' | 'collection' | 'asset';
  rankingProfile?: 'text' | 'image' | 'hybrid';
  filters?: SearchFilters;
  limit?: number;
  offset?: number;
}

export interface SearchFilters {
  status?: CollectionStatus[];
  dateRange?: { start: string; end: string };
  assetType?: string[];
  createdBy?: string[];
}

export interface SearchResult {
  id: string;
  type: 'collection' | 'asset';
  relevance: number;
  highlights?: Record<string, string>;
  collection?: Collection;
  asset?: AssetFile;
  imageUrl?: string;
  similarity?: number; // 0-1 for image search
}

export interface SearchResponse {
  results: SearchResult[];
  total: number;
  latency: number; // ms
  query: SearchQuery;
}
```

#### 2. Backend API Server (Node.js)

**New Routes**:
```javascript
// server/routes/search.js

// POST /api/search
// Body: { text?, imageFile?, filters?, ranking, limit, offset }
router.post('/search', async (req, res) => {
  // 1. Parse query & filters
  // 2. If image: call embedding service
  // 3. Build Vespa query (YQL)
  // 4. Execute search via Vespa HTTP API
  // 5. Format & return results
});

// GET /api/search/suggest
// Query: ?q=text
router.get('/suggest', async (req, res) => {
  // Autocomplete suggestions from Vespa
});

// POST /api/index/collection
// Body: Collection object
router.post('/index/collection', async (req, res) => {
  // 1. Generate CLIP embedding from collection.image
  // 2. Index in Vespa
});

// POST /api/index/asset
// Body: AssetFile object
router.post('/index/asset', async (req, res) => {
  // Similar to collection indexing
});

// GET /api/stats
router.get('/stats', async (req, res) => {
  // Return indexed document counts
});
```

**Vespa Client**:
```javascript
// server/services/vespaClient.js
const axios = require('axios');

const VESPA_URL = process.env.VESPA_URL || 'http://localhost:8080';

async function search(query) {
  const yql = buildYQL(query);
  const response = await axios.post(`${VESPA_URL}/search/`, {
    yql,
    ranking: query.rankingProfile,
    hits: query.limit || 20,
    offset: query.offset || 0,
    ...buildRankingFeatures(query)
  });

  return formatResults(response.data);
}

function buildYQL(query) {
  let conditions = [];

  if (query.text) {
    conditions.push(`userQuery()`);
  }

  if (query.filters?.status) {
    conditions.push(`status in (${query.filters.status.map(s => `"${s}"`).join(',')})`);
  }

  const where = conditions.length > 0
    ? `where ${conditions.join(' and ')}`
    : 'where true';

  return `select * from brand_asset ${where}`;
}

module.exports = { search, index, deleteDoc };
```

#### 3. Vespa Engine

**Deployment**: Docker container

**Schema**: `app/schemas/brand_asset.sd`

```
schema brand_asset {
  document brand_asset {

    # Common Fields
    field id type string {
      indexing: summary | attribute
      attribute: fast-search
    }

    field content_type type string {
      indexing: summary | attribute
      attribute: fast-search
    }

    field created_at type long {
      indexing: summary | attribute
      attribute: fast-search
    }

    # Collection Fields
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

    field asset_type type string {
      indexing: summary | attribute
      attribute: fast-search
    }

    field tags type array<string> {
      indexing: index | summary
      index: enable-bm25
    }

    # Image Fields
    field image_url type string {
      indexing: summary | attribute
    }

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
  }

  # Rank Profiles

  rank-profile text_search {
    first-phase {
      expression {
        bm25(collection_name) * 2.0 +
        bm25(collection_description) +
        bm25(tags)
      }
    }
  }

  rank-profile image_search {
    inputs {
      query(image_embedding) tensor<float>(x[512])
    }

    first-phase {
      expression: closeness(field, image_embedding)
    }
  }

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

#### 4. CLIP Embedding Service (Python)

**Location**: `backend/services/embedding_service.py`

```python
from flask import Flask, request, jsonify
from PIL import Image
import torch
import clip
import io
import numpy as np

app = Flask(__name__)

# Load CLIP model
device = "cuda" if torch.cuda.is_available() else "cpu"
model, preprocess = clip.load("ViT-B/32", device=device)

@app.route('/health', methods=['GET'])
def health():
    return jsonify({"status": "healthy", "model": "ViT-B/32"})

@app.route('/embed', methods=['POST'])
def embed_image():
    """Generate CLIP embedding for uploaded image"""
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

    # Convert to list for JSON serialization
    embedding = image_features.cpu().numpy().flatten().tolist()

    return jsonify({
        "embedding": embedding,
        "dimensions": len(embedding)
    })

@app.route('/embed/text', methods=['POST'])
def embed_text():
    """Generate CLIP embedding for text query (for image search)"""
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

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000)
```

**Dependencies** (`requirements.txt`):
```
flask==2.3.0
torch==2.0.0
torchvision==0.15.0
ftfy==6.1.1
regex==2023.6.3
tqdm==4.65.0
Pillow==9.5.0
git+https://github.com/openai/CLIP.git
```

---

## Data Model & Schema

### Vespa Document Structure

#### Collection Document
```json
{
  "id": "collection_1",
  "content_type": "collection",
  "collection_name": "Land-Dweller",
  "collection_description": "Professional diving watch with ceramic bezel and blue dial",
  "status": "Valid Indefinitely",
  "asset_type": "watch",
  "tags": ["diving", "blue", "ceramic", "professional"],
  "image_url": "https://images.unsplash.com/photo-1523170335258-f5ed11844a49",
  "image_embedding": [0.123, -0.456, ..., 0.789],  // 512-dim vector
  "created_at": 1700000000000,
  "created_by": "Oliver Smith"
}
```

#### Asset Document
```json
{
  "id": "asset_1",
  "content_type": "asset",
  "collection_id": "collection_1",
  "collection_name": "Land-Dweller",
  "asset_name": "Land-Dweller_Hero_4K.mp4",
  "asset_type": "video",
  "file_size": "125MB",
  "image_url": "https://storage.example.com/thumbnails/asset_1.jpg",
  "image_embedding": [0.234, -0.567, ..., 0.890],
  "tags": ["video", "hero", "4k"],
  "created_at": 1700001000000,
  "updated_at": 1700002000000,
  "downloads": 42
}
```

### Database Schema (Existing)

Assuming CrownSync uses PostgreSQL/MySQL for primary data:

```sql
-- Add embedding column to collections table
ALTER TABLE collections
ADD COLUMN embedding_vector BYTEA;  -- Store serialized numpy array

-- Add search metadata
ALTER TABLE collections
ADD COLUMN indexed_at TIMESTAMP,
ADD COLUMN embedding_model VARCHAR(50) DEFAULT 'ViT-B/32';

-- Similar for assets table
ALTER TABLE assets
ADD COLUMN embedding_vector BYTEA,
ADD COLUMN indexed_at TIMESTAMP;

-- Create index for faster lookups
CREATE INDEX idx_collections_indexed ON collections(indexed_at);
CREATE INDEX idx_assets_indexed ON assets(indexed_at);
```

---

## API Specification

### Search API

#### POST /api/search

**Request**:
```json
{
  "text": "blue watch",
  "contentType": "all",
  "rankingProfile": "hybrid",
  "filters": {
    "status": ["Valid Indefinitely"],
    "dateRange": {
      "start": "2025-01-01",
      "end": "2025-12-31"
    },
    "assetType": ["watch"]
  },
  "limit": 20,
  "offset": 0
}
```

**Response**:
```json
{
  "results": [
    {
      "id": "collection_1",
      "type": "collection",
      "relevance": 0.89,
      "collection": {
        "id": 1,
        "name": "Land-Dweller",
        "status": "Valid Indefinitely",
        "date": "05/05/2025",
        "image": "https://...",
        "type": "watch"
      },
      "highlights": {
        "description": "...with <em>blue</em> dial..."
      },
      "imageUrl": "https://...",
      "similarity": 0.85
    }
  ],
  "total": 12,
  "latency": 145,
  "query": {
    "text": "blue watch",
    "rankingProfile": "hybrid"
  }
}
```

---

#### POST /api/search/image

**Request** (multipart/form-data):
```
image: <file>
contentType: "all"
rankingProfile: "image"
limit: 20
```

**Response**: Same as text search

---

#### GET /api/search/suggest?q={query}

**Request**:
```
GET /api/search/suggest?q=sub
```

**Response**:
```json
{
  "suggestions": [
    { "text": "Submariner", "count": 5 },
    { "text": "Submariner Blue", "count": 2 },
    { "text": "Sky-Dweller", "count": 3 }
  ]
}
```

---

### Indexing API

#### POST /api/index/collection

**Request**:
```json
{
  "collection": {
    "id": 1,
    "name": "Land-Dweller",
    "description": "Professional diving watch",
    "status": "Valid Indefinitely",
    "image": "https://...",
    "type": "watch",
    "tags": ["diving", "blue"]
  }
}
```

**Response**:
```json
{
  "success": true,
  "documentId": "collection_1",
  "embedding": {
    "dimensions": 512,
    "model": "ViT-B/32"
  },
  "indexedAt": "2025-11-19T12:00:00Z"
}
```

---

#### POST /api/index/bulk

**Request**:
```json
{
  "collections": [...],
  "assets": [...]
}
```

**Response**:
```json
{
  "success": true,
  "indexed": {
    "collections": 50,
    "assets": 200
  },
  "failed": [],
  "duration": 45.2
}
```

---

### Stats API

#### GET /api/stats

**Response**:
```json
{
  "indexed": {
    "collections": 150,
    "assets": 1250,
    "total": 1400
  },
  "lastIndexed": "2025-11-19T12:00:00Z",
  "vespaHealth": "healthy",
  "embeddingServiceHealth": "healthy"
}
```

---

## UI/UX Requirements

### Search Bar Component

**Location**: `frontend/src/components/Search/SearchBar.tsx`

**Design**:
```
┌────────────────────────────────────────────────────────────┐
│  🔍  Search collections by name, tag, or date...      📷   │
└────────────────────────────────────────────────────────────┘
     └─ Text input              └─ Image search button
```

**Features**:
- 🔍 Icon on left
- Placeholder text: "Search collections by name, tag, or date..."
- 📷 Camera icon on right for image search
- Auto-suggest dropdown after 2 characters
- "Clear" button when text entered
- Loading spinner during search

**Interaction**:
```typescript
// src/components/Search/SearchBar.tsx
export const SearchBar: React.FC = () => {
  const [query, setQuery] = useState('');
  const [showImageUpload, setShowImageUpload] = useState(false);
  const { search, isLoading } = useSearch();

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    await search({ text: query });
  };

  return (
    <form onSubmit={handleSearch} className="relative">
      <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400" size={24} />
      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search collections by name, tag, or date..."
        className="w-full pl-14 pr-16 py-4 bg-white border border-gray-200 rounded-2xl"
      />
      <button
        type="button"
        onClick={() => setShowImageUpload(true)}
        className="absolute right-5 top-1/2 -translate-y-1/2"
      >
        <Camera size={24} className="text-slate-400 hover:text-blue-600" />
      </button>
      {isLoading && <Spinner />}
      {showImageUpload && <ImageSearchUpload onClose={() => setShowImageUpload(false)} />}
    </form>
  );
};
```

---

### Image Search Upload Modal

**Design**:
```
┌─────────────────────────────────────────────────────────┐
│  Search by Image                                    ✕   │
├─────────────────────────────────────────────────────────┤
│                                                         │
│         ┌─────────────────────────────┐                │
│         │                             │                │
│         │      📷                      │                │
│         │                             │                │
│         │  Drop image here or click   │                │
│         │      to upload              │                │
│         │                             │                │
│         └─────────────────────────────┘                │
│                                                         │
│         Supported: JPG, PNG, WebP (max 10MB)           │
│                                                         │
│                   [  Upload & Search  ]                │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

**After image upload**:
```
┌─────────────────────────────────────────────────────────┐
│  Search by Image                                    ✕   │
├─────────────────────────────────────────────────────────┤
│                                                         │
│         ┌─────────────────────────────┐                │
│         │   [Image Preview]           │                │
│         │                             │                │
│         └─────────────────────────────┘                │
│                                                         │
│         watch_reference.jpg (2.4 MB)                   │
│                                                         │
│         [Change Image]  [  Search  ] ⏳               │
│                                                         │
│         Generating embedding...                         │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

---

### Search Results

**Grid View** (existing + enhancements):
```
┌──────────────────────────────────────────────────────────┐
│  Search Results (12)                   [Grid] [List]     │
├──────────────────────────────────────────────────────────┤
│                                                          │
│  ┌─────────┐  ┌─────────┐  ┌─────────┐  ┌─────────┐    │
│  │ [Image] │  │ [Image] │  │ [Image] │  │ [Image] │    │
│  │         │  │         │  │         │  │         │    │
│  │ Land-   │  │ Sub-    │  │ Sky-    │  │ Day-    │    │
│  │ Dweller │  │ mariner │  │ Dweller │  │ Date    │    │
│  │ ⭐ 89%  │  │ ⭐ 85%  │  │ ⭐ 78%  │  │ ⭐ 72%  │    │
│  └─────────┘  └─────────┘  └─────────┘  └─────────┘    │
│                                                          │
└──────────────────────────────────────────────────────────┘
    └─ Relevance score (text) or similarity (image)
```

**New: Relevance Indicator**:
- Text search: Show "Relevance: 89%" badge
- Image search: Show "Similarity: 85%" badge
- Hybrid: Show both scores

**Empty State**:
```
┌──────────────────────────────────────────────────────────┐
│                                                          │
│               🔍                                         │
│                                                          │
│         No results found for "purple watch"              │
│                                                          │
│         Try searching for:                               │
│         • Blue watch                                     │
│         • All watches                                    │
│         • Submariner                                     │
│                                                          │
│               [Browse All Collections]                   │
│                                                          │
└──────────────────────────────────────────────────────────┘
```

---

### Filter Panel

**Design** (expand existing filters):
```
┌────────────────────────────────────────┐
│  Filters                               │
├────────────────────────────────────────┤
│                                        │
│  Status                                │
│  ☑ Valid Indefinitely (12)             │
│  ☐ Expired (3)                         │
│  ☐ Expiring Soon (2)                   │
│                                        │
│  Date Range                            │
│  • All Time                            │
│  ○ Last 30 days                        │
│  ○ Last 6 months                       │
│  ○ Custom: [___] to [___]              │
│                                        │
│  Type                                  │
│  ☑ Watch (15)                          │
│  ☐ Jewelry (5)                         │
│                                        │
│  Created By                            │
│  ☐ Oliver Smith (7)                    │
│  ☐ Admin (8)                           │
│                                        │
│  [Clear All]   [Apply Filters]         │
│                                        │
└────────────────────────────────────────┘
```

---

## Implementation Plan

### Phase 1: Infrastructure Setup (Week 1-2)

**Tasks**:
- [ ] Set up Vespa Docker container
- [ ] Deploy Vespa schema (brand_asset.sd)
- [ ] Set up CLIP embedding service (Python/Flask)
- [ ] Configure Docker Compose for all services
- [ ] Set up health checks and monitoring

**Deliverables**:
- Vespa running on port 8080
- CLIP service running on port 5000
- Docker Compose file for one-command startup
- Health check endpoints

**Success Criteria**:
- `curl http://localhost:8080/state/v1/health` returns healthy
- `curl http://localhost:5000/health` returns healthy
- All services start with `docker-compose up`

---

### Phase 2: Backend API Development (Week 3-4)

**Tasks**:
- [ ] Implement search API endpoint
- [ ] Implement indexing API endpoints
- [ ] Build Vespa client library
- [ ] Build CLIP embedding client
- [ ] Add error handling and logging
- [ ] Write API tests

**Deliverables**:
- `/api/search` endpoint functional
- `/api/index/collection` endpoint functional
- `/api/index/asset` endpoint functional
- Vespa client with YQL builder
- Unit tests for all endpoints

**Success Criteria**:
- Search returns results in <200ms
- Image embedding generation <3s
- All tests passing
- API documented in Swagger/OpenAPI

---

### Phase 3: Data Migration (Week 4-5)

**Tasks**:
- [ ] Write bulk import script for existing collections
- [ ] Generate CLIP embeddings for all collection images
- [ ] Index all collections in Vespa
- [ ] Index all assets in Vespa
- [ ] Validate indexed data

**Deliverables**:
- CLI tool: `npm run index:all`
- All 5 mock collections indexed
- All assets indexed with embeddings
- Data validation report

**Success Criteria**:
- 100% of collections indexed
- 100% of assets indexed
- Search returns all expected documents
- Embedding quality validated (manual spot-check)

---

### Phase 4: Frontend Development (Week 5-7)

**Tasks**:
- [ ] Create SearchBar component
- [ ] Create ImageSearchUpload component
- [ ] Create SearchFilters component
- [ ] Create SearchResults component
- [ ] Implement useSearch hook
- [ ] Integrate with backend API
- [ ] Add loading states
- [ ] Add error handling
- [ ] Update BrandAssetsView to use new components

**Deliverables**:
- All search UI components
- Working text search
- Working image search
- Working filters
- Responsive design

**Success Criteria**:
- Search returns results instantly (<500ms perceived)
- Image upload → results in <5s
- Filters update results in real-time
- Mobile-responsive
- Accessibility (WCAG 2.1 AA)

---

### Phase 5: Testing & Optimization (Week 7-8)

**Tasks**:
- [ ] Load testing (1000 concurrent users)
- [ ] Performance profiling
- [ ] Optimize slow queries
- [ ] Add caching (Redis)
- [ ] Security audit
- [ ] UAT with stakeholders

**Deliverables**:
- Load test report
- Performance optimization report
- Security audit report
- UAT feedback document

**Success Criteria**:
- p95 latency <200ms at 1000 QPS
- No critical security vulnerabilities
- 90%+ stakeholder approval

---

### Phase 6: Documentation & Deployment (Week 8)

**Tasks**:
- [ ] Write user documentation
- [ ] Write technical documentation
- [ ] Create demo videos
- [ ] Deploy to staging
- [ ] Deploy to production
- [ ] Monitor for 7 days

**Deliverables**:
- User guide
- Technical documentation
- API documentation
- Demo video (3 min)
- Production deployment

**Success Criteria**:
- Zero downtime deployment
- No critical bugs in first 7 days
- Monitoring dashboards active

---

### Timeline Summary

| Phase | Duration | Start | End |
|-------|----------|-------|-----|
| 1. Infrastructure | 2 weeks | Week 1 | Week 2 |
| 2. Backend API | 2 weeks | Week 3 | Week 4 |
| 3. Data Migration | 1 week | Week 4 | Week 5 |
| 4. Frontend | 3 weeks | Week 5 | Week 7 |
| 5. Testing | 1 week | Week 7 | Week 8 |
| 6. Deployment | 1 week | Week 8 | Week 8 |

**Total**: 8 weeks (2 months)

---

## Success Metrics

### KPIs (Key Performance Indicators)

| Metric | Baseline | Target | Measurement Method |
|--------|----------|--------|-------------------|
| **Search Latency (p50)** | N/A | <100ms | APM/server logs |
| **Search Latency (p95)** | N/A | <200ms | APM/server logs |
| **Search Latency (p99)** | N/A | <500ms | APM/server logs |
| **Search Success Rate** | ~40% | >85% | Analytics (clicks/searches) |
| **Zero-Results Rate** | ~30% | <10% | Analytics |
| **Daily Active Searches** | 0 | 500+ | Analytics |
| **User Satisfaction** | N/A | >4.0/5.0 | In-app survey |
| **Image Search Relevance** | N/A | >85% | Manual evaluation |
| **Embedding Generation Time** | N/A | <3s | API logs |

### Business Metrics

| Metric | Target | Impact |
|--------|--------|--------|
| **Time to Find Asset** | <30s (from 3+ min) | 90% reduction |
| **Assets Downloaded/User** | +40% | Increased usage |
| **Support Tickets (search)** | -60% | Reduced friction |
| **New User Onboarding** | <10 min | Faster adoption |

### Technical Metrics

| Metric | Target | Measurement |
|--------|--------|-------------|
| **Indexing Throughput** | >100 docs/sec | Batch import logs |
| **Index Size** | <10GB (100K docs) | Vespa metrics |
| **API Uptime** | >99.9% | Monitoring |
| **Error Rate** | <0.1% | Error tracking |

---

## Risk Assessment & Mitigation

### Technical Risks

| Risk | Probability | Impact | Mitigation |
|------|-------------|--------|------------|
| **CLIP embedding service crashes** | Medium | High | - Add auto-restart<br>- Queue jobs<br>- Fallback to text-only search |
| **Vespa indexing lag** | Low | Medium | - Monitor queue depth<br>- Scale horizontally<br>- Alert on lag >5s |
| **High search latency at scale** | Medium | High | - Load test early<br>- Add caching (Redis)<br>- Optimize HNSW params |
| **Poor image search relevance** | Medium | High | - A/B test ranking profiles<br>- Collect user feedback<br>- Fine-tune weights |
| **Out of memory (CLIP model)** | Low | Medium | - Limit concurrent requests<br>- Add swap space<br>- Use smaller model |

### Business Risks

| Risk | Probability | Impact | Mitigation |
|------|-------------|--------|------------|
| **Low user adoption** | Medium | High | - User training sessions<br>- In-app tutorials<br>- Clear value prop |
| **Inaccurate results reduce trust** | Low | High | - Extensive testing<br>- Gradual rollout<br>- "Report issue" button |
| **High infrastructure costs** | Medium | Medium | - Monitor costs<br>- Optimize resources<br>- Consider Vespa Cloud |

### Operational Risks

| Risk | Probability | Impact | Mitigation |
|------|-------------|--------|------------|
| **No one to maintain Vespa** | Low | High | - Train team<br>- Document everything<br>- Vendor support contract |
| **Data sync issues** | Medium | Medium | - Automated sync checks<br>- Reconciliation jobs<br>- Alerting |

---

## Future Enhancements

### Phase 2 Features (3-6 months)

- **Advanced Filters**:
  - Color filter (extract dominant colors)
  - Price range filter
  - Retailer availability filter

- **Personalization**:
  - Search history
  - Recommended searches
  - Saved searches

- **Batch Operations**:
  - Bulk download similar images
  - Add to collection from search

- **Search Analytics**:
  - Popular searches dashboard
  - Zero-results analysis
  - Search performance trends

### Phase 3 Features (6-12 months)

- **Video Search**:
  - Frame-by-frame CLIP embeddings
  - Temporal search (find moment in video)

- **Text-to-Image Generation**:
  - Generate missing assets from text
  - Style transfer for variations

- **Multi-Language Support**:
  - Multilingual CLIP model
  - Translated metadata

- **API for Partners**:
  - Public API for retailer partners
  - Rate limiting & authentication
  - Usage analytics

### Blue Sky Ideas (12+ months)

- **3D Asset Search**: CLIP-based 3D model similarity
- **Audio Search**: Find assets by background music
- **Generative Asset Variations**: Auto-generate color/style variants
- **Automated Tagging**: AI-powered tag suggestions

---

## Appendices

### Appendix A: Vespa Reference

**Key Documentation**:
- [Vespa Documentation](https://docs.vespa.ai)
- [HNSW Indexing](https://docs.vespa.ai/en/approximate-nn-hnsw.html)
- [BM25 Ranking](https://docs.vespa.ai/en/reference/bm25.html)
- [Tensor Guide](https://docs.vespa.ai/en/tensor-user-guide.html)

**Sample Apps**:
- [Text Search](https://github.com/vespa-engine/sample-apps/tree/master/text-search)
- [Multimodal Search](file:///Users/jesseqin/Documents/Explore/sample-apps/multimodal-search)

### Appendix B: CLIP Model

**Model**: OpenAI CLIP ViT-B/32

**Specifications**:
- **Input**: RGB image (any size, resized to 224x224)
- **Output**: 512-dimensional embedding vector
- **Model Size**: ~350MB
- **Inference Time**: ~100ms on CPU, ~10ms on GPU
- **License**: MIT

**Alternatives**:
- ViT-L/14 (larger, more accurate, slower)
- ViT-B/16 (similar performance)
- OpenCLIP (open source alternative)

### Appendix C: Example Queries

**Text Search**:
```bash
curl -X POST http://localhost:3000/api/search \
  -H "Content-Type: application/json" \
  -d '{
    "text": "blue watch",
    "rankingProfile": "text_search",
    "limit": 10
  }'
```

**Image Search**:
```bash
curl -X POST http://localhost:3000/api/search/image \
  -F "image=@watch.jpg" \
  -F "rankingProfile=image_search" \
  -F "limit=10"
```

**Hybrid Search**:
```bash
curl -X POST http://localhost:3000/api/search \
  -H "Content-Type: application/json" \
  -d '{
    "text": "professional diving",
    "imageFile": "<base64-encoded-image>",
    "rankingProfile": "hybrid",
    "limit": 10
  }'
```

### Appendix D: Glossary

- **BM25**: Best Matching 25, a ranking function for text search
- **CLIP**: Contrastive Language-Image Pre-training, OpenAI's multimodal model
- **Embedding**: Vector representation of data (text/image)
- **HNSW**: Hierarchical Navigable Small World, graph-based ANN algorithm
- **Hybrid Search**: Combining multiple ranking signals (text + image)
- **Tensor**: Multi-dimensional array for vector storage in Vespa
- **YQL**: Vespa Query Language, SQL-like query syntax

---

## Approval & Sign-off

| Role | Name | Signature | Date |
|------|------|-----------|------|
| Product Manager | | | |
| Engineering Lead | | | |
| Design Lead | | | |
| Data Science Lead | | | |
| QA Lead | | | |

---

**Document Version History**

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | 2025-11-19 | Product Team | Initial draft |

---

**Next Steps**:
1. Review PRD with stakeholders
2. Get approval from leadership
3. Schedule kickoff meeting
4. Assign engineering resources
5. Begin Phase 1: Infrastructure Setup

---

*End of PRD*
