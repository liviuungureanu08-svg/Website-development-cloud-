# Publicarea pe Netlify, ghid pentru telefon Android (fără PC)

## Cum funcționează

- **Ce se publică:** exact folderul `dist/` validat local (166/166 verificări la versiunea cu 25 de limbi), arhivat și trimis prin **Netlify API**. Netlify nu rulează niciun build, așa că ce s-a testat este exact ce ajunge online.
- **Configurație:** `dist/_headers` (CSP, HSTS, `X-Robots-Tag: noindex`, cache), `dist/_redirects` (`/de` → `/de/`, `/menu` → `/#menu`) și `dist/404.html`. Fișierele sunt în folderul publicat, deci Netlify le aplică la orice tip de deploy.
- **HTTPS:** automat. Subdomeniul `*.netlify.app` are certificat TLS, iar Netlify redirecționează `http://` → `https://`. HSTS e setat în `_headers`.
- **Rutare:** `/` alege limba (browser sau preferința salvată); fiecare din cele 25 de limbi are adresă directă (`/it/`, `/en/`, … `/zh-hans/`, `/zh-hant/`, `/ar/`, … `/hr/`); `/?lang=fr` forțează franceza. Materialele interne (pagina înainte/după, comparațiile, setul de date cu coada de revizuire) **nu** sunt publicate.
- **Siguranță:** scriptul `tools/deploy_netlify.mjs` **refuză** să publice dacă găsește în build mențiuni demonstrative (banner, „unofficial” etc.), dacă lipsește `noindex` (un build de producție indexabil cere `--allow-indexable`), dacă vreun test pică, dacă rezultatele testelor sunt mai vechi decât build-ul, sau dacă lipsește flag-ul explicit `--confirm-publish`.

De ce nu prin GitHub: repository-ul este public, iar media nu sunt commise (vezi `02`). În plus, pipeline-ul de imagini și video are nevoie de OpenCV și ffmpeg, care nu există în build-ul Netlify. Deploy-ul direct din build-ul validat e mai sigur și nu cere un PC.

## Ce se publică, exact (allowlist)

Scriptul de deploy **nu** arhivează folderul întreg. Arhivează doar fișierele care trec un allowlist strict:

| Permis | Fișiere |
|---|---|
| Pagini | `index.html` (alegerea limbii), `<limbă>/index.html` pentru cele 25 de limbi, `404.html` |
| Configurație Netlify | `_headers`, `_redirects`, `robots.txt` |
| Media site | `assets/img/*` (doar variantele referite de pagini), `assets/video/hero-*` și posterul, `assets/fonts/*.woff2` + licențele OFL |

Publicarea este **refuzată** dacă în `dist/` apare orice alt fișier, sau ceva care conține `review`, `before`, `after`, `compare`, `screenshot`, `originals` ori `menu.json`, ori fișiere `.md`, `.csv`, `.pdf`. Este refuzată și dacă un fișier media nu e folosit de nicio pagină, sau dacă arhiva diferă de manifest. Lista exactă, cu mărime și hash pentru fiecare fișier: `docs/08-public-deploy-manifest.txt` (**200 de fișiere, 21,2 MB** la versiunea cu 25 de limbi; publicarea din 27.11 avea 173 de fișiere, 16,7 MB).

Rămân **doar în pachetul privat**: `review-private/` (înainte/după), `media/compare/`, `media/screenshots*/`, `data/menu.json` (cu `reviewQueue`, textele sursă și prețurile vechi) și rapoartele din `docs/`.

## Pașii dvs. pe telefon (≈5 minute)

1. **Creați contul.** Deschideți în Chrome `https://app.netlify.com/signup` și alegeți *Sign up with GitHub* (sau e-mail). Planul gratuit (*Free*) este suficient.
2. **Creați un token de acces personal.** Deschideți direct `https://app.netlify.com/user/applications#personal-access-tokens` sau, în Netlify, atingeți avatarul (dreapta sus) → **User settings** → **Applications** → secțiunea **Personal access tokens** → **New access token**.
   - *Description*: `Scalia demo deploy`
   - *Expiration*: cea mai scurtă opțiune disponibilă (de ex. 7 zile)
   - **Generate token** → **Copy**. Tokenul apare o singură dată.
