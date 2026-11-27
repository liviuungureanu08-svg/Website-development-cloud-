# Setul de date verificat al meniului multilingv

**Fișiere:** `data/menu.json` (generat; acesta este setul livrat), `data/menu.source.mjs` (sursa editabilă: glosar + preparate), copiat și în `dist/assets/menu.json`.

## Surse și metodă

| Rol | Fișier oficial | Observații |
|---|---|---|
| **Primară** (prețuri, preparate) | `STAMPA-MENU-SCALIA-OK-interno.pdf` + `…-esterno.pdf` (încărcate pe 19.03.2026, legate ca „Menù Italiano”) | PDF-uri **raster**, fără text extractibil. Am transcris **manual**, din JPEG-ul integrat la rezoluție completă (2354×1587), verificând fiecare coloană în decupaje mărite |
| Secundară (terminologie) | `02-Interno-Ristorante-Inglese.pdf` + `01-Esterno-…` (legate ca „Menù Inglese”) | Ediție **mai veche**: prețuri mai mici și o listă parțial diferită. Folosită doar ca referință de traducere; prețurile ei sunt în `legacyEnglishPdfPriceEUR`, pentru revizuire |

**Conținut:** 95 de poziții în 17 categorii. Bucătărie: antojitos 5, nachos 6, tacos 12, quesadillas 7, burritos 9, enchiladas 3, piatti unici 6, menù dello chef 1, dolci 1. Bar: sangria 1 (3 prețuri), cocktail 21, „vergini” 2, mezcal & tequila 6, bere 7, vinuri 2, băuturi 5, fine pasto 1. Plus note globale (supliment, produse congelate, coperto €2,50) și cele 14 alergeni din lista oficială.

## Structura unei poziții (`items[]`)

```json
{
  "id": "tacos-al-pastor",
  "category": "tacos",
  "name": { "it": "Al pastor", "en": "Al pastor", "de": "Al pastor", "fr": "Al pastor", "es": "Al pastor" },
  "nameKeptOriginal": true,
  "description": { "it": "suino in stile Città del Messico…", "en": "Mexico City–style pork…", "de": "…", "fr": "…", "es": "…" },
  "priceEUR": 12,
  "priceVariants": null,
  "priceIsMinimum": false,
  "unit": null,
  "priceMissingOnMenu": false,
  "containsFrozenIngredient": false,
  "tags": [],
  "sourceTextIt": "AL PASTOR Suino in stile Citta' del Messico con una marinatura leggermente piccante e ananas",
  "legacyEnglishPdfPriceEUR": 11,
  "reviewNotes": [],
  "flags": []
}
```

## Reguli de integritate respectate

- **Nimic inventat:** nicio poziție, niciun preț, niciun alergen și nicio afirmație dietetică nu au fost adăugate.
- `*` = „prodotto surgelato” (produs congelat), exact ca în meniu. Pe site apare atât asteriscul, cât și eticheta „Surgelato / Frozen / Tiefgekühlt…”.
- **Alergeni:** meniul nu îi indică pe preparat. Site-ul afișează lista celor 14 alergeni și îndeamnă clientul să întrebe personalul. Afirmația de pe site-ul oficial „piatti naturalmente senza glutine” **nu** a fost preluată ca etichetă, pentru că intră în conflict cu lista de alergeni (care include glutenul) și cu tortilla de grâu. Trebuie confirmată de titular.
- **„Vegetarian”** = doar preparatele **numite** astfel în meniu (Nachos veg., Tacos/Quesadilla/Burrito vegetariana). Tooltip-ul cere confirmarea ingredientelor.
- **Prețuri lipsă** afișate transparent („—” + „preț neindicat, întrebați personalul”): *Menù dello Chef*, *Corona Michelada*.
- `tags: ["spicy"]` doar la enchiladas (meniul: „È il piatto più piccante della casa”). Iconițele de picant din meniul englez vechi nu au putut fi mapate sigur pe preparate, așa că nu au fost preluate.

## Coada de revizuire pentru titular

1. **„Polpo al pastre”**, tipărit așa → interpretat ca „Polpo al pastor”.
2. **Piña colada „vergine”** conține *Batida de Coco*, de regulă alcoolic. Pe site e afișat un avertisment.
3. **„cream”** (cuvânt englezesc în meniul italian): smântână acră, crema mexicana sau frișcă?
4. **Vinuri** „selezione della casa a partire da €20”: e preț pe sticlă? (dedus din context)
5. `carne selezionata**`: nota `**` (lista tăieturilor Angus) există doar în meniul englez vechi.
6. **Preparate prezente doar în meniul englez vechi**, neincluse: Ceviche mixto, Ensaladilla de camarón, Rice and beans, Tris of sauces, Tris of snacks, Tortilla chips, Patate al forno con speck, French fries with cheddar & bacon, Seafood fajitas, Chicken fajitas, Beef steak, Mexican octopus (versiune veche) și lista detaliată de deserturi (cheesecake, soufflé, tortilla cu Nutella etc.). Meniul IT 2026 are doar „Dolci – selezione della casa €6,50”.
7. **Meniurile de pizza** (4 PDF-uri din martie 2026) există în biblioteca media, dar nu sunt legate din pagina /menu/. Încă se servește pizza?
8. **Meniul englez de pe site-ul oficial este învechit:** 46 din 51 de poziții comparabile au acum un preț mai mare (tabelul de mai jos). Turiștii care deschid PDF-ul englez văd prețuri greșite. Demo-ul rezolvă asta prin traducerea meniului curent.

