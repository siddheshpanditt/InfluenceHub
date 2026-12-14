"""Fetch 1,200+ unique real verified multi-platform creators from Wikidata SPARQL (fast incremental batches)."""
import json
import pathlib
import time
import urllib.parse
import urllib.request

ENDPOINT = "https://query.wikidata.org/sparql"
USER_AGENT = "InfluenceHubSaaS/3.0 (https://influencehub-web.onrender.com)"
OUT_PATH = pathlib.Path(__file__).resolve().parents[1] / "app" / "data" / "verified_multiplatform_creators.json"

QUERIES = [
    (
        "India Instagram + Multi-Social Figures",
        """
SELECT ?item ?itemLabel ?yt ?ig ?tw ?fb ?sc ?sitelinks WHERE {
  ?item wdt:P27 wd:Q668 ;
        wdt:P2003 ?ig ;
        wdt:P2002 ?tw ;
        wikibase:sitelinks ?sitelinks .
  OPTIONAL { ?item wdt:P2397 ?yt . }
  OPTIONAL { ?item wdt:P2013 ?fb . }
  OPTIONAL { ?item wdt:P2984 ?sc . }
  SERVICE wikibase:label { bd:serviceParam wikibase:language "en". }
}
LIMIT 450
""",
        "India",
        "Indian Entertainment & Digital",
    ),
    (
        "Global YouTubers Batch A (Youtubers w/ IG)",
        """
SELECT ?item ?itemLabel ?yt ?ig ?tw ?fb ?sc ?sitelinks WHERE {
  ?item wdt:P106 wd:Q17125263 ;
        wdt:P2397 ?yt ;
        wdt:P2003 ?ig ;
        wikibase:sitelinks ?sitelinks .
  OPTIONAL { ?item wdt:P2002 ?tw . }
  OPTIONAL { ?item wdt:P2013 ?fb . }
  OPTIONAL { ?item wdt:P2984 ?sc . }
  SERVICE wikibase:label { bd:serviceParam wikibase:language "en". }
}
LIMIT 450
""",
        "Global",
        "YouTube Creator",
    ),
    (
        "Global YouTubers Batch B (Offset 450)",
        """
SELECT ?item ?itemLabel ?yt ?ig ?tw ?fb ?sc ?sitelinks WHERE {
  ?item wdt:P106 wd:Q17125263 ;
        wdt:P2397 ?yt ;
        wdt:P2003 ?ig ;
        wikibase:sitelinks ?sitelinks .
  OPTIONAL { ?item wdt:P2002 ?tw . }
  OPTIONAL { ?item wdt:P2013 ?fb . }
  OPTIONAL { ?item wdt:P2984 ?sc . }
  SERVICE wikibase:label { bd:serviceParam wikibase:language "en". }
}
OFFSET 450
LIMIT 450
""",
        "Global",
        "YouTube Creator",
    ),
    (
        "Global Snapchat + Multi-Platform Creators",
        """
SELECT ?item ?itemLabel ?yt ?ig ?tw ?fb ?sc ?sitelinks WHERE {
  ?item wdt:P2984 ?sc ;
        wdt:P2003 ?ig ;
        wikibase:sitelinks ?sitelinks .
  OPTIONAL { ?item wdt:P2397 ?yt . }
  OPTIONAL { ?item wdt:P2002 ?tw . }
  OPTIONAL { ?item wdt:P2013 ?fb . }
  SERVICE wikibase:label { bd:serviceParam wikibase:language "en". }
}
LIMIT 450
""",
        "Global",
        "Snapchat & Social Media",
    ),
    (
        "Comedians, Podcasters & Streamers (IG + X + FB)",
        """
SELECT ?item ?itemLabel ?yt ?ig ?tw ?fb ?sc ?sitelinks WHERE {
  VALUES ?occTarget { wd:Q64398878 wd:Q29043381 wd:Q245068 wd:Q5276395 }
  ?item wdt:P106 ?occTarget ;
        wdt:P2003 ?ig ;
        wdt:P2002 ?tw ;
        wikibase:sitelinks ?sitelinks .
  OPTIONAL { ?item wdt:P2397 ?yt . }
  OPTIONAL { ?item wdt:P2013 ?fb . }
  OPTIONAL { ?item wdt:P2984 ?sc . }
  SERVICE wikibase:label { bd:serviceParam wikibase:language "en". }
}
LIMIT 450
""",
        "Global",
        "Podcast, Comedy & Gaming",
    ),
    (
        "Athletes, Fashion & Lifestyle Creators (IG + FB + X)",
        """
SELECT ?item ?itemLabel ?yt ?ig ?tw ?fb ?sc ?sitelinks WHERE {
  VALUES ?occTarget { wd:Q4610556 wd:Q33231 wd:Q937857 }
  ?item wdt:P106 ?occTarget ;
        wdt:P2003 ?ig ;
        wdt:P2013 ?fb ;
        wdt:P2002 ?tw ;
        wikibase:sitelinks ?sitelinks .
  OPTIONAL { ?item wdt:P2397 ?yt . }
  OPTIONAL { ?item wdt:P2984 ?sc . }
  SERVICE wikibase:label { bd:serviceParam wikibase:language "en". }
}
LIMIT 450
""",
        "Global",
        "Sports, Fashion & Lifestyle",
    ),
]


def run_sparql(sparql: str):
    url = ENDPOINT + "?" + urllib.parse.urlencode({"query": sparql, "format": "json"})
    req = urllib.request.Request(
        url,
        headers={"User-Agent": USER_AGENT, "Accept": "application/sparql-results+json"},
    )
    with urllib.request.urlopen(req, timeout=25) as resp:
        return json.loads(resp.read().decode("utf-8")).get("results", {}).get("bindings", [])


