#!/usr/bin/env node
// Browser validation: screenshots, language negotiation, menu UX, video behaviour,
// accessibility (axe-core), performance (LCP/CLS/bytes under throttling).
// Writes docs/06-validation-results.json + media/screenshots/*.png (private: contain restaurant media)
import { createRequire } from "node:module";
import { writeFileSync, mkdirSync, readFileSync, readdirSync, mkdtempSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { start } from "./serve.mjs";
import { LANGUAGES } from "../data/languages.mjs";

const require = createRequire(import.meta.url);
const { chromium, devices, request: pwRequest } = require("playwright");
const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const REMOTE = (process.env.BASE_URL || "").replace(/\/$/, "");
const SHOTS = join(ROOT, "media", REMOTE ? "screenshots-live" : "screenshots");
mkdirSync(SHOTS, { recursive: true });
const AXE = readFileSync(join(ROOT, "node_modules", "axe-core", "axe.min.js"), "utf8");
const PORT = 8799, BASE = REMOTE || `http://127.0.0.1:${PORT}`;
const results = { date: new Date().toISOString(), target: BASE, browser: null, checks: [], perf: {}, a11y: {}, screenshots: [] };
const check = (name, ok, detail = "") => { results.checks.push({ name, ok: !!ok, detail }); console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? "  — " + detail : ""}`); };

async function settle(page) {
  // scroll through the page so lazy images / reveal animations resolve, then back to top
  await page.evaluate(async () => {
    const h = document.documentElement.scrollHeight;
    for (let y = 0; y < h; y += Math.round(innerHeight * 0.7)) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 120)); }
    scrollTo(0, 0);
  });
  await page.waitForLoadState("networkidle");
  await page.waitForTimeout(600);
}

const srv = REMOTE ? null : await start(join(ROOT, "dist"), PORT);
const browser = await chromium.launch();
results.browser = `Chromium ${browser.version()}`;

// ---------------------------------------------------------------- 1. language negotiation
for (const [locale, expect] of [["it-IT", "it"], ["en-US", "en"], ["de-DE", "de"], ["fr-FR", "fr"], ["es-MX", "es"], ["de-AT", "de"],
  ["ro-RO", "ro"], ["pl-PL", "pl"], ["pt-BR", "pt"], ["pt-PT", "pt"], ["nl-BE", "nl"], ["el-GR", "el"], ["sq-AL", "sq"], ["ja-JP", "ja"],
  ["zh-CN", "zh-hans"], ["zh-SG", "zh-hans"], ["zh-TW", "zh-hant"], ["zh-HK", "zh-hant"], ["ko-KR", "ko"], ["ar-EG", "ar"], ["ar-MA", "ar"],
  ["tr-TR", "tr"], ["uk-UA", "uk"], ["ru-RU", "ru"], ["cs-CZ", "cs"], ["hu-HU", "hu"], ["sv-SE", "sv"], ["da-DK", "da"], ["nb-NO", "nb"],
  ["nn-NO", "nb"], ["hr-HR", "hr"], ["fi-FI", "en"], ["he-IL", "en"], ["hi-IN", "en"]]) {
  const ctx = await browser.newContext({ locale });
  const p = await ctx.newPage();
  await p.goto(BASE + "/");
  await p.waitForURL(/\/[a-z-]+\/$/);
  check(`negotiation ${locale} → /${expect}/`, p.url().endsWith(`/${expect}/`), p.url());
  await ctx.close();
}
{
  const ctx = await browser.newContext({ locale: "de-DE" });
  const p = await ctx.newPage();
  await p.goto(BASE + "/?lang=fr"); await p.waitForURL(/\/fr\/$/);
  check("direct ?lang=fr overrides browser language", p.url().endsWith("/fr/"));
  await p.goto(BASE + "/es/#menu");
  await p.click(".lang-btn"); await p.click('#lang-list a[data-lang="en"]');
  await p.waitForURL(/\/en\//);
  check("language switch keeps #hash", p.url().endsWith("/en/#menu"), p.url());
  await p.goto(BASE + "/"); await p.waitForURL(/\/(it|en|de|fr|es)\/$/);
  check("manual choice remembered (localStorage) over browser language", p.url().endsWith("/en/"), p.url());
  for (const L of LANGUAGES) {
    await p.goto(`${BASE}/${L.path}/`);
    const [lang, dir] = [await p.getAttribute("html", "lang"), await p.getAttribute("html", "dir")];
    check(`direct URL /${L.path}/ → lang="${L.code}" dir="${L.dir || "ltr"}"`, lang === L.code && dir === (L.dir || "ltr"), `${lang} ${dir}`);
  }
  await p.goto(BASE + "/?lang=zh-hant"); await p.waitForURL(/\/zh-hant\/$/);
  check("?lang=zh-hant (URL path form) selects Traditional Chinese", p.url().endsWith("/zh-hant/"));
  await ctx.close();
}

// ---------------------------------------------------------------- 2. screenshots + runtime errors
const VIEWS = [
  ["desktop-1440", { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 }],
  ["tablet-ipad", { ...devices["iPad (gen 7)"] }],
  ["mobile-iphone13", { ...devices["iPhone 13"] }],
  ["mobile-pixel7", { ...devices["Pixel 7"] }],
];
for (const [name, opts] of VIEWS) {
  for (const lang of name === "desktop-1440" || name === "mobile-iphone13" ? ["it", "en", "de", "fr", "es"] : ["it"]) {
    const ctx = await browser.newContext({ ...opts, locale: lang });
    const p = await ctx.newPage();
    await p.addInitScript(() => addEventListener("DOMContentLoaded", () => { const s = document.createElement("style"); s.textContent = "html{scroll-behavior:auto!important}"; document.head.appendChild(s); }));
    const errs = [];
    p.on("pageerror", (e) => errs.push(e.message));
    p.on("console", (m) => m.type() === "error" && errs.push(m.text()));
    p.on("response", (r) => r.status() >= 400 && errs.push(`${r.status()} ${r.url()}`));
    await p.goto(`${BASE}/${lang}/`, { waitUntil: "networkidle" });
    await p.waitForTimeout(1800);
    await p.screenshot({ path: join(SHOTS, `${name}-${lang}-01-hero.png`) });
    if (lang === "it" || lang === "en") {
      await settle(p);
      for (const [sec, id] of [["02-story", "#story"], ["03-menu", "#menu"], ["04-gallery", "#gallery"], ["05-visit", "#visit"]]) {
        await p.evaluate((s) => document.querySelector(s).scrollIntoView({ block: "start", behavior: "instant" }), id);
        await p.waitForTimeout(700);
        await p.screenshot({ path: join(SHOTS, `${name}-${lang}-${sec}.png`) });
      }
      if (name === "mobile-iphone13" && lang === "en") {
        await p.evaluate(() => document.querySelector("#m-tacos").scrollIntoView({ block: "start", behavior: "instant" }));
        await p.waitForTimeout(600);
        await p.screenshot({ path: join(SHOTS, `${name}-${lang}-03b-menu-tacos.png`) });
      }
      if (name !== "mobile-pixel7") await p.screenshot({ path: join(SHOTS, `${name}-${lang}-00-fullpage.png`), fullPage: true });
    }
    check(`no console errors / failed requests · ${name} · ${lang}`, errs.length === 0, errs.slice(0, 3).join(" | "));
    const overflow = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    check(`no horizontal overflow · ${name} · ${lang}`, overflow <= 0, `${overflow}px`);
    await ctx.close();
  }
}

// ---------------------------------------------------------------- 3. menu behaviour (mobile)
{
  const ctx = await browser.newContext({ ...devices["iPhone 13"], locale: "en-GB" });
  const p = await ctx.newPage();
  await p.goto(`${BASE}/en/#menu`, { waitUntil: "networkidle" });
  await p.fill("#menu-q", "pastor"); await p.waitForTimeout(250);
  const vis = await p.$$eval(".item:not([hidden])", (els) => els.map((e) => e.textContent.toLowerCase()));
  check("search 'pastor' returns exactly the 4 al pastor dishes", vis.length === 4 && vis.every((t) => t.includes("pastor")), `${vis.length} results`);
  await p.screenshot({ path: join(SHOTS, "mobile-iphone13-en-06-menu-search.png") });
  await p.fill("#menu-q", "avocado"); await p.waitForTimeout(250);
  check("accent/case-insensitive search ('avocado' in EN)", (await p.$$(".item:not([hidden])")).length > 10);
  await p.fill("#menu-q", "jalapeno"); await p.waitForTimeout(250);
  check("search ignores accents ('jalapeno' finds 'jalapeño')", (await p.$$(".item:not([hidden])")).length > 0);
  await p.fill("#menu-q", "zzzz"); await p.waitForTimeout(250);
  check("empty state shown for no results", await p.isVisible(".menu-empty"));
  await p.click(".search-clear");
  await p.click('.filter[data-filter="seafood"]'); await p.waitForTimeout(200);
  const sea = await p.$$eval(".item:not([hidden])", (els) => els.map((e) => e.dataset.tags));
  check("filter 'seafood' shows only seafood items", sea.length > 0 && sea.every((t) => t.includes("seafood")), `${sea.length} items`);
  await p.click('.filter[data-filter="seafood"]');
  await p.click("#tab-bar"); await p.waitForTimeout(200);
  check("Bar tab shows drinks panel", (await p.isVisible("#panel-bar")) && !(await p.isVisible("#panel-food")));
  await p.evaluate(() => document.querySelector("#m-cocktail").scrollIntoView({ block: "start", behavior: "instant" }));
  await p.waitForTimeout(500);
  await p.screenshot({ path: join(SHOTS, "mobile-iphone13-en-07-menu-bar.png") });
  const pricesOK = await p.$$eval("#panel-food .item .price", (els) => els.every((e) => /€|—/.test(e.textContent)));
  check("every food item shows a price or an explicit '—'", pricesOK);
  await ctx.close();
}


