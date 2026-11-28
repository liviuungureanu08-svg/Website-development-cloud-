# Cum se modifică prețurile, preparatele și traducerile

Orice modificare se face în fișierele-sursă, apoi se reconstruiește site-ul (`node tools/build.mjs`, doar Node.js 18+) și se republică `dist/`. Nu se editează niciodată manual fișierele din `dist/`: ar fi suprascrise la următoarea construire.

## Unde stă fiecare lucru

| Ce | Fișier |
|---|---|
| Preparate, prețuri, glosarul IT/EN/DE/FR/ES | `data/menu.source.mjs` |
| Traducerile în celelalte 20 de limbi | `data/i18n/<cod>.json` (ro pl pt nl el sq ja zh-Hans zh-Hant ko ar tr uk ru cs hu sv da nb hr) |
| Textele site-ului (poveste, program, butoane) în IT/EN/DE/FR/ES | `data/i18n.mjs` și `data/i18n-extra.mjs` |
| Contacte, adresă, program, P.IVA, presă | `data/i18n.mjs` (`FACTS`, `PRESS`, `AWARDS`) |
| Lista limbilor, adrese, nume, alias-uri de căutare | `data/languages.mjs` |
| Fotografii și text alternativ | `data/media.json` și `media/enhanced/` |
| Aspect | `src/styles.css`, comportament `src/app.js` |

## 1. Schimbarea unui preț
În `data/menu.source.mjs`, fiecare preparat este o linie `add(categorie, id, nume, [ingrediente], PREȚ, {…})`. Schimbați numărul `PREȚ` (în euro, cu punct zecimal). Exemplu: `add("antojitos", "queso-fundido", "n_queso", [...], 10, {…})` → `12`. Actualizați și textul din `src: "…"` (transcrierea meniului tipărit) ca să rămână corect.
- Preț „de la”: opțiunea `from: true` (apare „de la/ab/from…” în fiecare limbă).
- Mai multe prețuri (de exemplu sangria pe pahar, ½ l, 1 l): lista `pv: [["n_calice", 5], …]`.
- Preț necunoscut: `null` și `priceMissing: true` (se afișează „—” și „întrebați personalul”). **Nu lăsați un preț inventat.**
Prețurile sunt aceleași în toate cele 25 de limbi (se formatează automat cu simbolul €).

## 2. Ștergerea unui preparat
Ștergeți linia `add(…)`. Dacă ingredientele din glosar nu mai sunt folosite nicăieri, pot rămâne (nu strică). Atenție: suita de teste așteaptă 95 de poziții; actualizați numărul în `tools/validate.mjs` dacă rulați testele.

## 3. Adăugarea unui preparat nou
1. Adăugați o linie `add(…)` în categoria potrivită, cu `src` = textul exact din meniul tipărit.
2. Dacă folosiți cuvinte noi (nume sau ingrediente), adăugați-le în glosarul `G` din același fișier: `cheie: t("it","en","de","fr","es")`. Folosiți cheia în linia `add`.
3. **Pentru fiecare cheie nouă adăugați traducerea și în cele 20 de fișiere `data/i18n/<cod>.json`**, sub numele `g.<cheie>`. Pregătiți lista cu `node tools/i18n_export.mjs` (actualizează `data/i18n/_source.json`, referința IT+EN). Verificarea `node tools/i18n_check.mjs` și construirea **se opresc** cu mesaj clar dacă lipsește o cheie sau dacă un număr/asterisc nu se potrivește. Așa nu poate ajunge online o pagină cu text lipsă.
4. Alergeni și diete: **nu adăugați afirmații** care nu sunt în meniul tipărit. Meniul listează cele 14 grupe de alergeni, nu pe preparat; site-ul spune exact asta și trimite la personal.
5. Produs congelat: opțiunea `f: true` (apare asteriscul și nota).

## 4. Corectarea unei traduceri
Deschideți `data/i18n/<cod>.json`, găsiți cheia (de exemplu `"g.n_pollo"`, `"ui.heroTitle.0"`, `"note.cover"`) și schimbați valoarea. Păstrați: aceleași cifre, aceleași `{…}` (dacă există), același număr de asteriscuri `*`. Salvați ca UTF-8. Apoi `node tools/build.mjs`. Pentru IT/EN/DE/FR/ES editați `data/menu.source.mjs` / `data/i18n.mjs`.
Toate cele 24 de limbi non-italiene sunt **traduceri automate, verificate doar tehnic**, nu de vorbitori nativi (vezi `docs/10` și `docs/16`). Un traducător nativ poate lucra direct în fișierul JSON al limbii sale. Jurnalul corecturilor existente: `docs/11` și `docs/12`.

## 5. Schimbarea contactelor, programului, adresei
Contactele, adresa, P.IVA și link-urile sociale sunt în `FACTS` din `data/i18n.mjs`. **Programul** (azi: 16:00–24:00, marți închis) este definit în mai multe locuri care trebuie schimbate **împreună** (de preferat de un tehnician): `FACTS.hours` și `hoursRows` din `data/i18n.mjs` (it/en/de/fr/es), `intlHours`/`HOURS_DISPLAY` din `tools/i18n_merge.mjs` (celelalte 20 de limbi, generate automat), constanta `OPEN` din `src/app.js` (starea „deschis acum”, fus orar Europe/Rome) și `openingHoursSpecification` din `tools/build.mjs` (date structurate pentru Google).

## 6. Fotografii
Fotografiile finale (AVIF/WebP/JPEG, mai multe dimensiuni) sunt în `media/enhanced/`, cu `manifest.json`. Pentru o fotografie nouă: pregătiți variantele în aceeași convenție de nume (`nume-480`, `-800`, `-1170` etc., în cele 3 formate), adăugați-o în `manifest.json` și `data/media.json` (cu text alternativ în cele 25 de limbi: cheile `media.<id>.alt` din pachetele de limbă). Verificați drepturile asupra oricărei fotografii noi (`docs/15`).

## 7. Reconstruirea
```bash
node tools/i18n_check.mjs        # verifică cele 20 de pachete
node tools/build.mjs             # preview (noindex)  ·  SITE_URL=… node tools/build.mjs --production  (domeniu definitiv)
```
Apoi încărcați `dist/` (ghid: `docs/13`). Un tehnician poate rula și `node tools/validate.mjs` (necesită `npm install` și Playwright).
