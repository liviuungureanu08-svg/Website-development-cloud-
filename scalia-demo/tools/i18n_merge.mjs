// Merges the 20 additional language packs (data/i18n/<code>.json) into the canonical data
// structures used by the build. STRICT: any pack failing tools/i18n_check.mjs aborts the build,
// so no page can ship with a missing or broken translation.
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { G, CATEGORIES, NOTES, ALLERGENS, ITEMS } from "../data/menu.source.mjs";
import { UI as UI5, LANG_META as META5 } from "../data/i18n.mjs";
import { EXTRA_UI } from "../data/i18n-extra.mjs";
import { LANGUAGES, ALL_LANGS, NEW_LANGS, BY_CODE } from "../data/languages.mjs";
import { checkPack } from "./i18n_check.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
export const LANGS = ALL_LANGS;
export const PATH = Object.fromEntries(LANGUAGES.map((l) => [l.code, l.path]));
export const DIR = Object.fromEntries(LANGUAGES.map((l) => [l.code, l.dir || "ltr"]));
// "from €X": languages whose word follows the price (see data/languages.mjs) → joiner string
export const FROM_AFTER = Object.fromEntries(LANGUAGES.filter((l) => l.fromAfter !== undefined).map((l) => [l.code, l.fromAfter]));
// Latin digits everywhere (prices must match the printed menu), incl. Arabic.
export const numLocale = (lang) => (lang === "ar" ? "ar-u-nu-latn" : BY_CODE[lang].locale);

const SHORT = { "zh-Hans": "简体", "zh-Hant": "繁體" };
export const LANG_META = Object.fromEntries(LANGUAGES.map((l) => [l.code, {
  name: l.native, english: l.english, short: SHORT[l.code] || META5[l.code]?.short || l.code.toUpperCase(),
  locale: l.locale, og: l.og, dir: l.dir || "ltr", aliases: l.aliases, path: l.path,
}]));

function unflattenUI(pack) {
  const ui = {};
  for (const [k, v] of Object.entries(pack)) {
    if (!k.startsWith("ui.")) continue;
    const parts = k.slice(3).split(".");
    let o = ui;
    parts.forEach((p, i) => {
      const last = i === parts.length - 1;
      const nextIsIdx = !last && /^\d+$/.test(parts[i + 1]);
      if (last) o[p] = v;
      else o = o[p] ?? (o[p] = nextIsIdx ? [] : {});
    });
  }
  return ui;
}

const cap = (s, loc) => s.charAt(0).toLocaleUpperCase(loc) + s.slice(1);
function intlHours(lang, closedLabel) {
  const loc = numLocale(lang);
  const t = (h) => new Intl.DateTimeFormat(loc, { hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: "UTC" }).format(new Date(Date.UTC(2026, 0, 5, h, 0)));
  const open = t(16), close = t(0);
  // 2026-01-05 is a Monday
  const day = (i) => cap(new Intl.DateTimeFormat(loc, { weekday: "long", timeZone: "UTC" }).format(new Date(Date.UTC(2026, 0, 5 + i, 12))), loc);
  // Arabic (RTL): "16:00 – 00:00" is displayed reversed (00:00 – 16:00); words make the order unambiguous.
  const range = lang === "ar" ? `من ${open} حتى ${close}` : `${open} – ${close}`;
  const rows = [0, 1, 2, 3, 4, 5, 6].map((i) => [day(i), i === 1 ? closedLabel : range]);
  return { rows, open, close };
}

export const UI = {};
export const HOURS_DISPLAY = {
  it: { open: "16:00", close: "00:00" }, en: { open: "4 pm", close: "midnight" }, de: { open: "16", close: "24" },
  fr: { open: "16 h", close: "minuit" }, es: { open: "16:00", close: "00:00" },
};
export function mergeMedia(media, packs) {
  for (const l of NEW_LANGS) for (const m of media.images) {
    m.alt[l] = packs[l][`media.${m.id}.alt`];
    if (m.caption) m.caption[l] = packs[l][`media.${m.id}.caption`];
  }
  return media;
}

const PACKS = {};
for (const l of ["it", "en", "de", "fr", "es"]) UI[l] = { ...UI5[l], ...EXTRA_UI[l] };
for (const l of NEW_LANGS) {
  const r = checkPack(l);
  if (!r.ok) throw new Error(`language pack ${l} failed integrity check: ${JSON.stringify({ missing: r.missing.length, empty: r.empty, placeholder: r.placeholder, stars: r.stars, numbers: r.numbers, sameAsEn: r.sameAsEn })}`);
  const p = JSON.parse(readFileSync(join(ROOT, "data", "i18n", `${l}.json`), "utf8"));
  PACKS[l] = p;
  const ui = unflattenUI(p);
  const h = intlHours(l, ui.closedLabel);
  ui.hoursRows = h.rows;
  HOURS_DISPLAY[l] = { open: h.open, close: h.close };
  UI[l] = ui;
  for (const k of Object.keys(G)) G[k][l] = p[`g.${k}`];
  for (const c of CATEGORIES) for (const f of ["name", "sub", "intro", "note", "badge"]) if (c[f]) c[f][l] = p[`cat.${c.id}.${f}`];
  for (const k of Object.keys(NOTES)) NOTES[k][l] = p[`note.${k}`];
  ALLERGENS.forEach((a, i) => { a[l] = p[`allergen.${i}`]; });
  for (const it of ITEMS) if (it.quip) it.quip[l] = p[`item.${it.id}.quip`];
}
export { PACKS };
