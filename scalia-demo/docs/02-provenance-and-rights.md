# Raport de proveniență și drepturi

## Sursă unică pentru media: site-ul oficial

Toate fotografiile, videoclipurile, logourile și meniurile folosite provin din biblioteca media **publică** a site-ului oficial `scaliacomidamexicana.it` (WordPress). Inventarul a fost obținut prin endpointul REST public `wp-json/wp/v2/media`. Nu s-a ocolit nicio protecție, nu s-a folosit nicio autentificare și nu s-a extras nimic din zone private. Fișierele sunt **originalele încărcate**, nu capturi de ecran. Lista completă, cu URL, dimensiuni, mărime și hash, se află în `01-asset-inventory.md` și `data/asset-inventory.csv`.

Surse secundare pentru fapte, doar text (fără imagini preluate): rezultatele de căutare pentru TheFork, Tripadvisor și italia.it au fost consultate numai ca să identific discrepanțele de program. **Pe site s-au afișat doar datele din site-ul oficial.**

## Status juridic

| Element | Deținător probabil | Status | Ce am făcut |
|---|---|---|---|
| Fotografii, video, logo, meniuri PDF | Scalia Comida Mexicana / fotografii și agenția sa | **Fără licență confirmată** — accesibil public ≠ permisiune de reutilizare | Folosite **doar într-un demo privat**; **necomise** în repository-ul GitHub (care este **public**) |
| Videoclipurile (credit de producție în ultimul cadru din Video-2) | Producătorul video creditat în clip + restaurantul | Fără licență confirmată | Cadrul cu creditul nu e în montaj (nu se folosesc cadre cu text). Creditul trebuie **restabilit** în pagină dacă demo-ul devine public |
| Articole de presă (La Sicilia, SiciliaReport, Living etc.) | Editorii respectivi | Copyright terți | **Nu** au fost reproduse imaginile; doar titlu, publicație și dată, ca text, cu mențiunea „speciale redazionale promozionale” unde e cazul |
| Insigne Tripadvisor Travellers' Choice 2021/2023 | Tripadvisor (marcă) | Marcă terță | Menționate doar ca text, exact cum apar pe site-ul oficial |
| Recenzii Google (3 citate) | Autorii recenziilor | Publice pe Google, afișate pe site-ul oficial (widget Trustindex) | Citate scurte, nemodificate, cu prenume și inițială; **nu s-a inventat nicio recenzie** |
| Fonturi Fraunces și Manrope | Undercase Type / Mikhail Sharanda | **SIL Open Font License 1.1** | Self-hosted (nu Google Fonts CDN, deci fără transfer de IP către terți — relevant pentru GDPR) |
| Cod, design, traduceri | Autorul demo-ului | — | Commis în repo |

## Măsuri de protecție aplicate

1. **Repository public → fără media.** `.gitignore` exclude `media/`, `dist/`, `node_modules/` și pachetul ZIP. În git sunt doar cod, date (meniu, glosar), documentație și scriptul `tools/fetch_media.sh`, care re-descarcă originalele de la sursa oficială.
2. **Pachetul complet** (cu media și site-ul construit) este livrat **privat**, ca arhivă ZIP, nu publicat.
3. **Fără indexare:** fiecare pagină are `<meta name="robots" content="noindex, nofollow, noarchive">`, iar `robots.txt` are `Disallow: /`.
4. **Banner permanent** „Concept demo non ufficiale” în 5 limbi, plus disclaimer în footer: *nu este site-ul oficial; media © Scalia Comida Mexicana, folosite doar pentru previzualizare*.
5. **Nicio funcție inventată:** fără rezervări online, comenzi sau plăți. Butoanele duc doar la canalele verificate: telefon, WhatsApp `wa.me/393466571084`, e-mail, Instagram, Facebook, Google/Apple Maps (după adresă) și PDF-urile oficiale.
6. **Nicio imagine generată de IA și niciun upscaling.** Toate imaginile sunt fotografii autentice, cu corecții globale (vezi `05-media-enhancement.md`).
7. **Imaginile care par stock** (decupaje PNG cu tacos, nachos, sangria, guacamole, michelada, burrito în studio) au fost **excluse**, pentru că nu pot fi verificate ca fotografii autentice Scalia.

## Înainte de orice publicare, e nevoie de:

- acordul scris al titularului pentru folosirea fotografiilor, a videoclipurilor și a logoului (și, eventual, al fotografului sau al casei de producție video);
- confirmarea titularului pentru preț, program și meniu (vezi coada de revizuire din `03-menu-dataset.md` și `04-translation-coverage.md`);
- o politică de confidențialitate (site-ul oficial are una; demo-ul nu colectează date, nu are cookie-uri și nu folosește analytics);
- eliminarea flag-ului demo: `SITE_URL=https://… node tools/build.mjs --production`.
