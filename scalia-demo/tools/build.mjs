#!/usr/bin/env node
// Static build: 25 language pages + language-negotiation root + sitemap/hreflang + hosting config.
// Usage:
//   node tools/build.mjs                                   PREVIEW build: complete site, NOT indexable (noindex + robots Disallow),
//                                                          relative URLs only, no canonical/sitemap. Use on a temporary domain.
//   SITE_URL=https://example.org node tools/build.mjs --production
//                                                          PRODUCTION build for the owner's permanent domain: indexable, canonical,
//                                                          absolute hreflang, sitemap.xml, robots Allow. SITE_URL is required.
//   DIST_DIR=/some/folder  overrides the output folder (default: dist/).
import { readFileSync, writeFileSync, mkdirSync, cpSync, existsSync, rmSync, readdirSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { G, CATEGORIES, ITEMS, NOTES, ALLERGENS } from "../data/menu.source.mjs";
import { LANGS, LANG_META, UI, PATH, DIR, FROM_AFTER, numLocale, HOURS_DISPLAY, PACKS, mergeMedia } from "./i18n_merge.mjs";
import { FACTS, PRESS, AWARDS } from "../data/i18n.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const DIST = process.env.DIST_DIR ? resolve(process.env.DIST_DIR) : join(ROOT, "dist");
const ENH = join(ROOT, "media", "enhanced");
const PRODUCTION = process.argv.includes("--production");
const SITE_URL = (process.env.SITE_URL || "").replace(/\/$/, "");
if (SITE_URL && !/^https:\/\/[a-z0-9.-]+(:\d+)?$/i.test(SITE_URL)) throw new Error(`SITE_URL must be an https origin without a path, e.g. https://www.example.it (got ${SITE_URL})`);
if (PRODUCTION && !SITE_URL) throw new Error("--production needs SITE_URL=https://your-domain (canonical, hreflang and sitemap require absolute URLs)");
const OFFICIAL_HOST = "scaliacomidamexicana.it";
const SELF_IS_OFFICIAL = SITE_URL && new URL(SITE_URL).hostname.replace(/^www\./, "") === OFFICIAL_HOST;
const media = mergeMedia(JSON.parse(readFileSync(join(ROOT, "data", "media.json"), "utf8")), PACKS);
const enhanced = existsSync(join(ENH, "manifest.json")) ? JSON.parse(readFileSync(join(ENH, "manifest.json"), "utf8")) : {};
const HAS_MEDIA = Object.keys(enhanced).length > 0;
if (!HAS_MEDIA) console.warn("! media/enhanced missing — run `npm run media` first. Building with placeholders.");

const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const norm = (s) => String(s).normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase();
const imgById = Object.fromEntries(media.images.map((m) => [m.id, m]));

// ------------------------------------------------------------------ menu composition
const tr = (key, lang) => {
  const g = G[key];
  if (!g) throw new Error(`glossary key missing: ${key}`);
  if (!g[lang]) throw new Error(`glossary ${key} missing ${lang}`);
  return g[lang];
};
const itemName = (it, lang) => {
  if (typeof it.name === "string") return tr(it.name, lang);
  return it.name.suffix ? `${it.name.keep} · ${tr(it.name.suffix, lang)}` : it.name.keep;
};
const itemDesc = (it, lang) => it.d.map((k) => tr(k, lang)).join(", ");
const fmtPrice = (n, lang) => new Intl.NumberFormat(numLocale(lang), { style: "currency", currency: "EUR", currencyDisplay: "narrowSymbol" }).format(n);

function menuDataset() {
  const reviews = [];
  const items = ITEMS.map((it) => {
    const keys = [typeof it.name === "string" ? it.name : it.name.suffix, ...it.d].filter(Boolean);
    const notes = keys.filter((k) => G[k].review).map((k) => ({ term: k, note: G[k].review }));
    notes.forEach((n) => reviews.push({ item: it.id, ...n }));
    return {
      id: it.id,
      category: it.cat,
      name: Object.fromEntries(LANGS.map((l) => [l, itemName(it, l)])),
      nameKeptOriginal: typeof it.name !== "string",
      description: Object.fromEntries(LANGS.map((l) => [l, itemDesc(it, l)])),
      priceEUR: it.p,
      priceVariants: it.pv ? it.pv.map(([k, p]) => ({ label: k ? Object.fromEntries(LANGS.map((l) => [l, tr(k, l)])) : null, priceEUR: p })) : null,
      priceIsMinimum: !!it.from,
      unit: it.unit || null,
      priceMissingOnMenu: !!it.priceMissing,
      containsFrozenIngredient: !!it.f,
      tags: it.tags || [],
      note: it.quip || null,
      sourceTextIt: it.src,
      legacyEnglishPdfPriceEUR: it.legacyEn ?? null,
      reviewNotes: notes,
      flags: it.reviewFlag ? [it.reviewFlag] : [],
    };
  });
  return {
    meta: {
      restaurant: "Scalia Comida Mexicana, Via Umberto I 264, 95129 Catania",
      currency: "EUR",
      retrieved: "2026-11-27",
      primarySource: FACTS.pdfIt,
      secondarySource: FACTS.pdfEn,
      method: "Manual transcription of the raster Italian menu (full-resolution embedded JPEG, 2354x1587). Prices from the Italian menu only. Translations composed from the curated glossary in data/menu.source.mjs.",
      disclaimer: "No dish, price, allergen or dietary claim has been added. Items marked * contain a frozen ingredient as printed on the menu. Allergens are not specified per dish on the source menu.",
    },
    languages: LANGS,
    categories: CATEGORIES.map((c) => ({ id: c.id, group: c.group, name: c.name, sub: c.sub || null, intro: c.intro || null, note: c.note || null, badge: c.badge || null, addons: !!c.addons })),
    items,
    notes: NOTES,
    allergens: ALLERGENS,
    glossary: G,
    reviewQueue: reviews,
  };
}

// ------------------------------------------------------------------ images
function picture(id, { sizes = "100vw", eager = false, cls = "", alt = "", lang = "it", art = null, width, height } = {}) {
  const m = enhanced[id];
  const altText = alt || imgById[id]?.alt?.[lang] || "";
  if (!m) return `<div class="ph ${cls}" role="img" aria-label="${esc(altText)}"></div>`;
  const v = m.variants;
  const set = (ext, vars = v, key = id) => vars.map((x) => `../assets/img/${key}-${x.w}.${ext} ${x.w}w`).join(", ");
  const last = v[v.length - 1];
  const artSources = art ? (() => {
    const a = enhanced[art.id];
    return ["avif", "webp", "jpg"].map((ext) => `<source media="${art.media}" type="image/${ext === "jpg" ? "jpeg" : ext}" srcset="${set(ext, a.variants, art.id)}" sizes="${art.sizes || sizes}" width="${a.variants.at(-1).w}" height="${a.variants.at(-1).h}">`).join("");
  })() : "";
  return `<picture class="${cls}">${artSources}<source type="image/avif" srcset="${set("avif")}" sizes="${sizes}"><source type="image/webp" srcset="${set("webp")}" sizes="${sizes}"><img src="../assets/img/${id}-${v[0].w}.jpg" srcset="${set("jpg")}" sizes="${sizes}" width="${width || last.w}" height="${height || last.h}" alt="${esc(altText)}" ${eager ? 'fetchpriority="high" decoding="async"' : 'loading="lazy" decoding="async"'}></picture>`;
}

// Hero art direction: phones get the authentic chef photo (sharp at 3x), desktops get the
// poster frame of the authentic video (the video then fades in on top of it).
function heroPicture(lang) {
  const c = enhanced.chef;
  if (!c) return picture("chef", { eager: true, cls: "hero-photo", lang });
  const set = (ext) => c.variants.map((x) => `../assets/img/chef-${x.w}.${ext} ${x.w}w`).join(", ");
  const P = "../assets/video/hero-poster-848";
  return `<picture class="hero-photo">
<source media="(min-width: 960px)" type="image/avif" srcset="${P}.avif"><source media="(min-width: 960px)" type="image/webp" srcset="${P}.webp"><source media="(min-width: 960px)" srcset="${P}.jpg" width="848" height="354">
<source type="image/avif" srcset="${set("avif")}" sizes="100vw"><source type="image/webp" srcset="${set("webp")}" sizes="100vw">
<img src="../assets/img/chef-800.jpg" srcset="${set("jpg")}" sizes="100vw" width="${c.variants.at(-1).w}" height="${c.variants.at(-1).h}" alt="${esc(imgById.chef.alt[lang])}" fetchpriority="high" decoding="async"></picture>`;
}

// ------------------------------------------------------------------ icons (inline sprite)
const ICONS = {
  phone: '<path d="M5 3h3l2 5-2.5 1.5a11 11 0 0 0 7 7L16 14l5 2v3a2 2 0 0 1-2 2A17 17 0 0 1 3 5a2 2 0 0 1 2-2z"/>',
  chat: '<path d="M4 20l1.4-4A8 8 0 1 1 8 19z"/><path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1-1.5-2-1-1 .8a4 4 0 0 1-1.8-1.8l.8-1-1-2z"/>',
  pin: '<path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
  book: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5M8 7h7M8 11h7"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/>',
  play: '<path d="M8 5v14l11-7z"/>',
  pause: '<path d="M8 5v14M16 5v14"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  left: '<path d="M15 5l-7 7 7 7"/>',
  right: '<path d="M9 5l7 7-7 7"/>',
  chili: '<path d="M14.5 6.5c3 .5 5 3 4 6.5-1.5 5-8 8.5-13.5 8 4-1.5 6.5-4 7-8 .3-2.7 1-5.6 2.5-6.5z"/><path d="M14.5 6.5C14 4.5 15 3 17 3"/>',
  snow: '<path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9M9.5 4.5 12 7l2.5-2.5M9.5 19.5 12 17l2.5 2.5"/>',
  leaf: '<path d="M5 19c0-8 5-13 15-14-1 10-6 15-14 15"/><path d="M5 19c3-4 6-7 10-9"/>',
  wave: '<path d="M3 15c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 3 2M3 10c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 3 2"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  mail: '<rect x="3.5" y="5.5" width="17" height="13" rx="2"/><path d="m4 7 8 6 8-6"/>',
  insta: '<rect x="4" y="4" width="16" height="16" rx="4.5"/><circle cx="12" cy="12" r="3.6"/><circle cx="16.8" cy="7.2" r=".6"/>',
  fb: '<path d="M14 21v-7.5h2.6l.4-3H14V8.8c0-.9.3-1.5 1.6-1.5H17V4.6A20 20 0 0 0 14.8 4.5C12.6 4.5 11 5.9 11 8.4v2.1H8.5v3H11V21"/>',
  globe: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.5 2.6 3.5 5.4 3.5 8.5s-1 5.9-3.5 8.5c-2.5-2.6-3.5-5.4-3.5-8.5s1-5.9 3.5-8.5z"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  chevron: '<path d="m7 10 5 5 5-5"/>',
  info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5M12 8h.01"/>',
  pdf: '<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
};
const sprite = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${Object.entries(ICONS).map(([k, p]) => `<symbol id="i-${k}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${p}</symbol>`).join("")}</defs></svg>`;
const icon = (k, cls = "ic") => `<svg class="${cls}" aria-hidden="true" focusable="false"><use href="#i-${k}"/></svg>`;

// ------------------------------------------------------------------ menu html
const CAT_IMG = { antojitos: "queso", nachos: "nachos-room", tacos: "tacos", quesadillas: "quesadilla", "piatti-unici": "plate-skull", dolci: "dessert", sangria: "sangria" };

function itemHTML(it, lang, u) {
  const name = itemName(it, lang);
  const itName = itemName(it, "it");
  const desc = itemDesc(it, lang);
  const needsStar = it.f && !it.d.some((k) => tr(k, lang).includes("*"));
  const tags = it.tags || [];
  const chips = [
    tags.includes("spicy") ? `<span class="chip chip--spicy">${icon("chili")}${esc(u.tagSpicy)}</span>` : "",
    tags.includes("veg-name") ? `<span class="chip chip--veg" title="${esc(NOTES.vegName[lang])}">${icon("leaf")}${esc(u.tagVeg)}</span>` : "",
    tags.includes("seafood") ? `<span class="chip chip--sea">${icon("wave")}${esc(u.tagSeafood)}</span>` : "",
    it.f ? `<span class="chip chip--frozen">${icon("snow")}${esc(u.tagFrozen)}</span>` : "",
  ].join("");
  let price;
  if (it.pv) price = it.pv.map(([k, p]) => `<span class="pv">${k ? `<span class="pv-l">${esc(tr(k, lang))}</span>` : ""}<span class="pv-p">${fmtPrice(p, lang)}</span></span>`).join("");
  else if (it.priceMissing) price = `<span class="price price--na" title="${esc(NOTES.priceMissing[lang])}">—</span>`;
  else if (it.from && lang in FROM_AFTER) price = `<span class="price">${fmtPrice(it.p, lang)}<small>${FROM_AFTER[lang]}${esc(u.priceFrom)}</small></span>`;
  else price = `<span class="price">${it.from ? `<small>${esc(u.priceFrom)} </small>` : ""}${fmtPrice(it.p, lang)}</span>`;
  const catDef = CATEGORIES.find((c) => c.id === it.cat);
  const search = norm([name, itName, desc, it.src, (tags || []).join(" "), catDef.name[lang], catDef.name.it].join(" "));
  return `<li class="item${it.pv ? " item--variants" : ""}" data-tags="${tags.join(" ")}${it.f ? " frozen" : ""}" data-search="${esc(search)}">
<div class="item-head"><h4 class="item-name">${esc(name)}${needsStar ? "*" : ""}</h4>${it.pv ? "" : `<span class="leader" aria-hidden="true"></span>${price}`}</div>
${lang !== "it" && itName !== name ? `<p class="item-it" lang="it"><span class="sr-only">${esc(u.itName)}: </span>${esc(itName)}</p>` : ""}
${desc ? `<p class="item-desc">${esc(desc)}</p>` : ""}
${it.pv ? `<div class="pvs">${price}</div>` : ""}
${it.unit === "each_min3" ? `<p class="item-unit">${esc(NOTES.each_min3[lang])}</p>` : ""}
${it.priceMissing ? `<p class="item-unit">${esc(NOTES.priceMissing[lang])}</p>` : ""}
${it.quip ? `<p class="item-quip">${esc(it.quip[lang])}</p>` : ""}
${it.reviewFlag === "alcohol-uncertain" ? `<p class="item-warn">${icon("info")}${esc(NOTES.alcoholUncertain[lang])}</p>` : ""}
${chips ? `<div class="chips">${chips}</div>` : ""}</li>`;
}

function menuHTML(lang, u) {
  const groups = { food: [], bar: [] };
  for (const c of CATEGORIES) {
    const items = ITEMS.filter((i) => i.cat === c.id);
    const img = CAT_IMG[c.id];
    const isChef = c.id === "menu-chef";
    groups[c.group].push(`<section class="cat${isChef ? " cat--chef" : ""}" id="m-${c.id}" data-cat="${c.id}" aria-labelledby="h-${c.id}">
<header class="cat-head">${img ? picture(img, { sizes: "(min-width: 960px) 180px, 96px", cls: "cat-img", lang }) : ""}<div><h3 id="h-${c.id}">${esc(c.name[lang])}</h3>${c.sub ? `<p class="cat-sub">${esc(c.sub[lang])}</p>` : ""}${c.badge ? `<p class="cat-badge">${c.id === "enchiladas" ? icon("chili") : ""}${esc(c.badge[lang])}</p>` : ""}</div></header>
${c.intro ? `<p class="cat-intro"${c.id === "mezcal-tequila" ? ' lang="es"' : ""}>${esc(c.intro[lang])}</p>` : ""}
<ul class="items" role="list">${items.map((it) => itemHTML(it, lang, u)).join("")}</ul>
${c.note || c.addons ? `<div class="cat-note">${c.note ? `<p>${esc(c.note[lang])}</p>` : ""}${c.addons ? `<p><strong>+</strong> ${esc(NOTES.addons[lang])}</p>` : ""}</div>` : ""}
</section>`);
  }
  const chipNav = (g) => CATEGORIES.filter((c) => c.group === g).map((c) => `<a class="catlink" href="#m-${c.id}" data-target="m-${c.id}">${esc(c.name[lang])}</a>`).join("");
  return `
<div class="menu-tools" id="menu-tools">
  <div class="tabs" role="tablist" aria-label="${esc(u.menuTitle)}">
    <button role="tab" id="tab-food" aria-controls="panel-food" aria-selected="true" class="tab">${esc(u.tabFood)}</button>
    <button role="tab" id="tab-bar" aria-controls="panel-bar" aria-selected="false" class="tab" tabindex="-1">${esc(u.tabBar)}</button>
  </div>
  <div class="search">
    <label class="sr-only" for="menu-q">${esc(u.searchLabel)}</label>
    ${icon("search")}<input id="menu-q" type="search" inputmode="search" autocomplete="off" placeholder="${esc(u.searchPlaceholder)}">
    <button type="button" class="search-clear" hidden>${esc(u.clear)}</button>
  </div>
  <div class="filters" role="group" aria-label="${esc(u.filterLabel)}">
    ${Object.entries(u.filters).map(([k, v]) => `<button type="button" class="filter" data-filter="${k}" aria-pressed="false">${icon(k === "spicy" ? "chili" : k === "seafood" ? "wave" : "leaf")}${esc(v)}</button>`).join("")}
  </div>
  <nav class="catnav" aria-label="${esc(u.menuTitle)}"><div class="catnav-food">${chipNav("food")}</div><div class="catnav-bar" hidden>${chipNav("bar")}</div></nav>
</div>
<p class="menu-status sr-only" aria-live="polite"></p>
<p class="menu-empty" hidden>${esc(u.noResults)}</p>
<div class="panel" id="panel-food" role="tabpanel" aria-labelledby="tab-food">${groups.food.join("")}</div>
<div class="panel" id="panel-bar" role="tabpanel" aria-labelledby="tab-bar" hidden>${groups.bar.join("")}</div>
<div class="menu-legal">
  <p class="menu-disclaimer">${icon("info")}${esc(u.menuDisclaimer)}</p>
  ${lang !== "it" ? `<p class="menu-disclaimer translation-notice">${icon("globe")}${esc(u.translationNotice)}</p>` : ""}
  <p>${esc(NOTES.frozen[lang])} · ${esc(NOTES.cover[lang])}</p>
  <details class="allergens" id="allergens"><summary>${icon("info")}${esc(u.allergensTitle)}</summary><p>${esc(NOTES.allergensIntro[lang])}</p><ol>${ALLERGENS.map((a) => `<li>${esc(a[lang])}${lang !== "it" ? ` <span class="it-name" lang="it">(${esc(a.it)})</span>` : ""}</li>`).join("")}</ol></details>
  <div class="pdfs"><p class="pdfs-t">${esc(u.pdfTitle)}</p>
    <a href="${FACTS.pdfIt[0]}" rel="noopener" target="_blank">${icon("pdf")}${esc(u.pdfIt)} · 1/2</a>
    <a href="${FACTS.pdfIt[1]}" rel="noopener" target="_blank">${icon("pdf")}${esc(u.pdfIt)} · 2/2</a>
    <a href="${FACTS.pdfEn[0]}" rel="noopener" target="_blank">${icon("pdf")}${esc(u.pdfEn)}</a>
  </div>
</div>`;
}

// ------------------------------------------------------------------ page
const GALLERY = ["tacos", "room-bar", "queso", "plate-skull", "oven", "quesadilla", "calavera", "dessert", "nachos-room", "kitchen", "spread", "sangria", "plated-shrimp", "tartare"];

function page(lang) {
  const u = UI[lang];
  const L = LANG_META[lang];
  const langOptions = LANGS.map((l) => {
    const M = LANG_META[l];
    const key = norm([M.name, M.english, ...M.aliases, l, PATH[l]].join(" "));
    return `<li role="none" class="lang-opt" data-href="../${PATH[l]}/" data-search="${esc(key)}"><a role="option" id="lo-${PATH[l]}" aria-selected="${l === lang}" href="../${PATH[l]}/" hreflang="${l}" lang="${l}" data-lang="${l}" tabindex="-1"><span class="lo-native" dir="${DIR[l]}">${esc(M.name)}</span><span class="lo-en" lang="en">${esc(M.english)}</span>${l === lang ? `<span class="lo-cur">${icon("check")}<span class="sr-only">${esc(u.langCurrent)}</span></span>` : `<span class="lo-code">${esc(l)}</span>`}</a></li>`;
  }).join("");
  const alt = LANGS.map((l) => `<link rel="alternate" hreflang="${l}" href="${SITE_URL ? `${SITE_URL}/${PATH[l]}/` : `../${PATH[l]}/`}">`).join("") + `<link rel="alternate" hreflang="x-default" href="${SITE_URL ? `${SITE_URL}/` : "../"}">`;
  const ld = {
    "@context": "https://schema.org", "@type": "Restaurant", name: FACTS.name, servesCuisine: "Mexican", priceRange: "€€",
    address: { "@type": "PostalAddress", streetAddress: FACTS.street, postalCode: FACTS.postal, addressLocality: FACTS.city, addressRegion: FACTS.region, addressCountry: FACTS.country },
    telephone: "+390952888415", email: FACTS.email, url: SITE_URL ? `${SITE_URL}/` : FACTS.official, sameAs: [FACTS.instagram, FACTS.facebook],
    openingHoursSpecification: [{ "@type": "OpeningHoursSpecification", dayOfWeek: ["Monday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"], opens: "16:00", closes: "23:59" }],
    founder: { "@type": "Person", name: "Giuseppe Manuele Scalia" }, foundingDate: "2019",
  };
  const hoursRows = u.hoursRows.map(([d, h], i) => `<tr data-dow="${(i + 1) % 7}"><th scope="row" data-today="${esc(u.today)}">${esc(d)}</th><td>${esc(h)}</td></tr>`).join("");
  const ph = HOURS_DISPLAY[lang];
  const v = enhanced.chef ? "" : "";
  return `<!doctype html>
<html lang="${lang}" dir="${DIR[lang]}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(u.metaTitle)}</title>
<meta name="description" content="${esc(u.metaDesc)}">
${PRODUCTION ? "" : '<meta name="robots" content="noindex, nofollow, noarchive">'}
<meta name="theme-color" content="#16110e">
<meta name="color-scheme" content="light dark">
${SITE_URL ? `<link rel="canonical" href="${SITE_URL}/${PATH[lang]}/">` : ""}${alt}
<meta property="og:type" content="restaurant"><meta property="og:title" content="${esc(u.metaTitle)}"><meta property="og:description" content="${esc(u.metaDesc)}"><meta property="og:locale" content="${L.og}">${SITE_URL ? `<meta property="og:url" content="${SITE_URL}/${PATH[lang]}/">` : ""}${SITE_URL ? `<meta property="og:image" content="${SITE_URL}/assets/img/chef-1170.jpg">` : ""}
<link rel="icon" href="../assets/img/emblem-160.png" type="image/png">
${enhanced.chef ? `<link rel="preload" as="image" type="image/avif" media="(max-width: 959px)" imagesrcset="${enhanced.chef.variants.map((x) => `../assets/img/chef-${x.w}.avif ${x.w}w`).join(", ")}" imagesizes="100vw" fetchpriority="high"><link rel="preload" as="image" type="image/avif" media="(min-width: 960px)" href="../assets/video/hero-poster-848.avif" fetchpriority="high">` : ""}
<link rel="preload" href="../assets/fonts/fraunces-latin-opsz-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="../assets/fonts/manrope-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<style>${CSS}</style>
<script type="application/ld+json">${JSON.stringify(ld)}</script>
</head>
<body data-lang="${lang}">
${sprite}
<a class="skip" href="#main">${esc(u.skip)}</a>
<header class="site-header" id="top">
  <a class="brand" href="#top" aria-label="Scalia Comida Mexicana">${enhanced.wordmark ? `<picture><source type="image/webp" srcset="../assets/img/wordmark-320.webp 1x, ../assets/img/wordmark-640.webp 2x"><img src="../assets/img/wordmark-320.png" alt="Scalia Comida Mexicana" width="160" height="${Math.round(160 * enhanced.wordmark.variants[0].h / enhanced.wordmark.variants[0].w)}"></picture>` : "SCALIA"}</a>
  <nav class="nav" aria-label="${esc(u.navMain)}"><a href="#story">${esc(u.nav.story)}</a><a href="#menu">${esc(u.nav.menu)}</a><a href="#gallery">${esc(u.nav.gallery)}</a><a href="#visit">${esc(u.nav.visit)}</a></nav>
  <button type="button" class="lang-btn" aria-haspopup="dialog" aria-controls="lang-dialog" aria-label="${esc(u.langLabel)}: ${esc(L.name)}">${icon("globe")}<span>${esc(L.short)}</span>${icon("chevron", "ic ic--sm")}</button>
  <a class="btn btn--gold btn--sm header-cta" href="#menu">${icon("book")}${esc(u.nav.menu)}</a>
</header>

<main id="main">
<section class="hero" aria-labelledby="hero-title">
  <div class="hero-text">
    <p class="eyebrow">${esc(u.heroEyebrow)}</p>
    <h1 id="hero-title" class="hero-title"><span>${esc(u.heroTitle[0])}</span> <em>${esc(u.heroTitle[1])}</em></h1>
  </div>
  <div class="hero-screen">
    ${heroPicture(lang)}
    <div class="hero-film" data-video="hero" data-min-width="960" aria-hidden="true">
      <video muted playsinline loop preload="none" data-srcs="${esc(JSON.stringify([["../assets/video/hero-848.av1.mp4", 'video/mp4; codecs="av01.0.05M.08"'], ["../assets/video/hero-848.webm", 'video/webm; codecs="vp9"'], ["../assets/video/hero-848.mp4", "video/mp4"]]))}"></video>
    </div>
    <button class="vid-toggle" type="button" data-play="${esc(u.videoPlay)}" data-pause="${esc(u.videoPause)}" aria-label="${esc(u.videoPause)}" hidden>${icon("pause")}</button>
  </div>
  <div class="hero-foot">
    <p class="hero-lead">${esc(u.heroLead)}</p>
    <div class="hero-actions">
      <a class="btn btn--gold" href="#menu">${icon("book")}${esc(u.ctaMenu)}</a>
      <a class="btn btn--ghost" href="${FACTS.whatsapp}" rel="noopener" target="_blank">${icon("chat")}${esc(u.ctaWhatsapp)}</a>
      <a class="btn btn--ghost" href="${FACTS.phone1.href}">${icon("phone")}${esc(u.ctaCall)}</a>
    </div>
    <p class="status" data-open-status data-tpl="${esc(JSON.stringify(u.open))}" data-open="${esc(ph.open)}" data-close="${esc(ph.close)}">${icon("clock")}<span>${esc(u.hoursRows[0][1])}</span></p>
  </div>
</section>

<section class="story" id="story" aria-labelledby="story-title">
  <div class="story-media reveal">
    ${picture("team", { sizes: "(min-width: 960px) 44vw, 100vw", lang, cls: "story-photo", art: { id: "chef", media: "(min-width: 960px)", sizes: "44vw" } })}
  </div>
  <div class="story-text">
    <p class="kicker">${esc(u.storyKicker)}</p>
    <h2 id="story-title" class="h2">${esc(u.storyTitle)}</h2>
    <blockquote class="pull reveal"><p>${esc(u.storyQuote)}</p></blockquote>
    ${u.storyBody.map((p) => `<p class="body">${esc(p)}</p>`).join("")}
  </div>
  <ol class="timeline reveal" role="list" tabindex="0" aria-label="${esc(u.storyKicker)}">${u.timeline.map(([a, b]) => `<li><span class="tl-k">${esc(a)}</span><span class="tl-v">${esc(b)}</span></li>`).join("")}</ol>
</section>

<section class="location" aria-labelledby="loc-title">
  <div class="loc-media reveal">${picture("room-bar", { sizes: "(min-width: 960px) 55vw, 100vw", lang })}</div>
  <div class="loc-text">
    <p class="kicker kicker--light">${esc(u.locationKicker)}</p>
    <h2 id="loc-title" class="h2">${esc(u.locationTitle)}</h2>
    <p class="body">${esc(u.locationBody)}</p>
  </div>
</section>

<section class="spice" aria-labelledby="spice-title">
  <div class="spice-text">
    <p class="kicker">${esc(u.spiceKicker)}</p>
    <h2 id="spice-title" class="h2">${esc(u.spiceTitle)}</h2>
    <p class="body">${esc(u.spiceBody)}</p>
    <ol class="heat" role="list">${u.spiceScale.map((s, i) => `<li data-level="${i}"><span class="heat-dots" aria-hidden="true">${icon("chili")}${i > 0 ? icon("chili") : ""}${i > 1 ? icon("chili") : ""}</span>${esc(s)}</li>`).join("")}</ol>
  </div>
  <div class="spice-media">
    <div class="film-band reveal" data-video="band" data-max-width="959" aria-hidden="true">
      ${existsSync(join(ENH, "video", "hero-poster-848.avif")) ? `<picture><source type="image/avif" srcset="../assets/video/hero-poster-848.avif"><source type="image/webp" srcset="../assets/video/hero-poster-848.webp"><img src="../assets/video/hero-poster-848.jpg" alt="" width="848" height="354" loading="lazy"></picture>` : ""}
      <video muted playsinline loop preload="none" data-srcs="${esc(JSON.stringify([["../assets/video/hero-640.mp4", "video/mp4"]]))}"></video>
    </div>
    <div class="spice-pair">${picture("tartare", { sizes: "(min-width: 960px) 24vw, 50vw", lang, cls: "reveal" })}${picture("chili-dark", { sizes: "(min-width: 960px) 24vw, 50vw", lang, cls: "reveal" })}</div>
    <p class="credit">${esc(u.videoCredit)}</p>
  </div>
</section>

<section class="menu" id="menu" aria-labelledby="menu-title" data-results-tpl="${esc(u.resultsCount)}">
  <div class="menu-intro">
    <p class="kicker">${esc(u.menuKicker)}</p>
    <h2 id="menu-title" class="h2">${esc(u.menuTitle)}</h2>
    <p class="body">${esc(u.menuLead)}</p>
    <p class="allergen-alert" role="note">${icon("info")}<span>${esc(NOTES.allergensIntro[lang])} <a href="#allergens" data-open-allergens>${esc(u.allergensTitle)}</a></span></p>
  </div>
  ${menuHTML(lang, u)}
</section>

<section class="gallery" id="gallery" aria-labelledby="gal-title">
  <div class="sec-head"><p class="kicker kicker--light">${esc(u.galleryKicker)}</p><h2 id="gal-title" class="h2">${esc(u.galleryTitle)}</h2><p class="body">${esc(u.galleryNote)}</p></div>
  <ul class="grid" role="list">${GALLERY.map((id, i) => {
    const m = imgById[id]; const e = enhanced[id];
    const full = e ? `../assets/img/${id}-${e.variants.at(-1).w}` : "";
    return `<li class="reveal"><button type="button" class="g-item" data-index="${i}" data-full="${full}" data-w="${e?.variants.at(-1).w || ""}" data-h="${e?.variants.at(-1).h || ""}" data-caption="${esc(m.caption?.[lang] || "")}" data-alt="${esc(m.alt[lang])}">${picture(id, { sizes: "(min-width: 1100px) 30vw, (min-width: 640px) 45vw, 50vw", lang })}<span class="g-cap">${esc(m.caption?.[lang] || "")}</span></button></li>`;
  }).join("")}</ul>
  <dialog class="lightbox" aria-label="${esc(u.galleryTitle)}">
    <figure><picture><source type="image/avif"><source type="image/webp"><img alt=""></picture><figcaption></figcaption></figure>
    <button type="button" class="lb-btn lb-close" aria-label="${esc(u.lightboxClose)}">${icon("close")}</button>
    <button type="button" class="lb-btn lb-prev" aria-label="${esc(u.lightboxPrev)}">${icon("left")}</button>
    <button type="button" class="lb-btn lb-next" aria-label="${esc(u.lightboxNext)}">${icon("right")}</button>
  </dialog>
</section>

<section class="press" aria-labelledby="press-title">
  <div class="sec-head"><p class="kicker">${esc(u.pressKicker)}</p><h2 id="press-title" class="h2">${esc(u.pressTitle)}</h2><p class="small">${esc(u.pressNote)}</p></div>
  <div class="press-grid">
    <ul class="press-list" role="list">${PRESS.map((p) => `<li class="reveal"><span class="p-out">${esc(p.outlet)}${p.date ? ` · <time datetime="${p.date}">${new Intl.DateTimeFormat(numLocale(lang), { day: "numeric", month: "long", year: "numeric" }).format(new Date(p.date))}</time>` : ""}</span><span class="p-title" lang="it">${esc(p.title)}</span>${p.note ? `<span class="p-note" lang="it">${esc(p.note)}</span>` : ""}</li>`).join("")}</ul>
    <div class="press-side">
      <ul class="awards" role="list">${AWARDS.map((a) => `<li>${esc(a)}</li>`).join("")}</ul>
      <div class="reviews-card reveal">
        <h3 class="h3">${esc(u.reviewsTitle)}</h3>
        <p>${esc(u.reviewsNote)}</p>
        <a class="btn btn--dark" href="${FACTS.reviewsPage}" rel="noopener" target="_blank">${esc(u.reviewsLink)}${icon("arrow")}</a>
      </div>
    </div>
  </div>
</section>

<section class="visit" id="visit" aria-labelledby="visit-title">
  <div class="sec-head"><p class="kicker kicker--light">${esc(u.visitKicker)}</p><h2 id="visit-title" class="h2">${esc(u.visitTitle)}</h2></div>
  <div class="visit-grid">
    <div class="card card--addr">
      <h3 class="h3">${icon("pin")}${esc(u.address)}</h3>
      <address><strong>${esc(FACTS.name)}</strong><br>${esc(FACTS.street)}<br>${FACTS.postal} ${FACTS.city === "Catania" && lang === "fr" ? "Catane" : FACTS.city} (${FACTS.region})</address>
      <div class="btn-row"><a class="btn btn--gold" href="${FACTS.googleMaps}" rel="noopener" target="_blank">${icon("pin")}${esc(u.openMaps)}</a><a class="btn btn--ghost" href="${FACTS.appleMaps}" rel="noopener" target="_blank">${esc(u.openApple)}</a></div>
    </div>
    <div class="card">
      <h3 class="h3">${icon("clock")}${esc(u.hours)}</h3>
      <table class="hours"><tbody>${hoursRows}</tbody></table>
      <p class="small">${esc(u.hoursNote)}</p>
    </div>
    <div class="card">
      <h3 class="h3">${icon("phone")}${esc(u.bookTitle)}</h3>
      <p>${esc(u.bookBody)}</p>
      <ul class="contact" role="list">
        <li><a href="${FACTS.phone1.href}">${icon("phone")}${FACTS.phone1.display}</a></li>
        <li><a href="${FACTS.phone2.href}">${icon("phone")}${FACTS.phone2.display}</a></li>
        <li><a href="${FACTS.whatsapp}" rel="noopener" target="_blank">${icon("chat")}WhatsApp · ${FACTS.phone2.display}</a></li>
        <li><a href="mailto:${FACTS.email}">${icon("mail")}${FACTS.email}</a></li>
      </ul>
      <p class="follow">${esc(u.follow)}: <a href="${FACTS.instagram}" rel="noopener" target="_blank" aria-label="Instagram">${icon("insta")}</a><a href="${FACTS.facebook}" rel="noopener" target="_blank" aria-label="Facebook">${icon("fb")}</a></p>
    </div>
    <div class="card card--groups">
      <h3 class="h3">${esc(u.groupsTitle)}</h3>
      <p>${esc(u.groupsBody)}</p>
    </div>
  </div>
</section>
</main>

<footer class="site-footer">
  ${enhanced.emblem ? `<img class="emblem" src="../assets/img/emblem-160.webp" width="80" height="80" alt="" loading="lazy">` : ""}
  <p class="disclaimer">${esc(u.footerDisclaimer)}</p>
  <p class="small">${SELF_IS_OFFICIAL ? "" : `<a href="${FACTS.official}" rel="noopener" target="_blank">scaliacomidamexicana.it</a> · `}P.IVA ${FACTS.vat}</p>
  <ul class="langs-foot" role="list">${LANGS.map((l) => `<li><a href="../${PATH[l]}/" hreflang="${l}" lang="${l}" dir="${DIR[l]}" data-lang="${l}">${esc(LANG_META[l].name)}</a></li>`).join("")}</ul>
</footer>

<dialog class="langdlg" id="lang-dialog" aria-labelledby="lang-title">
  <div class="langdlg-head"><h2 id="lang-title">${esc(u.langDialogTitle)}</h2><button type="button" class="langdlg-close" aria-label="${esc(u.langClose)}">${icon("close")}</button></div>
  <div class="langdlg-search">${icon("search")}<label class="sr-only" for="lang-q">${esc(u.langSearchLabel)}</label><input id="lang-q" type="search" role="combobox" aria-expanded="true" aria-controls="lang-list" aria-autocomplete="list" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="go" placeholder="${esc(u.langSearchPlaceholder)}"></div>
  <p class="sr-only" id="lang-status" aria-live="polite" data-tpl="${esc(u.langResults)}"></p>
  <ul id="lang-list" class="lang-list" role="listbox" aria-label="${esc(u.langDialogTitle)}">${langOptions}</ul>
  <p class="langdlg-empty" hidden>${esc(u.langNoResults)}</p>
</dialog>

<nav class="actionbar" aria-label="${esc(u.navQuick)}">
  <a href="#menu">${icon("book")}<span>${esc(u.barMenu)}</span></a>
  <a href="${FACTS.phone1.href}">${icon("phone")}<span>${esc(u.barCall)}</span></a>
  <a href="${FACTS.whatsapp}" rel="noopener" target="_blank">${icon("chat")}<span>${esc(u.barWhatsapp)}</span></a>
  <a href="${FACTS.googleMaps}" rel="noopener" target="_blank">${icon("pin")}<span>${esc(u.barMap)}</span></a>
</nav>
<script>${JS}</script>
</body>
</html>`;
}

function rootPage() {
  const links = LANGS.map((l) => `<li><a href="./${PATH[l]}/" hreflang="${l}" lang="${l}" dir="${DIR[l]}" data-lang="${l}"><b>${LANG_META[l].name}</b><span lang="en">${LANG_META[l].english}</span></a></li>`).join("");
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Scalia Comida Mexicana · Catania</title>
${PRODUCTION ? "" : '<meta name="robots" content="noindex, nofollow, noarchive">'}
${LANGS.map((l) => `<link rel="alternate" hreflang="${l}" href="${SITE_URL ? `${SITE_URL}/${PATH[l]}/` : `./${PATH[l]}/`}">`).join("")}
<meta name="theme-color" content="#16110e">
<script>
(function () {
  // 1) ?lang= in the URL, 2) the visitor's saved manual choice, 3) navigator.languages / navigator.language,
  // 4) English. Runs in <head> before anything is painted: one replace(), no visible language flash.
  var SUP = ${JSON.stringify(LANGS)}, PATHS = ${JSON.stringify(PATH)}, KEY = "scalia-lang", pick = null;
  function match(tag) {
    var t = String(tag || "").toLowerCase().replace(/_/g, "-");
    if (!t) return null;
    for (var i = 0; i < SUP.length; i++) if (SUP[i].toLowerCase() === t || PATHS[SUP[i]] === t) return SUP[i];
    if (t.indexOf("zh") === 0) return /hant|-tw|-hk|-mo/.test(t) ? "zh-Hant" : "zh-Hans";
    var p = t.split("-")[0];
    if (p === "no" || p === "nn") p = "nb";
    for (var j = 0; j < SUP.length; j++) if (SUP[j] === p) return SUP[j];
    return null;
  }
  try { var q = new URLSearchParams(location.search).get("lang"); if (q && match(q)) { pick = match(q); localStorage.setItem(KEY, pick); } } catch (e) {}
  if (!pick) { try { pick = match(localStorage.getItem(KEY)); } catch (e) {} }
  if (!pick) {
    var prefs = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || ""];
    for (var k = 0; k < prefs.length && !pick; k++) pick = match(prefs[k]);
  }
  if (!pick) pick = "en";
  location.replace("./" + PATHS[pick] + "/" + (location.protocol === "file:" ? "index.html" : "") + location.hash);
})();
</script>
<style>body{margin:0;min-height:100vh;background:#16110e;color:#f4ecdf;font:16px/1.5 system-ui,sans-serif}main{max-width:760px;margin:auto;padding:2rem 1rem}h1{font-weight:500;font-size:1.25rem}ul{list-style:none;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(10rem,1fr));gap:.5rem}a{color:#f4ecdf;text-decoration:none;display:grid;padding:.7rem 1rem;border:1px solid #3a2e27;border-radius:12px}a b{font-weight:600}a span{font-size:.8rem;color:#c7b6a4}</style>
</head>
<body><main><h1>Scalia Comida Mexicana</h1><ul>${links}</ul></main></body>
</html>`;
}

