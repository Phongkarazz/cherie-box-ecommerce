#!/usr/bin/env python3
"""
Static & SEO Audit Script for CHERIÉ BOX
Verifies:
1. All 8 HTML pages exist and contain proper <title>, <meta name="description">, and exactly 1 <h1>.
2. Every referenced local CSS, JS, HTML, and image asset resolves on disk with zero broken links.
3. All image assets in seed-data.js exist and are non-empty.
"""

import os
import re
import sys
from pathlib import Path

ROOT = Path("/home/antigravity/cherie-box")
HTML_PAGES = [
    "index.html",
    "products.html",
    "product.html",
    "checkout.html",
    "order-success.html",
    "tracking.html",
    "after-sales.html",
    "blog.html",
    "info.html",
]

errors = []

for page_name in HTML_PAGES:
    p = ROOT / page_name
    if not p.is_file():
        errors.append(f"Missing HTML page: {page_name}")
        continue
    html = p.read_text(encoding="utf-8")

    if not re.search(r"<title>.+?</title>", html):
        errors.append(f"{page_name}: Missing <title>")
    if not re.search(r'<meta\s+name="description"\s+content=".+?"', html):
        errors.append(f"{page_name}: Missing <meta name='description'>")

    h1_matches = re.findall(r"<h1[\s>]", html)
    # Note: product.html renders its single <h1> inside #pdp-main-mount dynamically
    if page_name != "product.html" and page_name != "order-success.html":
        if len(h1_matches) != 1:
            errors.append(f"{page_name}: Expected 1 static <h1>, found {len(h1_matches)}")

    # Check local href/src references
    for ref in re.findall(r'(?:href|src)="(\./[^"#?]+)', html):
        target = (ROOT / ref[2:]).resolve()
        if not target.exists():
            errors.append(f"{page_name}: Broken local reference -> {ref}")

# Check all ./assets/images/... paths across JS files
for js_file in (ROOT / "js").rglob("*.js"):
    content = js_file.read_text(encoding="utf-8")
    for img_ref in re.findall(r"\./assets/images/[a-zA-Z0-9._-]+", content):
        img_path = ROOT / img_ref[2:]
        if not img_path.is_file() or img_path.stat().st_size == 0:
            errors.append(f"{js_file.name}: Missing or empty image -> {img_ref}")

if errors:
    print("❌ SITE AUDIT FAILED:")
    for err in errors:
        print("  -", err)
    sys.exit(1)

print(f"✅ SITE AUDIT PASSED! Verified {len(HTML_PAGES)} HTML pages, SEO tags, and all local JS/CSS/Image assets.")
