#!/usr/bin/env node
// Deploys the VALIDATED static build (dist/) to Netlify through the Netlify REST API (zip deploy).
// What you tested locally is byte-for-byte what ships: no remote build step.
//
//   node tools/deploy_netlify.mjs --check                       verify token / API access only
//   node tools/deploy_netlify.mjs --site scalia-concept-demo    dry run: shows what would be deployed
//   node tools/deploy_netlify.mjs --site scalia-concept-demo --confirm-publish   creates/reuses the site and PUBLISHES
//
// Auth: NETLIFY_AUTH_TOKEN env var (personal access token). In the Claude Code cloud session the
// token is injected by the network proxy, so a placeholder value is used here and never logged.
// Requires Node >= 22.21 with NODE_USE_ENV_PROXY=1 when running behind an HTTPS proxy.
import { execFileSync } from "node:child_process";
import { readFileSync, existsSync, statSync, writeFileSync, mkdtempSync } from "node:fs";
import { join, dirname } from "node:path";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const DIST = join(ROOT, "dist");
const API = "https://api.netlify.com/api/v1";
const args = process.argv.slice(2);
const flag = (f) => args.includes(f);
const opt = (f) => { const i = args.indexOf(f); return i > -1 ? args[i + 1] : null; };
const TOKEN = process.env.NETLIFY_AUTH_TOKEN || "injected-by-proxy";
const H = { Authorization: `Bearer ${TOKEN}`, "User-Agent": "scalia-demo-deploy/1.0" };

async function api(path, init = {}) {
  const r = await fetch(API + path, { ...init, headers: { ...H, ...(init.headers || {}) } });
  const text = await r.text();
  let body; try { body = JSON.parse(text); } catch { body = text; }
  if (!r.ok) throw new Error(`${init.method || "GET"} ${path} → ${r.status} ${typeof body === "string" ? body.slice(0, 200) : JSON.stringify(body).slice(0, 300)}`);
  return body;
}

function preflight() {
  for (const f of ["index.html", "it/index.html", "en/index.html", "de/index.html", "fr/index.html", "es/index.html", "_headers", "_redirects", "404.html", "assets/video/hero-848.mp4", "assets/img/chef-800.avif"]) {
    if (!existsSync(join(DIST, f))) throw new Error(`dist/ incomplete: missing ${f} — run npm run build (with media) first`);
  }
  const html = readFileSync(join(DIST, "it/index.html"), "utf8");
  if (!/noindex/.test(html) || !/class="ribbon"/.test(html)) throw new Error("refusing: the public demo must keep the 'unofficial demo' ribbon + noindex");
  const results = JSON.parse(readFileSync(join(ROOT, "docs", "06-validation-results.json"), "utf8"));
  const failed = results.checks.filter((c) => !c.ok);
  if (failed.length) throw new Error(`refusing: ${failed.length} validation checks failing — run npm run validate`);
  if (statSync(join(ROOT, "docs", "06-validation-results.json")).mtimeMs < statSync(join(DIST, "it/index.html")).mtimeMs - 5 * 60e3)
    throw new Error("refusing: validation results are older than the build — re-run npm run validate");
  return results.checks.length;
}

async function main() {
  if (flag("--check")) {
    const u = await api("/user");
    console.log(`token OK · Netlify account: ${u.full_name || u.slug || "(name hidden)"}`);
    return;
  }
  const name = opt("--site");
  if (!name || !/^[a-z0-9-]{3,63}$/.test(name)) throw new Error("use --site <lowercase-name> (letters, digits, dashes)");
  const nChecks = preflight();
  const tmp = mkdtempSync(join(tmpdir(), "scalia-deploy-"));
  const zip = join(tmp, "site.zip");
  execFileSync("zip", ["-qr", "-X", zip, "."], { cwd: DIST });
  const size = statSync(zip).size;
  console.log(`preflight OK (${nChecks} validation checks passing) · package ${(size / 1048576).toFixed(1)} MB · target https://${name}.netlify.app`);
  if (!flag("--confirm-publish")) { console.log("DRY RUN — nothing published. Add --confirm-publish after explicit approval."); return; }

  let site = (await api(`/sites?name=${encodeURIComponent(name)}&filter=all`)).find((s) => s.name === name);
  if (!site) { site = await api("/sites", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name }) }); console.log(`created site ${site.name}`); }
  else console.log(`reusing site ${site.name}`);
  const dep = await api(`/sites/${site.id}/deploys?title=${encodeURIComponent("Scalia concept demo · validated build")}`, { method: "POST", headers: { "Content-Type": "application/zip" }, body: readFileSync(zip) });
  let d = dep;
  for (let i = 0; i < 90 && !["ready", "error"].includes(d.state); i++) { await new Promise((r) => setTimeout(r, 4000)); d = await api(`/deploys/${dep.id}`); process.stdout.write(`\r  state: ${d.state}      `); }
  console.log("");
  if (d.state !== "ready") throw new Error(`deploy ended in state ${d.state}: ${d.error_message || ""}`);
  const out = { site: site.name, site_id: site.id, url: site.ssl_url || `https://${name}.netlify.app`, deploy_id: d.id, deploy_url: d.deploy_ssl_url, admin_url: site.admin_url, published_at: new Date().toISOString() };
  writeFileSync(join(ROOT, "docs", "08-deployment-record.json"), JSON.stringify(out, null, 2));
  console.log(`PUBLISHED ${out.url}\nadmin: ${out.admin_url}`);
}

main().catch((e) => { console.error("ERROR:", e.message.replace(TOKEN, "***")); process.exitCode = 1; });