// ------------------------------------------------------------------ reports
function translationReport(ds) {
  const rows = [];
  const count = (obj, path = "") => {
    let n = 0;
    const walk = (o) => { if (typeof o === "string") n++; else if (Array.isArray(o)) o.forEach(walk); else if (o && typeof o === "object") Object.values(o).forEach(walk); };
    walk(obj); return n;
  };
  const per = Object.fromEntries(LANGS.map((l) => [l, { ui: count(UI[l]), missingUI: [] }]));
  const flat = (o, p = "") => Object.entries(o).flatMap(([k, v]) => (v && typeof v === "object" && !Array.isArray(v)) ? flat(v, `${p}${k}.`) : [[`${p}${k}`, v]]);
  const itKeys = flat(UI.it).map(([k]) => k);
  for (const l of LANGS) {
    const keys = new Map(flat(UI[l]));
    for (const k of itKeys) if (!keys.has(k) || keys.get(k) === "" || keys.get(k) == null) per[l].missingUI.push(k);
  }
  const gloss = Object.entries(G);
  const glossMissing = gloss.filter(([, v]) => LANGS.some((l) => !v[l])).map(([k]) => k);
  const reviewTerms = gloss.filter(([, v]) => v.review);
  const keepNames = ITEMS.filter((i) => typeof i.name !== "string").map((i) => i.name.keep);
  let md = `# Raport acoperire traduceri și incertitudini\n\nGenerat automat de \`tools/build.mjs\` la ${new Date().toISOString().slice(0, 10)}.\n\n`;
  md += `## Acoperire\n\n| Limbă | Șiruri UI | Lipsă UI | Termeni glosar | Preparate | Categorii | Note meniu | Alergeni |\n|---|---|---|---|---|---|---|---|\n`;
  for (const l of LANGS) md += `| ${LANG_META[l].name} (${l}) | ${per[l].ui} | ${per[l].missingUI.length} | ${gloss.filter(([, v]) => v[l]).length}/${gloss.length} | ${ds.items.filter((i) => i.name[l]).length}/${ds.items.length} | ${CATEGORIES.filter((c) => c.name[l]).length}/${CATEGORIES.length} | ${Object.values(NOTES).filter((n) => n[l]).length}/${Object.keys(NOTES).length} | ${ALLERGENS.filter((a) => a[l]).length}/14 |\n`;
  md += `\nTermeni de glosar incompleți: ${glossMissing.length ? glossMissing.join(", ") : `**niciunul** — acoperire 100 % în toate cele ${LANGS.length} de limbi (verificat automat; nu înseamnă revizie profesională).`}\n\n`;
  md += `## Termeni mexicani păstrați intenționat netraduși\n\n${[...new Set(keepNames)].map((k) => `\`${k}\``).join(", ")}, plus în descrieri: *al pastor, campechano, sincronizada, alambre, fajitas, chorizo, nopal, pico de gallo, guacamole, queso fundido, jalapeño, habanero, chipotle, chimichurri, chamoy, mezcal, tequila*. Proverbele spaniole de pe meniu (mezcal/tequila) sunt păstrate în spaniolă.\n\n`;
  md += `## Termeni marcați pentru verificare umană (${reviewTerms.length})\n\n| Cheie glosar | IT (sursă) | Notă |\n|---|---|---|\n`;
  for (const [k, v] of reviewTerms) md += `| \`${k}\` | ${v.it} | ${v.review.replace(/\|/g, "/")} |\n`;
  md += `\n## Alte incertitudini de conținut\n\n- **Piña colada „vergine”**: rețeta tipărită conține *Batida de Coco* (de regulă lichior alcoolic). Pe site e afișat un avertisment; titularul trebuie să confirme.\n- **Menù dello Chef**: nu are preț tipărit → afișat ca „preț neindicat — întrebați personalul”.\n- **Corona Michelada**: fără preț în meniul italian → idem.\n- **„cream”**: termen englezesc folosit în meniul italian; tradus neutru (crema / Creme / crème).\n- **Meniul englez PDF** are prețuri mai mici și unele preparate care nu mai apar în meniul italian (ceviche mixto, ensaladilla de camarón, patate al forno con speck, tris di salse, deserturi detaliate etc.). Nu au fost incluse.\n- **Asterisc \\*\\***: în meniul italian apare la „carne selezionata**”, dar nota explicativă (lista de tăieturi Angus) există doar în meniul englez vechi → neafișată.\n`;
  return md;
}

