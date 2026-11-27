#!/usr/bin/env python3
"""Generates the verified asset inventory (docs/01-asset-inventory.md + data/asset-inventory.csv)
from the WordPress media-library snapshot and the locally downloaded originals.
Usage: python3 -I tools/make_inventory.py <project_root>"""
import csv
import hashlib
import json
import subprocess
import sys
from pathlib import Path

ROOT = Path(sys.argv[1] if len(sys.argv) > 1 else ".").resolve()
ORIG = ROOT / "media" / "originals"
snap = json.loads((ROOT / "data" / "wp-media-library.snapshot.json").read_text())
media = json.loads((ROOT / "data" / "media.json").read_text())
used = {m["file"]: m for m in media["images"]}
used_logo = {m["file"]: m for m in media["logos"]}
used_video = {m["file"]: m for m in media["videos"]}

STOCK = "Excluded: looks like a stock / cut-out product image (studio lighting, transparent or plain background); cannot be verified as an authentic Scalia photograph."
PIZZA = "Excluded: pizza photo. Pizza is not on the current (March 2026) menu page; using it could mislead visitors. Owner to decide."
DUP = "Excluded: lower-resolution duplicate or near-duplicate of an image that is used."
PRESS = "Not used as an image: third-party newspaper/web page (publisher copyright). Referenced as text only (outlet, date, headline)."
RULES = {
    "2026_03_1-removebg-preview.png": STOCK, "2026_03_2-removebg-preview.png": STOCK, "2026_03_3-removebg-preview.png": STOCK,
    "2026_03_scalia-ristorante-messicano-home-4.png": STOCK, "2026_03_scalia-ristorante-messicano-home-5.png": STOCK,
    "2026_03_scalia-ristorante-messicano-home-6.png": STOCK, "2026_06_scalia-ristorante-messicano-home-6.png": STOCK,
    "2026_06_scalia-ristorante-messicano-home-7.png": STOCK, "2026_07_scalia-ristorante-messicano-home-9.png": STOCK,
    "2026_07_scalia-ristorante-messicano-home-9-1.png": STOCK, "2026_03_scalia-ristorante-messicano-home-6.jpg": STOCK,
    "2026_03_scalia-ristorante-messicano-home-8.jpg": STOCK,
    "2026_06_scalia-ristorante-messicano-home-8.png": "Excluded: illustration of a chalkboard ('fuori menù'), not a photograph.",
    "2026_03_scalia-ristorante-messicano-gallery-5.jpg": PIZZA, "2026_03_scalia-ristorante-messicano-gallery-6.jpg": PIZZA,
    "2026_03_scalia-ristorante-messicano-gallery-8.jpg": PIZZA, "2026_03_scalia-ristorante-messicano-home-1.jpg": PIZZA,
    "2026_05_news2.webp": PIZZA, "2026_05_news2-1.webp": PIZZA, "2026_05_news2.jpg": PIZZA,
    "2026_03_scalia-ristorante-messicano-home-2.jpg": DUP, "2026_03_scalia-ristorante-messicano-home-3.jpg": DUP,
    "2026_03_scalia-ristorante-messicano-home-4.jpg": DUP, "2026_03_scalia-ristorante-messicano-home-5.jpg": DUP,
    "2026_05_news3.jpg": DUP,
    "2026_03_scalia-ristorante-messicano-home-7.jpg": "Excluded: 400x250 photo of a chalkboard with promotional prices that may be outdated.",
    "2026_05_news1.jpg": "Authentic, not selected (editorial choice; available for a later gallery update).",
    "2026_05_giuseppe-scalia-gallery-1.jpeg": "Authentic, not selected (editorial choice; 1011x492).",
    "2026_05_giuseppe-scalia-gallery-4.jpeg": "Authentic, not selected (editorial choice).",
    "2026_03_scalia-ristorante-messicano-gallery-3.jpg": "Authentic, not selected (960x720; similar dessert shot used).",
    "2026_03_scalia-ristorante-messicano-home-3.png": "Excluded: Tripadvisor Travellers' Choice 2021 badge (third-party trademark). Mentioned as text.",
    "2026_03_tchotel_2021_LL.png": "Excluded: Tripadvisor Travellers' Choice 2021 badge (third-party trademark). Mentioned as text.",
    "2026_06_NEWS3.jpeg": "Excluded: Tripadvisor Travellers' Choice 2023 graphic (third-party trademark). Mentioned as text.",
    "2026_03_QR-scalia-comida-mexicana.jpg": "Not needed: QR code pointing to the menu.",
    "2025_10_dgitaly.png": "Not used: logo of the web agency that built the official site.",
    "2024_04_favicon.png": "Not used: existing favicon (the demo derives its icon from the brand emblem).",
    "2024_04_cropped-favicon.png": "Not used: existing favicon.",
    "2026_03_logo-scalia-invertito.png": "Not used: inverted logo variant.",
    "2026_03_scalia-ristorante-messicano-home-logo-1.png": DUP,
    "2026_03_STAMPA-MENU-SCALIA-OK-interno.pdf": "PRIMARY menu source (Italian, March 2026). Transcribed into data/menu.json; linked, not re-hosted.",
    "2026_03_STAMPA-MENU-SCALIA-OK-esterno.pdf": "PRIMARY menu source (drinks, cover charge, allergens). Transcribed; linked, not re-hosted.",
    "2026_03_02-Interno-Ristorante-Inglese.pdf": "SECONDARY source (older English menu, different prices). Terminology reference + legacy prices for review.",
    "2026_03_01-Esterno-Ristorante-Inglese.pdf": "SECONDARY source (older English menu: story text, desserts, allergens).",
    "2026_03_05-Esterno-Menu-Pizza-Inglese.pdf": "Not used: pizza menu (not linked from /menu/; current status unknown).",
    "2026_03_06-Interno-Menu-Pizza-Inglese.pdf": "Not used: pizza menu (not linked from /menu/; current status unknown).",
    "2026_03_13-Esterno-Menu-Pizza-Italiano.pdf": "Not used: pizza menu (not linked from /menu/; current status unknown).",
    "2026_03_14-Interno-Menu-Pizza-Italiano.pdf": "Not used: pizza menu (not linked from /menu/; current status unknown).",
}
for i in (1, 2, 4, 5, 6, 7):
    RULES[f"2026_06_NEWS{i}.jpeg"] = PRESS


