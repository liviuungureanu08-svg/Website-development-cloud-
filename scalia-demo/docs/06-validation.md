# Validare în browser și performanță (build local, configurație Netlify emulată)

Rulat cu `node tools/validate.mjs` (Playwright + Chromium 158.0.8127.36), 2026-11-27 21:24 UTC. Rezultate brute: `06-validation-results.json`.

**Rezultat: 94/94 verificări trecute.**

## Verificări funcționale

| Verificare | Rezultat | Detaliu |
|---|---|---|
| negotiation it-IT → /it/ | ✅ | /it/ |
| negotiation en-US → /en/ | ✅ | /en/ |
| negotiation de-DE → /de/ | ✅ | /de/ |
| negotiation fr-FR → /fr/ | ✅ | /fr/ |
| negotiation es-MX → /es/ | ✅ | /es/ |
| negotiation de-AT → /de/ | ✅ | /de/ |
| negotiation pt-BR → /en/ | ✅ | /en/ |
| negotiation ja-JP → /en/ | ✅ | /en/ |
| direct ?lang=fr overrides browser language | ✅ |  |
| language switch keeps #hash | ✅ | /en/#menu |
| manual choice remembered (localStorage) over browser language | ✅ | /en/ |
| direct URL /it/ has <html lang="it"> | ✅ |  |
| direct URL /en/ has <html lang="en"> | ✅ |  |
| direct URL /de/ has <html lang="de"> | ✅ |  |
| direct URL /fr/ has <html lang="fr"> | ✅ |  |
| direct URL /es/ has <html lang="es"> | ✅ |  |
| no console errors / failed requests · desktop-1440 · it | ✅ |  |
| no horizontal overflow · desktop-1440 · it | ✅ | 0px |
| no console errors / failed requests · desktop-1440 · en | ✅ |  |
| no horizontal overflow · desktop-1440 · en | ✅ | 0px |
| no console errors / failed requests · desktop-1440 · de | ✅ |  |
| no horizontal overflow · desktop-1440 · de | ✅ | 0px |
| no console errors / failed requests · desktop-1440 · fr | ✅ |  |
| no horizontal overflow · desktop-1440 · fr | ✅ | 0px |
| no console errors / failed requests · desktop-1440 · es | ✅ |  |
| no horizontal overflow · desktop-1440 · es | ✅ | 0px |
| no console errors / failed requests · tablet-ipad · it | ✅ |  |
| no horizontal overflow · tablet-ipad · it | ✅ | 0px |
| no console errors / failed requests · mobile-iphone13 · it | ✅ |  |
| no horizontal overflow · mobile-iphone13 · it | ✅ | 0px |
| no console errors / failed requests · mobile-iphone13 · en | ✅ |  |
| no horizontal overflow · mobile-iphone13 · en | ✅ | 0px |
| no console errors / failed requests · mobile-iphone13 · de | ✅ |  |
| no horizontal overflow · mobile-iphone13 · de | ✅ | 0px |
| no console errors / failed requests · mobile-iphone13 · fr | ✅ |  |
| no horizontal overflow · mobile-iphone13 · fr | ✅ | 0px |
| no console errors / failed requests · mobile-iphone13 · es | ✅ |  |
| no horizontal overflow · mobile-iphone13 · es | ✅ | 0px |
| no console errors / failed requests · mobile-pixel7 · it | ✅ |  |
| no horizontal overflow · mobile-pixel7 · it | ✅ | 0px |
| search 'pastor' returns exactly the 4 al pastor dishes | ✅ | 4 results |
| accent/case-insensitive search ('avocado' in EN) | ✅ |  |
| search ignores accents ('jalapeno' finds 'jalapeño') | ✅ |  |
| empty state shown for no results | ✅ |  |
| filter 'seafood' shows only seafood items | ✅ | 7 items |
| Bar tab shows drinks panel | ✅ |  |
| every food item shows a price or an explicit '—' | ✅ |  |
| mobile first screen: identity (logo + 'Scalia Comida Mexicana' eyebrow) visible | ✅ | eyebrow at 243px |
| mobile first screen: headline fully visible | ✅ | 262–346 / 664px |
| mobile first screen: primary CTA 'menu' fully visible | ✅ | CTA bottom 543 / 664px |
| action bar hidden while hero CTAs visible | ✅ |  |
| action bar appears after leaving the hero | ✅ |  |
| scrollspy: exactly one correct category highlighted (food, down + up) | ✅ | 9/9 down, 9/9 up |
| scrollspy: correct category highlighted in Bar tab | ✅ | 8/8 |
| scrollspy: no stale highlight after search is cleared | ✅ | m-burritos |
| mobile first screen (Pixel 7, DE): headline + menu CTA visible | ✅ | CTA 784 / 839px |
| mobile first screen (Galaxy S9+, DE): headline + menu CTA visible | ✅ | CTA 601 / 700px |
| security headers present (CSP, nosniff, referrer, HSTS) | ✅ |  |
| public demo stays out of search engines (X-Robots-Tag noindex + meta) | ✅ |  |
| /de redirects to /de/ | ✅ | 301 → /de/ |
| custom 404 page | ✅ |  |
| internal material NOT served publicly: /review/ | ✅ | 404 |
| internal material NOT served publicly: /review/index.html | ✅ | 404 |
| internal material NOT served publicly: /assets/menu.json | ✅ | 404 |
| internal material NOT served publicly: /review/img/chef-before.jpg | ✅ | 404 |
| deploy allowlist: public build contains only customer-facing files, all referenced | ✅ | 173 files |
| asset reachable /assets/video/hero-848.av1.mp4 | ✅ | 200 video/mp4 |
| asset reachable /assets/video/hero-848.mp4 | ✅ | 200 video/mp4 |
| asset reachable /assets/img/chef-800.avif | ✅ | 200 image/avif |
| asset reachable /assets/fonts/manrope-latin-wght-normal.woff2 | ✅ | 200 font/woff2 |
| asset reachable /it/ | ✅ | 200 text/html; charset=utf-8 |
| asset reachable /en/ | ✅ | 200 text/html; charset=utf-8 |
| asset reachable /de/ | ✅ | 200 text/html; charset=utf-8 |
| asset reachable /fr/ | ✅ | 200 text/html; charset=utf-8 |
| asset reachable /es/ | ✅ | 200 text/html; charset=utf-8 |
| menu uncertainties preserved (2 missing prices, alcohol warning, 14 allergens, 12 frozen markers, price disclaimer) | ✅ | {"missing":2,"alcohol":1,"allergens":14,"frozen":12,"disclaimer":true,"reviewsQuotes":0,"credit":true,"ribbon":true} |
| no third-party review quotes; video credit + demo ribbon present | ✅ |  |
| desktop hero video plays (muted, inline) | ✅ | hero-848.av1.mp4 t=3.01s |
| video pause control works | ✅ |  |
| gallery lightbox opens | ✅ |  |
| lightbox keyboard navigation | ✅ |  |
| lightbox closes with Escape and returns focus | ✅ |  |
| first Tab focuses skip link | ✅ |  |
| prefers-reduced-motion: no video is loaded (static poster) | ✅ |  |
| no-JS: menu is rendered server-side | ✅ |  |
| no-JS root offers 5 language links | ✅ |  |
| axe WCAG 2.1 AA · desktop · light: no critical/serious violations | ✅ | 0 violations |
| axe WCAG 2.1 AA · desktop · dark: no critical/serious violations | ✅ | 0 violations |
| axe WCAG 2.1 AA · mobile · light: no critical/serious violations | ✅ | 0 violations |
| axe WCAG 2.1 AA · mobile · dark: no critical/serious violations | ✅ | 0 violations |
| perf mobile-4G: LCP 2176 ms (target < 2500) | ✅ | FCP 696 ms · 603 KB / 9 req before scroll |
| perf mobile-4G: CLS 0.0139 (target < 0.1) | ✅ |  |
| perf desktop-cable: LCP 272 ms (target < 2500) | ✅ | FCP 272 ms · 924 KB / 10 req before scroll |
| perf desktop-cable: CLS 0.0073 (target < 0.1) | ✅ |  |

