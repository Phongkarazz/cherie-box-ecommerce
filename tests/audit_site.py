#!/usr/bin/env python3
"""
Static & SEO Audit Script for CHERIÉ BOX V2 (100% English Edition)
"""

import re
import sys
from pathlib import Path

ROOT = Path("/home/antigravity/cherie-box")
HTML_PAGES = [
    "index.html",
    "shop.html",
    "product.html",
    "gift-studio.html",
    "cherie-moment.html",
    "checkout.html",
    "order-success.html",
    "tracking.html",
    "about.html",
    "info.html",
    "auth.html",
]

errors = []

for page_name in HTML_PAGES:
    p = ROOT / page_name
    if not p.is_file():
        errors.append(f"Missing HTML page: {page_name}")
        continue
    html = p.read_text(encoding="utf-8")

    if 'lang="en"' not in html:
        errors.append(f"{page_name}: Must have lang='en'")
    if not re.search(r"<title>.+?</title>", html):
        errors.append(f"{page_name}: Missing <title>")
    if not re.search(r'<meta\s+name="description"\s+content=".+?"', html):
        errors.append(f"{page_name}: Missing <meta name='description'>")

    for ref in re.findall(r'(?:href|src)="(\./[^"#?]+)', html):
        target = (ROOT / ref[2:]).resolve()
        if not target.exists():
            errors.append(f"{page_name}: Broken local reference -> {ref}")

for js_file in (ROOT / "js").rglob("*.js"):
    content = js_file.read_text(encoding="utf-8")
    for img_ref in re.findall(r"\./assets/images/[a-zA-Z0-9._-]+", content):
        img_path = ROOT / img_ref[2:]
        if not img_path.is_file() or img_path.stat().st_size == 0:
            errors.append(f"{js_file.name}: Missing or empty image -> {img_ref}")

if errors:
    print("❌ V2 SITE AUDIT FAILED:")
    for err in errors:
        print("  -", err)
    sys.exit(1)

print(f"✅ V2 SITE AUDIT PASSED! Verified {len(HTML_PAGES)} 100% English HTML pages, SEO tags, and all local assets.")