def probe(path: Path):
    if not path.exists():
        return "", ""
    if path.suffix in (".mp4",):
        out = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height,r_frame_rate:format=duration", "-of", "json", str(path)], capture_output=True, text=True).stdout
        j = json.loads(out); s = j["streams"][0]
        return f"{s['width']}x{s['height']}", f"{s['r_frame_rate']} fps, {float(j['format']['duration']):.1f}s"
    if path.suffix == ".pdf":
        out = subprocess.run(["pdfinfo", str(path)], capture_output=True, text=True).stdout
        size = next((l.split(":", 1)[1].strip() for l in out.splitlines() if l.startswith("Page size")), "")
        return size.replace(" pts", " pt"), "1 page"
    try:
        from PIL import Image
        with Image.open(path) as im:
            return f"{im.width}x{im.height}", im.mode
    except Exception:
        return "", ""


rows = []
entries = [(x["source_url"], x["mime_type"], x["date"][:10]) for x in snap]
entries.append(("https://scaliacomidamexicana.it/wp-content/uploads/2022/11/bg-07.png", "image/png", "2022-11"))
for url, mime, date in entries:
    fname = url.split("/uploads/")[1].replace("/", "_")
    p = ORIG / fname
    dims, extra = probe(p)
    sha = hashlib.sha256(p.read_bytes()).hexdigest()[:16] if p.exists() else ""
    if fname in used:
        status, use = "USED (enhanced)", f"Demo: {', '.join(used[fname]['roles'])} → id `{used[fname]['id']}`" + (f" · crop: {used[fname]['cropNote']}" if used[fname].get("cropNote") else "")
    elif fname in used_logo:
        status, use = "USED (resized only)", f"Brand logo → id `{used_logo[fname]['id']}` (trimmed transparent margin, resized, WebP/PNG)"
    elif fname in used_video:
        status, use = "USED (edited)", "Shots without titles/credits → 18 s hero loop (see docs/05)"
    elif fname.endswith("bg-07.png"):
        status, use = "NOT USED", "Decorative background texture of the official theme."
    else:
        r = RULES.get(fname, "Not used.")
        status = "SOURCE" if r.startswith(("PRIMARY", "SECONDARY")) else "NOT USED"
        use = r
    rows.append({
        "file": fname, "source_url": url, "uploaded": date, "mime": mime, "dimensions": dims, "detail": extra,
        "bytes": p.stat().st_size if p.exists() else "", "sha256_16": sha, "status": status,
        "rights": "© Scalia Comida Mexicana (or its photographers/agency). Publicly accessible ≠ licence. Owner permission required before any public use.",
        "use": use,
    })

with open(ROOT / "data" / "asset-inventory.csv", "w", newline="") as f:
    w = csv.DictWriter(f, fieldnames=list(rows[0].keys()))
    w.writeheader(); w.writerows(rows)

def kb(b):
    return f"{b/1024:,.0f} KB" if b and b < 1024 * 1024 else (f"{b/1048576:,.1f} MB" if b else "")

counts = {}
for r in rows: counts[r["status"]] = counts.get(r["status"], 0) + 1
md = ["# Inventar verificat al activelor (sursă: biblioteca media publică WordPress a site-ului oficial)", "",
      "Instantaneu luat la 2026-11-27 din `https://scaliacomidamexicana.it/wp-json/wp/v2/media?per_page=100` (endpoint public, fără autentificare), plus fundalul temei `bg-07.png`. Fișierele originale au fost descărcate integral (nu capturi de ecran). Coloana *Drepturi* este aceeași pentru toate: **accesibil public nu înseamnă licență de reutilizare**.", "",
      "Rezumat: " + ", ".join(f"**{k}**: {v}" for k, v in counts.items()) + f" — total {len(rows)} fișiere.", "",
      "| Fișier | Încărcat | Tip | Dimensiuni | Detalii | Mărime | Status | Utilizare / motiv |", "|---|---|---|---|---|---|---|---|"]
for r in rows:
    md.append(f"| [{r['file']}]({r['source_url']}) | {r['uploaded']} | {r['mime']} | {r['dimensions']} | {r['detail']} | {kb(r['bytes'])} | {r['status']} | {r['use']} |")
md += ["", "Versiunea completă, cu hash SHA-256 (primele 16 caractere) pentru fiecare fișier: `data/asset-inventory.csv`.", ""]
(ROOT / "docs" / "01-asset-inventory.md").write_text("\n".join(md))
print("inventory rows:", len(rows), counts)
