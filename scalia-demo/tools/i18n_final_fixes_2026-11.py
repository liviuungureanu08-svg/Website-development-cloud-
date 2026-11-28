#!/usr/bin/env python3
"""Final owner-requested corrections (2026-11-28), exact substring replacements, logged to docs/12-final-corrections.json.
Automated linguistic review only; NOT native/professional validation."""
import json, sys, os
ROOT = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else ".")
R = [
 ("ro", "note.cover", "Taxă pentru tacâm (coperto)", "Taxă pentru loc la masă (coperto)", "Owner-requested wording; amount 2,50 € and condition (every occupied seat, even without ordering) unchanged."),
 ("tr", "ui.metaDesc", "ev yapımı sangria", "restoranın kendi sangriası", "'ev yapımı' = homemade, not stated by the Italian source ('della casa')."),
 ("tr", "g.n_sangria", "Ev yapımı sangria", "Restoranın sangriası", "Same: avoid 'homemade' claim."),
 ("tr", "cat.sangria.name", "Ev yapımı sangria", "Restoranın sangriası", "Same."),
 ("tr", "g.rustic_sauce", "ev yapımı rustik sos", "restoranın rustik sosu", "Same: restaurant's own sauce."),
 ("tr", "g.house_sauce", "ev yapımı sos", "restoranın kendi sosu", "Same."),
 ("tr", "g.ench_chicken", "üzerine ev yapımı sos", "üzerine restoranın kendi sosu", "Same."),
 ("tr", "g.ench_beef", "üzerine ev yapımı sos", "üzerine restoranın kendi sosu", "Same."),
 ("tr", "g.ench_pork", "üzerine ev yapımı sos", "üzerine restoranın kendi sosu", "Same."),
 ("tr", "g.octopus_mex", "ev yapımı sosta", "restoranın kendi sosunda", "Same."),
 ("tr", "g.chilli_terrine", "ve ev yapımı sos ile", "ve restoranın kendi sosu ile", "Same."),
 ("tr", "cat.tacos.note", "hafif acı ev sosuyla", "hafif acı restoranın kendi sosuyla", "Same ('ev sosu' = home sauce)."),
]
packs, log = {}, []
for l, k, a, b, why in R:
    p = packs.setdefault(l, json.load(open(f"{ROOT}/data/i18n/{l}.json", encoding="utf8")))
    if a not in p[k]: sys.exit(f"REFUSED {l} {k}: {a!r} not in {p[k]!r}")
    new = p[k].replace(a, b); log.append({"lang": l, "key": k, "before": p[k], "after": new, "reason": why}); p[k] = new
for l, p in packs.items():
    open(f"{ROOT}/data/i18n/{l}.json", "w", encoding="utf8").write(json.dumps(p, ensure_ascii=False, indent=0))
json.dump({"status": "automated linguistic review; NOT native/professional validation", "date": "2026-11-28", "changes": log}, open(f"{ROOT}/docs/12-final-corrections.json", "w", encoding="utf8"), ensure_ascii=False, indent=1)
print(len(log), "changes")
