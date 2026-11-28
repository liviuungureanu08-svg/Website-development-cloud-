#!/usr/bin/env node
// Coverage + integrity check of every language pack against data/i18n/_source.json.
// Fails (exit 1) on: missing/extra/empty keys, lost placeholders, asterisk (frozen) mismatch,
// lost numbers (prices, quantities, years), untranslated text outside the allow-list.
import { readFileSync, existsSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { MAY_EQUAL } from "./i18n_export.mjs";
import { NEW_LANGS } from "../data/languages.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const SRC = JSON.parse(readFileSync(join(ROOT, "data", "i18n", "_source.json"), "utf8"));
const keys = Object.keys(SRC);
const digits = (s) => (s.match(/\d+/g) || []).filter((d) => d !== "0").sort().join(",");
const ph = (s) => (s.match(/\{\w+\}/g) || []).sort().join(",");
const stars = (s) => (s.match(/\*/g) || []).length;

export function checkPack(code) {
  const f = join(ROOT, "data", "i18n", `${code}.json`);
  const r = { code, missing: [], extra: [], empty: [], placeholder: [], stars: [], numbers: [], sameAsEn: [], total: keys.length, ok: false, exists: existsSync(f) };
  if (!r.exists) { r.missing = keys; return r; }
  const p = JSON.parse(readFileSync(f, "utf8"));
  for (const k of keys) {
    const v = p[k];
    if (v === undefined) { r.missing.push(k); continue; }
    if (typeof v !== "string" || !v.trim()) { r.empty.push(k); continue; }
    const { it, en } = SRC[k];
    if (ph(v) !== ph(en)) r.placeholder.push(k);
    if (stars(v) !== stars(it)) r.stars.push(k);
    // every number of the Italian source must survive (prices, sizes, years, counts); the
    // language-count in metaDesc and the min-3 / 12–14 cm style values included
    const need = digits(it).split(",").filter(Boolean);
    const have = digits(v).split(",");
    if (need.some((n) => !have.includes(n))) r.numbers.push(k);
    if (v === en && en.length > 12 && !MAY_EQUAL.some((re) => re.test(k)) && /[a-z]{4,}/i.test(en)) r.sameAsEn.push(k);
  }
  r.extra = Object.keys(p).filter((k) => !SRC[k]);
  r.ok = !r.missing.length && !r.extra.length && !r.empty.length && !r.placeholder.length && !r.stars.length && !r.numbers.length && !r.sameAsEn.length;
  return r;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const only = process.argv[2];
  const res = (only ? [only] : NEW_LANGS).map(checkPack);
  for (const r of res) {
    const issues = ["missing", "extra", "empty", "placeholder", "stars", "numbers", "sameAsEn"].filter((x) => r[x].length).map((x) => `${x}:${r[x].length} [${r[x].slice(0, 6).join(" ")}]`);
    console.log(`${r.ok ? "OK  " : "FAIL"} ${r.code.padEnd(8)} ${r.total - r.missing.length}/${r.total}${issues.length ? "  " + issues.join("  ") : ""}`);
  }
  writeFileSync(join(ROOT, "data", "i18n", "_coverage.json"), JSON.stringify(res, null, 1));
  if (res.some((r) => !r.ok)) process.exitCode = 1;
}
