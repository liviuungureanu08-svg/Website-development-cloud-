# Validare în browser și performanță (build local, configurație Netlify emulată)

Rulat cu `node tools/validate.mjs` (Playwright + Chromium 158.0.8127.36), 2026-11-28 18:05 UTC. Rezultate brute: `06-validation-results.json`.

**Rezultat: 172/172 verificări trecute.**

## Verificări funcționale

| Verificare | Rezultat | Detaliu |
|---|---|---|
| negotiation it-IT → /it/ | ✅ | /it/ |
| negotiation en-US → /en/ | ✅ | /en/ |
| negotiation de-DE → /de/ | ✅ | /de/ |
| negotiation fr-FR → /fr/ | ✅ | /fr/ |
| negotiation es-MX → /es/ | ✅ | /es/ |
| negotiation de-AT → /de/ | ✅ | /de/ |
| negotiation ro-RO → /ro/ | ✅ | /ro/ |
| negotiation pl-PL → /pl/ | ✅ | /pl/ |
| negotiation pt-BR → /pt/ | ✅ | /pt/ |
| negotiation pt-PT → /pt/ | ✅ | /pt/ |
| negotiation nl-BE → /nl/ | ✅ | /nl/ |
| negotiation el-GR → /el/ | ✅ | /el/ |
| negotiation sq-AL → /sq/ | ✅ | /sq/ |
| negotiation ja-JP → /ja/ | ✅ | /ja/ |
| negotiation zh-CN → /zh-hans/ | ✅ | /zh-hans/ |
| negotiation zh-SG → /zh-hans/ | ✅ | /zh-hans/ |
| negotiation zh-TW → /zh-hant/ | ✅ | /zh-hant/ |
| negotiation zh-HK → /zh-hant/ | ✅ | /zh-hant/ |
| negotiation ko-KR → /ko/ | ✅ | /ko/ |
| negotiation ar-EG → /ar/ | ✅ | /ar/ |
| negotiation ar-MA → /ar/ | ✅ | /ar/ |
| negotiation tr-TR → /tr/ | ✅ | /tr/ |
| negotiation uk-UA → /uk/ | ✅ | /uk/ |
| negotiation ru-RU → /ru/ | ✅ | /ru/ |
| negotiation cs-CZ → /cs/ | ✅ | /cs/ |
| negotiation hu-HU → /hu/ | ✅ | /hu/ |
| negotiation sv-SE → /sv/ | ✅ | /sv/ |
| negotiation da-DK → /da/ | ✅ | /da/ |
| negotiation nb-NO → /nb/ | ✅ | /nb/ |
| negotiation nn-NO → /nb/ | ✅ | /nb/ |
| negotiation hr-HR → /hr/ | ✅ | /hr/ |
| negotiation fi-FI → /en/ | ✅ | /en/ |
| negotiation he-IL → /en/ | ✅ | /en/ |
| negotiation hi-IN → /en/ | ✅ | /en/ |
| direct ?lang=fr overrides browser language | ✅ |  |
| language switch keeps #hash | ✅ | /en/#menu |
| manual choice remembered (localStorage) over browser language | ✅ | /en/ |
| direct URL /it/ → lang="it" dir="ltr" | ✅ | it ltr |
| direct URL /en/ → lang="en" dir="ltr" | ✅ | en ltr |
| direct URL /de/ → lang="de" dir="ltr" | ✅ | de ltr |
| direct URL /fr/ → lang="fr" dir="ltr" | ✅ | fr ltr |
| direct URL /es/ → lang="es" dir="ltr" | ✅ | es ltr |
| direct URL /ro/ → lang="ro" dir="ltr" | ✅ | ro ltr |
| direct URL /pl/ → lang="pl" dir="ltr" | ✅ | pl ltr |
| direct URL /pt/ → lang="pt" dir="ltr" | ✅ | pt ltr |
| direct URL /nl/ → lang="nl" dir="ltr" | ✅ | nl ltr |
| direct URL /el/ → lang="el" dir="ltr" | ✅ | el ltr |
| direct URL /sq/ → lang="sq" dir="ltr" | ✅ | sq ltr |
| direct URL /ja/ → lang="ja" dir="ltr" | ✅ | ja ltr |
| direct URL /zh-hans/ → lang="zh-Hans" dir="ltr" | ✅ | zh-Hans ltr |
| direct URL /zh-hant/ → lang="zh-Hant" dir="ltr" | ✅ | zh-Hant ltr |
| direct URL /ko/ → lang="ko" dir="ltr" | ✅ | ko ltr |
| direct URL /ar/ → lang="ar" dir="rtl" | ✅ | ar rtl |
| direct URL /tr/ → lang="tr" dir="ltr" | ✅ | tr ltr |
| direct URL /uk/ → lang="uk" dir="ltr" | ✅ | uk ltr |
| direct URL /ru/ → lang="ru" dir="ltr" | ✅ | ru ltr |
| direct URL /cs/ → lang="cs" dir="ltr" | ✅ | cs ltr |
| direct URL /hu/ → lang="hu" dir="ltr" | ✅ | hu ltr |
| direct URL /sv/ → lang="sv" dir="ltr" | ✅ | sv ltr |
| direct URL /da/ → lang="da" dir="ltr" | ✅ | da ltr |
| direct URL /nb/ → lang="nb" dir="ltr" | ✅ | nb ltr |
| direct URL /hr/ → lang="hr" dir="ltr" | ✅ | hr ltr |
| ?lang=zh-hant (URL path form) selects Traditional Chinese | ✅ |  |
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
| mobile first screen: identity (logo + 'Scalia Comida Mexicana' eyebrow) visible | ✅ | eyebrow at 215px |
| mobile first screen: headline fully visible | ✅ | 234–318 / 664px |
| mobile first screen: primary CTA 'menu' fully visible | ✅ | CTA bottom 515 / 664px |
| action bar hidden while hero CTAs visible | ✅ |  |
| action bar appears after leaving the hero | ✅ |  |
| scrollspy: exactly one correct category highlighted (food, down + up) | ✅ | 9/9 down, 9/9 up |
| scrollspy: correct category highlighted in Bar tab | ✅ | 8/8 |
| scrollspy: no stale highlight after search is cleared | ✅ | m-burritos |
| mobile first screen (Pixel 7, DE): headline + menu CTA visible | ✅ | CTA 757 / 839px |
| mobile first screen (Galaxy S9+, DE): headline + menu CTA visible | ✅ | CTA 580 / 658px |
| security headers present (CSP, nosniff, referrer, HSTS) | ✅ |  |
| preview build stays out of search engines (X-Robots-Tag noindex + meta) until the permanent domain is chosen | ✅ |  |
| /de redirects to /de/ | ✅ | 301 → /de/ |
| custom 404 page | ✅ |  |
| internal material NOT served publicly: /review/ | ✅ | 404 |
| internal material NOT served publicly: /review/index.html | ✅ | 404 |
| internal material NOT served publicly: /assets/menu.json | ✅ | 404 |
| internal material NOT served publicly: /review/img/chef-before.jpg | ✅ | 404 |
| deploy allowlist: public build contains only customer-facing files, all referenced | ✅ | 200 files |
| asset reachable /assets/video/hero-848.av1.mp4 | ✅ | 200 video/mp4 |
| asset reachable /assets/video/hero-848.mp4 | ✅ | 200 video/mp4 |
| asset reachable /assets/img/chef-800.avif | ✅ | 200 image/avif |
| asset reachable /assets/fonts/manrope-latin-wght-normal.woff2 | ✅ | 200 font/woff2 |
| asset reachable /it/ | ✅ | 200 text/html; charset=utf-8 |
| asset reachable /en/ | ✅ | 200 text/html; charset=utf-8 |
| asset reachable /de/ | ✅ | 200 text/html; charset=utf-8 |
| asset reachable /fr/ | ✅ | 200 text/html; charset=utf-8 |
| asset reachable /es/ | ✅ | 200 text/html; charset=utf-8 |
| menu uncertainties preserved (2 missing prices, alcohol warning, 14 allergens, 12 frozen markers, price disclaimer) | ✅ | {"missing":2,"alcohol":1,"allergens":14,"frozen":12,"disclaimer":true,"reviewsQuotes":0,"credit":true,"ribbon":false,"footer":"Photos, video, logo and menu © Scalia Comida Mexicana. Original video footage: Depth of Focus."} |
| no third-party review quotes; video credit (Depth of Focus) present; no demo ribbon | ✅ |  |
| no demonstration-only messaging (ribbon, 'unofficial', 'concept', 'demo') in 25 languages, root page and 404, incl. meta/Open Graph | ✅ |  |
| third-party video credit (Depth of Focus) kept in all 25 footers | ✅ |  |
| preview build: no hardcoded dependence on the temporary Netlify domain; relative URLs only | ✅ |  |
| preview build: robots.txt disallows, no sitemap/canonical (no domain chosen yet) | ✅ |  |
| production build (SITE_URL + --production): canonical, 26 absolute hreflang per page, og:url, sitemap with 25 URLs, robots Allow, no noindex, media present | ✅ |  |
| production build refuses to run without SITE_URL | ✅ |  |
| 25 languages: identical prices to the Italian menu, all shown with the € symbol | ✅ | 97 prices × 25 |
| 25 languages: 95 items, 14 allergens (+Italian names), 12 frozen, 2 missing prices, alcohol warning, translation notice, 25-language selector | ✅ |  |
| 25 languages: no horizontal overflow at 360, 390 and 1440 px | ✅ |  |
| 25 languages: 'from €X' wording on the right side of the price (after it in ja/ko/zh/tr/hu), no 'minimum/at least' wording, no 'alcohol-free' claim on the Batida de Coco cocktail | ✅ |  |
| 25 languages: allergen notice visible at the top of the menu (above the menu tools), with a link to the 14 allergen groups | ✅ |  |
| Arabic (RTL): no numeric range written with a dash in visible text (hours and sizes use من … إلى/حتى) | ✅ |  |
| 25 languages: menu CTA visible on the first mobile screen | ✅ |  |
| 25 languages: no console errors, failed requests or raw/untranslated keys | ✅ |  |
| RTL (ar): document direction rtl, logo on the right, search icon on the right edge of the field | ✅ | {"brand":256,"icon":203} |
| allergen notice link opens the 14-group allergen list | ✅ |  |
| selector opens as a modal dialog and focuses the search field | ✅ |  |
| selector search: native names, English names, transliterations, codes, accent-insensitive, non-Latin scripts | ✅ | 20 queries |
| selector: empty state for unknown query | ✅ |  |
| selector: Escape closes and returns focus to the language button | ✅ |  |
| selector: keyboard (type + arrows + Enter) switches language | ✅ |  |
| selector choice is remembered on the next visit (overrides browser language) | ✅ |  |
| selector dialog: axe WCAG 2.1 AA, no violations | ✅ |  |
| desktop hero video plays (muted, inline) | ✅ | hero-848.av1.mp4 t=3.01s |
| video pause control works | ✅ |  |
| gallery lightbox opens | ✅ |  |
| lightbox keyboard navigation | ✅ |  |
| lightbox closes with Escape and returns focus | ✅ |  |
| first Tab focuses skip link | ✅ |  |
| prefers-reduced-motion: no video is loaded (static poster) | ✅ |  |
| no-JS: menu is rendered server-side | ✅ |  |
| no-JS root offers all 25 language links | ✅ |  |
| axe WCAG 2.1 AA · desktop · light: no critical/serious violations | ✅ | 0 violations |
| axe WCAG 2.1 AA · desktop · dark: no critical/serious violations | ✅ | 0 violations |
| axe WCAG 2.1 AA · mobile · light: no critical/serious violations | ✅ | 0 violations |
| axe WCAG 2.1 AA · mobile · dark: no critical/serious violations | ✅ | 0 violations |
| axe WCAG 2.1 AA · mobile · ar: no critical/serious violations | ✅ | 0 violations |
| axe WCAG 2.1 AA · mobile · ja: no critical/serious violations | ✅ | 0 violations |
| axe WCAG 2.1 AA · mobile · ru: no critical/serious violations | ✅ | 0 violations |
| axe WCAG 2.1 AA · mobile · zh-hant: no critical/serious violations | ✅ | 0 violations |
| perf mobile-4G: LCP 1976 ms (target < 2500) | ✅ | FCP 1028 ms · 649 KB / 12 req before scroll |
| perf mobile-4G: CLS 0.0004 (target < 0.1) | ✅ |  |
| perf mobile-4G-ar: LCP 1896 ms (target < 2500) | ✅ | FCP 1372 ms · 666 KB / 12 req before scroll |
| perf mobile-4G-ar: CLS 0 (target < 0.1) | ✅ |  |
| perf mobile-4G-ja: LCP 1432 ms (target < 2500) | ✅ | FCP 1400 ms · 574 KB / 11 req before scroll |
| perf mobile-4G-ja: CLS 0 (target < 0.1) | ✅ |  |
| perf desktop-cable: LCP 392 ms (target < 2500) | ✅ | FCP 348 ms · 970 KB / 13 req before scroll |
| perf desktop-cable: CLS 0.0143 (target < 0.1) | ✅ |  |

