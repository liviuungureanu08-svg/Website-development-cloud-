# Scalia Comida Mexicana: premium multilingual website concept

> **Unofficial, independent design demo** for *Scalia Comida Mexicana*, Via Umberto I 264, Catania.
> Not the restaurant's official website (that is <https://scaliacomidamexicana.it/>). Promotional demo shared with the owner and reviewers (owner permission for the official site's public materials; see docs/02).

**What it is:** a fast, static, five-language (IT · EN · DE · FR · ES) single-page experience. It is built around the restaurant's **authentic** photography and video, and its centrepiece is an interactive digital menu transcribed from the official March 2026 menu.

## ⚠️ Media are not in this repository

The owner has confirmed permission to reuse the official website's public materials **for this promotional demo website** (see docs/02 for the coverage checklist). This repository is **public**, though, and that permission does not extend to redistributing source files through GitHub. Photos, video, logo, menu PDFs and screenshots are therefore excluded by `.gitignore`. To rebuild everything locally from the official public sources:

```bash
npm install                # dev only: axe-core for validation
npm run media              # fetch originals → enhance photos → edit video (needs python3 + opencv-python-headless + Pillow, ffmpeg)
npm run build              # → dist/ (5 language pages + root language negotiation + /review)
npm run serve              # http://127.0.0.1:8080/
npm run validate           # Playwright: screenshots, i18n, menu UX, a11y (axe), performance
```

The complete package, with processed media, the built site and screenshots, is delivered privately as a ZIP.

## Structure

```
data/   menu.source.mjs   verified menu + curated 5-language glossary (edit here)
        menu.json         generated multilingual menu dataset (deliverable)
        i18n.mjs          UI/editorial copy (5 languages) + verified facts, press, reviews
        media.json        authentic media selection, crops, alt text ×5
        asset-inventory.csv, wp-media-library.snapshot.json
src/    styles.css, app.js, fonts/ (Fraunces + Manrope, SIL OFL)
tools/  fetch_media.sh, enhance_images.py, process_video.sh, build.mjs, serve.mjs, validate.mjs, make_inventory.py, package.sh
docs/   01 asset inventory · 02 provenance & rights · 03 menu dataset · 04 translation coverage
        05 media enhancement · 06 validation · 07 human review  (reports in Romanian)
```

## Key decisions

- **Authentic media only.** No AI imagery and no upscaling. Images that look like stock cut-outs and pizza photos were excluded (see docs/01).
- **Italian March 2026 menu = price source of truth.** The English PDF on the official site is an older edition: 46 of 51 comparable prices have since risen.
- **Mexican names kept** (al pastor, campechano, sincronizada, alambre, nopal…). Descriptions are translated through one reviewed glossary, and the Italian dish name is shown under translated names so guests can order.
- **Nothing invented:** no booking, ordering or payment flows; no per-dish allergens or dietary claims; missing prices are shown as missing.
- **Privacy & speed:** no cookies, no analytics, no third-party requests at load time, `noindex` while in demo mode.

## Deployment (Netlify)

The validated `dist/` is deployed as-is via the Netlify API: `tools/deploy_netlify.mjs` (dry run by default; it publishes only with `--confirm-publish` and refuses if any check fails or the demo ribbon/noindex is missing). `dist/_headers` sets CSP/HSTS/noindex and `dist/_redirects` handles routing. Only allowlisted customer-facing files are uploaded (manifest: `docs/08-public-deploy-manifest.txt`); internal review material (`review-private/`, before/after, `data/menu.json`) never reaches the public site. Android-only guide: `docs/08-deployment-netlify.md`. Live verification: `BASE_URL=https://… node tools/validate.mjs`.

Official-site build (removes demo ribbon and `noindex`, adds canonical/hreflang/sitemap): `SITE_URL=https://… node tools/build.mjs --production`.