// ------------------------------------------------------------------ assemble
const minifyCss = (s) => s.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\s+/g, " ").replace(/\s*([{}:;,>])\s*/g, "$1").replace(/;}/g, "}").trim();
const CSS = minifyCss(readFileSync(join(ROOT, "src", "styles.css"), "utf8"));
const JS = readFileSync(join(ROOT, "src", "app.js"), "utf8");

rmSync(DIST, { recursive: true, force: true });
mkdirSync(join(DIST, "assets", "fonts"), { recursive: true });
mkdirSync(join(DIST, "assets", "img"), { recursive: true });
cpSync(join(ROOT, "src", "fonts"), join(DIST, "assets", "fonts"), { recursive: true });
// pages are generated first so only media actually referenced by a page is copied (no stray public files)
const PAGES = Object.fromEntries(LANGS.map((l) => [l, page(l)]));
const ALL_HTML = Object.values(PAGES).join("\n");
if (HAS_MEDIA) {
  for (const f of readdirSync(ENH)) if (/\.(avif|webp|jpg|png)$/.test(f) && ALL_HTML.includes(`assets/img/${f}`)) cpSync(join(ENH, f), join(DIST, "assets", "img", f));
  if (existsSync(join(ENH, "video"))) cpSync(join(ENH, "video"), join(DIST, "assets", "video"), { recursive: true });
}
for (const l of LANGS) { mkdirSync(join(DIST, PATH[l]), { recursive: true }); writeFileSync(join(DIST, PATH[l], "index.html"), PAGES[l]); }
writeFileSync(join(DIST, "index.html"), rootPage());
writeFileSync(join(DIST, "robots.txt"), PRODUCTION ? `User-agent: *\nAllow: /\n${SITE_URL ? `Sitemap: ${SITE_URL}/sitemap.xml\n` : ""}` : "User-agent: *\nDisallow: /\n");
// ------------------------------------------------------------------ Netlify (static hosting) config
// _headers/_redirects live in the publish folder so they apply to every deploy type
// (CLI, API/zip, drag-and-drop and Git-based). Preview builds stay NOINDEX until a production build is made.
writeFileSync(join(DIST, "_headers"), `/*
  X-Robots-Tag: ${PRODUCTION ? "all" : "noindex, nofollow, noarchive"}
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=(), interest-cohort=()
  X-Frame-Options: SAMEORIGIN
  Strict-Transport-Security: max-age=31536000
  Content-Security-Policy: default-src 'self'; img-src 'self' data:; media-src 'self'; font-src 'self'; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline'; connect-src 'self'; frame-ancestors 'self'; base-uri 'self'; form-action 'none'; upgrade-insecure-requests
/*.html
  Cache-Control: public, max-age=0, must-revalidate
/
  Cache-Control: public, max-age=0, must-revalidate
/assets/*
  Cache-Control: public, max-age=604800, stale-while-revalidate=86400
/assets/fonts/*
  Cache-Control: public, max-age=31536000, immutable
  Access-Control-Allow-Origin: *
/assets/video/*
  Cache-Control: public, max-age=604800
`);
writeFileSync(join(DIST, "_redirects"), `# bare language paths -> canonical trailing-slash URLs\n${LANGS.map((l) => `/${PATH[l]}  /${PATH[l]}/  301`).join("\n")}\n# convenience aliases\n/menu  /#menu  302\n/:lang/menu  /:lang/#menu  302\n`);
writeFileSync(join(DIST, "404.html"), `<!doctype html><html lang="it"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>404 · Scalia Comida Mexicana</title>
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#16110e;color:#f4ecdf;font:16px/1.6 system-ui,sans-serif;text-align:center;padding:1rem}h1{font:400 2.6rem Georgia,serif;margin:.2em 0}a{color:#d8a443;display:inline-block;margin:.3rem .5rem}</style></head>
<body><main><p style="letter-spacing:.2em;text-transform:uppercase;font-size:.75rem;color:#d8a443">404</p><h1>Pagina non trovata · Page not found</h1>
<p>${LANGS.map((l) => `<a href="/${PATH[l]}/" hreflang="${l}" lang="${l}">${LANG_META[l].name}</a>`).join(" ")}</p></main></body></html>`);

