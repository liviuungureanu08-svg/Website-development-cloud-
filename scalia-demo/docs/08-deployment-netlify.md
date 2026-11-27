# Publicarea pe Netlify, ghid pentru telefon Android (fără PC)

## Cum funcționează

- **Ce se publică:** exact folderul `dist/` validat local (85/85 verificări), arhivat și trimis prin **Netlify API**. Netlify nu rulează niciun build, așa că ce s-a testat este exact ce ajunge online.
- **Configurație:** `dist/_headers` (CSP, HSTS, `X-Robots-Tag: noindex`, cache), `dist/_redirects` (`/de` → `/de/`, `/menu` → `/#menu`) și `dist/404.html`. Fișierele sunt în folderul publicat, deci Netlify le aplică la orice tip de deploy.
- **HTTPS:** automat. Subdomeniul `*.netlify.app` are certificat TLS, iar Netlify redirecționează `http://` → `https://`. HSTS e setat în `_headers`.
- **Rutare:** `/` alege limba (browser sau preferința salvată); `/it/`, `/en/`, `/de/`, `/fr/`, `/es/` sunt adrese directe; `/?lang=fr` forțează franceza; `/review/` este pagina înainte/după.
- **Siguranță:** scriptul `tools/deploy_netlify.mjs` **refuză** să publice dacă lipsește bannerul demo sau `noindex`, dacă vreun test pică, dacă rezultatele testelor sunt mai vechi decât build-ul, sau dacă lipsește flag-ul explicit `--confirm-publish`.

De ce nu prin GitHub: repository-ul este public, iar media nu sunt commise (vezi `02`). În plus, pipeline-ul de imagini și video are nevoie de OpenCV și ffmpeg, care nu există în build-ul Netlify. Deploy-ul direct din build-ul validat e mai sigur și nu cere un PC.

## Pașii dvs. pe telefon (≈5 minute)

1. **Creați contul.** Deschideți în Chrome `https://app.netlify.com/signup` și alegeți *Sign up with GitHub* (sau e-mail). Planul gratuit (*Free*) este suficient.
2. **Creați un token de acces personal.** Deschideți direct `https://app.netlify.com/user/applications#personal-access-tokens` sau, în Netlify, atingeți avatarul (dreapta sus) → **User settings** → **Applications** → secțiunea **Personal access tokens** → **New access token**.
   - *Description*: `Scalia demo deploy`
   - *Expiration*: cea mai scurtă opțiune disponibilă (de ex. 7 zile)
   - **Generate token** → **Copy**. Tokenul apare o singură dată.
3. **Trimiteți tokenul în siguranță.** În conversația cu mine, scrieți **„APROB PUBLICAREA”** și, opțional, numele dorit pentru site (implicit `scalia-concept-demo` → `https://scalia-concept-demo.netlify.app`). Vă voi afișa un **formular securizat** pentru `api.netlify.com`: lipiți tokenul **acolo, nu în chat**. Eu nu văd valoarea; proxy-ul sesiunii o adaugă automat la cererile către Netlify.
4. **Aprobați accesul la rețea.** Când vă cer să permit domeniul site-ului (`scalia-concept-demo.netlify.app`), aprobați. Altfel nu pot verifica site-ul public.
5. **După publicare:** primiți URL-ul HTTPS și raportul de verificare (mobil și desktop). Recomandat apoi: **revocați tokenul** (User settings → Applications → Personal access tokens → Delete). Site-ul rămâne online.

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