## Accesibilitate (axe-core 4.10 · WCAG 2.0/2.1 A + AA + best practices)

| Context | Critice/serioase | Toate încălcările |
|---|---|---|
| desktop-light | 0 | — |
| desktop-dark | 0 | — |
| mobile-light | 0 | — |
| mobile-dark | 0 | — |
| mobile-ar | 0 | — |
| mobile-ja | 0 | — |
| mobile-ru | 0 | — |
| mobile-zh-hant | 0 | — |

Implementat: skip link, landmark-uri, ierarhie de titluri, `lang` pe pagină și pe citatele în altă limbă, tab-uri ARIA cu săgeți, focus vizibil, lightbox în `<dialog>` (Escape și focus restituit), buton de pauză pentru video, `prefers-reduced-motion`, dark mode, ținte tactile ≥ 44 px, text alternativ descriptiv în 25 de limbi. Bara de acțiuni de pe mobil devine `inert` cât timp e ascunsă.

## Performanță (laborator, Chromium, throttling CDP)

| Profil | LCP | FCP | CLS | Transfer inițial | Cereri |
|---|---|---|---|---|---|
| Mobil Pixel 7 · ~2,4 Mbps / 150 ms RTT · CPU 4× | **1976 ms** | 1028 ms | 0.0004 | 649 KB | 12 |
| Desktop 1440 · 5 Mbps / 28 ms · CPU 1× | **392 ms** | 348 ms | 0.0143 | 970 KB (incl. începutul video AV1) | 13 |