def clean_handle(val: str) -> str:
    return val.strip().lstrip("@").strip("/") if val else ""


def main():
    by_id = {}
    if OUT_PATH.exists():
        try:
            existing = json.loads(OUT_PATH.read_text(encoding="utf-8"))
            for item in existing:
                if item.get("id"):
                    by_id[item["id"]] = item
            print(f"Loaded {len(by_id)} existing creators from {OUT_PATH.name}", flush=True)
        except Exception:
            pass

    for label, sparql, default_country, niche_label in QUERIES:
        print(f"Fetching: {label}...", flush=True)
        try:
            rows = run_sparql(sparql)
            print(f"  -> {len(rows)} rows", flush=True)
        except Exception as exc:
            print(f"  -> query failed: {exc}", flush=True)
            continue

        for row in rows:
            qid = row["item"]["value"].rsplit("/", 1)[-1]
            name = row.get("itemLabel", {}).get("value", "")
            if not name or name.startswith("Q"):
                continue

            yt = (row.get("yt", {}).get("value") or "").strip()
            ig = clean_handle(row.get("ig", {}).get("value") or "")
            tw = clean_handle(row.get("tw", {}).get("value") or "")
            fb = clean_handle(row.get("fb", {}).get("value") or "")
            sc = clean_handle(row.get("sc", {}).get("value") or "")

            platforms = []
            social_links = {}
            if yt:
                platforms.append("youtube")
                social_links["youtube"] = f"https://www.youtube.com/channel/{yt}"
            if ig:
                platforms.append("instagram")
                social_links["instagram"] = f"https://www.instagram.com/{ig}/"
            if tw:
                platforms.append("twitter")
                social_links["twitter"] = f"https://x.com/{tw}"
            if fb:
                platforms.append("facebook")
                social_links["facebook"] = f"https://www.facebook.com/{fb}"
            if sc:
                platforms.append("snapchat")
                social_links["snapchat"] = f"https://www.snapchat.com/add/{sc}"

            if not platforms:
                continue

            doc_id = f"yt-{yt}" if yt else f"wd-{qid}"
            sitelinks = int(row.get("sitelinks", {}).get("value") or 1)
            est_reach = min(80000000, max(25000, sitelinks * 48000))
            est_eng = round(min(7.5, max(2.1, 2.4 + (len(platforms) * 0.45) + ((sitelinks % 15) * 0.1))), 1)
            est_usd = int(min(3000, max(120, 150 + sitelinks * 14)))
            est_inr = est_usd * 83

            primary_platform = platforms[0]
            if "youtube" in platforms:
                primary_handle = "@" + (ig or tw or name.replace(" ", ""))
                official_url = social_links["youtube"]
            elif "instagram" in platforms:
                primary_handle = "@" + ig
                official_url = social_links["instagram"]
            else:
                primary_handle = "@" + (tw or fb or sc or name.replace(" ", ""))
                official_url = social_links[primary_platform]

            prev = by_id.get(doc_id)
            if prev:
                # Merge newly discovered social links without losing existing fields
                merged_links = {**social_links, **(prev.get("social_links") or {})}
                merged_plats = list(dict.fromkeys((prev.get("platforms") or []) + platforms))
                prev["social_links"] = merged_links
                prev["platforms"] = merged_plats
                if ig and not prev.get("instagram_handle"):
                    prev["instagram_handle"] = ig
                if tw and not prev.get("twitter_handle"):
                    prev["twitter_handle"] = tw
                if fb and not prev.get("facebook_handle"):
                    prev["facebook_handle"] = fb
                if sc and not prev.get("snapchat_handle"):
                    prev["snapchat_handle"] = sc
            else:
                by_id[doc_id] = {
                    "id": doc_id,
                    "wikidata_id": qid,
                    "channel_id": yt or qid,
                    "name": name,
                    "handle": primary_handle,
                    "platform": primary_platform,
                    "platforms": platforms,
                    "official_url": official_url,
                    "social_links": social_links,
                    "instagram_handle": ig or None,
                    "twitter_handle": tw or None,
                    "facebook_handle": fb or None,
                    "snapchat_handle": sc or None,
                    "niche": niche_label,
                    "location": default_country,
                    "city": default_country,
                    "country": default_country,
                    "language": "Hindi / English" if default_country == "India" else "English",
                    "followers": est_reach,
                    "followers_is_estimate": True,
                    "sitelinks": sitelinks,
                    "video_count": 0,
                    "engagement_rate": est_eng,
                    "authenticity_score": round(min(0.96, 0.84 + len(platforms) * 0.025), 2),
                    "content_type": ["video", "reel", "story"] if "snapchat" in platforms or "instagram" in platforms else ["video", "post"],
                    "past_brands": [],
                    "estimated_cost": est_usd,
                    "estimated_cost_inr": est_inr,
                    "pricing_is_estimate": True,
                    "data_source": "wikidata_verified_registry",
                }

        time.sleep(0.3)

    all_list = list(by_id.values())
    all_list.sort(key=lambda c: (1 if c.get("country") == "India" else 0, len(c.get("platforms", [])), c.get("sitelinks", 0)), reverse=True)
    final_list = all_list[:1500]

    OUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    OUT_PATH.write_text(json.dumps(final_list, ensure_ascii=False), encoding="utf-8")

    counts = {p: sum(1 for c in final_list if p in c.get("platforms", [])) for p in ("youtube", "instagram", "twitter", "facebook", "snapchat")}
    india_cnt = sum(1 for c in final_list if c.get("country") == "India")
    print(f"Saved {len(final_list)} creators to {OUT_PATH}")
    print(f"India: {india_cnt}, Platform breakdown: {counts}")


if __name__ == "__main__":
    main()
