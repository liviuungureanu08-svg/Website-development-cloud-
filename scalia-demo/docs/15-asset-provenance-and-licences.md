# Proveniența activelor, licențe și credite

> **Acest document nu stabilește și nu transferă niciun drept.** Descrie de unde provine fiecare element și ce este (sau nu este) confirmat. Dreptul de a folosi fotografiile, filmările, logoul și textele aparține titularilor lor. Orice transfer de drepturi (inclusiv asupra codului scris pentru proiect) trebuie făcut printr-un acord scris separat, care **nu** este inclus în pachet.

## A. Cod sursă și texte scrise pentru proiect
- Codul (`src/`, `tools/`, `hosting/`), structura datelor și textele editoriale/traducerile pregătite pentru acest site sunt livrate integral în pachet. `package.json` declară `"license": "UNLICENSED"`: nu este publicat sub o licență deschisă și nu are o licență de reutilizare pentru terți.
- Nu există dependențe de rulare. Singura dependență de dezvoltare este `axe-core` 4.10.2 (MPL-2.0), folosită doar la teste și **nelivrată** pe site (lockfile inclus).
- Traducerile în 24 de limbi sunt **automate** (pregătite cu un model AI în timpul dezvoltării și verificate doar tehnic). Nu sunt certificate și nu sunt validate de vorbitori nativi sau traducători profesioniști. Pe fiecare pagină non-italiană apare o notă care spune că numele italian din meniu prevalează.

## B. Active de terți și de la titular

| Activ | Sursă | Modificări aplicate | Stare a drepturilor |
|---|---|---|---|
| 17 fotografii (în `media/enhanced/` și `dist/assets/img/`) | biblioteca media publică a `scaliacomidamexicana.it` (inventar cu URL și hash: `docs/01`, `data/asset-inventory.csv`) | corecții globale de ton/culoare, reducere de zgomot, redimensionare, conversie AVIF/WebP/JPEG; crop de 10 % la fotografia `tacos` (badge Instagram eliminat) | Permisiune de reutilizare comunicată de titular (raportată de cel care a coordonat proiectul). **Confirmarea scrisă nu este arhivată în pachet.** De confirmat explicit că acoperă și retușul/crop-ul |
| Logo: wordmark și emblema (Catrina) | site-ul oficial | doar redimensionare și tăierea marginilor transparente | idem |
| 2 videoclipuri → un montaj de 18 s, fără sunet (`assets/video/hero-*`, poster) | site-ul oficial; filmare originală **Depth of Focus** | crop letterbox, remontaj, eliminarea titlurilor, stabilizare, denoise, corecție de culoare. Rezoluție nativă 848×354, fără upscaling | **Creditul „Depth of Focus” este afișat pe site (credit lângă videoclip și în footer, în toate limbile) și trebuie păstrat.** Nu este confirmat dacă restaurantul deține drepturile asupra filmării sau dacă remontajul e permis: de confirmat cu titularul/videograful |
| Text și prețuri meniu | PDF-urile oficiale „Menù Italiano” (martie 2026; transcriere manuală) | structurare, traducere | Prețurile sunt cele din meniul italian din martie 2026; actualitatea lor trebuie confirmată de titular |
| Povestea chef-ului, textele „Location” și „Proposta” | pagina principală a site-ului oficial | traducere și condensare | idem |
| Titluri din presă (La Sicilia, SiciliaReport, Living etc.) | publicațiile | doar referință textuală (publicație, dată, titlu), cu mențiunea „speciale redazionale promozionali” unde e cazul; fără imagini sau texte reproduse | referințe factuale; de confirmat că titularul dorește să le păstreze |
| „Tripadvisor Travellers' Choice 2021 / 2023” | marca Tripadvisor | text factual, exact cum apărea pe site-ul oficial; fără logo/insignă | **neverificat independent**: de confirmat de titular că distincțiile sunt corecte și actuale (sau se scot din `AWARDS` în `data/i18n.mjs`) |
| Recenzii Google | autorii | **nu sunt reproduse**; doar link către pagina de recenzii | n/a |

Elemente **excluse** intenționat: imagini care par stock, fotografiile cu pizza (nu apar în meniul actual), logoul agenției web anterioare. Fișierele originale descărcate de pe site-ul oficial (`media/originals/`) **nu** sunt incluse în pachet; pot fi readuse cu `tools/fetch_media.sh` (necesită acces la site-ul oficial). Pachetul include doar variantele finale optimizate, suficiente pentru construire.

## C. Fonturi (incluse, găzduite local, fără Google Fonts)

| Font | Licență | Fișiere |
|---|---|---|
| Fraunces | SIL Open Font License 1.1 | `src/fonts/fraunces-*.woff2`, licența `OFL-Fraunces.txt` |
| Manrope | SIL OFL 1.1 | `manrope-*.woff2`, `OFL-Manrope.txt` |
| Noto Serif (greacă, chirilică) | SIL OFL 1.1 | `noto-serif-*.woff2`, `OFL-NotoSerif.txt` |
| Noto Naskh Arabic | SIL OFL 1.1 | `noto-naskh-arabic-*.woff2`, `OFL-NotoNaskhArabic.txt` |

Textele licențelor sunt livrate și publicate în `assets/fonts/`. Scripturile CJK folosesc fonturile sistemului (nu se livrează fișiere).

## D. Confidențialitate și servicii de terți
Site-ul nu setează cookie-uri, nu folosește analytics și nu face cereri către terți la încărcare (CSP `default-src 'self'`). Link-urile externe (WhatsApp, Instagram, Facebook, hărți, PDF-urile și pagina de recenzii de pe `scaliacomidamexicana.it`) se deschid doar la acțiunea vizitatorului.
