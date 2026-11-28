# Scalia Comida Mexicana: premium multilingual website concept

> **Unofficial, independent design demo** for *Scalia Comida Mexicana*, Via Umberto I 264, Catania.
> Not the restaurant's official website (that is <https://scaliacomidamexicana.it/>). Promotional demo shared with the owner and reviewers (owner permission for the official site's public materials; see docs/02).

**What it is:** a fast, static, **25-language** single-page experience (IT canonical · EN · DE · FR · ES · RO · PL · PT · NL · EL · SQ · JA · 简体 · 繁體 · KO · AR (RTL) · TR · UK · RU · CS · HU · SV · DA · NB · HR) with a searchable language selector and browser-language detection. It is built around the restaurant's **authentic** photography and video, and its centrepiece is an interactive digital menu transcribed from the official March 2026 menu.

## ⚠️ Media are not in this repository

The owner has confirmed permission to reuse the official website's public materials **for this promotional demo website** (see docs/02 for the coverage checklist). This repository is **public**, though, and that permission does not extend to redistributing source files through GitHub. Photos, video, logo, menu PDFs and screenshots are therefore excluded by `.gitignore`. To rebuild everything locally from the official public sources:

```bash
npm install                # dev only: axe-core for validation
npm run media              # fetch originals → enhance photos → edit video (needs python3 + opencv-python-headless + Pillow, ffmpeg)
npm run build              # → dist/ (25 language pages + root language negotiation; review page → review-private/)
npm run serve              # http://127.0.0.1:8080/
npm run validate           # Playwright: screenshots, i18n, menu UX, a11y (axe), performance
```

The complete package, with processed media, the built site and screenshots, is delivered privately as a ZIP.

## Structure

```
data/   menu.source.mjs   verified menu + curated glossary IT/EN/DE/FR/ES (edit here)
        menu.json         generated multilingual menu dataset (deliverable)
        i18n.mjs          UI/editorial copy IT/EN/DE/FR/ES + verified facts, press
        i18n-extra.mjs    selector/notice strings IT/EN/DE/FR/ES
        languages.mjs     the 25 languages (codes, paths, native/English names, aliases, dir)
        i18n/<code>.json  20 static language packs (339 keys each; _source.json = IT+EN reference)
        media.json        authentic media selection, crops, alt text ×5
        asset-inventory.csv, wp-media-library.snapshot.json
src/    styles.css, app.js, fonts/ (Fraunces + Manrope, SIL OFL)
tools/  fetch_media.sh, enhance_images.py, process_video.sh, build.mjs, serve.mjs, validate.mjs, make_inventory.py, package.sh
docs/   01 asset inventory · 02 provenance & rights · 03 menu dataset · 04 translation coverage
        05 media enhancement · 06 validation · 07 human review · 08 deployment · 09 live check
        10 linguistic uncertainty register · 11 pre-release corrections (+ JSON change log)  (reports in Romanian)
```

## Key decisions

- **Authentic media only.** No AI imagery and no upscaling. Images that look like stock cut-outs and pizza photos were excluded (see docs/01).
- **Italian March 2026 menu = price source of truth.** The English PDF on the official site is an older edition: 46 of 51 comparable prices have since risen.
- **Mexican names kept** (al pastor, campechano, sincronizada, alambre, nopal…). Descriptions are translated through one reviewed glossary, and the Italian dish name is shown under translated names so guests can order.
- **Nothing invented:** no booking, ordering or payment flows; no per-dish allergens or dietary claims; missing prices are shown as missing.
- **Privacy & speed:** no cookies, no analytics, no third-party requests at load time, `noindex` while in demo mode.

## Languages (25)

- Translations are **static JSON prepared during development** — no runtime AI, no paid API, no keys. They are **machine-prepared and not professionally verified**; every non-Italian page says so, keeps the Italian dish name and shows the Italian allergen name.
- `node tools/i18n_export.mjs` regenerates `data/i18n/_source.json`; `node tools/i18n_check.mjs` checks every pack (missing/extra/empty keys, placeholders, digits, frozen asterisks, untranslated English); the build refuses packs that fail.
- Root `/` negotiates: saved manual choice → `?lang=` → `navigator.languages` (regional variants, zh-TW/HK/MO→繁體, other zh→简体, no/nn→nb) → English. One `location.replace`, no flash.
- "From €X" wording follows the price where the language requires it (ja/ko/zh/tr/hu, `fromAfter` in `data/languages.mjs`). Arabic ranges are written with words (من … إلى), never "12–14". The allergen notice is shown at the top of the menu in every language.
- Pre-release correction pass (2026-11-28): 101 automated linguistic corrections, logged in `docs/11-*`. These are **not** native or professional validation.
- Arabic is fully RTL (logical CSS properties, isolated prices/phones, mirrored controls). Greek/Cyrillic/Arabic fonts are self-hosted Noto subsets (OFL) loaded by `unicode-range`; CJK uses system fonts.

## Deployment (Netlify)

The validated `dist/` is deployed as-is via the Netlify API: `tools/deploy_netlify.mjs` (dry run by default; it publishes only with `--confirm-publish` and refuses if any check fails or the demo ribbon/noindex is missing). `dist/_headers` sets CSP/HSTS/noindex and `dist/_redirects` handles routing. Only allowlisted customer-facing files are uploaded (manifest: `docs/08-public-deploy-manifest.txt`); internal review material (`review-private/`, before/after, `data/menu.json`) never reaches the public site. Android-only guide: `docs/08-deployment-netlify.md`. Live verification: `BASE_URL=https://… node tools/validate.mjs`.

Official-site build (removes demo ribbon and `noindex`, adds canonical/hreflang/sitemap): `SITE_URL=https://… node tools/build.mjs --production`.
