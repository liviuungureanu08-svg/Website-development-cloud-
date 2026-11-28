# Raport de proveniență și drepturi

> **Actualizare (noiembrie 2026):** conform mesajului transmis de utilizator, titularul Scalia Comida Mexicana **a confirmat permisiunea de a reutiliza materialele publice ale site-ului oficial pentru acest demo promoțional**. Ipotezele proiectului au fost actualizate în consecință. Confirmarea scrisă a titularului nu este arhivată în acest repository; păstrați e-mailul sau mesajul original (vezi checklist-ul de mai jos).

## Sursa media: exclusiv site-ul oficial

Fotografiile, videoclipurile, logourile și meniurile folosite provin **exclusiv** din biblioteca media publică a `scaliacomidamexicana.it` (endpointul REST public `wp-json/wp/v2/media`). Nu s-a ocolit nicio protecție. Am folosit fișierele originale încărcate, nu capturi de ecran. Inventarul complet, cu URL, dimensiuni, mărime și hash, este în `01-asset-inventory.md` și `data/asset-inventory.csv`.

## Ce acoperă permisiunea și ce trebuie confirmat explicit

| Activ folosit | Sursă | Modificări aplicate | Acoperit de permisiune? |
|---|---|---|---|
| 17 fotografii | site oficial | corecții globale de ton/culoare, denoise, redimensionare, AVIF/WebP/JPEG; **crop** de 10 % la `tacos` (badge Instagram eliminat) | ✅ materiale publice ale site-ului. ⚠️ **De confirmat explicit**: că permisiunea include și *modificările* (retuș și crop) |
| Logo (wordmark + emblemă Catrina) | site oficial | margini transparente eliminate, redimensionare | ✅ / ⚠️ idem (fără modificări grafice) |
| 2 videoclipuri | site oficial | crop letterbox, **remontaj** în 9 cadre, eliminarea titlurilor suprapuse, stabilizare, denoise, grading, fără sunet | ⚠️ **De confirmat**: (1) că restaurantul deține drepturile asupra filmării realizate de **Depth of Focus** (creditul apare la finalul videoclipului original) și (2) că remontajul este permis. **Creditul „Depth of Focus” a fost restabilit** pe site (secțiunea „La proposta” și footer) |
| Meniu (text și prețuri) | PDF-uri oficiale | transcriere, structurare, **traducere** în EN/DE/FR/ES | ⚠️ **De confirmat**: traducerile și faptul că prețurile din martie 2026 sunt curente |
| Povestea chef-ului, textul „Location” și „Proposta” | pagina principală oficială | traducere și condensare fidelă | ⚠️ idem (traducere) |

**Concluzie:** toate activele vizuale și textuale folosite fac parte din „materialele publice ale site-ului Scalia”. Rămân de confirmat **în scris** trei puncte: (a) modificările și traducerile, (b) drepturile asupra filmării Depth of Focus, (c) actualitatea prețurilor.

## Conținut de terți: tratament în versiunea publică

| Element | Deținător | Decizie pentru versiunea publică |
|---|---|---|
| Recenzii Google (citate de clienți) | autorii recenziilor | **Eliminate.** Drepturile nu sunt stabilite (autori terți). Înlocuite cu un link către pagina oficială `/recensioni/` |
| Articole de presă (La Sicilia, SiciliaReport, Living etc.) | editorii | **Doar referință textuală** (publicație, dată, titlu), cu mențiunea „speciale redazionale promozionale” unde e cazul. Nu se reproduc imagini sau texte |
| Tripadvisor Travellers' Choice 2021/2023 | Tripadvisor (marcă) | Doar text factual, exact cum apare pe site-ul oficial; fără logo sau insignă |
| Imagini care par stock (decupaje PNG, burrito de studio) | necunoscut | **Excluse.** Nu pot fi verificate ca fiind ale Scalia |
| Fotografii cu pizza | Scalia | Excluse editorial: pizza nu apare în meniul actual |
| Logo-ul agenției web (Dgitaly) | agenția | Nefolosit |
| Fonturi Fraunces și Manrope | autorii lor | **SIL OFL 1.1**, self-hosted (fără Google Fonts CDN și fără transfer de IP-uri) |

## Starea la lansarea finală (28.11.2026)

Titularul a acceptat site-ul (conform comunicării primite de la cel care a coordonat proiectul), iar mențiunile „demo / neoficial / concept” au fost eliminate din toate cele 25 de limbi. **Rămân active:**

1. **Creditul terților:** „Riprese video originali: Depth of Focus” (lângă videoclip și în footer, în toate limbile) și „© Scalia Comida Mexicana” pentru foto/video/logo/meniu.
2. **Previzualizare neindexată:** adresa temporară Netlify rămâne `noindex` (meta, `X-Robots-Tag`, `robots.txt Disallow`) până când titularul alege domeniul definitiv; versiunea de producție (`--production`) este indexabilă.
3. **Nicio funcție inventată:** fără rezervări online, comenzi sau plăți. Doar telefon, WhatsApp, e-mail, hărți și PDF-urile oficiale.
4. **Prețuri cu disclaimer:** „fa fede il menù del ristorante”, în toate cele 25 de limbi, plus avertismentele de meniu (piña colada, preț lipsă, alergeni).
5. **Media necomise în GitHub:** repository-ul este public; media se livrează în pachetul privat al proprietarului și pe site-ul găzduit. `tools/fetch_media.sh` reface media din sursa oficială (nu este necesar pentru construire; pachetul conține variantele finale).
6. **Fără cookie-uri, analytics sau cereri către terți** la încărcarea paginii (CSP strict: `default-src 'self'`).

Inventarul actual de active, licențe și credite: `docs/15-asset-provenance-and-licences.md`. Confirmările rămase: `docs/16-open-confirmations.md`.

## Checklist înainte de publicare (de bifat de dvs.)

- [ ] Mesajul sau e-mailul titularului cu permisiunea este salvat (cine, când, ce acoperă).
- [ ] Permisiunea acoperă explicit **modificările** (retuș, crop, remontaj video) și **traducerile**.
- [ ] Restaurantul deține drepturile asupra videoclipurilor realizate de **Depth of Focus** (sau videograful a fost de acord).
- [ ] Titularul a ales domeniul definitiv (până atunci adresa `*.netlify.app` rămâne neindexată).
