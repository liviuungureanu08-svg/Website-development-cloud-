# Validare în browser și performanță

Rulat cu `node tools/validate.mjs` (Playwright + Chromium 158.0.8127.36), 2026-11-27. Rezultate brute: `06-validation-results.json`.

**Rezultat: 56/56 verificări trecute.**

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
| no console errors / failed requests · tablet-ipad · it | ✅ |  |
| no horizontal overflow · tablet-ipad · it | ✅ | 0px |
| no console errors / failed requests · mobile-iphone13 · it | ✅ |  |
| no horizontal overflow · mobile-iphone13 · it | ✅ | 0px |
| no console errors / failed requests · mobile-iphone13 · en | ✅ |  |
| no horizontal overflow · mobile-iphone13 · en | ✅ | 0px |
| no console errors / failed requests · mobile-iphone13 · de | ✅ |  |
| no horizontal overflow · mobile-iphone13 · de | ✅ | 0px |
| no console errors / failed requests · mobile-pixel7 · it | ✅ |  |
| no horizontal overflow · mobile-pixel7 · it | ✅ | 0px |
| search 'pastor' returns exactly the 4 al pastor dishes | ✅ | 4 results |
| accent/case-insensitive search ('avocado' in EN) | ✅ |  |
| search ignores accents ('jalapeno' finds 'jalapeño') | ✅ |  |
| empty state shown for no results | ✅ |  |
| filter 'seafood' shows only seafood items | ✅ | 7 items |
| Bar tab shows drinks panel | ✅ |  |
| every food item shows a price or an explicit '—' | ✅ |  |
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
| perf mobile-4G: LCP 2164 ms (target < 2500) | ✅ | FCP 728 ms · 599 KB / 9 req before scroll |
| perf mobile-4G: CLS 0.0005 (target < 0.1) | ✅ |  |
| perf desktop-cable: LCP 252 ms (target < 2500) | ✅ | FCP 252 ms · 919 KB / 10 req before scroll |
| perf desktop-cable: CLS 0.0083 (target < 0.1) | ✅ |  |

## Accesibilitate (axe-core 4.10, WCAG 2.0/2.1 A+AA + best practices)

| Context | Critice/serioase | Toate încălcările |
|---|---|---|
| desktop-light | 0 | — |
| desktop-dark | 0 | — |
| mobile-light | 0 | — |
| mobile-dark | 0 | — |

Implementat suplimentar: skip link, landmark-uri, ierarhie de titluri, `lang` per pagină și pe citatele în altă limbă, tab-uri ARIA cu săgeți, focus vizibil, lightbox în `<dialog>` cu Escape și focus restituit, buton de pauză pentru video, `prefers-reduced-motion`, dark mode (`prefers-color-scheme`), ținte tactile ≥ 44 px, text alternativ descriptiv în 5 limbi.

## Performanță (laborator, Chromium, throttling CDP)

| Profil | LCP | FCP | CLS | Transfer inițial | Cereri |
|---|---|---|---|---|---|
| Mobil Pixel 7 · ~2,4 Mbps / 150 ms RTT · CPU 4× | **2164 ms** | 728 ms | 0.0005 | 599 KB | 9 |
| Desktop 1440 · 5 Mbps / 28 ms · CPU 1× | **252 ms** | 252 ms | 0.0083 | 919 KB (incl. începutul video AV1) | 10 |

- HTML per limbă: 148 KB brut / **28 KB gzip** (CSS + JS inline, meniul complet randat pe server, sprite SVG). Fără framework și fără dependențe runtime.
- Elementul LCP pe mobil: fotografia autentică a chef-ului (AVIF, preîncărcată cu `imagesrcset` + `fetchpriority=high`). Pe desktop: posterul video (13 KB AVIF).
- Fonturi self-hosted (woff2, `font-display: swap`, `unicode-range`), fără cereri către Google.
- Imagini: AVIF → WebP → JPEG, `srcset`/`sizes`, `width`/`height` explicite (CLS ≈ 0), lazy loading în afara primului ecran.
- Video: `preload="none"`; se atașează doar pe desktop, fără reduced motion și fără Save-Data. Banda de pe mobil se încarcă doar în viewport.

## Limite ale validării

- Teste făcute doar în **Chromium** headless. Safari/iOS și Firefox nu au fost rulate aici (nu sunt disponibile în mediu). Codul folosește doar API-uri standard, cu fallback: `<dialog>`, `color-mix()` (Safari ≥ 16.2), AV1 cu fallback VP9 și H.264. **Recomandare:** test manual pe un iPhone real.
- Măsurători de laborator, nu date de teren (CrUX). Serverul de test este local, cu gzip.
- Screenshot-urile (`media/screenshots/`, 40 de fișiere: desktop 1440 @2×, iPad gen 7, iPhone 13, Pixel 7; IT/EN/DE) sunt **private**, pentru că includ fotografiile restaurantului. În pachetul ZIP sunt incluse ca JPEG, în `media/screenshots-jpg/`; în git nu există.
