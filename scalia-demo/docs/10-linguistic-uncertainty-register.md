# Registru de incertitudini lingvistice — 25 de limbi

**Statut: toate cele 20 de limbi noi (și EN/DE/FR/ES din fazele anterioare) sunt traduceri pregătite automat în etapa de dezvoltare, verificate doar automat (integritate: chei, placeholdere, cifre, asteriscuri, prețuri). NICIUNA nu este verificată profesional sau de un vorbitor nativ.** Italiana (meniul tipărit) este sursa canonică. Pe fiecare pagină non-IT apare o notă vizibilă în acest sens, numele italian al fiecărui preparat rămâne sub numele tradus, iar numele italian al fiecărui alergen e afișat lângă traducere.

**Corecturi 28.11.2026:** 101 modificări în 14 pachete, prin revizie lingvistică **automată** (nu nativă). Lista completă și motivele se află în `docs/11-pre-release-corrections.md` / `docs/11-translation-changes.json`. Statutul de mai sus rămâne valabil: nicio limbă nu este validată de un vorbitor nativ.

Nu se folosește niciun serviciu de traducere AI sau API plătit la rulare — textele sunt JSON static în `data/i18n/<cod>.json`.

## A. Incertitudini de conținut (moștenite din meniul sursă, valabile în toate limbile)

| # | Element | Incertitudine | Tratament |
|---|---|---|---|
| A1 | Piña colada „vergine” | Rețeta tipărită conține *Batida de Coco*, de regulă lichior alcoolic | Avertisment vizibil în toate limbile; nu e etichetată „fără alcool” |
| A2 | „POLPO AL PASTRE” | Probabil greșeală de tipar pentru „al pastor” | Afișat „al pastor”; de confirmat cu titularul |
| A3 | „cream” | Cuvânt englezesc în meniul italian; sens probabil smântână/crema acră | Tradus neutru (ja クリーム, zh 奶油, ko 크림, ar كريمة, ru сливки = „frișcă/smântână lichidă” — **posibil imprecis**, el κρέμα, pt natas) |
| A4 | „totano” | Calmar european (Todarodes) — nu are echivalent uzual în multe limbi | Redat ca „calmar/squid” generic (de Kalmar, es pota, alte limbi: cuvântul uzual pentru calmar) |
| A5 | „Menù dello Chef”, „Corona Michelada” | Fără preț tipărit | „Preț neindicat — întrebați personalul” |
| A6 | Asterisc `*` = produs congelat/decongelat | Nota legală tradusă; numărul de asteriscuri verificat automat = IT | Fără risc cunoscut |
| A7 | „Selezione della casa (bottiglia)” | „bottiglia” dedus din context | De confirmat |
| A8 | „Medium / Premium” (mezcal, tequila) | Clase comerciale ale localului | Lăsate netraduse intenționat |

## B. Alergeni

- Denumirile UE (Reg. 1169/2011, Anexa II) au formulări oficiale în limbile UE; traducerile de aici **nu au fost comparate** cu textul oficial al regulamentului în fiecare limbă.
- Pentru limbile non-UE (ja, zh-Hans, zh-Hant, ko, ar, tr, uk, ru, sq, nb) **nu există terminologie oficială UE** — traducerile sunt descriptive.
- Măsură de siguranță: lângă fiecare alergen tradus este afișat numele italian (`(glutine)`, `(arachidi)` etc.), iar textul îndeamnă clientul să întrebe personalul.

## C. Pe limbă

