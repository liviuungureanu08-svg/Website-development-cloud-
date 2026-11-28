#!/usr/bin/env node
// Turns validation JSON into the Romanian markdown report.
//   node tools/report_validation.mjs            -> docs/06-validation.md   (local build)
//   node tools/report_validation.mjs --live     -> docs/09-live-verification.md (public URL)
import { readFileSync, writeFileSync, statSync, existsSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const LIVE = process.argv.includes("--live");
const r = JSON.parse(readFileSync(join(ROOT, "docs", LIVE ? "09-live-verification-results.json" : "06-validation-results.json"), "utf8"));
const ok = r.checks.filter((c) => c.ok).length;
const m = r.perf["mobile-4G"], d = r.perf["desktop-cable"];
const clean = (s) => String(s || "").replace(/\|/g, "/").replace(/https?:\/\/127\.0\.0\.1:\d+/g, "");
const a11y = Object.entries(r.a11y).map(([k, v]) => `| ${k} | ${v.filter((x) => ["critical", "serious"].includes(x.impact)).length} | ${v.length ? v.map((x) => `${x.id} (${x.impact})`).join(", ") : "—"} |`).join("\n");
let sizes = "";
if (!LIVE && existsSync(join(ROOT, "dist", "it", "index.html"))) {
  const buf = readFileSync(join(ROOT, "dist", "it", "index.html"));
  sizes = `- HTML per limbă: ${Math.round(buf.length / 1024)} KB brut / **${Math.round(gzipSync(buf).length / 1024)} KB gzip** (CSS + JS inline, meniul complet randat static, sprite SVG). Fără framework și fără dependențe la rulare.\n`;
}
const title = LIVE ? `# Verificarea site-ului public (${r.target})` : "# Validare în browser și performanță (build local, configurație Netlify emulată)";
const md = `${title}

Rulat cu \`${LIVE ? `BASE_URL=${r.target} ` : ""}node tools/validate.mjs\` (Playwright + ${r.browser}), ${r.date.slice(0, 16).replace("T", " ")} UTC. Rezultate brute: \`${LIVE ? "09-live-verification-results.json" : "06-validation-results.json"}\`.

**Rezultat: ${ok}/${r.checks.length} verificări trecute.**

## Verificări funcționale

| Verificare | Rezultat | Detaliu |
|---|---|---|
${r.checks.map((c) => `| ${clean(c.name)} | ${c.ok ? "✅" : "❌"} | ${clean(c.detail)} |`).join("\n")}

## Accesibilitate (axe-core 4.10 · WCAG 2.0/2.1 A + AA + best practices)

| Context | Critice/serioase | Toate încălcările |
|---|---|---|
${a11y}

Implementat: skip link, landmark-uri, ierarhie de titluri, \`lang\` pe pagină și pe citatele în altă limbă, tab-uri ARIA cu săgeți, focus vizibil, lightbox în \`<dialog>\` (Escape și focus restituit), buton de pauză pentru video, \`prefers-reduced-motion\`, dark mode, ținte tactile ≥ 44 px, text alternativ descriptiv în ${LIVE ? "5" : "25 de"} limbi. Bara de acțiuni de pe mobil devine \`inert\` cât timp e ascunsă.

## Performanță (laborator, Chromium, throttling CDP)

| Profil | LCP | FCP | CLS | Transfer inițial | Cereri |
|---|---|---|---|---|---|
| Mobil Pixel 7 · ~2,4 Mbps / 150 ms RTT · CPU 4× | **${m.lcp} ms** | ${m.fcp} ms | ${m.cls} | ${m.initialTransferKB} KB | ${m.requests} |
| Desktop 1440 · 5 Mbps / 28 ms · CPU 1× | **${d.lcp} ms** | ${d.fcp} ms | ${d.cls} | ${d.initialTransferKB} KB (incl. începutul video AV1) | ${d.requests} |

${sizes}- LCP pe mobil: fotografia autentică a chef-ului (AVIF, preîncărcată cu \`imagesrcset\` și \`fetchpriority=high\`). Pe desktop: posterul video (13 KB AVIF).
- Fonturi self-hosted (woff2, \`font-display: swap\`, \`unicode-range\`), fără cereri către terți.
- Imagini AVIF → WebP → JPEG cu \`srcset\`/\`sizes\` și dimensiuni explicite (CLS ≈ 0); lazy loading în afara primului ecran.
- Video cu \`preload="none"\`: se atașează doar pe desktop, fără reduced motion și fără Save-Data. Banda de pe mobil se încarcă doar când intră în viewport.
${LIVE ? "" : "- Serverul local de test aplică aceleași fișiere `_headers` și `_redirects` ca Netlify (CSP, HSTS, X-Robots-Tag, redirecționări, pagina 404), așa că testele rulează cu antetele de producție.\n"}
## Limite

- Doar **Chromium** (Safari/iOS și Firefox nu sunt disponibile în mediu). Codul folosește API-uri standard, cu fallback: \`<dialog>\`, \`color-mix()\` (Safari ≥ 16.2), AV1 cu fallback VP9 și H.264. Recomandare: o verificare manuală pe un iPhone real.
- Sunt măsurători de laborator, nu date de teren (CrUX).
- Capturi de ecran: \`media/${LIVE ? "screenshots-live" : "screenshots"}/\` (desktop 1440 @2×, iPad gen 7, iPhone 13, Pixel 7; ${LIVE ? "hero în toate cele 5 limbi" : "hero în toate cele 25 de limbi, meniu în 8 scripturi, capturi `fix-*` pentru corecturile din 28.11"}).
`;
writeFileSync(join(ROOT, "docs", LIVE ? "09-live-verification.md" : "06-validation.md"), md);
console.log(`${LIVE ? "09" : "06"} report: ${ok}/${r.checks.length}`);
