#!/usr/bin/env python3
"""Conservative, reproducible enhancement of AUTHENTIC Scalia photographs.

Pipeline per image (all steps are global/tonal - no generative or AI steps,
nothing is added to or removed from the scene except an optional crop):
  1. Optional crop (declared in data/media.json, e.g. to drop a burnt-in badge)
  2. Edge-preserving denoise / JPEG-artefact reduction (OpenCV fastNlMeans,
     strength scaled to the measured noise of the file)
  3. Partial grey-world white balance (gains clamped to +/-6 %, 35 % blend,
     midtones only - keeps the warm candle-light character of the room)
  4. Exposure & contrast: percentile levels + gentle CLAHE on L* (LAB)
  5. Vibrance (boosts low-saturation pixels more than saturated ones,
     protects skin hues)
  6. Subtle "volcanic" grade: warm-charcoal shadows, ivory highlights
  7. Resize with INTER_AREA to responsive widths - NEVER upscaled
  8. Output-size-aware unsharp mask
  9. Export AVIF + WebP + progressive JPEG (metadata stripped)
Also writes side-by-side before/after comparisons for the review report.

Usage: python3 -I tools/enhance_images.py <project_root>
"""
import json
import sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(sys.argv[1] if len(sys.argv) > 1 else ".").resolve()
ORIG = ROOT / "media" / "originals"
OUT = ROOT / "media" / "enhanced"
CMP = ROOT / "media" / "compare"
OUT.mkdir(parents=True, exist_ok=True)
CMP.mkdir(parents=True, exist_ok=True)


def estimate_noise(gray: np.ndarray) -> float:
    """Immerkaer fast noise sigma estimate."""
    k = np.array([[1, -2, 1], [-2, 4, -2], [1, -2, 1]], dtype=np.float32)
    h, w = gray.shape
    conv = cv2.filter2D(gray.astype(np.float32), -1, k)
    return float(np.sum(np.abs(conv)) * np.sqrt(0.5 * np.pi) / (6 * (w - 2) * (h - 2)))


def white_balance(img: np.ndarray) -> np.ndarray:
    f = img.astype(np.float32)
    lum = f.mean(axis=2)
    lo, hi = np.percentile(lum, [10, 90])
    mask = (lum > lo) & (lum < hi)
    means = np.array([f[..., c][mask].mean() for c in range(3)])
    gains = means.mean() / means
    gains = np.clip(gains, 0.94, 1.06)
    gains = 1 + (gains - 1) * 0.35
    return np.clip(f * gains, 0, 255).astype(np.uint8)


def levels_and_clahe(img: np.ndarray) -> np.ndarray:
    lab = cv2.cvtColor(img, cv2.COLOR_BGR2LAB)
    L = lab[..., 0].astype(np.float32)
    lo, hi = np.percentile(L, [0.4, 99.7])
    hi = max(hi, lo + 40)
    stretched = np.clip((L - lo) / (hi - lo) * 255.0, 0, 255)
    L2 = L * 0.4 + stretched * 0.6
    clahe = cv2.createCLAHE(clipLimit=1.6, tileGridSize=(8, 8))
    Lc = clahe.apply(L2.astype(np.uint8)).astype(np.float32)
    L3 = L2 * 0.55 + Lc * 0.45
    lab[..., 0] = np.clip(L3, 0, 255).astype(np.uint8)
    return cv2.cvtColor(lab, cv2.COLOR_LAB2BGR)


def vibrance(img: np.ndarray, amount=0.16) -> np.ndarray:
    hsv = cv2.cvtColor(img, cv2.COLOR_BGR2HSV).astype(np.float32)
    h, s = hsv[..., 0], hsv[..., 1] / 255.0
    skin = ((h >= 3) & (h <= 14)).astype(np.float32)  # OpenCV hue 0-180 (~6-28 deg)
    boost = amount * (1 - s) * (1 - 0.6 * skin)
    hsv[..., 1] = np.clip((s + s * boost) * 255.0, 0, 255)
    return cv2.cvtColor(hsv.astype(np.uint8), cv2.COLOR_HSV2BGR)


def grade(img: np.ndarray) -> np.ndarray:
    f = img.astype(np.float32) / 255.0
    lum = f.mean(axis=2, keepdims=True)
    shadows = np.clip(1 - lum * 2.2, 0, 1) ** 2
    highs = np.clip((lum - 0.6) / 0.4, 0, 1) ** 2
    # BGR order. Warm-charcoal shadows, ivory highlights - deliberately tiny.
    f = f + shadows * np.array([-0.010, 0.002, 0.012]) + highs * np.array([-0.012, 0.002, 0.008])
    # gentle S-curve
    f = np.clip(f, 0, 1)
    f = f + 0.06 * (f - 0.5) * (1 - np.abs(2 * f - 1))
    return np.clip(f * 255, 0, 255).astype(np.uint8)