3. **Introduceți tokenul în formularul securizat.** Formularul aparține platformei Claude și este afișat pentru `api.netlify.com`. Lipiți tokenul **doar acolo, niciodată în chat**. Eu nu văd valoarea: tokenul e salvat criptat în mediul sesiunii, iar proxy-ul îl adaugă automat doar la cererile către `api.netlify.com`. Pot verifica doar că tokenul funcționează (citesc numele contului), fără să public nimic.
4. **Aprobați publicarea:** scrieți exact **„APROB PUBLICAREA”** (opțional cu numele dorit pentru site; implicit `scalia-concept-demo` → `https://scalia-concept-demo.netlify.app`).
5. **Aprobați accesul la rețea.** Când vă cer să permit domeniul site-ului (`scalia-concept-demo.netlify.app`), aprobați. Altfel nu pot verifica site-ul public.
6. **După publicare:** primiți URL-ul HTTPS și raportul de verificare (mobil și desktop). Recomandat apoi: **revocați tokenul** (User settings → Applications → Personal access tokens → Delete). Site-ul rămâne online.

## Ce fac eu după aprobare

```bash
node tools/deploy_netlify.mjs --check                                     # verifică tokenul
node tools/deploy_netlify.mjs --site scalia-concept-demo --confirm-publish # publică
BASE_URL=https://scalia-concept-demo.netlify.app node tools/validate.mjs   # verifică site-ul public
node tools/report_validation.mjs --live                                    # → docs/09-live-verification.md
```

## Administrarea ulterioară, tot de pe telefon (app.netlify.com)

- **Redenumire URL:** Site → *Site configuration* → *Change site name*.
- **Domeniu propriu** (opțional): *Domain management* → *Add a domain*.
- **Retragerea site-ului:** *Site configuration* → *Delete this site* (efect imediat).
- **Actualizare:** îmi cereți o modificare, eu reconstruiesc, revalidez și redeploiez același site (același URL).

## Notă despre confidențialitate

Netlify (SUA/UE) primește doar fișierele statice. Site-ul nu setează cookie-uri și nu folosește analytics. Netlify păstrează însă loguri tehnice de acces (IP) conform politicii sale.

## Rezultatul publicării (27.11.2026)

- **URL public:** https://scalia-concept-demo.netlify.app (HTTPS cu certificat Netlify, HSTS). Datele tehnice: `docs/08-deployment-record.json`.
- **Ce s-a urcat:** exact cele 173 de fișiere din `docs/08-public-deploy-manifest.txt` (16,7 MB). `/review/`, `/assets/menu.json` și comparațiile răspund **404**.
- **Două setări Netlify modificate, doar pentru acest site, prin API:**
  1. **Protecția vizitatorilor (`sso_login`) dezactivată.** Contul avea implicit protecție pe toate site-urile („Netlify login”), iar orice vizitator primea 401. Fără această modificare, URL-ul nu putea fi partajat. Pentru alte site-uri, verificați în Netlify → *Team settings* → *Access & security* dacă doriți să păstrați protecția implicită pe cont.
  2. **Insigna „Powered by Netlify” (`built_with_badge_enabled`) dezactivată.** Netlify injecta un script care afișa o insignă peste butonul „Chiama” și peste bara de acțiuni de pe mobil. Am folosit opțiunea oficială a site-ului.
  - Netlify adaugă în continuare un comentariu HTML invizibil în pagini („This site is hosted on Netlify…”). Nu afectează afișarea.
- **Verificare pe site-ul public:** 93/93 de teste trecute (`docs/09-live-verification.md`). Suita locală are 94; testul de allowlist rulează doar pe build-ul local.
- **Următorul pas recomandat:** revocați tokenul din Netlify (User settings → Applications → Personal access tokens). Site-ul rămâne online. Pentru actualizări viitoare veți crea un token nou, tot prin formularul securizat.