// ---------------------------------------------------------------- 3b. category highlight (scrollspy) + mobile first screen
{
  const ctx = await browser.newContext({ ...devices["iPhone 13"], locale: "it-IT" });
  const p = await ctx.newPage();
  await p.addInitScript(() => addEventListener("DOMContentLoaded", () => { const s = document.createElement("style"); s.textContent = "html{scroll-behavior:auto!important}"; document.head.appendChild(s); }));
  await p.goto(`${BASE}/it/`, { waitUntil: "networkidle" });
  await p.waitForTimeout(1300);
  const vh = p.viewportSize().height;
  const box = async (sel) => p.evaluate((s) => { const r = document.querySelector(s).getBoundingClientRect(); return { top: r.top, bottom: r.bottom, h: r.height }; }, sel);
  const t = await box(".hero-title"), cta = await box(".hero-actions .btn--gold"), eb = await box(".hero .eyebrow"), brand = await box(".brand");
  check("mobile first screen: identity (logo + 'Scalia Comida Mexicana' eyebrow) visible", brand.bottom <= vh && eb.bottom <= vh && eb.top >= 0, `eyebrow at ${Math.round(eb.top)}px`);
  check("mobile first screen: headline fully visible", t.top >= 0 && t.bottom <= vh, `${Math.round(t.top)}–${Math.round(t.bottom)} / ${vh}px`);
  check("mobile first screen: primary CTA 'menu' fully visible", cta.bottom <= vh, `CTA bottom ${Math.round(cta.bottom)} / ${vh}px`);
  check("action bar hidden while hero CTAs visible", await p.evaluate(() => document.querySelector(".actionbar").classList.contains("is-hero")));
  await p.evaluate(() => scrollTo(0, 1400)); await p.waitForTimeout(500);
  check("action bar appears after leaving the hero", await p.evaluate(() => !document.querySelector(".actionbar").classList.contains("is-hero") && !document.querySelector(".actionbar").hasAttribute("inert")));
  const spyAt = async (id) => {
    await p.evaluate((i) => { const el = document.getElementById(i); scrollTo(0, el.getBoundingClientRect().top + scrollY - innerHeight * 0.2); }, id);
    await p.waitForTimeout(250);
    return p.evaluate(() => [...document.querySelectorAll(".catlink.is-active")].map((a) => a.dataset.target));
  };
  const food = ["antojitos", "nachos", "tacos", "quesadillas", "burritos", "enchiladas", "piatti-unici", "menu-chef", "dolci"];
  const wrong = [];
  for (const c of food) { const a = await spyAt("m-" + c); if (a.length !== 1 || a[0] !== "m-" + c) wrong.push(`${c}→${a.join(",") || "none"}`); }
  for (const c of [...food].reverse()) { const a = await spyAt("m-" + c); if (a.length !== 1 || a[0] !== "m-" + c) wrong.push(`↑${c}→${a.join(",") || "none"}`); }
  check("scrollspy: exactly one correct category highlighted (food, down + up)", wrong.length === 0, wrong.join(" ") || "9/9 down, 9/9 up");
  await p.evaluate(() => document.querySelector("#tab-bar").click()); await p.waitForTimeout(200);
  const bar = ["sangria", "cocktail", "analcolici", "mezcal-tequila", "birre", "vini", "bevande", "fine-pasto"], wrongB = [];
  for (const c of bar) { const a = await spyAt("m-" + c); if (a.length !== 1 || a[0] !== "m-" + c) wrongB.push(`${c}→${a.join(",") || "none"}`); }
  check("scrollspy: correct category highlighted in Bar tab", wrongB.length === 0, wrongB.join(" ") || "8/8");
  await p.evaluate(() => document.querySelector("#tab-food").click());
  await p.fill("#menu-q", "pollo"); await p.waitForTimeout(250); await p.fill("#menu-q", ""); await p.waitForTimeout(250);
  const after = await spyAt("m-burritos");
  check("scrollspy: no stale highlight after search is cleared", after.length === 1 && after[0] === "m-burritos", after.join(","));
  await ctx.close();
  for (const dev of ["Pixel 7", "Galaxy S9+"]) {
    const c2 = await browser.newContext({ ...devices[dev], locale: "de-DE" });
    const q = await c2.newPage(); await q.goto(`${BASE}/de/`, { waitUntil: "networkidle" }); await q.waitForTimeout(1300);
    const r = await q.evaluate(() => { const b = document.querySelector(".hero-actions .btn--gold").getBoundingClientRect(); const h = document.querySelector(".hero-title").getBoundingClientRect(); return { cta: b.bottom, title: h.bottom, vh: innerHeight }; });
    check(`mobile first screen (${dev}, DE): headline + menu CTA visible`, r.cta <= r.vh && r.title <= r.vh, `CTA ${Math.round(r.cta)} / ${r.vh}px`);
    await c2.close();
  }
}

