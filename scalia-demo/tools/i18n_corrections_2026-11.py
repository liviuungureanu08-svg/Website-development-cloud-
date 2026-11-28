#!/usr/bin/env python3
"""Pre-release correction pass for the 20 static language packs (data/i18n/<code>.json).

Run once:  python3 -I tools/i18n_corrections_2026-11.py .
Every change is an exact substring replacement that must match the current text (the script
refuses otherwise), so it cannot silently rewrite anything else. The full before/after log is
written to docs/11-translation-changes.json, and docs/11-pre-release-corrections.md explains it.

STATUS OF THESE CHANGES: automated linguistic review (prepared by an AI model during
development, checked by the integrity checker and the browser validator). NOT professional
or native-speaker validation.
"""
import json, sys, os

ROOT = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else ".")
I18N = os.path.join(ROOT, "data", "i18n")

# category codes
PRICE = "price-prefix"      # "from €X" wording / position
SAFETY = "safety"           # wording that asserted something the Italian menu does not
MEANING = "meaning"         # wrong sense of the Italian (coperto ≠ service charge, …)
NATURAL = "naturalness"     # literal calque → idiomatic menu wording, same meaning
RTL = "arabic-range"        # numeric range rewritten so it cannot be read backwards
GRAMMAR = "grammar"

C = []
def ch(lang, key, find, repl, cat, why):
    C.append({"lang": lang, "key": key, "find": find, "replace": repl, "category": cat, "reason": why})

# ---------------------------------------------------------------- 1. price prefix ("da € 20")
# Position (before/after the price) is defined per language in data/languages.mjs (fromAfter).
for key in ("ui.priceFrom", "note.from"):
    ch("ja", key, "最低", "から", PRICE, "最低 = 'minimum / the worst'; Japanese menus write '€20.00から' (price + から).")
    ch("ko", key, "최저", "부터", PRICE, "최저 = 'lowest'; Korean writes '€20.00부터' (price + 부터).")
    ch("zh-Hans", key, "最低", "起", PRICE, "最低 = 'minimum'; Chinese menus write '€20.00起'.")
    ch("zh-Hant", key, "最低", "起", PRICE, "最低 = 'minimum'; Chinese menus write '€20.00起'.")
    ch("tr", key, "en az", "ve üzeri", PRICE, "'en az' = 'at least'; '€20,00 ve üzeri' (= and above) needs no case suffix on the number.")
    ch("hu", key, "legalább", "-tól", PRICE, "'legalább' = 'at least'; Hungarian uses the suffix: '20,00 €-tól' (eurótól).")

# ---------------------------------------------------------------- 2. safety (do not assert alcohol-free)
for l, a, b in (("zh-Hans", "「无酒精」椰林飘香", "「virgin」椰林飘香"), ("zh-Hant", "「無酒精」椰林飄香", "「virgin」椰林飄香")):
    ch(l, "g.n_pina_virgin", a, b, SAFETY, "无酒精 = 'alcohol-free', but the printed recipe contains Batida de Coco (normally alcoholic). Keep the menu's own word 'virgin', like the other 23 languages.")
for l, a, b in (("zh-Hans", "「无酒精」鸡尾酒", "「virgin」鸡尾酒"), ("zh-Hant", "「無酒精」雞尾酒", "「virgin」雞尾酒")):
    ch(l, "cat.analcolici.name", a, b, SAFETY, "The category contains the piña colada with Batida de Coco: the heading must not promise 'alcohol-free'. The Italian heading is 'Cocktail \"vergini\"' (in quotes).")
for l, a in (("zh-Hans", "Batida de Coco 椰子利口酒"), ("zh-Hant", "Batida de Coco 椰子利口酒")):
    ch(l, "g.d_pina", a, "Batida de Coco", SAFETY, "The Italian recipe names only 'Batida de Coco'; '椰子利口酒' (coconut liqueur) added information the menu does not state.")