- HTML per limbă: 176 KB brut / **34 KB gzip** (CSS + JS inline, meniul complet randat static, sprite SVG). Fără framework și fără dependențe la rulare.
- LCP pe mobil: fotografia autentică a chef-ului (AVIF, preîncărcată cu `imagesrcset` și `fetchpriority=high`). Pe desktop: posterul video (13 KB AVIF).
- Fonturi self-hosted (woff2, `font-display: swap`, `unicode-range`), fără cereri către terți.
- Imagini AVIF → WebP → JPEG cu `srcset`/`sizes` și dimensiuni explicite (CLS ≈ 0); lazy loading în afara primului ecran.
- Video cu `preload="none"`: se atașează doar pe desktop, fără reduced motion și fără Save-Data. Banda de pe mobil se încarcă doar când intră în viewport.
- Serverul local de test aplică aceleași fișiere `_headers` și `_redirects` ca Netlify (CSP, HSTS, X-Robots-Tag, redirecționări, pagina 404), așa că testele rulează cu antetele de producție.

## Limite

- Doar **Chromium** (Safari/iOS și Firefox nu sunt disponibile în mediu). Codul folosește API-uri standard, cu fallback: `<dialog>`, `color-mix()` (Safari ≥ 16.2), AV1 cu fallback VP9 și H.264. Recomandare: o verificare manuală pe un iPhone real.
- Sunt măsurători de laborator, nu date de teren (CrUX).
- Capturi de ecran: `media/screenshots/` (desktop 1440 @2×, iPad gen 7, iPhone 13, Pixel 7; hero în toate cele 25 de limbi, meniu în 8 scripturi, capturi `fix-*` pentru corecturile din 28.11).