## Accesibilitate (axe-core 4.10 · WCAG 2.0/2.1 A + AA + best practices)

| Context | Critice/serioase | Toate încălcările |
|---|---|---|
| desktop-light | 0 | — |
| desktop-dark | 0 | — |
| mobile-light | 0 | — |
| mobile-dark | 0 | — |

Implementat: skip link, landmark-uri, ierarhie de titluri, `lang` pe pagină și pe citatele în altă limbă, tab-uri ARIA cu săgeți, focus vizibil, lightbox în `<dialog>` (Escape și focus restituit), buton de pauză pentru video, `prefers-reduced-motion`, dark mode, ținte tactile ≥ 44 px, text alternativ descriptiv în 5 limbi. Bara de acțiuni de pe mobil devine `inert` cât timp e ascunsă.

## Performanță (laborator, Chromium, throttling CDP)

| Profil | LCP | FCP | CLS | Transfer inițial | Cereri |
|---|---|---|---|---|---|
| Mobil Pixel 7 · ~2,4 Mbps / 150 ms RTT · CPU 4× | **2176 ms** | 696 ms | 0.0139 | 603 KB | 9 |
| Desktop 1440 · 5 Mbps / 28 ms · CPU 1× | **272 ms** | 272 ms | 0.0073 | 924 KB (incl. începutul video AV1) | 10 |

- HTML per limbă: 151 KB brut / **29 KB gzip** (CSS + JS inline, meniul complet randat static, sprite SVG). Fără framework și fără dependențe la rulare.
- LCP pe mobil: fotografia autentică a chef-ului (AVIF, preîncărcată cu `imagesrcset` și `fetchpriority=high`). Pe desktop: posterul video (13 KB AVIF).
- Fonturi self-hosted (woff2, `font-display: swap`, `unicode-range`), fără cereri către terți.
- Imagini AVIF → WebP → JPEG cu `srcset`/`sizes` și dimensiuni explicite (CLS ≈ 0); lazy loading în afara primului ecran.
- Video cu `preload="none"`: se atașează doar pe desktop, fără reduced motion și fără Save-Data. Banda de pe mobil se încarcă doar când intră în viewport.
- Serverul local de test aplică aceleași fișiere `_headers` și `_redirects` ca Netlify (CSP, HSTS, X-Robots-Tag, redirecționări, pagina 404), așa că testele rulează cu antetele de producție.

## Limite

- Doar **Chromium** (Safari/iOS și Firefox nu sunt disponibile în mediu). Codul folosește API-uri standard, cu fallback: `<dialog>`, `color-mix()` (Safari ≥ 16.2), AV1 cu fallback VP9 și H.264. Recomandare: o verificare manuală pe un iPhone real.
- Sunt măsurători de laborator, nu date de teren (CrUX).
- Capturi de ecran: `media/screenshots/` (desktop 1440 @2×, iPad gen 7, iPhone 13, Pixel 7; hero în toate cele 5 limbi).
