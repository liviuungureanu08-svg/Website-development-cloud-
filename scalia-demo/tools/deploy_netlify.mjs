#!/usr/bin/env node
// Deploys the VALIDATED static build (dist/) to Netlify through the Netlify REST API (zip deploy).
// What you tested locally is byte-for-byte what ships: no remote build step.
//
//   node tools/deploy_netlify.mjs --check                       verify token / API access only
//   node tools/deploy_netlify.mjs --site scalia-concept-demo    dry run: shows what would be deployed
//        [--list] prints every public file · [--save-zip <path>] keeps a copy of the exact public zip
//   node tools/deploy_netlify.mjs --site scalia-concept-demo --confirm-publish   creates/reuses the site and PUBLISHES
//
// Auth: NETLIFY_AUTH_TOKEN env var (personal access token). In the Claude Code cloud session the
// token is injected by the network proxy, so a placeholder value is used here and never logged.
// Requires Node >= 22.21 with NODE_USE_ENV_PROXY=1 when running behind an HTTPS proxy.
import { execFileSync } from "node:child_process";
import { readFileSync, existsSync, statSync, writeFileSync, mkdtempSync, readdirSync, copyFileSync } from "node:fs";
import { createHash } from "node:crypto";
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

// ---- PUBLIC FILE ALLOWLIST: only customer-facing website files may ever be uploaded.
const LANG_PATHS = ["it", "en", "de", "fr", "es", "ro", "pl", "pt", "nl", "el", "sq", "ja", "zh-hans", "zh-hant", "ko", "ar", "tr", "uk", "ru", "cs", "hu", "sv", "da", "nb", "hr"];
const ALLOW = [
  /^index\.html$/, new RegExp(`^(${LANG_PATHS.join("|")})\\/index\\.html$`), /^404\.html$/, /^_headers$/, /^_redirects$/, /^robots\.txt$/,
  /^assets\/img\/[a-z0-9-]+-\d+\.(avif|webp|jpg|png)$/,
  /^assets\/video\/hero-(848|640)(\.av1)?\.(mp4|webm)$/, /^assets\/video\/hero-poster-848\.(avif|webp|jpg)$/,
  /^assets\/fonts\/[a-z0-9-]+\.woff2$/, /^assets\/fonts\/OFL-[A-Za-z]+\.txt$/,
];
const DENY = /(review|before|after|compare|screenshot|originals|menu\.json|\.md$|\.csv$|\.pdf$|\.log$|\.zip$|\.mjs$|\.py$|\.sh$)/i;

function walk(dir, base = "") {
  return readdirSync(join(dir, base), { withFileTypes: true }).flatMap((e) => {
    const rel = base ? `${base}/${e.name}` : e.name;
    return e.isDirectory() ? walk(dir, rel) : [rel];
  });
}

export function publicManifest() {
  const files = walk(DIST).sort();
  const denied = files.filter((f) => DENY.test(f));
  const unexpected = files.filter((f) => !ALLOW.some((re) => re.test(f)));
  if (denied.length || unexpected.length) throw new Error(`refusing: non-public files in dist/: ${[...new Set([...denied, ...unexpected])].join(", ")}`);
  // every image/video/font must be referenced by a page (no orphaned or stray media)
  const pages = ["index.html", "404.html", ...LANG_PATHS.map((l) => `${l}/index.html`)].map((f) => readFileSync(join(DIST, f), "utf8")).join("\n");
  const orphans = files.filter((f) => f.startsWith("assets/") && !f.endsWith(".txt") && !pages.includes(f.replace(/^assets\//, "assets/").split("/").pop()));
  if (orphans.length) throw new Error(`refusing: assets not referenced by any page: ${orphans.join(", ")}`);
  return files.map((f) => { const b = readFileSync(join(DIST, f)); return { path: f, bytes: b.length, sha256: createHash("sha256").update(b).digest("hex").slice(0, 16) }; });
}

function preflight() {
  for (const f of ["index.html", ...LANG_PATHS.map((l) => `${l}/index.html`), "_headers", "_redirects", "404.html", "assets/video/hero-848.mp4", "assets/img/chef-800.avif"]) {
    if (!existsSync(join(DIST, f))) throw new Error(`dist/ incomplete: missing ${f} — run npm run build (with media) first`);
  }
  const html = readFileSync(join(DIST, "it/index.html"), "utf8");
  if (/class="ribbon"|concept demo|unofficial|non ufficiale/i.test(html)) throw new Error("refusing: demonstration-only messaging is still present in the build");
  // The temporary Netlify address must stay unindexed. An indexable PRODUCTION build is only allowed with an explicit flag
  // (use it only when the owner's permanent domain is the site being published).
  if (!/noindex/.test(html) && !flag("--allow-indexable")) throw new Error("refusing: this is an indexable production build; publish it only on the owner's permanent domain (--allow-indexable) or rebuild a preview (node tools/build.mjs)");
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
  const manifest = publicManifest();
  const tmp = mkdtempSync(join(tmpdir(), "scalia-deploy-"));
  const zip = join(tmp, "site.zip");
  // zip ONLY the allowlisted files, by explicit path (never the whole folder)
  writeFileSync(join(tmp, "files.txt"), manifest.map((m) => m.path).join("\n") + "\n");
  execFileSync("zip", ["-q", "-X", zip, "-@"], { cwd: DIST, input: readFileSync(join(tmp, "files.txt")) });
  const inZip = execFileSync("unzip", ["-Z1", zip]).toString().trim().split("\n").sort();
  if (JSON.stringify(inZip) !== JSON.stringify(manifest.map((m) => m.path))) throw new Error("refusing: zip content differs from the public manifest");
  const size = statSync(zip).size;
  const total = manifest.reduce((a, m) => a + m.bytes, 0);
  writeFileSync(join(ROOT, "docs", "08-public-deploy-manifest.txt"),
    `# Public Netlify deployment manifest — the ONLY files uploaded (${manifest.length} files, ${(total / 1048576).toFixed(1)} MB)\n# generated ${new Date().toISOString()} by tools/deploy_netlify.mjs · path  bytes  sha256[0:16]\n` +
    manifest.map((m) => `${m.path}\t${m.bytes}\t${m.sha256}`).join("\n") + "\n");
  const byDir = manifest.reduce((a, m) => { const k = m.path.includes("/") ? m.path.split("/").slice(0, 2).join("/") : "(root)"; a[k] = (a[k] || 0) + 1; return a; }, {});
  console.log(`public manifest: ${manifest.length} files · ${JSON.stringify(byDir)}`);
  console.log(`preflight OK (${nChecks} validation checks passing) · zip ${(size / 1048576).toFixed(1)} MB · target https://${name}.netlify.app`);
  if (flag("--list")) { console.log(manifest.map((m) => "  " + m.path).join("\n")); }
  if (opt("--save-zip")) { copyFileSync(zip, opt("--save-zip")); console.log(`public zip saved: ${opt("--save-zip")}`); }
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

if (import.meta.url === `file://${process.argv[1]}`) main().catch((e) => { console.error("ERROR:", e.message.replace(TOKEN, "***")); process.exitCode = 1; });