## Versiunea cu 25 de limbi (ramura `scalia-25-languages`) — PUBLICATĂ la 28.11.2026

- Site-ul live `https://scalia-concept-demo.netlify.app` rămâne **neschimbat** (versiunea cu 5 limbi) până la aprobarea explicită a noii versiuni.
- Noua versiune a fost construită și validată doar local. Allowlist-ul de deploy include acum cele 25 de căi (`/it/ … /zh-hans/ /zh-hant/ … /hr/`); `_redirects` e generat pentru toate.
- **Corecturi înainte de lansare (28.11):** traduceri, prefixul de preț, intervalele din arabă, avertismentul pentru alergeni (`docs/11`). Rebuild + validare completă: **166/166**. Manifestul public regenerat prin rulare uscată (fără rețea): 200 de fișiere, 21,2 MB.
- Comanda, doar după aprobare: `NODE_USE_ENV_PROXY=1 NETLIFY_AUTH_TOKEN=proxy-injected node tools/deploy_netlify.mjs --site scalia-concept-demo --confirm-publish` (tokenul e injectat de proxy, nu e cerut în chat). Rulare uscată fără `--confirm-publish`.

### Publicarea din 28.11.2026 (autorizată explicit de titular)

- **Deploy:** `6b0b0a86d654eee53606039c`, același site și același URL: https://scalia-concept-demo.netlify.app (`docs/08-deployment-record.json`). 200 de fișiere, 25 de limbi.
- **Cod:** ramura `scalia-25-languages`; ultima corecție a conținutului la commit `2d33410` (ro: „Taxă pentru loc la masă (coperto)”, tr: fără „ev yapımı”). Jurnal: `docs/12-final-corrections.json`.
- **Validare înainte de publicare:** 166/166 (local). **După publicare, pe URL-ul public:** 165/165 (`docs/09-live-verification.md`; testul de allowlist rulează doar local).
- **Setările Netlify ale site-ului** (protecție vizitatori și insignă dezactivate la 27.11) au rămas neatinse; headerele (`noindex`, CSP, HSTS) vin din `_headers` și sunt active pe pagini.
- **Rollback:** deploy-ul precedent cu 5 limbi, `6b09f6ad0b35e2c872d7a142` (27.11.2026), este păstrat de Netlify. Restaurare: Netlify → Deploys → alegeți deploy-ul → *Publish deploy*, sau API `POST /api/v1/sites/af23c6d5-1964-4f97-b7a2-fe9f6c6f4ce1/deploys/6b09f6ad0b35e2c872d7a142/restore`. Nu a fost necesar.

### Lansarea finală (28.11.2026): fără mențiuni demo, același site

- **Deploy final:** `6b0b192984eed1ba63fa1a40` pe https://scalia-concept-demo.netlify.app (același site, aceeași adresă; `docs/08-deployment-record.json`).
- **Cod:** ramura `scalia-25-languages`. Mențiunile „demo / neoficial / concept” au fost eliminate din cele 25 de limbi; creditul „Depth of Focus” a rămas.
- **Validare:** 172/172 pe build-ul local, **167/167 pe URL-ul public** (`docs/09-live-verification.md`; cele 5 teste rămase rulează doar local: allowlist de deploy, producție/preview).
- **Indexare:** adresa temporară rămâne `noindex` până la alegerea domeniului definitiv (`docs/13`).
- **Rollback:** deploy-ul anterior (25 de limbi, încă cu mențiuni demo) `6b0b0a86d654eee53606039c`; înaintea lui, versiunea cu 5 limbi `6b09f6ad0b35e2c872d7a142`. Ambele sunt păstrate de Netlify (*Deploys* → *Publish deploy*, sau API `POST /api/v1/sites/af23c6d5-1964-4f97-b7a2-fe9f6c6f4ce1/deploys/<id>/restore`). Nu a fost necesar.
