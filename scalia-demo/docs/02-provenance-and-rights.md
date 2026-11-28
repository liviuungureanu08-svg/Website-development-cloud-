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

## Măsuri care rămân active în versiunea publică

1. **Identificare clară ca demo independent:** banner permanent în toate cele 25 de limbi („Concept demo indipendente · non è il sito ufficiale”) și footer cu „Non è il sito ufficiale… utilizzati con il permesso del titolare. Riprese video originali: Depth of Focus.”
2. **Neindexat:** `<meta name="robots" content="noindex,nofollow,noarchive">`, antet HTTP `X-Robots-Tag` și `robots.txt` cu `Disallow: /`, ca demo-ul să nu concureze în Google cu site-ul oficial.
3. **Nicio funcție inventată:** fără rezervări online, comenzi sau plăți. Doar telefon, WhatsApp, e-mail, hărți și PDF-urile oficiale.
4. **Prețuri cu disclaimer:** „fa fede il menù del ristorante”, în toate cele 25 de limbi.
5. **Media necomisă în GitHub.** Repository-ul este public, iar permisiunea privește *site-ul demo promoțional*, nu redistribuirea fișierelor sursă. Media se publică doar pe Netlify, din build-ul validat. `tools/fetch_media.sh` reface media din sursa oficială.
6. **Fără cookie-uri, analytics sau cereri către terți** la încărcarea paginii (CSP strict: `default-src 'self'`).

## Checklist înainte de publicare (de bifat de dvs.)

- [ ] Mesajul sau e-mailul titularului cu permisiunea este salvat (cine, când, ce acoperă).
- [ ] Permisiunea acoperă explicit **modificările** (retuș, crop, remontaj video) și **traducerile**.
- [ ] Restaurantul deține drepturile asupra videoclipurilor realizate de **Depth of Focus** (sau videograful a fost de acord).
- [ ] Titularul acceptă un URL public `*.netlify.app`, neindexat și marcat „demo neoficial”.
