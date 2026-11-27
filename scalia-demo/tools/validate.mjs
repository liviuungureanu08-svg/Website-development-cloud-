#!/usr/bin/env node
// Browser validation: screenshots, language negotiation, menu UX, video behaviour,
// accessibility (axe-core), performance (LCP/CLS/bytes under throttling).
// Writes docs/06-validation-results.json + media/screenshots/*.png (private: contain restaurant media)
import { createRequire } from "node:module";
import { writeFileSync, mkdirSync, readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { start } from "./serve.mjs";

const require = createRequire(import.meta.url);
const { chromium, devices } = require("playwright");
const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const SHOTS = join(ROOT, "media", "screenshots");
mkdirSync(SHOTS, { recursive: true });
const AXE = readFileSync(join(ROOT, "node_modules", "axe-core", "axe.min.js"), "utf8");
const PORT = 8799, BASE = `http://127.0.0.1:${PORT}`;
const results = { date: new Date().toISOString(), browser: null, checks: [], perf: {}, a11y: {}, screenshots: [] };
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

const srv = await start(join(ROOT, "dist"), PORT);
const browser = await chromium.launch();
results.browser = `Chromium ${browser.version()}`;

// ---------------------------------------------------------------- 1. language negotiation
for (const [locale, expect] of [["it-IT", "it"], ["en-US", "en"], ["de-DE", "de"], ["fr-FR", "fr"], ["es-MX", "es"], ["de-AT", "de"], ["pt-BR", "en"], ["ja-JP", "en"]]) {
  const ctx = await browser.newContext({ locale });
  const p = await ctx.newPage();
  await p.goto(BASE + "/");
  await p.waitForURL(/\/(it|en|de|fr|es)\/$/);
  check(`negotiation ${locale} → /${expect}/`, p.url().endsWith(`/${expect}/`), p.url());
  await ctx.close();
}
{
  const ctx = await browser.newContext({ locale: "de-DE" });
  const p = await ctx.newPage();
  await p.goto(BASE + "/?lang=fr"); await p.waitForURL(/\/fr\/$/);
  check("direct ?lang=fr overrides browser language", p.url().endsWith("/fr/"));
  await p.goto(BASE + "/es/#menu");
  await p.click("details.lang summary"); await p.click('.lang-menu a[data-lang="en"]');
  await p.waitForURL(/\/en\//);
  check("language switch keeps #hash", p.url().endsWith("/en/#menu"), p.url());
  await p.goto(BASE + "/"); await p.waitForURL(/\/(it|en|de|fr|es)\/$/);
  check("manual choice remembered (localStorage) over browser language", p.url().endsWith("/en/"), p.url());
  for (const l of ["it", "en", "de", "fr", "es"]) {
    await p.goto(`${BASE}/${l}/`);
    check(`direct URL /${l}/ has <html lang="${l}">`, (await p.getAttribute("html", "lang")) === l);
  }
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
  for (const lang of name === "desktop-1440" || name === "mobile-iphone13" ? ["it", "en", "de"] : ["it"]) {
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
  await n.goto(`${BASE}/`); check("no-JS root offers 5 language links", (await n.$$("a[data-lang]")).length === 5);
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

// ---------------------------------------------------------------- 6. performance (lab, throttled)
for (const [name, opts, net, cpu] of [
  ["mobile-4G", { ...devices["Pixel 7"] }, { latency: 150, down: 1.6e6 / 8 * 1.5, up: 750e3 / 8 }, 4],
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
  await p.goto(`${BASE}/it/`, { waitUntil: "load" });
  const loadMs = Date.now() - t0;
  await p.waitForTimeout(3000);
  const m = await p.evaluate(() => ({ lcp: Math.round(window.__lcp), cls: +window.__cls.toFixed(4), lcpEl: window.__lcpEl, fcp: Math.round(performance.getEntriesByName("first-contentful-paint")[0]?.startTime || 0), dom: Math.round(performance.getEntriesByType("navigation")[0].domContentLoadedEventEnd) }));
  results.perf[name] = { ...m, loadEventMs: loadMs, initialTransferKB: Math.round(bytes / 1024), requests: reqs, byType, network: net, cpuSlowdown: cpu };
  check(`perf ${name}: LCP ${m.lcp} ms (target < 2500)`, m.lcp < 2500, `FCP ${m.fcp} ms · ${Math.round(bytes / 1024)} KB / ${reqs} req before scroll`);
  check(`perf ${name}: CLS ${m.cls} (target < 0.1)`, m.cls < 0.1);
  await ctx.close();
}

await browser.close();
srv.close();
writeFileSync(join(ROOT, "docs", "06-validation-results.json"), JSON.stringify(results, null, 2));
const failed = results.checks.filter((c) => !c.ok).length;
console.log(`\n${results.checks.length - failed}/${results.checks.length} checks passed`);
process.exitCode = failed ? 1 : 0;
