#!/usr/bin/env python3
"""
Import Rolex Watch Images into Vespa
Reads images from data/rolex_images, generates CLIP embeddings, and indexes them in Vespa
"""

import os
import re
import json
import time
import requests
from pathlib import Path

# Configuration
PROJECT_ROOT = Path(__file__).parent.parent
IMAGE_DIR = PROJECT_ROOT / "data" / "rolex_images"
METADATA_FILE = IMAGE_DIR / "metadata.json"

VESPA_URL = "http://127.0.0.1:8080"
EMBEDDING_SERVICE_URL = "http://127.0.0.1:5000"
API_SERVER_URL = "http://127.0.0.1:3001"

# Copy images to server uploads folder for serving
UPLOADS_DIR = PROJECT_ROOT / "server" / "uploads"


def check_services():
    """Check if all required services are running"""
    print("Checking services...")

    # Check Vespa
    try:
        resp = requests.get(f"{VESPA_URL}/state/v1/health", timeout=5)
        if resp.status_code == 200:
            print("  ✓ Vespa is running")
        else:
            print("  ✗ Vespa returned error")
            return False
    except Exception as e:
        print(f"  ✗ Vespa is not running: {e}")
        return False

    # Check Embedding Service
    try:
        resp = requests.get(f"{EMBEDDING_SERVICE_URL}/health", timeout=5)
        if resp.status_code == 200:
            print("  ✓ Embedding service is running")
        else:
            print("  ✗ Embedding service returned error")
            return False
    except Exception as e:
        print(f"  ✗ Embedding service is not running: {e}")
        return False

    return True


def parse_filename(filename):
    """Extract metadata from filename like '001_Rolex_Submariner_1953_795aba.jpg'"""
    # Remove extension
    name = os.path.splitext(filename)[0]

    # Parse pattern: {index}_Rolex_{Model}_{Year}_{hash}
    match = re.match(r'(\d+)_Rolex_(.+?)_(\d{4})_([a-f0-9]+)', name)

    if match:
        index = match.group(1)
        model = match.group(2).replace('_', ' ')
        year = match.group(3)
        return {
            "index": index,
            "model": model,
            "year": year,
            "title": f"Rolex {model}",
            "description": f"Rolex {model} watch, first introduced in {year}"
        }

    # Fallback for collection images
    match2 = re.match(r'(\d+)_Rolex_Collection_([a-f0-9]+)', name)
    if match2:
        return {
            "index": match2.group(1),
            "model": "Collection",
            "year": "",
            "title": "Rolex Watch Collection",
            "description": "Rolex luxury watch from collection"
        }

    return {
        "index": "0",
        "model": "Unknown",
        "year": "",
        "title": filename,
        "description": "Rolex watch"
    }


def generate_embedding(image_path):
    """Generate CLIP embedding for an image"""
    try:
        with open(image_path, 'rb') as f:
            files = {'image': (os.path.basename(image_path), f, 'image/jpeg')}
            response = requests.post(
                f"{EMBEDDING_SERVICE_URL}/embed",
                files=files,
                timeout=30
            )

        if response.status_code == 200:
            data = response.json()
            if data.get('success'):
                return data.get('embedding')

        print(f"    Embedding generation failed: {response.text[:100]}")
        return None

    except Exception as e:
        print(f"    Error generating embedding: {e}")
        return None


def upload_to_vespa(doc_id, document):
    """Upload document to Vespa"""
    try:
        response = requests.post(
            f"{VESPA_URL}/document/v1/multimodal/multimodal/docid/{doc_id}",
            json=document,
            timeout=10
        )
        return response.status_code in [200, 201]
    except Exception as e:
        print(f"    Vespa upload error: {e}")
        return False


def copy_image_to_uploads(src_path, filename):
    """Copy image to server uploads folder for serving"""
    os.makedirs(UPLOADS_DIR, exist_ok=True)
    dst_path = UPLOADS_DIR / filename

    # Only copy if not exists
    if not dst_path.exists():
        import shutil
        shutil.copy2(src_path, dst_path)

    return filename


def main():
    print("=" * 60)
    print("Rolex Images Import to Vespa")
    print("=" * 60)

    # Check services
    if not check_services():
        print("\nPlease start all services first: ./scripts/start.sh")
        return

    # Check image directory
    if not IMAGE_DIR.exists():
        print(f"\nError: Image directory not found: {IMAGE_DIR}")
        return

    # Get list of images
    image_files = sorted([
        f for f in os.listdir(IMAGE_DIR)
        if f.lower().endswith(('.jpg', '.jpeg', '.png', '.webp', '.gif'))
    ])

    if not image_files:
        print(f"\nNo images found in {IMAGE_DIR}")
        return

    print(f"\nFound {len(image_files)} images to import")
    print(f"Source: {IMAGE_DIR}")
    print(f"Uploads: {UPLOADS_DIR}")
    print("-" * 60)

    # Load metadata if exists
    metadata = {}
    if METADATA_FILE.exists():
        with open(METADATA_FILE) as f:
            metadata = json.load(f)
        print(f"Loaded metadata: {metadata.get('total_images', 0)} images, downloaded {metadata.get('download_date', 'unknown')}")

    # Process each image
    success_count = 0
    failed_count = 0

    for i, filename in enumerate(image_files, 1):
        image_path = IMAGE_DIR / filename

        # Parse metadata from filename
        file_meta = parse_filename(filename)

        print(f"\n[{i}/{len(image_files)}] {filename}")
        print(f"    Model: {file_meta['model']}, Year: {file_meta['year']}")

        # Generate embedding
        print("    Generating embedding...", end=" ", flush=True)
        embedding = generate_embedding(image_path)

        if not embedding:
            print("FAILED")
            failed_count += 1
            continue
        print(f"OK ({len(embedding)} dimensions)")

        # Copy image to uploads folder
        uploaded_filename = copy_image_to_uploads(image_path, filename)

        # Format embedding as Vespa tensor
        tensor_values = {str(i): val for i, val in enumerate(embedding)}

        # Create Vespa document
        doc_id = f"rolex_{file_meta['index']}_{int(time.time() * 1000)}"
        document = {
            "fields": {
                "id": doc_id,
                "content_type": "image",
                "title": file_meta['title'],
                "body": file_meta['description'],
                "url": f"Rolex Official - {file_meta['model']}",
                "image_file_name": uploaded_filename,
                "image_embedding": {
                    "type": "tensor<float>(x[512])",
                    "values": tensor_values
                },
                "created_at": int(time.time() * 1000)
            }
        }

        # Upload to Vespa
        print("    Uploading to Vespa...", end=" ", flush=True)
        if upload_to_vespa(doc_id, document):
            print("OK")
            success_count += 1
        else:
            print("FAILED")
            failed_count += 1

        # Small delay to avoid overwhelming services
        time.sleep(0.1)

    # Final stats
    print("\n" + "=" * 60)
    print("Import Complete!")
    print("=" * 60)
    print(f"  Successfully imported: {success_count} images")
    print(f"  Failed: {failed_count} images")

    # Verify with stats
    print("\nVerifying index...")
    try:
        resp = requests.get(f"{API_SERVER_URL}/api/stats", timeout=5)
        if resp.status_code == 200:
            stats = resp.json()
            print(f"  Text documents: {stats.get('text_documents', 0)}")
            print(f"  Images: {stats.get('images', 0)}")
            print(f"  Total: {stats.get('total', 0)}")
    except:
        print("  Could not verify stats (API server may not be running)")

    print("=" * 60)


if __name__ == "__main__":
    main()
