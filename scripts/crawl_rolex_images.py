#!/usr/bin/env python3
"""
Rolex Watch Image Crawler
Downloads watch images using Bing Image Search (more scraping-friendly)
"""

import os
import re
import json
import time
import hashlib
import requests
from urllib.parse import quote_plus, urlparse, unquote
from concurrent.futures import ThreadPoolExecutor, as_completed

# Configuration
OUTPUT_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "data", "rolex_images")
TARGET_COUNT = 100

ROLEX_MODELS = [
    ("Submariner", "rolex submariner 126610", "1953"),
    ("Submariner Date", "rolex submariner date green", "2020"),
    ("Daytona", "rolex daytona cosmograph", "1963"),
    ("Daytona Platinum", "rolex daytona platinum ice blue", "2023"),
    ("Datejust 41", "rolex datejust 41 blue dial", "2021"),
    ("Datejust 36", "rolex datejust 36 fluted bezel", "2022"),
    ("Day-Date 40", "rolex day-date 40 president", "1956"),
    ("Day-Date Platinum", "rolex day-date platinum", "2023"),
    ("GMT-Master II", "rolex gmt master ii pepsi", "1983"),
    ("GMT-Master II Batman", "rolex gmt master batman", "2019"),
    ("Explorer", "rolex explorer 124270", "1953"),
    ("Explorer II", "rolex explorer ii polar white", "1971"),
    ("Yacht-Master", "rolex yacht-master rhodium", "1992"),
    ("Yacht-Master II", "rolex yacht-master ii regatta", "2007"),
    ("Sky-Dweller", "rolex sky-dweller blue dial", "2012"),
    ("Sea-Dweller", "rolex sea-dweller deepsea", "1967"),
    ("Milgauss", "rolex milgauss green crystal", "1956"),
    ("Air-King", "rolex air-king 126900", "1958"),
    ("Cellini", "rolex cellini moonphase", "1928"),
    ("Oyster Perpetual", "rolex oyster perpetual turquoise", "1931"),
]

HEADERS = {
    "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
    "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8",
    "Accept-Language": "en-US,en;q=0.9",
    "Referer": "https://www.bing.com/",
}


def sanitize_filename(name):
    """Convert string to safe filename"""
    name = re.sub(r'[<>:"/\\|?*]', '', name)
    name = re.sub(r'\s+', '_', name)
    return name[:80]


def search_bing_images(query, count=15):
    """Search Bing Images and extract image URLs"""
    images = []

    # Bing image search URL
    url = f"https://www.bing.com/images/search?q={quote_plus(query)}&form=HDRSC2&first=1"

    try:
        session = requests.Session()
        response = session.get(url, headers=HEADERS, timeout=15)
        response.raise_for_status()
        html = response.text

        # Extract image URLs from murl parameter (media URL)
        # Bing stores full-res URLs in murl
        pattern = r'murl&quot;:&quot;(https?://[^&]+?)&quot;'
        matches = re.findall(pattern, html)

        for img_url in matches[:count]:
            # Decode URL
            img_url = img_url.replace('&amp;', '&')
            if any(ext in img_url.lower() for ext in ['.jpg', '.jpeg', '.png', '.webp']):
                images.append(img_url)

        # Alternative pattern
        if len(images) < 5:
            pattern2 = r'"murl":"(https?://[^"]+)"'
            matches2 = re.findall(pattern2, html)
            for img_url in matches2[:count]:
                if img_url not in images:
                    images.append(img_url)

        print(f"  Found {len(images)} images")

    except Exception as e:
        print(f"  Error: {e}")

    return images


def search_free_images(query, count=10):
    """Search free image sources (Unsplash, Pixabay via scraping)"""
    images = []

    # Try Unsplash (public page scraping)
    try:
        url = f"https://unsplash.com/s/photos/{quote_plus(query.replace(' ', '-'))}"
        response = requests.get(url, headers=HEADERS, timeout=10)

        # Extract image URLs
        pattern = r'https://images\.unsplash\.com/photo-[^"?\s]+\?[^"?\s]+'
        matches = re.findall(pattern, response.text)

        for img_url in matches[:count]:
            # Get smaller version for download
            if 'w=' not in img_url:
                img_url = img_url.split('?')[0] + '?w=800&q=80'
            images.append(img_url)

    except Exception as e:
        pass

    return images


