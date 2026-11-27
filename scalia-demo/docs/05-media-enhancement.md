# Îmbunătățirea fotografiilor și a videoclipurilor: metodă, rezultate și limite

## Fotografii (17 imagini autentice), `tools/enhance_images.py`

Toți pașii sunt **globali sau tonali**, deterministici și reproductibili. **Nu s-a folosit IA generativă și nici upscaling.** Singura intervenție geometrică este un crop declarat: la `tacos` am tăiat 10 % sus, ca să elimin badge-ul Instagram „3/4” imprimat în imagine.

| Pas | Tehnică | Parametri |
|---|---|---|
| Zgomot / artefacte JPEG | OpenCV `fastNlMeansDenoisingColored` | intensitate adaptivă după zgomotul măsurat (σ estimat 0,3–3,3 → h 2–6) |
| Balans de alb | gray-world parțial pe tonurile medii | câștig limitat la ±6 %, aplicat 35 % (păstrează lumina caldă a sălii) |
| Expunere și contrast | niveluri pe percentile (0,4 %–99,7 %) + CLAHE pe L* (LAB) | clip 1,6, amestec 45 % |
| Culoare | vibrance cu protecție pentru tonurile pielii | +16 % pe pixelii puțin saturați |
| Grading „vulcanic” | umbre ușor calde, highlight-uri ivoire, curbă S foarte fină | deplasări ≤ 1,2 % |
| Redimensionare | `INTER_AREA`, **doar în jos** | lățimi 480 / 640 / 800 / 1024 / 1170 / 1600 (până la lățimea originalului) |
| Claritate | unsharp mask adaptat scalei | σ 0,7–1,1; amount 0,28–0,48 |
| Export | AVIF (q55) + WebP (q78) + JPEG progresiv (q82) | metadate eliminate |

Rezultat: 17 imagini × 2–3 lățimi × 3 formate, în total aproximativ 14 MB pentru toate variantele. Un telefon descarcă doar varianta potrivită: de exemplu, `chef-800.avif` are aproximativ 60 KB.

**Comparații înainte/după:** `media/compare/*-before-after.jpg` (side-by-side) și pagina interactivă cu slider `review-private/index.html` (**privată**: nu face parte din site-ul public, ci doar din pachetul de revizuire).

**Evaluare onestă:** sursele sunt deja fotografii de telefon bune, cu zgomot mic (σ mediu ~1). Îmbunătățirea este **subtilă**: curăță zgomotul și artefactele JPEG, dă un contrast puțin mai bun și o culoare mai coerentă între imagini. **Nu crește rezoluția reală.** Cea mai mare imagine utilă are 2048 px. Cea mai slabă sursă folosită este `spread` (581×725), afișată doar în galerie, la dimensiune mică.

## Video, `tools/process_video.sh`

**Surse:** `Video-1.mp4` (35,3 s, chilaquiles de pui) și `Video-2.mp4` (68,8 s, tacos al pastor). Ambele au 848×478, H.264, 25 fps și ~1,6 Mbps.

**Probleme constatate în surse:**
- benzi negre (letterbox) **incluse în pixeli**: imaginea utilă e de doar 848×354 (2,39:1);
- titluri suprapuse („CHILAQUILES DI POLLO”, „TACOS AL PASTOR”), intro cu logo animat și un credit de producție la final;
- rezoluție modestă (sub 480p util).

**Prelucrare:**
1. crop exact al benzilor (`crop=848:354:0:62`, detectat cu `cropdetect`);
2. selecție manuală, cadru cu cadru, a **9 cadre fără text** (masa, tortillas pe plită, habanero, plating, chef);
3. stabilizare în 2 treceri cu vid.stab (`smoothing=8`, fără zoom). Filmarea era deja realizată profesional, deci efectul e minor;
4. denoise temporal și spațial `hqdn3d=1.2:1.2:3:3`, corecție de culoare foarte ușoară (`eq`, `colorbalance`) și `unsharp` ușor;
5. buclă de 18,2 s, fără sunet, cu fade de 0,6 s la început și la final.

| Fișier | Codec | Rezoluție | Mărime | Folosire |
|---|---|---|---|---|
| `hero-848.av1.mp4` | AV1 | 848×354 | ~0,58 MB | Chrome / Firefox / Edge moderne (prima opțiune) |
| `hero-848.webm` | VP9 | 848×354 | ~0,95 MB | fallback |
| `hero-848.mp4` | H.264 High | 848×354 | ~1,6 MB | Safari / iOS, fallback universal |
| `hero-640.mp4` | H.264 | 640×268 | ~0,7 MB | banda video pe telefon |
| `hero-poster-848.{avif,webp,jpg}` | — | 848×354 | 13–36 KB | poster și alternativa statică |

**Comportament pe site:**
- pe desktop, video-ul pornește în hero (muted, inline) peste poster, cu buton de pauză (WCAG 2.2.2);
- pe telefon, LCP-ul este fotografia autentică a chef-ului (1170 px, clară la densitate 3×), iar video-ul apare ca bandă cinematică în secțiunea „La proposta” și se încarcă **doar când ajunge în viewport**;
- cu `prefers-reduced-motion` sau Save-Data **nu se descarcă niciun video**; rămâne posterul static.

**Limite raportate:**
- **Versiunea verticală (9:16) nu e fezabilă:** cu înălțimea utilă de 354 px, un crop vertical ar avea ~200×354 px, prea puțin pentru un telefon. În locul ei: fotografie verticală reală pentru hero-ul mobil + banda video orizontală, care la 390 px lățime CSS are densitate ~2,2×, deci rămâne clară.
- Pe desktop, video-ul ocupă ~80 % din lățime (max. 1180 px), adică ~1,4× peste rezoluția sursei. Este ușor moale la inspecție atentă. **Recomandare:** o filmare nouă la 4K, pentru hero.
- **Fără upscaling IA:** nu era disponibil un model potrivit în mediu, iar brief-ul cere să nu se inventeze detalii.
- **Credit:** finalul videoclipului original atribuie filmarea studioului **Depth of Focus**. Cadrul cu creditul nu e în montaj (nu se folosesc cadre cu text), dar creditul apare ca text sub banda video și în footer.

Cadre comparative video: `media/compare/video-frame-*-before-after.jpg`.
