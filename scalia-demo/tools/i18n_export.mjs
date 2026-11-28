#!/usr/bin/env node
// Exports every customer-facing translatable string as a FLAT key map with the canonical
// Italian text and the English reference: data/i18n/_source.json.
// Language packs (data/i18n/<code>.json) must provide every key listed here.
import { writeFileSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { G, CATEGORIES, NOTES, ALLERGENS, ITEMS } from "../data/menu.source.mjs";
import { UI } from "../data/i18n.mjs";
import { EXTRA_UI } from "../data/i18n-extra.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const media = JSON.parse((await import("node:fs")).readFileSync(join(ROOT, "data", "media.json"), "utf8"));

// keys whose value may legitimately equal the source (brand names, Mexican terms, numbers)
export const MAY_EQUAL = [/^g\.n_medium$/, /^g\.n_premium$/, /^g\.d_calavera$/, /^g\.tortillas$/, /^cat\.mezcal-tequila\.intro$/,
  /^cat\.(antojitos|nachos|tacos|quesadillas|burritos|enchiladas)\.name$/, /^ui\.heroEyebrow$/, /^ui\.storyTitle$/, /^ui\.timeline\.[0-4]\.0$/,
  /^g\.n_gamberi_pastor$/, /^g\.n_polpo_pastor$/, /^media\.calavera\.caption$/, /^ui\.barWhatsapp$/, /^ui\.tabBar$/, /^g\.pulled_pork$/, /^g\.n_pork$/];

export function flatten(obj, prefix, out = {}) {
  if (typeof obj === "string") { out[prefix] = obj; return out; }
  if (Array.isArray(obj)) { obj.forEach((v, i) => flatten(v, `${prefix}.${i}`, out)); return out; }
  for (const [k, v] of Object.entries(obj)) flatten(v, prefix ? `${prefix}.${k}` : k, out);
  return out;
}

export function sourceFor(lang) {
  const out = {};
  const ui = { ...UI[lang], ...EXTRA_UI[lang] };
  delete ui.hoursRows; // weekday names come from Intl; only the "closed" label is translated (EXTRA_UI.closedLabel)
  flatten(ui, "ui", out);
  for (const [k, v] of Object.entries(G)) out[`g.${k}`] = v[lang];
  for (const c of CATEGORIES) for (const f of ["name", "sub", "intro", "note", "badge"]) if (c[f]) out[`cat.${c.id}.${f}`] = c[f][lang];
  for (const [k, v] of Object.entries(NOTES)) out[`note.${k}`] = v[lang];
  ALLERGENS.forEach((a, i) => { out[`allergen.${i}`] = a[lang]; });
  for (const it of ITEMS) if (it.quip) out[`item.${it.id}.quip`] = it.quip[lang];
  for (const m of media.images) { out[`media.${m.id}.alt`] = m.alt[lang]; if (m.caption) out[`media.${m.id}.caption`] = m.caption[lang]; }
  return out;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const it = sourceFor("it"), en = sourceFor("en");
  const src = Object.fromEntries(Object.keys(it).map((k) => [k, { it: it[k], en: en[k] }]));
  mkdirSync(join(ROOT, "data", "i18n"), { recursive: true });
  writeFileSync(join(ROOT, "data", "i18n", "_source.json"), JSON.stringify(src, null, 1));
  const chars = Object.values(en).join("").length;
  console.log(`${Object.keys(src).length} keys · ${chars} EN characters`);
}
