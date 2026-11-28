# Ghid de publicare și domeniu propriu

Acest ghid presupune pachetul `SCALIA_FINAL_WEBSITE_OWNER_PACKAGE`. Site-ul este **static** (HTML, CSS, JavaScript, imagini, video, fonturi): nu are bază de date, nu cere PHP/WordPress și nu folosește API-uri plătite sau servicii de traducere la rulare.

## 1. Ce conține folderul `dist/`

Este exact ce rulează acum online: 25 de pagini de limbă (`/it/`, `/en/`, `/de/`, `/fr/`, `/es/`, `/ro/`, `/pl/`, `/pt/`, `/nl/`, `/el/`, `/sq/`, `/ja/`, `/zh-hans/`, `/zh-hant/`, `/ko/`, `/ar/`, `/tr/`, `/uk/`, `/ru/`, `/cs/`, `/hu/`, `/sv/`, `/da/`, `/nb/`, `/hr/`), pagina rădăcină `index.html` care alege limba, `404.html`, `robots.txt`, `_headers` și `_redirects` (securitate, cache, redirecționări; citite direct de Netlify și Cloudflare Pages) și folderul `assets/` (imagini, video, fonturi).

**Important: `dist/` este versiunea „de previzualizare”.** Este construită **fără adresă definitivă**, deci este marcată `noindex` (Google nu o indexează), nu are `canonical` și nici `sitemap.xml`. Așa este și pe adresa temporară Netlify. Când alegeți domeniul definitiv, faceți construcția „de producție” (secțiunea 4).

## 2. Publicare pe Netlify (cea mai simplă, fără cunoștințe tehnice)

1. Creați un cont gratuit pe <https://app.netlify.com/signup>.
2. *Add new project* → *Deploy manually* (sau „Drag and drop”).
3. Trageți **folderul `dist/`** (nu zip-ul întreg) în fereastră. După câteva secunde primiți o adresă `https://<nume>.netlify.app`.
4. *Project configuration* → *Change project name* ca să alegeți numele adresei.
5. Verificați `https://<nume>.netlify.app/` de pe telefon și de pe calculator.

Pentru actualizări: reluați pașii 2–3 cu `dist/` nou (vechea versiune rămâne în *Deploys* și poate fi republicată cu *Publish deploy*).

Alternativ, prin Git: într-un depozit **privat** (media nu trebuie puse într-un depozit public) cu conținutul pachetului, setați *Build command* `node tools/build.mjs` și *Publish directory* `dist`. Pentru producție adăugați variabila de mediu `SITE_URL` și comanda `node tools/build.mjs --production`.

## 3. Alte servicii de găzduire statică

Încărcați **conținutul** lui `dist/` în rădăcina site-ului (acolo unde trebuie să fie `index.html`). Cerințe: HTTPS și servirea fișierelor `*/index.html` pentru adrese terminate cu `/`.

| Serviciu | Ce folosiți |
|---|---|
| Cloudflare Pages | `dist/` direct; `_headers` și `_redirects` sunt citite automat |
| Apache | copiați `hosting/htaccess.example` ca `.htaccess` lângă `index.html` |
| nginx | `hosting/nginx.conf.example` + `hosting/nginx-scalia-headers.conf` |
| Vercel | `hosting/vercel.json.example` redenumit `vercel.json` |
| Amazon S3 / Firebase / GitHub Pages | încărcați `dist/`; antetele de securitate se setează din panoul serviciului (valorile sunt în `dist/_headers`) |

Șabloanele pentru Apache, nginx și Vercel **nu au putut fi testate** în mediul de dezvoltare; Netlify a fost testat pe site-ul live. Verificați după instalare: `/ro` trebuie să ducă la `/ro/`, o adresă inexistentă la `404.html`, iar `/menu` la meniu.

Fără acces la antete (hosting foarte simplu), site-ul funcționează oricum: antetele adaugă protecții și cache, nu funcționalitate. În preview rămâne totuși eticheta `noindex` din fiecare pagină.

## 4. Domeniu propriu și versiunea de producție

### 4.1 Legarea domeniului
- **Netlify:** *Domain management* → *Add a domain* → urmați instrucțiunile DNS (de obicei un `CNAME` pentru `www` spre `<nume>.netlify.app` și o înregistrare ALIAS/A pentru domeniul fără `www`). Certificatul HTTPS (Let's Encrypt) se emite automat.
- **Alt host:** puneți înregistrările DNS indicate de furnizor (A sau CNAME).
- ⚠️ **Nu schimbați DNS-ul domeniului actual `scaliacomidamexicana.it` înainte să stabiliți cu cine administrează site-ul WordPress existent și e-mailul.** Înregistrările `MX` (e-mail) trebuie păstrate. Adresele vechi (de exemplu `/menu/`, `/recensioni/`) nu sunt redirecționate automat de acest pachet.

### 4.2 Construirea versiunii de producție
Este nevoie doar de Node.js 18 sau mai nou (gratuit, <https://nodejs.org>). Nu e nevoie de `npm install` pentru construire. În folderul pachetului:

```bash
SITE_URL=https://www.exemplu.it node tools/build.mjs --production
```
(Windows PowerShell: `$env:SITE_URL="https://www.exemplu.it"; node tools/build.mjs --production`.)

Rezultatul din `dist/` are: `canonical` și `og:url` pe fiecare pagină, 25 de `hreflang` + `x-default` cu adrese absolute, `sitemap.xml` cu 25 de adrese, `robots.txt` cu `Allow`, fără `noindex`. `SITE_URL` trebuie să fie `https://domeniu` fără cale. Comanda **refuză să ruleze** fără `SITE_URL`.

Apoi:
1. Încărcați noul `dist/` pe hostul definitiv.
2. **Ștergeți din configurația hostului linia `X-Robots-Tag: noindex`** dacă ați copiat un șablon din `hosting/` (în `dist/_headers` generat pentru producție valoarea este deja `X-Robots-Tag: all`).
3. În Google Search Console adăugați domeniul și trimiteți `https://www.exemplu.it/sitemap.xml`.

Revenirea la preview: `node tools/build.mjs` (fără parametri).

## 5. Testare (opțional, pentru un tehnician)
`npm install` (doar `axe-core`; Playwright cu Chromium trebuie instalat separat), apoi `node tools/build.mjs && node tools/validate.mjs`. Suita rulează 170+ de verificări (25 de limbi, meniu, prețuri, mobil, accesibilitate, antete, redirecționări, media, absența materialelor interne).