# ---------------------------------------------------------------- 3. meaning: coperto is a cover charge, not a service charge
ch("ro", "note.cover", "Taxă de serviciu (coperto)", "Taxă pentru tacâm (coperto)", MEANING, "'Taxă de serviciu' = service charge (tip); coperto is the per-seat cover charge.")
ch("ar", "note.cover", "رسم الخدمة (كوبرتو)", "رسم الجلوس (كوبرتو)", MEANING, "رسم الخدمة = service charge; coperto is a per-seat cover charge (رسم الجلوس).")
ch("ru", "note.cover", "Плата за обслуживание стола (coperto)", "Плата за сервировку (coperto)", MEANING, "'обслуживание' reads as service charge; coperto = cover charge (сервировка).")
ch("uk", "note.cover", "Плата за обслуговування столу (coperto)", "Плата за сервірування (coperto)", MEANING, "'обслуговування' reads as service charge; coperto = cover charge (сервірування).")
ch("sq", "note.cover", "Tarifë shërbimi (coperto)", "Kuvert (coperto)", MEANING, "'Tarifë shërbimi' = service charge; the cover charge is 'kuvert' in Albanian restaurants.")

# ---------------------------------------------------------------- 4. Arabic numeric range
ch("ar", "cat.tacos.intro", "بقطر 12–14 cm", "بقطر من 12 إلى 14 سم", RTL, "In RTL text '12–14' is displayed as '14–12'. 'من 12 إلى 14 سم' (from 12 to 14 cm) cannot be misread; unit in Arabic script.")

# ---------------------------------------------------------------- 5. dish names
ch("ko", "g.n_pollo", "치킨", "닭고기", NATURAL, "치킨 means fried chicken in Korean; the taco filling is chicken meat (닭고기).")
ch("ko", "g.n_alambre_pollo", "치킨 알람브레", "닭고기 알람브레", NATURAL, "Same as n_pollo: 치킨 = fried chicken.")
ch("ja", "g.n_jalapeno_ripieno", "ハラペーニョの詰め物", "詰め物をしたハラペーニョ", MEANING, "'ハラペーニョの詰め物' reads as 'the jalapeño's filling'; the dish is a stuffed jalapeño.")
ch("tr", "g.n_jalapeno_ripieno", "Dolma jalapeño", "Jalapeño dolması", NATURAL, "Turkish word order for stuffed vegetables (biber dolması).")
ch("zh-Hans", "g.n_queso", "熔岩奶酪", "融化奶酪", NATURAL, "熔岩 = 'lava' (marketing image); fonduta/queso fundido = melted cheese.")
ch("zh-Hant", "g.n_queso", "熔岩乳酪", "融化乳酪", NATURAL, "熔岩 = 'lava'; melted cheese = 融化乳酪.")
ch("zh-Hans", "g.chef_menu_desc", "熔岩奶酪", "融化奶酪", NATURAL, "Consistency with n_queso.")
ch("zh-Hant", "g.chef_menu_desc", "熔岩乳酪", "融化乳酪", NATURAL, "Consistency with n_queso.")
ch("cs", "g.n_piatto_chilli", "Talíř chilli", "Chilli na talíři", NATURAL, "'Talíř chilli' is a word-for-word calque of 'Piatto di chilli'.")
ch("hr", "g.n_tartare", "Tatarski od odabranog mesa", "Tartar od odabranog mesa", GRAMMAR, "'Tatarski' is an adjective with no noun; 'Tartar' is the dish.")
ch("tr", "g.n_tartare", "Seçkin etten tartar", "Seçme etten tartar", NATURAL, "'seçme et' (selected meat) is the usual menu wording; 'seçkin' = distinguished/elite.")
ch("ja", "g.n_dolci_casa", "自家セレクション", "ハウスセレクション", NATURAL, "自家 suggests 'home-made'; aligns with n_selezione_casa (ハウスセレクション).")
# glass of wine: the colour alone read as 'white glass / red glass'
ch("ar", "g.n_calice_vino", "كأس أبيض / أحمر", "كأس نبيذ أبيض / أحمر", MEANING, "'كأس أبيض' = 'a white glass'; the wine must be named.")
ch("sq", "g.n_calice_vino", "Gotë e bardhë / e kuqe", "Gotë verë e bardhë / e kuqe", MEANING, "'Gotë e bardhë' = 'white glass'.")
ch("ro", "g.n_calice_vino", "Pahar de alb / roșu", "Pahar de vin alb / roșu", NATURAL, "'Pahar de alb' is elliptical and unidiomatic in Romanian.")
ch("hu", "g.n_calice_vino", "Pohár fehér / vörös", "Pohár fehérbor / vörösbor", NATURAL, "Hungarian needs the compound fehérbor/vörösbor.")
ch("tr", "g.n_calice_vino", "Kadeh beyaz / kırmızı", "Kadeh beyaz / kırmızı şarap", NATURAL, "The wine is named explicitly on Turkish menus.")