// ---------------------------------------------------------------- 3c. hosting: headers, redirects, 404, uncertainties preserved
{
  const ctx = await browser.newContext();
  // the standalone HTTP client does not read HTTPS_PROXY: give it the proxy explicitly for remote checks
  const http = REMOTE && process.env.HTTPS_PROXY ? await pwRequest.newContext({ proxy: { server: process.env.HTTPS_PROXY } }) : ctx.request;
  const r = await http.get(`${BASE}/it/`);
  const h = r.headers();
  check("security headers present (CSP, nosniff, referrer, HSTS)", !!h["content-security-policy"] && h["x-content-type-options"] === "nosniff" && !!h["referrer-policy"] && !!h["strict-transport-security"]);
  check("preview build stays out of search engines (X-Robots-Tag noindex + meta) until the permanent domain is chosen", /noindex/.test(h["x-robots-tag"] || "") && /noindex/.test(await r.text()));
  const rd = await http.get(`${BASE}/de`, { maxRedirects: 0 });
  check("/de redirects to /de/", [301, 308].includes(rd.status()) && /\/de\/$/.test(rd.headers()["location"] || ""), `${rd.status()} → ${rd.headers()["location"]}`);
  const nf = await http.get(`${BASE}/does-not-exist`);
  check("custom 404 page", nf.status() === 404 && /Page not found/.test(await nf.text()));
  for (const priv of ["/review/", "/review/index.html", "/assets/menu.json", "/review/img/chef-before.jpg"]) {
    const x = await http.get(BASE + priv, { maxRedirects: 0 });
    check(`internal material NOT served publicly: ${priv}`, x.status() === 404, `${x.status()}`);
  }
  if (!REMOTE) {
    const { publicManifest } = await import("./deploy_netlify.mjs");
    let man = null, err = "";
    try { man = publicManifest(); } catch (e) { err = e.message; }
    check("deploy allowlist: public build contains only customer-facing files, all referenced", !!man, man ? `${man.length} files` : err);
  }
  for (const asset of ["/assets/video/hero-848.av1.mp4", "/assets/video/hero-848.mp4", "/assets/img/chef-800.avif", "/assets/fonts/manrope-latin-wght-normal.woff2", "/it/", "/en/", "/de/", "/fr/", "/es/"]) {
    const a = await http.get(BASE + asset);
    check(`asset reachable ${asset}`, a.ok(), `${a.status()} ${a.headers()["content-type"]}`);
  }
  const page = await ctx.newPage();
  await page.goto(`${BASE}/en/`);
  const keep = await page.evaluate(() => ({
    missing: document.querySelectorAll(".price--na").length,
    alcohol: document.querySelectorAll(".item-warn").length,
    allergens: document.querySelectorAll(".allergens li").length,
    frozen: document.querySelectorAll(".chip--frozen").length,
    disclaimer: !!document.querySelector(".menu-disclaimer"),
    reviewsQuotes: document.querySelectorAll(".reviews blockquote").length,
    credit: /Depth of Focus/.test(document.body.textContent),
    ribbon: !!document.querySelector(".ribbon"),
    footer: document.querySelector(".site-footer .disclaimer")?.textContent || "",
  }));
  check("menu uncertainties preserved (2 missing prices, alcohol warning, 14 allergens, 12 frozen markers, price disclaimer)", keep.missing === 2 && keep.alcohol === 1 && keep.allergens === 14 && keep.frozen === 12 && keep.disclaimer, JSON.stringify(keep));
  check("no third-party review quotes; video credit (Depth of Focus) present; no demo ribbon", keep.reviewsQuotes === 0 && keep.credit && !keep.ribbon);

  // ---- production readiness: no demonstration-only messaging anywhere, in any of the 25 languages
  const DEMO = /\b(demo|demos|concept(?:ual|o)?|konzept\w*|unofficial|inoffiziell\w*|non ufficial\w*|non officiel\w*|no oficial\w*|prototyp\w*|dimostrativ\w*|demonstr\w*|prezentac\w+ koncep\w*)\b|デモ|コンセプト|非公式|演示|概念|非官方|데모|비공식|تجريبي|غير رسمي|демо|неофіц|неофиц|δοκιμαστ|ανεπίσημ|nem hivatalos|neoficial\w*|inofficiell\w*|uofficiel\w*|uoffisiell\w*|neslužben\w*|nezvanič\w*|jozyrtar\w*|resmi olmayan|gayri ?resmi/i;
  const pagesToScan = [...LANGUAGES.map((L) => `/${L.path}/`), "/", "/404.html"];
  const demoHits = [];
  for (const path of pagesToScan) {
    const body = await (await http.get(`${BASE}${path}`)).text();
    const visible = body.replace(/<(script|style|svg)[\s\S]*?<\/\1>/gi, " ").replace(/<[^>]+>/g, " ") + " " + [...body.matchAll(/<(?:title|meta)[^>]*?(?:content="([^"]*)"|>([^<]*))/gi)].map((m) => m[1] || m[2] || "").join(" ");
    const m = visible.match(DEMO);
    if (m || /class="ribbon"|aria-label="Demo"/.test(body)) demoHits.push(`${path}:${m ? m[0] : "ribbon"}`);
    if (REMOTE ? false : /netlify\.app|scalia-concept-demo/.test(body)) demoHits.push(`${path}: hardcoded Netlify domain`);
  }
  check("no demonstration-only messaging (ribbon, 'unofficial', 'concept', 'demo') in 25 languages, root page and 404, incl. meta/Open Graph", demoHits.length === 0, demoHits.join(" ").slice(0, 300));
  const footers = [];
  for (const L of LANGUAGES) { const b = await (await http.get(`${BASE}/${L.path}/`)).text(); if (!/Depth of Focus/.test(b) || !/class="disclaimer"/.test(b)) footers.push(L.code); }
  check("third-party video credit (Depth of Focus) kept in all 25 footers", footers.length === 0, footers.join(" "));

  if (!REMOTE) {
    // portable configuration: no temporary Netlify domain baked into any shipped file (preview build)
    const dist = join(ROOT, "dist");
    const walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)]));
    const textFiles = walk(dist).filter((f) => /\.(html|txt|xml|json)$|_headers$|_redirects$/.test(f));
    const hard = textFiles.filter((f) => /netlify\.app|scalia-concept-demo/.test(readFileSync(f, "utf8")));
    check("preview build: no hardcoded dependence on the temporary Netlify domain; relative URLs only", hard.length === 0, hard.map((f) => f.replace(dist, "")).join(" "));
    check("preview build: robots.txt disallows, no sitemap/canonical (no domain chosen yet)", /Disallow: \//.test(readFileSync(join(dist, "robots.txt"), "utf8")) && !existsSync(join(dist, "sitemap.xml")) && !/rel="canonical"/.test(readFileSync(join(dist, "it", "index.html"), "utf8")));
    // production build for a permanent domain (written to a temp folder, never touches dist/)
    const out = mkdtempSync(join(tmpdir(), "scalia-prod-"));
    let prodErr = "";
    try { execFileSync("node", [join(ROOT, "tools", "build.mjs"), "--production"], { env: { ...process.env, SITE_URL: "https://www.example.it", DIST_DIR: out }, stdio: "pipe" }); } catch (e) { prodErr = String(e.stderr || e.message).slice(0, 200); }
    const bad = [];
    if (!prodErr) {
      for (const L of LANGUAGES) {
        const h = readFileSync(join(out, L.path, "index.html"), "utf8");
        const alts = [...h.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)];
        if (!h.includes(`<link rel="canonical" href="https://www.example.it/${L.path}/">`)) bad.push(`${L.code}: canonical`);
        if (alts.length !== 26 || alts.some((a) => !a[2].startsWith("https://www.example.it/"))) bad.push(`${L.code}: hreflang ${alts.length}`);
        if (/noindex/.test(h)) bad.push(`${L.code}: noindex present`);
        if (!h.includes(`property="og:url" content="https://www.example.it/${L.path}/"`)) bad.push(`${L.code}: og:url`);
        if (/class="ribbon"|netlify\.app/.test(h)) bad.push(`${L.code}: ribbon/netlify`);
      }
      const sm = readFileSync(join(out, "sitemap.xml"), "utf8");
      if ((sm.match(/<loc>/g) || []).length !== 25) bad.push("sitemap: expected 25 <loc>");
      const rb = readFileSync(join(out, "robots.txt"), "utf8");
      if (!/Allow: \//.test(rb) || !rb.includes("Sitemap: https://www.example.it/sitemap.xml")) bad.push("robots.txt");
      if (/noindex/.test(readFileSync(join(out, "_headers"), "utf8"))) bad.push("_headers noindex");
      if (!/hero-848/.test(readdirSync(join(out, "assets", "video")).join(" "))) bad.push("video missing");
    }
    check("production build (SITE_URL + --production): canonical, 26 absolute hreflang per page, og:url, sitemap with 25 URLs, robots Allow, no noindex, media present", !prodErr && bad.length === 0, prodErr || bad.join(" ").slice(0, 300));
    let failedAsExpected = false;
    try { execFileSync("node", [join(ROOT, "tools", "build.mjs"), "--production"], { env: { ...process.env, SITE_URL: "", DIST_DIR: mkdtempSync(join(tmpdir(), "scalia-x-")) }, stdio: "pipe" }); } catch { failedAsExpected = true; }
    check("production build refuses to run without SITE_URL", failedAsExpected);
  }
  await ctx.close();
}