## Comparație de prețuri: meniul EN vechi vs. meniul IT 2026

| Categorie | Preparat | Meniu EN vechi € | Meniu IT 2026 € | Diferență |
|---|---|---|---|---|
| Antojitos | Queso fundido (fonduta) | 10.00 | 10.00 | 0.00 |
| Antojitos | Guacamole | 10.00 | 10.00 | 0.00 |
| Antojitos | Jalapeño ripieno | 2.00 | 3.00 | +1.00 |
| Antojitos | Tartare di carne scelta | 13.00 | 13.00 | 0.00 |
| Nachos | Veg. | 8.00 | 12.00 | +4.00 |
| Nachos | Chilli | 10.00 | 14.00 | +4.00 |
| Nachos | Pork | 11.00 | 14.00 | +3.00 |
| Nachos | Manzo | 13.00 | 16.00 | +3.00 |
| Nachos | Pollo | 10.00 | 14.00 | +4.00 |
| Nachos | Al pastor | 13.00 | 16.00 | +3.00 |
| Tacos | Vegetariano | 8.00 | 10.00 | +2.00 |
| Tacos | Pollo | 8.00 | 10.00 | +2.00 |
| Tacos | Chilli | 8.00 | 10.00 | +2.00 |
| Tacos | Salsiccia | 8.00 | 10.00 | +2.00 |
| Tacos | Suino | 8.00 | 10.00 | +2.00 |
| Tacos | Bistecca | 10.00 | 12.00 | +2.00 |
| Tacos | Campechano | 10.00 | 12.00 | +2.00 |
| Tacos | Al pastor | 11.00 | 12.00 | +1.00 |
| Tacos | Gamberi | 12.00 | 14.00 | +2.00 |
| Tacos | Polpo | 12.00 | 14.00 | +2.00 |
| Quesadillas | Sincronizada | 8.00 | 10.00 | +2.00 |
| Quesadillas | Pollo | 8.50 | 14.00 | +5.50 |
| Quesadillas | Vegetariana | 8.50 | 14.00 | +5.50 |
| Quesadillas | Patate e salsiccia | 9.50 | 14.00 | +4.50 |
| Quesadillas | Manzo e pistacchio | 12.50 | 15.00 | +2.50 |
| Quesadillas | Gamberi | 14.50 | 16.00 | +1.50 |
| Quesadillas | Polpo | 14.50 | 16.00 | +1.50 |
| Burritos | Chilli | 12.00 | 14.00 | +2.00 |
| Burritos | Pollo | 12.00 | 14.00 | +2.00 |
| Burritos | Manzo | 14.00 | 16.00 | +2.00 |
| Burritos | Pistacchio | 16.00 | 17.50 | +1.50 |
| Burritos | Mixto | 16.00 | 16.00 | 0.00 |
| Burritos | Manzo e suino | 16.00 | 16.00 | 0.00 |
| Enchiladas | Pollo | 13.50 | 15.00 | +1.50 |
| Enchiladas | Manzo | 15.00 | 16.00 | +1.00 |
| Piatti unici | Alambre suino | 15.50 | 16.00 | +0.50 |
| Piatti unici | Alambre di pollo | 15.50 | 16.00 | +0.50 |
| Piatti unici | Fajitas di manzo | 16.00 | 18.00 | +2.00 |
| Piatti unici | Tagliata di manzo | 16.00 | 20.00 | +4.00 |
| Piatti unici | Polpo alla messicana | 18.00 | 22.00 | +4.00 |
| Birre | Corona | 3.50 | 4.00 | +0.50 |
| Birre | Corona condita | 4.00 | 4.50 | +0.50 |
| Birre | Heineken 66 cl | 5.00 | 6.00 | +1.00 |
| Birre | Birre artigianali | 6.50 | 7.50 | +1.00 |
| Birre | Franziskaner 50 cl | 5.50 | 6.00 | +0.50 |
| Birre | Leffe Blonde / Ambrée / Rouge | 5.50 | 6.00 | +0.50 |
| Bevande | Acqua naturale piccola | 1.00 | 1.50 | +0.50 |
| Bevande | Acqua naturale grande | 2.00 | 2.50 | +0.50 |
| Bevande | Acqua frizzante grande | 2.00 | 2.50 | +0.50 |
| Bevande | Bevanda in vetro 33 cl | 2.00 | 3.00 | +1.00 |
| Bevande | Coca-Cola grande | 4.50 | 5.00 | +0.50 |