if (SITE_URL) writeFileSync(join(DIST, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">${LANGS.map((l) => `<url><loc>${SITE_URL}/${l}/</loc>${LANGS.map((a) => `<xhtml:link rel="alternate" hreflang="${a}" href="${SITE_URL}/${a}/"/>`).join("")}</url>`).join("")}</urlset>\n`);

// ------------------------------------------------------------------ owner review page (before/after)
// PRIVATE: written OUTSIDE dist/ so it can never reach the public deployment (review-private/ is gitignored)
const CMP = join(ROOT, "media", "compare");
const REVIEW = join(ROOT, "review-private");
if (existsSync(CMP)) {
  rmSync(REVIEW, { recursive: true, force: true });
  mkdirSync(join(REVIEW, "img"), { recursive: true });
  for (const f of readdirSync(CMP)) if (/(-before|-after)\.jpg$|^video-frame-.*\.jpg$/.test(f)) cpSync(join(CMP, f), join(REVIEW, "img", f));
  const pairs = media.images.filter((m) => existsSync(join(CMP, `${m.id}-before.jpg`)));
  const frames = readdirSync(CMP).filter((f) => f.startsWith("video-frame-")).sort();
  writeFileSync(join(REVIEW, "index.html"), `<!doctype html><html lang="it"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>Scalia · Prima / Dopo</title>
<style>${minifyCss(`body{margin:0;background:#16110e;color:#f4ecdf;font:16px/1.6 system-ui,sans-serif}main{max-width:1100px;margin:auto;padding:2rem 1rem 4rem}h1{font:400 2.4rem Georgia,serif;margin:.2em 0}p{color:#c7b6a4;max-width:70ch}
.ba{position:relative;margin:2.5rem 0 .5rem;border-radius:10px;overflow:hidden;user-select:none;touch-action:pan-y}.ba img{display:block;width:100%;height:auto}.ba .after{position:absolute;inset:0;clip-path:inset(0 0 0 var(--x,50%))}
.ba input{position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:ew-resize;margin:0}.ba .bar{position:absolute;top:0;bottom:0;left:var(--x,50%);width:2px;background:#d8a443;pointer-events:none}.ba .bar::after{content:"⇆";position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);background:#d8a443;color:#16110e;border-radius:50%;width:38px;height:38px;display:grid;place-items:center;font-weight:700}
.lbl{display:flex;justify-content:space-between;font-size:.8rem;letter-spacing:.12em;text-transform:uppercase;color:#d8a443}figure{margin:0}figcaption{font-size:.85rem;color:#c7b6a4}.v img{width:100%;border-radius:8px;margin:1rem 0 .25rem}`)}</style></head><body><main>
<p style="color:#d8a443;letter-spacing:.2em;font-size:.75rem;text-transform:uppercase">Pagina interna di revisione · non pubblicata</p>
<h1>Foto e video: prima / dopo</h1>
<p>Fotografie e video autentici del sito ufficiale, migliorati solo con regolazioni globali (riduzione del rumore e degli artefatti JPEG, bilanciamento del bianco, esposizione, contrasto locale, colore, nitidezza). Nessun elemento è stato aggiunto, rimosso o generato con l'IA; nessuna immagine è stata ingrandita oltre la risoluzione originale. Trascina il cursore per confrontare.</p>
${pairs.map((m) => `<figure><div class="ba" style="--x:50%"><img src="img/${m.id}-before.jpg" alt="Originale: ${esc(m.alt.it)}"><img class="after" src="img/${m.id}-after.jpg" alt="Migliorata: ${esc(m.alt.it)}"><span class="bar"></span><input type="range" min="0" max="100" value="50" aria-label="Confronto prima/dopo: ${esc(m.id)}"></div><div class="lbl"><span>Originale</span><span>Migliorata</span></div><figcaption>${esc(m.alt.it)} — <a style="color:#c7b6a4" href="${m.source}">fonte</a>${m.cropNote ? " · ritaglio: " + esc(m.cropNote) : ""}</figcaption></figure>`).join("")}
<h2 style="font:400 1.8rem Georgia,serif;margin-top:3rem">Video: fotogrammi originali / elaborati</h2>
<p>Montaggio di 18 s dai due video ufficiali: rimosse le bande nere incorporate, esclusi titoli e crediti, stabilizzazione leggera, riduzione del rumore, correzione colore. Risoluzione nativa 848×354 mantenuta (nessun upscaling).</p>
<div class="v">${frames.map((f) => `<img src="img/${f}" alt="Fotogramma originale a sinistra, elaborato a destra" loading="lazy">`).join("")}</div>
</main><script>document.querySelectorAll(".ba input").forEach(function(r){r.addEventListener("input",function(){r.parentElement.style.setProperty("--x",r.value+"%")})})</script></body></html>`);
}

const ds = menuDataset();
writeFileSync(join(ROOT, "data", "menu.json"), JSON.stringify(ds, null, 2));
// data/menu.json (with review queue, source texts, legacy prices) is internal: NOT copied to dist/
writeFileSync(join(ROOT, "docs", "04-translation-coverage.md"), translationReport(ds));
console.log(`built ${LANGS.length} pages · ${ds.items.length} menu items · ${Object.keys(G).length} glossary terms · media=${HAS_MEDIA}`);