def sharpen(img: np.ndarray, scale: float) -> np.ndarray:
    sigma = 0.7 + 0.4 * scale
    amount = 0.28 + 0.2 * scale
    blur = cv2.GaussianBlur(img, (0, 0), sigma)
    return cv2.addWeighted(img, 1 + amount, blur, -amount, 0)


def enhance(img: np.ndarray) -> tuple[np.ndarray, dict]:
    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    sigma = estimate_noise(gray)
    h = float(np.clip(sigma * 0.9, 2.0, 6.0))
    den = cv2.fastNlMeansDenoisingColored(img, None, h, h * 0.8, 7, 21)
    out = white_balance(den)
    out = levels_and_clahe(out)
    out = vibrance(out)
    out = grade(out)
    return out, {"noise_sigma": round(sigma, 2), "denoise_h": round(h, 2)}


def save_variants(bgr: np.ndarray, stem: str, widths: list[int]) -> list[dict]:
    h0, w0 = bgr.shape[:2]
    variants = []
    for w in sorted(set(min(w, w0) for w in widths)):
        scale = w / w0
        h = round(h0 * scale)
        im = bgr if w == w0 else cv2.resize(bgr, (w, h), interpolation=cv2.INTER_AREA)
        im = sharpen(im, 1 - scale if scale < 1 else 0.6)
        pil = Image.fromarray(cv2.cvtColor(im, cv2.COLOR_BGR2RGB))
        base = OUT / f"{stem}-{w}"
        pil.save(f"{base}.avif", quality=55, speed=4)
        pil.save(f"{base}.webp", quality=78, method=6)
        pil.save(f"{base}.jpg", quality=82, optimize=True, progressive=True)
        variants.append({
            "w": w, "h": h,
            "bytes": {ext: Path(f"{base}.{ext}").stat().st_size for ext in ("avif", "webp", "jpg")},
        })
    return variants


def label(pil: Image.Image, text: str) -> Image.Image:
    d = ImageDraw.Draw(pil)
    try:
        font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 22)
    except OSError:
        font = ImageFont.load_default()
    d.rectangle([0, 0, 22 + 13 * len(text), 40], fill=(20, 17, 15))
    d.text((12, 8), text, fill=(244, 236, 223), font=font)
    return pil


def compare(orig: np.ndarray, enh: np.ndarray, stem: str):
    w = 900
    def fit(x):
        h = round(x.shape[0] * w / x.shape[1])
        return Image.fromarray(cv2.cvtColor(cv2.resize(x, (w, h), interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2RGB))
    a, b = label(fit(orig), "ORIGINAL"), label(fit(enh), "ENHANCED")
    canvas = Image.new("RGB", (w * 2 + 12, a.height), (20, 17, 15))
    canvas.paste(a, (0, 0)); canvas.paste(b, (w + 12, 0))
    canvas.save(CMP / f"{stem}-before-after.jpg", quality=86)
    # separate halves for the interactive slider in the review page
    a.save(CMP / f"{stem}-before.jpg", quality=86)
    b.save(CMP / f"{stem}-after.jpg", quality=86)


def main():
    manifest = json.loads((ROOT / "data" / "media.json").read_text())
    report = {}
    for item in manifest["images"]:
        src = ORIG / item["file"]
        img = cv2.imread(str(src), cv2.IMREAD_COLOR)
        if img is None:
            print("MISSING", src); continue
        H, W = img.shape[:2]
        if "crop" in item:
            x, y, w, h = item["crop"]
            img = img[round(y * H): round((y + h) * H), round(x * W): round((x + w) * W)]
        enh, stats = enhance(img)
        variants = save_variants(enh, item["id"], item["widths"])
        compare(img, enh, item["id"])
        report[item["id"]] = {
            "source": item["source"], "original_px": [W, H],
            "processed_px": [img.shape[1], img.shape[0]],
            "upscaled": False, **stats, "variants": variants,
        }
        print(f"{item['id']:14s} {W}x{H} noise={stats['noise_sigma']} -> {[v['w'] for v in variants]}")

    for logo in manifest["logos"]:
        pil = Image.open(ORIG / logo["file"]).convert("RGBA")
        bbox = pil.getbbox()
        pil = pil.crop(bbox)
        out = []
        for w in logo["widths"]:
            w = min(w, pil.width)
            im = pil.resize((w, round(pil.height * w / pil.width)), Image.LANCZOS) if w != pil.width else pil
            im.save(OUT / f"{logo['id']}-{w}.webp", quality=90, method=6)
            im.save(OUT / f"{logo['id']}-{w}.png", optimize=True)
            out.append({"w": w, "h": im.height})
        report[logo["id"]] = {"source": logo["source"], "variants": out, "upscaled": False}

    (ROOT / "media" / "enhanced" / "manifest.json").write_text(json.dumps(report, indent=1))
    print("done", len(report))


if __name__ == "__main__":
    main()