def download_image(url, filepath):
    """Download a single image"""
    try:
        response = requests.get(url, headers=HEADERS, timeout=20, stream=True)
        response.raise_for_status()

        # Check content type
        content_type = response.headers.get('Content-Type', '')
        if 'image' not in content_type and 'octet-stream' not in content_type:
            return False

        with open(filepath, 'wb') as f:
            for chunk in response.iter_content(chunk_size=8192):
                f.write(chunk)

        # Verify minimum size (at least 5KB for a decent image)
        if os.path.getsize(filepath) < 5000:
            os.remove(filepath)
            return False

        return True

    except Exception as e:
        if os.path.exists(filepath):
            os.remove(filepath)
        return False


def main():
    print("=" * 60)
    print("Rolex Watch Image Crawler")
    print("=" * 60)

    os.makedirs(OUTPUT_DIR, exist_ok=True)
    print(f"\nOutput directory: {OUTPUT_DIR}")
    print(f"Target: {TARGET_COUNT} images\n")

    downloaded_count = 0
    failed_count = 0
    all_images = []

    print("Searching and downloading images...\n")

    for model_name, search_query, year in ROLEX_MODELS:
        if downloaded_count >= TARGET_COUNT:
            break

        print(f"[{model_name}] Searching: '{search_query}'")

        # Search for images
        image_urls = search_bing_images(search_query, count=10)

        # Also try free sources
        if len(image_urls) < 5:
            free_images = search_free_images(f"rolex {model_name} watch", count=5)
            image_urls.extend(free_images)

        # Download images for this model
        model_count = 0
        for i, url in enumerate(image_urls):
            if downloaded_count >= TARGET_COUNT:
                break
            if model_count >= 7:  # Max 7 per model for variety
                break

            # Create filename: {index}_{model}_{year}_{hash}.jpg
            url_hash = hashlib.md5(url.encode()).hexdigest()[:6]
            ext = '.jpg'
            if '.png' in url.lower():
                ext = '.png'
            elif '.webp' in url.lower():
                ext = '.webp'

            filename = f"{downloaded_count + 1:03d}_Rolex_{sanitize_filename(model_name)}_{year}_{url_hash}{ext}"
            filepath = os.path.join(OUTPUT_DIR, filename)

            if download_image(url, filepath):
                downloaded_count += 1
                model_count += 1
                print(f"    [{downloaded_count}/{TARGET_COUNT}] {filename}")
            else:
                failed_count += 1

        # Rate limiting
        time.sleep(1.5)

    # If we still need more, do additional searches
    additional_queries = [
        "luxury rolex watch collection",
        "rolex watch photography",
        "rolex vintage watches",
        "rolex steel sports watch",
        "rolex gold watch",
    ]

    for query in additional_queries:
        if downloaded_count >= TARGET_COUNT:
            break

        print(f"\n[Additional] Searching: '{query}'")
        image_urls = search_bing_images(query, count=15)

        for url in image_urls:
            if downloaded_count >= TARGET_COUNT:
                break

            url_hash = hashlib.md5(url.encode()).hexdigest()[:6]
            ext = '.jpg' if '.png' not in url.lower() else '.png'
            filename = f"{downloaded_count + 1:03d}_Rolex_Collection_{url_hash}{ext}"
            filepath = os.path.join(OUTPUT_DIR, filename)

            if download_image(url, filepath):
                downloaded_count += 1
                print(f"    [{downloaded_count}/{TARGET_COUNT}] {filename}")
            else:
                failed_count += 1

        time.sleep(1.5)

    print(f"\n{'=' * 60}")
    print(f"Download Complete!")
    print(f"{'=' * 60}")
    print(f"  Successfully downloaded: {downloaded_count} images")
    print(f"  Failed: {failed_count}")
    print(f"  Location: {OUTPUT_DIR}")

    # Create metadata
    metadata = {
        "total_images": downloaded_count,
        "download_date": time.strftime("%Y-%m-%d %H:%M:%S"),
        "models": [m[0] for m in ROLEX_MODELS],
        "files": sorted(os.listdir(OUTPUT_DIR))
    }

    with open(os.path.join(OUTPUT_DIR, "metadata.json"), "w") as f:
        json.dump(metadata, f, indent=2)

    print(f"\nMetadata saved to: {OUTPUT_DIR}/metadata.json")
    print("=" * 60)


if __name__ == "__main__":
    main()
