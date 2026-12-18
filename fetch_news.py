import re, json, html, datetime, urllib.request
req = urllib.request.Request("https://www.ogorod.ru/", headers={"User-Agent": "Mozilla/5.0 (garden notes news bot)"})
page = urllib.request.urlopen(req, timeout=30).read().decode("utf-8", "ignore")
items, seen = [], set()
for m in re.finditer(r'<a[^>]+href="([^"]+)"[^>]*>(.*?)</a>', page, re.S):
    href = m.group(1).split("?")[0]
    text = html.unescape(re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", m.group(2)))).strip()
    d = re.match(r"(\d\d)\.(\d\d)\.(\d{4})\s+(.+)", text)
    if not d:
        continue
    if href.startswith("/"):
        href = "https://www.ogorod.ru" + href
    if not href.startswith("https://www.ogorod.ru/") or href in seen:
        continue
    seen.add(href)
    items.append({"title": d.group(4)[:200], "date": d.group(3) + "-" + d.group(2) + "-" + d.group(1), "url": href, "source": "ogorod.ru"})
items.sort(key=lambda x: x["date"], reverse=True)
if items:
    json.dump({"updated": datetime.date.today().isoformat(), "items": items[:15]}, open("news.json", "w"), ensure_ascii=False, indent=1)