| Limbă | Note / alegeri de verificat |
|---|---|
| ro | Termeni culinari (smântână vs. cremă) de verificat |
| pl | „n_dolci_casa” = „Wybór lokalu” (formulare liberă) |
| pt | **Portugheză europeană** (natas, pequeno-almoço) — vizitatorii pt-BR primesc aceeași versiune |
| nl | Formă de adresare informală/neutră; de verificat tonul |
| el | „Tacos/Burritos” păstrate în alfabet latin în numele categoriilor; restul în greacă |
| sq | „carne cruda” → „mish i papjekur” (corectat de la „i gjallë” = viu) |
| ja | タコ（蛸）= caracatiță vs. タコス = tacos — omonimie; s-a adăugat kanji 蛸 pentru claritate. Categorii transliterate în katakana. „de la (preț)” = `€20.00から` (după preț; înainte era „最低”, adică „minim / cel mai prost”, corectat 28.11) |
| zh-Hans | Categorii bilingve („Tacos 塔可”). „素” pentru vegetarian (poate fi înțeles ca vegan strict în context budist). „de la” = `€20.00起`. Cocktailurile „vergini” = 「virgin」 (înainte 无酒精 = „fără alcool”, eliminat din motive de siguranță; la fel în zh-Hant) |
| zh-Hant | Derivat determinist din zh-Hans cu OpenCC (s2twp) + corecturi manuale de vocabular Taiwan (菜單, 酪梨, 馬鈴薯, 鳳梨, 琴酒, 通寧水, 蘭姆酒, 訂位). Utilizatorii din Hong Kong/Macao primesc varianta Taiwan |
| ko | Categorii transliterate (타코); „de la” = `€20.00부터` (înainte „최저”); „pollo” = 닭고기 (înainte 치킨 = pui prăjit) |
| ar | Arabă standard modernă; cifre latine (0-9) ca prețurile să corespundă meniului tipărit; numele categoriilor cu originalul latin în paranteze; RTL complet. Direcția simbolului € (după număr) urmează formatul italian. **Intervale rezolvate 28.11:** „12–14 cm” → „من 12 إلى 14 سم”, orele → „من 16:00 حتى 00:00” (înainte apăreau vizual inversate). Validatorul verifică să nu mai existe interval cu cratimă în textul vizibil. „della casa” = المطعم (nu البيت = „locuința”). Formularea rămâne de confirmat de un vorbitor nativ |
| tr | „de la” = `€20,00 ve üzeri` (înainte „en az” = „cel puțin”); „della casa” = „ev yapımı” / „mekânın” (înainte calcul „evin”). Sufixul -dan după € a fost evitat (depinde de armonia vocalică) |
| uk | „в стилі Мехіко”; „провола” (nu „проволоне”) |
| ru | Eticheta veg = „Вег” (nu „веган”, pentru siguranță). „сливки” pentru „cream” — vezi A3 |
| cs, hu, sv, da, nb, hr | Fără incertitudini specifice notate în afara celor generale; hu „de la” = `20,00 €-tól` (înainte „legalább” = „cel puțin”); hr „della casa” = „kućni / po izboru kuće” (înainte calcul „kuće”). Vizitatorii nn (nynorsk) / no primesc nb |
| en/de/fr/es | Din fazele anterioare; es folosește „Ternera” (Spania) în loc de „res” (Mexic) |

## C2. Formate (verificate automat)

- Prețuri: formatate cu `Intl.NumberFormat` local, dar cu simbolul € forțat (`narrowSymbol`) — ro/uk/hu afișau altfel „EUR”. Validatorul verifică în toate cele 25 de limbi că cifrele sunt identice cu meniul italian și că apare €.
- Prefixul „de la” (`ui.priceFrom`): înainte de preț în majoritatea limbilor, **după** preț în ja/ko/zh-Hans/zh-Hant/tr/hu (regula `fromAfter` din `data/languages.mjs`). Validatorul verifică poziția și interzice termenii „minim/cel puțin”.
- Araba folosește cifre latine (`ar-u-nu-latn`), nu cifre arabe-indice, ca să corespundă meniului tipărit.
- Zilele săptămânii și orele sunt generate de `Intl` (CLDR), nu traduse manual.

## D. Ce NU a fost verificat

1. Corectitudinea gramaticală și stilistică de către vorbitori nativi — niciuna din cele 24 de limbi non-IT.
2. Conformitatea terminologiei alergenilor cu textul oficial UE în fiecare limbă.
3. Adecvarea culturală a sloganurilor și a micilor texte umoristice („quips”) din meniu.
4. Ordonarea alfabetică locală (selectorul afișează limbile în ordinea de prioritate turistică, nu alfabetic).

**Recomandare:** înainte de folosirea comercială, minimum o revizie nativă pentru limbile cu trafic turistic mare în Catania (en, de, fr, es, pl, nl) și pentru oricare limbă unde se afișează alergeni (toate).
