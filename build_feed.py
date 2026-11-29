#!/usr/bin/env python3
"""Fetch public RSS headlines and short excerpts for the FreeUse static site.
Only headline/short description + attribution + link are published.
"""
import json, re, html, urllib.request, xml.etree.ElementTree as ET
from datetime import datetime, timezone
from email.utils import parsedate_to_datetime

FEEDS = [
    ("Technology", "https://news.google.com/rss/search?q=technology+when:2d&hl=en-IN&gl=IN&ceid=IN:en"),
    ("Science", "https://news.google.com/rss/search?q=science+when:2d&hl=en-IN&gl=IN&ceid=IN:en"),
    ("Business", "https://news.google.com/rss/search?q=business+India+when:2d&hl=en-IN&gl=IN&ceid=IN:en"),
    ("Knowledge", "https://news.google.com/rss/search?q=education+research+discovery+when:2d&hl=en-IN&gl=IN&ceid=IN:en"),
]
OUT = "data/posts.json"
HEADERS = {"User-Agent": "FreeUseFeedBot/1.0 (public RSS reader)"}

def clean_text(value, limit=260):
    value = html.unescape(re.sub(r"<[^>]+>", " ", value or ""))
    value = re.sub(r"\s+", " ", value).strip()
    return value[:limit].rsplit(" ", 1)[0] + "…" if len(value) > limit else value

def parse_date(value):
    try:
        dt = parsedate_to_datetime(value)
        if dt.tzinfo is None: dt = dt.replace(tzinfo=timezone.utc)
        return dt.astimezone(timezone.utc).isoformat()
    except Exception:
        return datetime.now(timezone.utc).isoformat()

def fetch(category, url):
    request = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(request, timeout=25) as response:
        root = ET.fromstring(response.read())
    results = []
    for item in root.findall(".//item")[:18]:
        title = clean_text(item.findtext("title"), 180)
        link = (item.findtext("link") or "").strip()
        desc = clean_text(item.findtext("description"), 280)
        pub = parse_date(item.findtext("pubDate") or "")
        # Google News appends publisher name after the final " - " in many titles.
        source = "Original publisher"
        if " - " in title:
            title, source = title.rsplit(" - ", 1)
        if title and link.startswith("http"):
            results.append({"category":category,"title":title,"summary":desc,
                            "url":link,"published":pub,"source":source})
    return results

def main():
    posts, errors = [], []
    for category, url in FEEDS:
        try: posts.extend(fetch(category, url))
        except Exception as exc: errors.append(f"{category}: {exc}")
    # De-duplicate by URL and keep newest 60.
    unique = {p["url"]: p for p in posts}
    posts = sorted(unique.values(), key=lambda p:p["published"], reverse=True)[:60]
    payload = {"updated":datetime.now(timezone.utc).isoformat(),"posts":posts}
    with open(OUT, "w", encoding="utf-8") as f:
        json.dump(payload, f, ensure_ascii=False, indent=2)
    print(f"Saved {len(posts)} updates.")
    if errors: print("Feed warnings:", "; ".join(errors))

if __name__ == "__main__":
    main()