// ---------------------------------------------------------------- 3d. 25-language sweep (content parity, layout, scripts)
{
  const digitsOf = async (pg) => pg.$$eval(".price:not(.price--na), .pv-p", (els) => els.map((e) => e.textContent.replace(/\D/g, "")));
  const ctxM = await browser.newContext({ ...devices["iPhone 13"] });
  const ctxS = await browser.newContext({ ...devices["Galaxy S9+"] });
  const ctxD = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const pm = await ctxM.newPage(), ps = await ctxS.newPage(), pd = await ctxD.newPage();
  const errs = [];
  for (const pg of [pm, ps, pd]) { pg.on("pageerror", (e) => errs.push(e.message)); pg.on("console", (m) => m.type() === "error" && errs.push(m.text())); pg.on("response", (r) => r.status() >= 400 && errs.push(`${r.status()} ${r.url()}`)); }
  await pm.goto(`${BASE}/it/`, { waitUntil: "networkidle" });
  const refPrices = await digitsOf(pm);
  const bad = { prices: [], content: [], overflow: [], cta: [], raw: [], from: [], allergenAlert: [], ranges: [] };
  // pre-release corrections: banned price-prefix words ("minimum / at least") and unsafe alcohol wording
  const BANNED_FROM = /最低|최저|en az|legalább/;
  for (const L of LANGUAGES) {
    const errBefore = errs.length;
    await pm.goto(`${BASE}/${L.path}/`, { waitUntil: "networkidle" });
    await pm.waitForTimeout(900);
    await pm.screenshot({ path: join(SHOTS, `i18n-mobile-${L.path}-hero.png`) });
    const c = await pm.evaluate(() => ({
      items: document.querySelectorAll(".item").length, allergens: document.querySelectorAll(".allergens li").length,
      itNames: document.querySelectorAll(".allergens .it-name").length, frozen: document.querySelectorAll(".chip--frozen").length,
      missing: document.querySelectorAll(".price--na").length, alcohol: document.querySelectorAll(".item-warn").length,
      notice: !!document.querySelector(".translation-notice"), langs: document.querySelectorAll(".lang-opt").length,
      cta: document.querySelector(".hero-actions .btn--gold").getBoundingClientRect().bottom, vh: innerHeight,
      raw: /\b(undefined|NaN|\[object|ui\.[a-z]+\.|g\.[a-z_]+\b)/.test(document.body.innerText),
      overflow: document.documentElement.scrollWidth - innerWidth,
      clipped: [...document.querySelectorAll("h1, h2, h3, p, a.btn, button, .status, .eyebrow")].filter((e) => {
        if (e.closest(".sr-only, dialog:not([open]), [hidden], .catnav, .tabs, .filters, .gallery, .press, .timeline, .lightbox")) return false;
        const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && (r.right > innerWidth + 1 || r.left < -1);
      }).slice(0, 3).map((e) => `${e.tagName.toLowerCase()}.${e.className.split(" ")[0]}:${Math.round(e.getBoundingClientRect().right)}`),
    }));
    const prices = await digitsOf(pm);
    if (JSON.stringify(prices) !== JSON.stringify(refPrices)) bad.prices.push(L.code);
    const noEuro = await pm.$$eval(".price:not(.price--na), .pv-p", (els) => els.filter((e) => /\d/.test(e.textContent) && !e.textContent.includes("€")).length);
    if (noEuro) bad.prices.push(`${L.code}: ${noEuro} prices without €`);
    const isIt = L.code === "it";
    if (c.items !== 95 || c.allergens !== 14 || c.itNames !== (isIt ? 0 : 14) || c.frozen !== 12 || c.missing !== 2 || c.alcohol !== 1 || c.notice === isIt || c.langs !== 25) bad.content.push(`${L.code}:${JSON.stringify(c)}`);
    const fx = await pm.evaluate(() => {
      const smalls = [...document.querySelectorAll(".price small")];
      const al = document.querySelector(".allergen-alert"), menu = document.querySelector("#menu");
      const ar = al && al.getBoundingClientRect(), tools = document.querySelector("#menu-tools");
      return {
        from: smalls.map((s) => ({ word: s.textContent.trim(), after: s === s.parentElement.lastElementChild && s.previousSibling !== null, text: s.parentElement.textContent })),
        alert: al ? { visible: ar.height > 0 && getComputedStyle(al).visibility !== "hidden" && !al.closest("details:not([open]), [hidden]"),
          inMenu: menu.contains(al), aboveTools: al.compareDocumentPosition(tools) & Node.DOCUMENT_POSITION_FOLLOWING ? true : false,
          len: al.textContent.trim().length, link: al.querySelector('a[href="#allergens"]') !== null } : null,
        ranges: (document.body.innerText.match(/\d\s*[–—-]\s*\d/g) || []).length,
        pinaAlcFree: /无酒精|無酒精/.test([...document.querySelectorAll(".item")].filter((i) => i.textContent.includes("Batida")).map((i) => i.querySelector(".item-name").textContent).join(" ")),
      };
    });
    const wantAfter = L.fromAfter !== undefined;
    if (fx.from.length !== 1 || fx.from.some((f) => f.after !== wantAfter || BANNED_FROM.test(f.word) || !f.word)) bad.from.push(`${L.code}:${JSON.stringify(fx.from)}`);
    if (fx.pinaAlcFree) bad.from.push(`${L.code}: piña colada labelled alcohol-free`);
    if (!fx.alert || !fx.alert.visible || !fx.alert.inMenu || !fx.alert.aboveTools || fx.alert.len < 60 || !fx.alert.link) bad.allergenAlert.push(`${L.code}:${JSON.stringify(fx.alert)}`);
    if (L.dir === "rtl" && fx.ranges) bad.ranges.push(`${L.code}: ${fx.ranges} digit–digit ranges in visible text`);
    if (c.overflow > 0) bad.overflow.push(`${L.code}@390:${c.overflow}`);
    if (c.clipped.length) bad.overflow.push(`${L.code}@390 clipped ${c.clipped.join(",")}`);
    if (c.cta > c.vh) bad.cta.push(`${L.code}:${Math.round(c.cta)}/${c.vh}`);
    if (c.raw) bad.raw.push(L.code);
    await ps.goto(`${BASE}/${L.path}/`, { waitUntil: "domcontentloaded" }); await ps.waitForTimeout(400);
    const o2 = await ps.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (o2 > 0) bad.overflow.push(`${L.code}@360:${o2}`);
    await pd.goto(`${BASE}/${L.path}/`, { waitUntil: "domcontentloaded" }); await pd.waitForTimeout(400);
    const o3 = await pd.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (o3 > 0) bad.overflow.push(`${L.code}@1440:${o3}`);
    if (errs.length > errBefore) bad.raw.push(`${L.code}: ${errs.slice(errBefore).join(" | ").slice(0, 160)}`);
  }
  check("25 languages: identical prices to the Italian menu, all shown with the € symbol", bad.prices.length === 0, bad.prices.join(" ") || `${refPrices.length} prices × 25`);
  check("25 languages: 95 items, 14 allergens (+Italian names), 12 frozen, 2 missing prices, alcohol warning, translation notice, 25-language selector", bad.content.length === 0, bad.content.join(" ").slice(0, 300));
  check("25 languages: no horizontal overflow at 360, 390 and 1440 px", bad.overflow.length === 0, bad.overflow.join(" "));
  check("25 languages: 'from €X' wording on the right side of the price (after it in ja/ko/zh/tr/hu), no 'minimum/at least' wording, no 'alcohol-free' claim on the Batida de Coco cocktail", bad.from.length === 0, bad.from.join(" ").slice(0, 300));
  check("25 languages: allergen notice visible at the top of the menu (above the menu tools), with a link to the 14 allergen groups", bad.allergenAlert.length === 0, bad.allergenAlert.join(" ").slice(0, 300));
  check("Arabic (RTL): no numeric range written with a dash in visible text (hours and sizes use من … إلى/حتى)", bad.ranges.length === 0, bad.ranges.join(" "));
  check("25 languages: menu CTA visible on the first mobile screen", bad.cta.length === 0, bad.cta.join(" "));
  check("25 languages: no console errors, failed requests or raw/untranslated keys", bad.raw.length === 0, bad.raw.join(" ").slice(0, 300));
  // writing systems: screenshots of menu + selector for several scripts
  for (const path of ["ja", "zh-hans", "zh-hant", "ko", "ar", "el", "ru", "uk"]) {
    await pm.goto(`${BASE}/${path}/#m-tacos`, { waitUntil: "networkidle" }); await pm.waitForTimeout(700);
    await pm.screenshot({ path: join(SHOTS, `i18n-mobile-${path}-menu.png`) });
    await pd.goto(`${BASE}/${path}/`, { waitUntil: "networkidle" }); await pd.waitForTimeout(1200);
    await pd.screenshot({ path: join(SHOTS, `i18n-desktop-${path}-hero.png`) });
  }
  // RTL
  await pm.goto(`${BASE}/ar/`, { waitUntil: "networkidle" }); await pm.waitForTimeout(800);
  const r = await pm.evaluate(() => ({ brand: document.querySelector(".brand").getBoundingClientRect().left, vw: innerWidth,
    icon: document.querySelector(".search .ic").getBoundingClientRect().left, input: document.querySelector("#menu-q").getBoundingClientRect(), dir: getComputedStyle(document.body).direction }));
  check("RTL (ar): document direction rtl, logo on the right, search icon on the right edge of the field", r.dir === "rtl" && r.brand > r.vw / 2 && r.icon > r.input.left + r.input.width / 2, JSON.stringify({ brand: Math.round(r.brand), icon: Math.round(r.icon) }));
  // pre-release corrections: visual evidence (price prefix, Arabic ranges, allergen notice)
  const shotEl = async (pg, sel, file) => { const el = await pg.$(sel); await el.scrollIntoViewIfNeeded(); await pg.waitForTimeout(350); await el.screenshot({ path: join(SHOTS, file) }); };
  for (const path of ["ja", "ko", "zh-hans", "tr", "hu", "ar", "it"]) {
    await pm.goto(`${BASE}/${path}/#m-vini`, { waitUntil: "networkidle" }); await pm.waitForTimeout(500);
    await shotEl(pm, "#m-vini", `fix-price-from-${path}.png`);
  }
  await pm.goto(`${BASE}/ar/`, { waitUntil: "networkidle" }); await pm.waitForTimeout(500);
  await shotEl(pm, "#m-tacos .cat-intro", "fix-ar-tacos-range.png");
  await shotEl(pm, "table.hours", "fix-ar-hours.png");
  for (const path of ["it", "de", "ar", "ja"]) {
    await pm.goto(`${BASE}/${path}/#menu`, { waitUntil: "networkidle" }); await pm.waitForTimeout(700);
    await pm.screenshot({ path: join(SHOTS, `fix-allergen-alert-mobile-${path}.png`) });
  }
  await pd.goto(`${BASE}/en/#menu`, { waitUntil: "networkidle" }); await pd.waitForTimeout(900);
  await pd.screenshot({ path: join(SHOTS, "fix-allergen-alert-desktop-en.png") });
  await pm.goto(`${BASE}/it/#menu`, { waitUntil: "networkidle" }); await pm.waitForTimeout(500);
  await pm.click("[data-open-allergens]"); await pm.waitForTimeout(500);
  const opened = await pm.evaluate(() => document.querySelector("#allergens").open && document.querySelectorAll("#allergens li").length === 14);
  check("allergen notice link opens the 14-group allergen list", opened);
  await pm.screenshot({ path: join(SHOTS, "fix-allergen-list-open-it.png") });
  for (const c of [ctxM, ctxS, ctxD]) await c.close();
}

// ---------------------------------------------------------------- 3e. searchable language selector
{
  const ctx = await browser.newContext({ ...devices["iPhone 13"], locale: "it-IT" });
  const p = await ctx.newPage();
  await p.goto(`${BASE}/it/`, { waitUntil: "networkidle" });
  await p.click(".lang-btn"); await p.waitForTimeout(250);
  check("selector opens as a modal dialog and focuses the search field", (await p.isVisible("#lang-dialog[open]")) && (await p.evaluate(() => document.activeElement.id === "lang-q")));
  await p.screenshot({ path: join(SHOTS, "i18n-mobile-selector-open.png") });
  const vis = async () => p.$$eval(".lang-opt:not([hidden])", (els) => els.map((e) => e.querySelector("a").dataset.lang));
  const cases = [["nihongo", ["ja"]], ["日本", ["ja"]], ["romana", ["ro"]], ["ROMÂNĂ", ["ro"]], ["deutsch", ["de"]], ["ελλην", ["el"]], ["рус", ["ru"]],
    ["україн", ["uk"]], ["한국", ["ko"]], ["عرب", ["ar"]], ["zh-hant", ["zh-Hant"]], ["traditional", ["zh-Hant"]], ["中文", ["zh-Hans", "zh-Hant"]],
    ["norsk", ["nb"]], ["turkce", ["tr"]], ["cestina", ["cs"]], ["magyar", ["hu"]], ["hr", ["hr"]], ["japanese", ["ja"]], ["brasil", ["pt"]]];
  const fails = [];
  for (const [q, want] of cases) {
    await p.fill("#lang-q", q); await p.waitForTimeout(60);
    const got = await vis();
    if (!want.every((w) => got.includes(w)) || got.length > want.length + 1) fails.push(`${q}→${got.join(",")}`);
  }
  check("selector search: native names, English names, transliterations, codes, accent-insensitive, non-Latin scripts", fails.length === 0, fails.join(" ") || `${cases.length} queries`);
  await p.fill("#lang-q", "xyzq"); await p.waitForTimeout(60);
  check("selector: empty state for unknown query", await p.isVisible(".langdlg-empty"));
  await p.keyboard.press("Escape"); await p.waitForTimeout(200);
  check("selector: Escape closes and returns focus to the language button", !(await p.isVisible("#lang-dialog[open]")) && (await p.evaluate(() => document.activeElement.classList.contains("lang-btn"))));
  await p.click(".lang-btn"); await p.fill("#lang-q", "kor"); await p.keyboard.press("ArrowDown"); await p.keyboard.press("ArrowUp"); await p.keyboard.press("Enter");
  await p.waitForURL(/\/ko\//);
  check("selector: keyboard (type + arrows + Enter) switches language", p.url().includes("/ko/"));
  await p.goto(`${BASE}/`); await p.waitForURL(/\/ko\/$/);
  check("selector choice is remembered on the next visit (overrides browser language)", p.url().endsWith("/ko/"));
  await p.goto(`${BASE}/ko/`); await p.click(".lang-btn"); await p.waitForTimeout(200);
  await p.addScriptTag({ content: AXE });
  const ax = await p.evaluate(async () => (await axe.run(document.querySelector("#lang-dialog"), { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21aa"] } })).violations.map((v) => `${v.id}(${v.impact})`));
  check("selector dialog: axe WCAG 2.1 AA, no violations", ax.length === 0, ax.join(", "));
  await ctx.close();
}

// ---------------------------------------------------------------- 4. video, reduced motion, lightbox, keyboard
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: "it-IT" });
  const p = await ctx.newPage();
  await p.goto(`${BASE}/it/`, { waitUntil: "networkidle" }); await p.waitForTimeout(2500);
  const v = await p.evaluate(() => { const v = document.querySelector(".hero-film video"); return { src: v.currentSrc, t: v.currentTime, paused: v.paused }; });
  check("desktop hero video plays (muted, inline)", v.t > 0 && !v.paused, `${v.src.split("/").pop()} t=${v.t.toFixed(2)}s`);
  await p.click(".vid-toggle");
  check("video pause control works", await p.evaluate(() => document.querySelector(".hero-film video").paused));
  await p.click('.g-item[data-index="0"]'); await p.waitForTimeout(400);
  check("gallery lightbox opens", await p.isVisible(".lightbox[open]"));
  await p.keyboard.press("ArrowRight"); await p.waitForTimeout(200);
  check("lightbox keyboard navigation", (await p.getAttribute(".lightbox img", "src")).includes("room-bar"));
  await p.keyboard.press("Escape"); await p.waitForTimeout(200);
  check("lightbox closes with Escape and returns focus", !(await p.isVisible(".lightbox[open]")) && (await p.evaluate(() => document.activeElement.classList.contains("g-item"))));
  await p.goto(`${BASE}/it/`); await p.keyboard.press("Tab");
  check("first Tab focuses skip link", await p.evaluate(() => document.activeElement.classList.contains("skip")));
  await ctx.close();
  const rm = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
  const q = await rm.newPage(); await q.goto(`${BASE}/it/`, { waitUntil: "networkidle" }); await q.waitForTimeout(800);
  check("prefers-reduced-motion: no video is loaded (static poster)", await q.evaluate(() => document.querySelectorAll("video source").length === 0));
  await rm.close();
  const ns = await browser.newContext({ viewport: { width: 1440, height: 900 }, javaScriptEnabled: false });
  const n = await ns.newPage(); await n.goto(`${BASE}/de/`);
  check("no-JS: menu is rendered server-side", (await n.$$(".item")).length > 90);
  await n.goto(`${BASE}/`); check("no-JS root offers all 25 language links", (await n.$$("a[data-lang]")).length === 25);
  await ns.close();
}

// ---------------------------------------------------------------- 5. accessibility (axe-core)
for (const [name, opts] of [["desktop", { viewport: { width: 1440, height: 900 } }], ["mobile", { ...devices["iPhone 13"] }]]) {
  for (const scheme of ["light", "dark"]) {
    const ctx = await browser.newContext({ ...opts, colorScheme: scheme, reducedMotion: "reduce" });
    const p = await ctx.newPage();
    await p.goto(`${BASE}/en/`, { waitUntil: "networkidle" });
    await p.addScriptTag({ content: AXE });
    const r = await p.evaluate(async () => {
      const res = await axe.run(document, { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "best-practice"] } });
      return res.violations.map((v) => ({ id: v.id, impact: v.impact, nodes: v.nodes.length, help: v.help, sample: v.nodes.slice(0, 2).map((n) => n.target.join(" ")) }));
    });
    results.a11y[`${name}-${scheme}`] = r;
    const serious = r.filter((v) => v.impact === "critical" || v.impact === "serious");
    check(`axe WCAG 2.1 AA · ${name} · ${scheme}: no critical/serious violations`, serious.length === 0, r.map((v) => `${v.id}(${v.impact},${v.nodes})`).join(", ") || "0 violations");
    await ctx.close();
  }
}

for (const path of ["ar", "ja", "ru", "zh-hant"]) {
  const ctx = await browser.newContext({ ...devices["iPhone 13"], reducedMotion: "reduce" });
  const p = await ctx.newPage(); await p.goto(`${BASE}/${path}/`, { waitUntil: "networkidle" });
  await p.addScriptTag({ content: AXE });
  const r = await p.evaluate(async () => (await axe.run(document, { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"] } })).violations.map((v) => ({ id: v.id, impact: v.impact, nodes: v.nodes.length })));
  results.a11y[`mobile-${path}`] = r;
  check(`axe WCAG 2.1 AA · mobile · ${path}: no critical/serious violations`, !r.some((v) => ["critical", "serious"].includes(v.impact)), r.map((v) => `${v.id}(${v.impact},${v.nodes})`).join(", ") || "0 violations");
  await ctx.close();
}

// ---------------------------------------------------------------- 6. performance (lab, throttled)
for (const [name, opts, net, cpu, path] of [
  ["mobile-4G", { ...devices["Pixel 7"] }, { latency: 150, down: 1.6e6 / 8 * 1.5, up: 750e3 / 8 }, 4],
  ["mobile-4G-ar", { ...devices["Pixel 7"] }, { latency: 150, down: 1.6e6 / 8 * 1.5, up: 750e3 / 8 }, 4, "ar"],
  ["mobile-4G-ja", { ...devices["Pixel 7"] }, { latency: 150, down: 1.6e6 / 8 * 1.5, up: 750e3 / 8 }, 4, "ja"],
  ["desktop-cable", { viewport: { width: 1440, height: 900 } }, { latency: 28, down: 5e6 / 8, up: 1e6 / 8 }, 1],
]) {
  const ctx = await browser.newContext({ ...opts, locale: "it-IT" });
  const p = await ctx.newPage();
  const cdp = await ctx.newCDPSession(p);
  await cdp.send("Network.enable");
  await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: net.latency, downloadThroughput: net.down, uploadThroughput: net.up });
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: cpu });
  let bytes = 0, reqs = 0, byType = {};
  cdp.on("Network.loadingFinished", (e) => { bytes += e.encodedDataLength; reqs++; });
  cdp.on("Network.responseReceived", (e) => { byType[e.type] = (byType[e.type] || 0) + 1; });
  await p.addInitScript(() => {
    window.__lcp = 0; window.__cls = 0;
    new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__lcp = e.startTime; window.__lcpEl = l.getEntries().at(-1)?.element?.outerHTML?.slice(0, 120); }).observe({ type: "largest-contentful-paint", buffered: true });
    new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; }).observe({ type: "layout-shift", buffered: true });
  });
  const t0 = Date.now();
  await p.goto(`${BASE}/${path || "it"}/`, { waitUntil: "load" });
  const loadMs = Date.now() - t0;
  await p.waitForTimeout(3000);
  const m = await p.evaluate(() => ({ lcp: Math.round(window.__lcp), cls: +window.__cls.toFixed(4), lcpEl: window.__lcpEl, fcp: Math.round(performance.getEntriesByName("first-contentful-paint")[0]?.startTime || 0), dom: Math.round(performance.getEntriesByType("navigation")[0].domContentLoadedEventEnd) }));
  results.perf[name] = { ...m, loadEventMs: loadMs, initialTransferKB: Math.round(bytes / 1024), requests: reqs, byType, network: net, cpuSlowdown: cpu };
  check(`perf ${name}: LCP ${m.lcp} ms (target < 2500)`, m.lcp < 2500, `FCP ${m.fcp} ms · ${Math.round(bytes / 1024)} KB / ${reqs} req before scroll`);
  check(`perf ${name}: CLS ${m.cls} (target < 0.1)`, m.cls < 0.1);
  await ctx.close();
}

await browser.close();
if (srv) srv.close();
writeFileSync(join(ROOT, "docs", REMOTE ? "09-live-verification-results.json" : "06-validation-results.json"), JSON.stringify(results, null, 2));
const failed = results.checks.filter((c) => !c.ok).length;
console.log(`\n${results.checks.length - failed}/${results.checks.length} checks passed`);
process.exitCode = failed ? 1 : 0;
