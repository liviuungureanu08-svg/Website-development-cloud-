# Instrucțiuni pentru evaluarea umană

## Cum deschideți site-ul local

**Varianta A, pachetul ZIP (recomandat):**
```bash
unzip scalia-demo-package.zip && cd scalia-demo
node tools/serve.mjs dist 8080      # Node 18+; fără alte dependențe
# deschideți http://127.0.0.1:8080/
```
Pe telefon, în aceeași rețea Wi-Fi: rulați pe laptop `HOST=0.0.0.0 node tools/serve.mjs dist 8080` și deschideți pe telefon `http://<IP-laptop>:8080/`.

**Varianta B, direct din fișier:** deschideți `dist/index.html` în browser. Funcționează și cu `file://`; doar redirectarea automată a limbii folosește `…/index.html` în loc de URL-uri „curate”.

**Pagina înainte/după (privată):** `review-private/index.html` din pachetul ZIP (slider pe fiecare fotografie + cadre video). Nu este inclusă în site-ul public de pe Netlify.

## Scenarii de testat (≈15 minute)

1. **Primul contact, pe telefon.** Deschideți rădăcina `/`. Site-ul alege limba browserului dintre cele 25 (variantele regionale incluse: pt-BR → pt, zh-TW/HK → 繁體, nn → nb). Orice altă limbă duce la engleză. Limba se poate schimba din selectorul cu căutare (`🌐`).
2. **Turist german pe stradă:** schimbați limba din `🌐` în DE, căutați „Garnelen”, activați filtrul „Fisch & Meeresfrüchte”, apoi tab-ul „Bar”. Reîncărcați rădăcina: rămâne DE (preferință memorată).
3. **Comanda la masă:** în EN, sub fiecare nume tradus apare numele italian (ex. *Chicken* → POLLO), ca să-l puteți arăta ospătarului.
4. **Bara de acțiuni de jos** (Menu / Call / WhatsApp / Map). Verificați că apelul, WhatsApp-ul și harta se deschid corect.
5. **„Aperto ora”:** statusul e calculat în ora Europe/Rome. Marți apare „riposo”, iar ziua curentă e evidențiată în program.
6. **Desktop:** hero cu video autentic (buton de pauză), secțiunile Story → Location → Spice → Menu → Gallery (lightbox navigabil cu tastatura) → Press → Visit.
7. **Alergeni:** sus în meniu apare avertismentul despre cele 14 grupe de alergeni; linkul deschide lista completă (cu numele italian alături).
8. **Accesibilitate:** navigare doar cu Tab, activarea `prefers-reduced-motion` (nu se încarcă video) și dark mode-ul sistemului.

## Grilă de evaluare (1–5 pentru fiecare criteriu)

| Criteriu | Întrebarea-cheie | Ce să urmăriți | Notă |
|---|---|---|---|
| **WOW** | Te oprește din scroll în primele 3 secunde? | Titlul editorial peste filmul autentic, ritmul secțiunilor, fotografiile | ☐ |
| **PREMIUM** | Arată ca un restaurant de 40 €/persoană, nu ca un șablon? | Tipografie (Fraunces/Manrope), paleta basalt-teracotă-ivoire-aramă, spațiere, detalii (linii punctate între nume și preț, cifre tabulare) | ☐ |
| **MOBILE EXPERIENCE** | Poate un turist, cu o mână, să afle în 10 secunde ce e deschis, cât costă și cum ajunge? | Bara de acțiuni, statusul de deschidere, încărcarea rapidă (LCP ~2,1 s pe 4G simulat); pe telefon, logo-ul, titlul și butonul „Meniu” se văd fără scroll | ☐ |
| **MENU USABILITY** | Găsești un preparat în ≤ 3 atingeri? | Taburi Bucătărie/Bar, chips de categorie lipicioase, căutare fără diacritice, filtre, prețuri aliniate | ☐ |
| **MULTILINGUAL ACCURACY** | Un vorbitor nativ ar semna traducerea? | Rugați vorbitori nativi să verifice cei 16 termeni marcați, registrul de incertitudini (`10`) și corecturile automate din 28.11 (`11`) | ☐ |
| **WOULD PAY** | Ar plăti titularul pentru asta? | Valoare practică: meniu actualizat în 25 de limbi (traduceri automate, nerevizuite profesional — vezi docs/10) (cel oficial în engleză e învechit), viteză, aspect premium, fără costuri de platformă | ☐ |

## Puncte de verificat cu titularul (blocante înainte de lansare)

- [x] permisiune pentru materialele publice ale site-ului (confirmată de titular, conform utilizatorului). Rămân de confirmat explicit modificările, traducerile și drepturile asupra filmării Depth of Focus (vezi `02`);
- [ ] confirmarea prețurilor din meniul IT martie 2026 + cele 8 puncte din `03-menu-dataset.md`;
- [ ] afirmația „piatti naturalmente senza glutine / adattabili a vegani”: se publică sau nu?
- [ ] programul (site-ul oficial: zilnic 16–24, marți închis; unele platforme terțe au alt program);
- [ ] promoția de brunch („Bottomless Mimosa + Brunch Entree 30 €”): mai e activă?
- [ ] verificarea traducerilor de către vorbitori nativi: niciuna din cele 24 de limbi non-IT nu e validată profesional (prioritate: en, de, fr, es, pl, nl + terminologia alergenilor în toate);
- [ ] avertismentul despre alergeni (afișat acum sus în meniu): formularea e aprobată de titular?
- [ ] o filmare nouă la 4K pentru hero (sursa actuală are 848×354 utili).

## Observații cunoscute (nu sunt bug-uri)

- Video-ul din hero este ușor moale pe ecrane mari, din cauza limitei sursei (vezi `05`).
- Butonul „Prenota” trimite la telefon sau WhatsApp: site-ul oficial nu are sistem de rezervări, așa că nu am inventat unul.
- Recenziile Google nu mai sunt citate (drepturi ale autorilor terți); în locul lor este un link către pagina oficială de recenzii.
- După publicare, URL-ul public (`https://<nume>.netlify.app/`) înlocuiește pașii de instalare locală de mai sus: deschideți-l direct pe telefon și pe desktop.
- Versiunea de previzualizare conține intenționat `noindex` (nu apare în Google) până când se alege domeniul definitiv (`docs/13`). Nu mai există banner sau mențiuni „demo/neoficial”.
