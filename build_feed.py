#!/usr/bin/env python3
"""Refresh FreeUse with short attributed RSS previews and original-source links."""
import json, re, html, urllib.request, xml.etree.ElementTree as ET
from datetime import datetime, timezone
from email.utils import parsedate_to_datetime

FEEDS = [
    ("Technology", "https://news.google.com/rss/search?q=technology+when:2d&hl=en-IN&gl=IN&ceid=IN:en"),
    ("AI", "https://news.google.com/rss/search?q=artificial+intelligence+OR+generative+AI+when:2d&hl=en-IN&gl=IN&ceid=IN:en"),
    ("Science", "https://news.google.com/rss/search?q=science+research+discovery+when:2d&hl=en-IN&gl=IN&ceid=IN:en"),
    ("Business", "https://news.google.com/rss/search?q=business+India+startup+when:2d&hl=en-IN&gl=IN&ceid=IN:en"),
    ("Knowledge", "https://news.google.com/rss/search?q=education+learning+knowledge+when:2d&hl=en-IN&gl=IN&ceid=IN:en"),
]
OUT = "data/posts.json"
HEADERS = {"User-Agent": "FreeUseFeedBot/1.1 (public RSS reader)"}

def clean_text(value, limit=260):
    value = html.unescape(re.sub(r"<[^>]+>", " ", value or ""))
    value = re.sub(r"\s+", " ", value).strip()
    return value[:limit].rsplit(" ", 1)[0] + "…" if len(value) > limit else value

def parse_date(value):
    try:
        dt = parsedate_to_datetime(value)
        if dt.tzinfo is None:
            dt = dt.replace(tzinfo=timezone.utc)
        return dt.astimezone(timezone.utc).isoformat()
    except Exception:
        return datetime.now(timezone.utc).isoformat()

def fetch(category, url):
    request = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(request, timeout=25) as response:
        root = ET.fromstring(response.read())
    results = []
    for item in root.findall(".//item")[:15]:
        raw_title = clean_text(item.findtext("title"), 220)
        link = (item.findtext("link") or "").strip()
        summary = clean_text(item.findtext("description"), 260)
        published = parse_date(item.findtext("pubDate") or "")
        source = "Original publisher"
        title = raw_title
        if " - " in raw_title:
            title, source = raw_title.rsplit(" - ", 1)
        if title and link.startswith(("https://", "http://")):
            results.append({
                "category": category, "title": title, "summary": summary,
                "url": link, "published": published, "source": source
            })
    return results

def main():
    posts, errors = [], []
    for category, url in FEEDS:
        try:
            posts.extend(fetch(category, url))
        except Exception as exc:
            errors.append(f"{category}: {exc}")
    unique = {post["url"]: post for post in posts}
    posts = sorted(unique.values(), key=lambda post: post["published"], reverse=True)[:60]
    payload = {"updated": datetime.now(timezone.utc).isoformat(), "posts": posts}
    with open(OUT, "w", encoding="utf-8") as output:
        json.dump(payload, output, ensure_ascii=False, indent=2)
    print(f"Saved {len(posts)} updates.")
    if errors:
        print("Feed warnings:", "; ".join(errors))

if __name__ == "__main__":
    main()