# ---------------------------------------------------------------- 6. "della casa" calques (البيت / evin / kuće = 'of the home')
AR_HOUSE = "Arabic البيت = 'the home'; restaurant wording is المطعم (the restaurant)."
ch("ar", "g.n_selezione_casa", "اختيار البيت", "تشكيلة المطعم", NATURAL, AR_HOUSE)
ch("ar", "g.n_dolci_casa", "تشكيلة البيت", "تشكيلة المطعم", NATURAL, AR_HOUSE)
ch("ar", "g.n_vini_casa", "اختيار البيت (زجاجة)", "تشكيلة المطعم (زجاجة)", NATURAL, AR_HOUSE)
ch("ar", "g.n_sangria", "سانغريا البيت", "سانغريا المطعم الخاصة", NATURAL, AR_HOUSE)
ch("ar", "cat.sangria.name", "سانغريا البيت", "سانغريا المطعم الخاصة", NATURAL, AR_HOUSE)
ch("ar", "ui.metaDesc", "وسانغريا البيت", "وسانغريا المطعم الخاصة", NATURAL, AR_HOUSE)
ch("ar", "g.cheese_mix", "مزيج أجبان مختارة خاص بالبيت", "مزيج أجبان مختارة من المطعم", NATURAL, AR_HOUSE)
ch("ar", "g.rustic_sauce", "صلصة البيت الريفية", "صلصة المطعم الريفية", NATURAL, AR_HOUSE)
ch("ar", "g.house_sauce", "صلصة البيت", "صلصة المطعم الخاصة", NATURAL, AR_HOUSE)
for k in ("g.ench_chicken", "g.ench_beef", "g.ench_pork"):
    ch("ar", k, "مغمور بصلصة البيت", "مغطّى بصلصة المطعم الخاصة", NATURAL, AR_HOUSE + " 'bagnati' = topped/moistened, not 'submerged' (مغمور).")
ch("ar", "g.octopus_mex", "في صلصة البيت", "في صلصة المطعم الخاصة", NATURAL, AR_HOUSE)
ch("ar", "g.chilli_terrine", "وصلصة البيت", "وصلصة المطعم الخاصة", NATURAL, AR_HOUSE)
ch("ar", "cat.tacos.note", "وصلصة البيت الحارّة قليلًا", "وصلصة المطعم الخاصة الحارّة قليلًا", NATURAL, AR_HOUSE)
ch("ar", "cat.enchiladas.badge", "أكثر أطباق البيت حرارة", "أكثر أطباق المطعم حرارة", NATURAL, AR_HOUSE)

TR_HOUSE = "Turkish 'evin' (= of the home) is a calque of 'della casa'; menus say 'ev yapımı sos' (house sauce) / 'mekânın' (the venue's)."
ch("tr", "g.house_sauce", "evin sosu", "ev yapımı sos", NATURAL, TR_HOUSE)
ch("tr", "g.rustic_sauce", "evin rustik sosu", "ev yapımı rustik sos", NATURAL, TR_HOUSE)
for k in ("g.ench_chicken", "g.ench_beef", "g.ench_pork"):
    ch("tr", k, "üzerine evin sosu", "üzerine ev yapımı sos", NATURAL, TR_HOUSE)
ch("tr", "g.octopus_mex", "evin sosunda", "ev yapımı sosta", NATURAL, TR_HOUSE)
ch("tr", "g.chilli_terrine", "ve evin sosu", "ve ev yapımı sos", NATURAL, TR_HOUSE)
ch("tr", "g.cheese_mix", "evin seçkin peynirlerinden karışım", "mekânın seçtiği peynirlerden karışım", NATURAL, TR_HOUSE)
ch("tr", "cat.enchiladas.badge", "Evin en acı yemeği", "Menünün en acı yemeği", NATURAL, TR_HOUSE)
ch("tr", "g.n_selezione_casa", "Evin seçkisi", "Mekânın seçkisi", NATURAL, TR_HOUSE)
ch("tr", "g.n_dolci_casa", "Evin seçkisi", "Mekânın seçkisi", NATURAL, TR_HOUSE)
ch("tr", "g.n_vini_casa", "Evin seçkisi (şişe)", "Mekânın seçkisi (şişe)", NATURAL, TR_HOUSE)

HR_HOUSE = "Croatian 'umak kuće' / 'jelo kuće' is a calque; idiomatic: 'kućni umak', 'po izboru kuće', 'u ponudi'."
ch("hr", "g.house_sauce", "umak kuće", "kućni umak", NATURAL, HR_HOUSE)
ch("hr", "g.rustic_sauce", "rustikalni umak kuće", "rustikalni kućni umak", NATURAL, HR_HOUSE)
for k in ("g.ench_chicken", "g.ench_beef", "g.ench_pork"):
    ch("hr", k, "preliveni umakom kuće", "preliveni kućnim umakom", NATURAL, HR_HOUSE)
ch("hr", "g.octopus_mex", "u umaku kuće", "u kućnom umaku", NATURAL, HR_HOUSE)
ch("hr", "g.chilli_terrine", "i umakom kuće", "i kućnim umakom", NATURAL, HR_HOUSE)
ch("hr", "cat.tacos.note", "blago ljutim umakom kuće", "blago ljutim kućnim umakom", NATURAL, HR_HOUSE)
ch("hr", "cat.enchiladas.badge", "Najljuće jelo kuće", "Najljuće jelo u ponudi", NATURAL, HR_HOUSE)
ch("hr", "g.cheese_mix", "mješavina odabranih sireva kuće", "mješavina sireva po izboru kuće", NATURAL, HR_HOUSE)
ch("hr", "g.n_selezione_casa", "Izbor kuće", "Po izboru kuće", NATURAL, HR_HOUSE)
ch("hr", "g.n_dolci_casa", "Izbor kuće", "Po izboru kuće", NATURAL, HR_HOUSE)
ch("hr", "g.n_vini_casa", "Izbor kuće (boca)", "Po izboru kuće (boca)", NATURAL, HR_HOUSE)

ch("ro", "g.cheese_mix", "selecționate de casă", "selecționate de restaurant", MEANING, "'brânzeturi … de casă' reads as 'home-made cheeses'; the Italian says the cheeses are selected by the house.")
ch("pl", "g.cheese_mix", "mieszanka wybranych serów domu", "mieszanka serów wybranych przez lokal", NATURAL, "'serów domu' is a calque ('cheeses of the house/home').")
ch("ro", "cat.piatti-unici.badge", "Compuneți-vă singuri tacos", "Compuneți-vă propriii tacos", NATURAL, "Unidiomatic word order in Romanian.")

# ---------------------------------------------------------------- 7. small grammar / register
for stem_old, stem_new, l in (("привозн", "импортн", "ru"), ("привізн", "імпортн", "uk")):
    pack = json.load(open(os.path.join(I18N, f"{l}.json"), encoding="utf8"))
    for k, v in pack.items():
        if stem_old in v:
            ch(l, k, stem_old, stem_new, NATURAL, f"'{stem_old}…' is colloquial ('brought in'); menus use '{stem_new}…' (imported).")
ch("ru", "g.d_mezcal_negroni", "горький какао", "горькое какао", GRAMMAR, "какао is neuter in Russian.")
ch("uk", "g.d_mezcal_negroni", "гіркий какао", "гірке какао", GRAMMAR, "какао is neuter in Ukrainian.")
ch("zh-Hans", "note.each_min3", "至少3个起", "3个起", NATURAL, "至少 + 起 is redundant ('at least … from').")
ch("zh-Hant", "note.each_min3", "至少3個起", "3個起", NATURAL, "至少 + 起 is redundant.")

# ---------------------------------------------------------------- apply
packs, log = {}, []
for c in C:
    l = c["lang"]
    if l not in packs:
        packs[l] = json.load(open(os.path.join(I18N, f"{l}.json"), encoding="utf8"))
    v = packs[l][c["key"]]
    if c["find"] not in v:
        sys.exit(f"REFUSED: {l} {c['key']}: '{c['find']}' not found in current text: {v}")
    new = v.replace(c["find"], c["replace"])
    log.append({**{k: c[k] for k in ("lang", "key", "category")}, "before": v, "after": new, "reason": c["reason"]})
    packs[l][c["key"]] = new
for l, p in packs.items():
    with open(os.path.join(I18N, f"{l}.json"), "w", encoding="utf8") as f:
        f.write(json.dumps(p, ensure_ascii=False, indent=0))
os.makedirs(os.path.join(ROOT, "docs"), exist_ok=True)
with open(os.path.join(ROOT, "docs", "11-translation-changes.json"), "w", encoding="utf8") as f:
    json.dump({"status": "automated linguistic review (AI-prepared, integrity- and browser-validated); NOT professional or native-speaker validation",
               "date": "2026-11-28", "changes": log}, f, ensure_ascii=False, indent=1)
print(f"{len(log)} changes in {len(packs)} packs")
