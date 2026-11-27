// SCALIA COMIDA MEXICANA — verified menu source + curated translation glossary.
//
// PRIMARY SOURCE  : "STAMPA-MENU-SCALIA-OK-interno.pdf" + "...-esterno.pdf"
//                   https://scaliacomidamexicana.it/wp-content/uploads/2026/03/
//                   (uploaded 2026-03-19, linked as "Menù Italiano" on /menu/; raster PDF,
//                   transcribed manually from the full-resolution embedded image).
// SECONDARY SOURCE: "02-Interno-Ristorante-Inglese.pdf" / "01-Esterno-Ristorante-Inglese.pdf"
//                   (linked as "Menù Inglese"). Older layout with DIFFERENT, LOWER prices and a
//                   partly different dish list -> used only as a terminology reference and
//                   recorded as `legacyEn` for owner review. Never used for live prices.
//
// Rules: no invented dishes, prices, allergens or dietary claims. `src` keeps the verbatim
// Italian text. Descriptions in all five languages are composed from the glossary below,
// so every term is translated once, consistently, and can be reviewed in one place.
// Mexican culinary terms are deliberately kept untranslated (see KEEP list in build).

const t = (it, en, de, fr, es, review) => ({ it, en, de, fr, es, ...(review ? { review } : {}) });

export const LANGS = ["it", "en", "de", "fr", "es"];

// ---------------------------------------------------------------- glossary
export const G = {
  // --- item names
  n_pollo: t("Pollo", "Chicken", "Hähnchen", "Poulet", "Pollo"),
  n_manzo: t("Manzo", "Beef", "Rind", "Bœuf", "Ternera", "es: 'Ternera' (Spain) chosen over Mexican 'res' for European readers."),
  n_suino: t("Suino", "Pork", "Schwein", "Porc", "Cerdo"),
  n_pork: t("Pork", "Pulled pork", "Pulled Pork", "Porc effiloché", "Cerdo deshebrado", "Menu uses the English word 'Pork' for pulled-pork variants; translated by meaning."),
  n_chilli: t("Chilli", "Chilli", "Chili", "Chili", "Chili", "On this menu 'Chilli' = spiced minced meat with beans (chili con carne style), not a single pepper."),
  n_veg_m: t("Vegetariano", "Vegetarian", "Vegetarisch", "Végétarien", "Vegetariano"),
  n_veg_f: t("Vegetariana", "Vegetarian", "Vegetarisch", "Végétarienne", "Vegetariana"),
  n_salsiccia: t("Salsiccia", "Sausage", "Wurst", "Saucisse", "Salchicha"),
  n_bistecca: t("Bistecca", "Steak", "Steak", "Steak", "Bistec"),
  n_gamberi: t("Gamberi", "Shrimp", "Garnelen", "Crevettes", "Gambas"),
  n_gamberi_pastor: t("Gamberi al pastor", "Shrimp al pastor", "Garnelen al pastor", "Crevettes al pastor", "Gambas al pastor"),
  n_polpo: t("Polpo", "Octopus", "Oktopus", "Poulpe", "Pulpo"),
  n_polpo_pastor: t("Polpo al pastor", "Octopus al pastor", "Oktopus al pastor", "Poulpe al pastor", "Pulpo al pastor", "Printed menu reads 'POLPO AL PASTRE' — treated as a typo of 'al pastor'. Owner to confirm."),
  n_patate_salsiccia: t("Patate e salsiccia", "Potatoes & sausage", "Kartoffeln & Wurst", "Pommes de terre & saucisse", "Patatas y salchicha"),
  n_manzo_pistacchio: t("Manzo e pistacchio", "Beef & pistachio", "Rind & Pistazie", "Bœuf & pistache", "Ternera y pistacho"),
  n_pistacchio: t("Pistacchio", "Pistachio", "Pistazie", "Pistache", "Pistacho"),
  n_manzo_suino: t("Manzo e suino", "Beef & pork", "Rind & Schwein", "Bœuf & porc", "Ternera y cerdo"),
  n_nachos_veg: t("Veg.", "Veggie", "Vegetarisch", "Végétariens", "Vegetarianos"),
  n_jalapeno_ripieno: t("Jalapeño ripieno", "Stuffed jalapeño", "Gefüllte Jalapeño", "Jalapeño farci", "Jalapeño relleno"),
  n_tartare: t("Tartare di carne scelta", "Selected meat tartare", "Tatar vom ausgewählten Fleisch", "Tartare de viande sélectionnée", "Tartar de carne seleccionada"),
  n_patatine: t("Patatine fritte", "French fries", "Pommes frites", "Frites", "Patatas fritas"),
  n_queso: t("Queso fundido (fonduta)", "Queso fundido (melted cheese)", "Queso fundido (Käsefondue)", "Queso fundido (fondue de fromage)", "Queso fundido"),
  n_alambre_suino: t("Alambre suino", "Pork alambre", "Alambre vom Schwein", "Alambre de porc", "Alambre de cerdo"),
  n_alambre_pollo: t("Alambre di pollo", "Chicken alambre", "Alambre vom Hähnchen", "Alambre de poulet", "Alambre de pollo"),
  n_fajitas_manzo: t("Fajitas di manzo", "Beef fajitas", "Rinder-Fajitas", "Fajitas de bœuf", "Fajitas de ternera"),
  n_tagliata: t("Tagliata di manzo", "Sliced beef steak (tagliata)", "Tagliata vom Rind", "Tagliata de bœuf", "Tagliata de ternera"),
  n_polpo_messicana: t("Polpo alla messicana", "Mexican-style octopus", "Oktopus nach mexikanischer Art", "Poulpe à la mexicaine", "Pulpo a la mexicana"),
  n_piatto_chilli: t("Piatto di chilli", "Chilli plate", "Chili-Teller", "Assiette de chili", "Plato de chili"),
  n_dolci_casa: t("Selezione della casa", "House selection", "Auswahl des Hauses", "Sélection de la maison", "Selección de la casa"),
  n_menu_chef: t("Menù dello Chef", "Chef's menu", "Menü des Chefs", "Menu du Chef", "Menú del Chef"),
  n_calice: t("Calice", "Glass", "Glas", "Verre", "Copa"),
  n_mezzo_litro: t("½ litro", "½ litre", "½ Liter", "½ litre", "½ litro"),
  n_litro: t("1 litro", "1 litre", "1 Liter", "1 litre", "1 litro"),
  n_sangria: t("Sangria della casa", "House sangria", "Hausgemachte Sangria", "Sangria maison", "Sangría de la casa", "'della casa' = house recipe; 'homemade' is used by the older English menu."),
  n_selezione_casa: t("Selezione della casa", "House selection", "Hausauswahl", "Sélection maison", "Selección de la casa"),
  n_medium: t("Medium", "Medium", "Medium", "Medium", "Medium"),
  n_premium: t("Premium", "Premium", "Premium", "Premium", "Premium"),
  n_acqua_piccola: t("Acqua naturale piccola", "Still water, small", "Stilles Wasser, klein", "Eau plate, petite", "Agua sin gas, pequeña"),
  n_acqua_grande: t("Acqua naturale grande", "Still water, large", "Stilles Wasser, groß", "Eau plate, grande", "Agua sin gas, grande"),
  n_frizzante_grande: t("Acqua frizzante grande", "Sparkling water, large", "Mineralwasser mit Kohlensäure, groß", "Eau gazeuse, grande", "Agua con gas, grande"),
  n_bevanda_vetro: t("Bevanda in vetro 33 cl", "Soft drink, glass bottle 33 cl", "Softdrink in der Glasflasche 33 cl", "Boisson en bouteille verre 33 cl", "Refresco en botella de vidrio 33 cl", "Older English menu: 'Drinks in the glass 33cl' — interpreted as soft drinks in glass bottles."),
  n_coca_grande: t("Coca-Cola grande", "Coca-Cola, large", "Coca-Cola, groß", "Coca-Cola, grande", "Coca-Cola, grande"),
  n_corona_condita: t("Corona condita", "Corona with lime & salt", "Corona mit Limette & Salz", "Corona citron vert & sel", "Corona con lima y sal", "Meaning confirmed by the older English menu: 'Corona (lime and salt)'."),
  n_birre_artigianali: t("Birre artigianali", "Craft beers", "Craft-Biere", "Bières artisanales", "Cervezas artesanales"),
  n_vini_casa: t("Selezione della casa (bottiglia)", "House selection (bottle)", "Hausauswahl (Flasche)", "Sélection maison (bouteille)", "Selección de la casa (botella)", "Menu: 'selezione della casa a partire da € 20.00' — 'bottle' inferred from context (a glass is listed separately). Owner to confirm."),
  n_calice_vino: t("Calice bianco / rosso", "Glass of white / red", "Glas Weiß / Rot", "Verre de blanc / rouge", "Copa de blanco / tinto"),
  n_amari: t("Amari e liquori", "Amari & liqueurs", "Amari & Liköre", "Amers & liqueurs", "Amargos y licores"),
  n_gin_tonic: t("Gin tonic", "Gin & tonic", "Gin Tonic", "Gin tonic", "Gin-tonic"),
  n_gin_tonic_premium: t("Gin tonic premium", "Premium gin & tonic", "Gin Tonic Premium", "Gin tonic premium", "Gin-tonic premium"),
  n_mojito_virgin: t("Mojito analcolico", "Virgin mojito", "Alkoholfreier Mojito", "Mojito sans alcool", "Mojito sin alcohol", "The menu lists these under 'Cocktail \"vergini\"'."),
  n_pina_virgin: t("Piña colada \"vergine\"", "\"Virgin\" piña colada", "\"Virgin\" Piña Colada", "Piña colada « virgin »", "Piña colada \"virgen\"", "WARNING: the printed recipe includes 'Batida de Coco', which is normally an ALCOHOLIC coconut liqueur. Do not label as alcohol-free until the owner confirms."),

  // --- description fragments (verbatim-faithful)
  cheese_mix: t("mix di formaggi selezionati della casa", "house selection of mixed cheeses", "Mischung ausgewählter Käsesorten des Hauses", "mélange de fromages sélectionnés par la maison", "mezcla de quesos seleccionados de la casa"),
  tortilla_chips: t("tortillas chips", "tortilla chips", "Tortilla-Chips", "chips de tortilla", "totopos (chips de tortilla)"),
  sweet_paprika: t("paprika dolce", "sweet paprika", "edelsüßer Paprika", "paprika doux", "pimentón dulce"),
  fresh_avocado: t("avocado fresco", "fresh avocado", "frische Avocado", "avocat frais", "aguacate fresco"),
  fresh_chives: t("cipollina fresca", "fresh chives", "frischer Schnittlauch", "ciboulette fraîche", "cebollino fresco", "'cipollina' could also mean spring onion; 'chives' follows the restaurant's own English menu."),
  coriander: t("coriandolo in polvere o fresco", "fresh or ground coriander (cilantro)", "Koriander, frisch oder gemahlen", "coriandre fraîche ou en poudre", "cilantro fresco o en polvo"),
  lemon_lime: t("succo di limone/lime", "lemon/lime juice", "Zitronen-/Limettensaft", "jus de citron/citron vert", "zumo de limón/lima"),
  sunflower_oil: t("olio di semi di girasole", "sunflower oil", "Sonnenblumenöl", "huile de tournesol", "aceite de girasol"),
  fresh_jalapeno: t("jalapeño fresco", "fresh jalapeño", "frische Jalapeño", "jalapeño frais", "jalapeño fresco"),
  jalapeno_pickle: t("jalapeño pickle", "pickled jalapeños", "eingelegte Jalapeños", "jalapeños au vinaigre", "jalapeños encurtidos"),
  cheese: t("formaggio", "cheese", "Käse", "fromage", "queso"),
  rustic_sauce: t(
    "salsa rustica della casa (la base di pomodoro fresco, peperoncino e/o chile fresco importato, cipolla, aglio, olio di semi)",
    "rustic house sauce (fresh tomato base, chilli pepper and/or fresh imported chiles, onion, garlic, seed oil)",
    "rustikale Haussauce (Basis aus frischen Tomaten, Peperoncino und/oder frischen importierten Chilis, Zwiebel, Knoblauch, Pflanzenöl)",
    "sauce rustique maison (base de tomate fraîche, piment et/ou chiles frais importés, oignon, ail, huile végétale)",
    "salsa rústica de la casa (base de tomate fresco, guindilla y/o chiles frescos importados, cebolla, ajo, aceite de semillas)"),
  cream: t("cream", "cream", "Creme", "crème", "crema", "The Italian menu uses the English word 'cream'. Likely a sour-cream style topping (crema) — owner to confirm before translating more specifically."),
  avocado: t("avocado", "avocado", "Avocado", "avocat", "aguacate"),
  minced_mix: t("carne trita mista insaporita con spezie importate, fagioli e cipolla", "mixed minced meat seasoned with imported spices, beans and onion", "gemischtes Hackfleisch mit importierten Gewürzen, Bohnen und Zwiebeln", "viande hachée mixte relevée d'épices importées, haricots et oignon", "carne picada mixta sazonada con especias importadas, frijoles y cebolla"),
  pulled_pork: t("pulled pork", "pulled pork", "Pulled Pork", "porc effiloché (pulled pork)", "cerdo deshebrado (pulled pork)"),
  beef_sous_vide: t("carne scelta cotta sotto vuoto per mantenere intatto il sapore e renderla più morbida al masticarla", "selected meat cooked sous-vide to keep its flavour intact and make it more tender", "ausgewähltes Fleisch, sous-vide gegart, damit der Geschmack erhalten bleibt und es zarter wird", "viande sélectionnée cuite sous vide pour préserver sa saveur et la rendre plus tendre", "carne seleccionada cocinada al vacío para conservar su sabor y hacerla más tierna"),
  chicken_fajita: t("pollo in fajitas (straccetti) marinato e saltato in padella", "chicken in fajita strips, marinated and pan-sautéed", "Hähnchen in Fajita-Streifen, mariniert und in der Pfanne gebraten", "poulet en lanières façon fajitas, mariné et sauté à la poêle", "pollo en tiras estilo fajitas, marinado y salteado en sartén"),
  al_pastor: t("suino in stile Città del Messico con una marinatura leggermente piccante e ananas", "Mexico City–style pork in a mildly spicy marinade, with pineapple", "Schweinefleisch nach Art von Mexiko-Stadt in leicht scharfer Marinade, mit Ananas", "porc façon Mexico, mariné et légèrement relevé, avec ananas", "cerdo al estilo de Ciudad de México con un adobo ligeramente picante y piña"),
  tartare_desc: t("carne cruda selezionata dallo Chef, condita ad hoc con cipolla fresca, olio affumicato naturalmente, maionese al chipotle, tortillas chips", "raw meat selected by the Chef, dressed to order with fresh onion, naturally smoked oil, chipotle mayonnaise, tortilla chips", "rohes, vom Chef ausgewähltes Fleisch, individuell angemacht mit frischer Zwiebel, natürlich geräuchertem Öl, Chipotle-Mayonnaise, Tortilla-Chips", "viande crue sélectionnée par le Chef, assaisonnée à la minute avec oignon frais, huile naturellement fumée, mayonnaise au chipotle, chips de tortilla", "carne cruda seleccionada por el Chef, aliñada al momento con cebolla fresca, aceite ahumado de forma natural, mayonesa de chipotle, totopos", "'condita ad hoc' rendered as 'dressed to order'."),
  grilled_veg: t("ortaggi* grigliati", "grilled vegetables*", "gegrilltes Gemüse*", "légumes* grillés", "verduras* a la parrilla"),
  pasta_filata: t("formaggio a pasta filata", "stretched-curd cheese", "Filata-Käse (Brühkäse)", "fromage à pâte filée", "queso de pasta hilada"),
  chicken_pan: t("pollo marinato e saltato in padella", "marinated chicken, pan-sautéed", "mariniertes Hähnchen, in der Pfanne gebraten", "poulet mariné, sauté à la poêle", "pollo marinado y salteado en sartén"),
  chorizo_style: t("salsiccia in stile \"chorizo\", insaporita con spezie importate e dal tocco leggermente piccante", "\"chorizo\"-style sausage seasoned with imported spices, mildly spicy", "Wurst nach \"Chorizo\"-Art mit importierten Gewürzen, leicht scharf", "saucisse façon « chorizo », relevée d'épices importées, légèrement piquante", "salchicha estilo \"chorizo\", sazonada con especias importadas y ligeramente picante"),
  meat_low_temp: t("carne selezionata, cotta a bassa temperatura", "selected meat, slow-cooked at low temperature", "ausgewähltes Fleisch, bei niedriger Temperatur gegart", "viande sélectionnée, cuite à basse température", "carne seleccionada, cocinada a baja temperatura"),
  chicken_and_meat: t("pollo e carne", "chicken and meat", "Hähnchen und Fleisch", "poulet et viande", "pollo y carne", "Older English menu: 'chicken and steak'."),
  tortilla_cheese: t("tortilla ripiena di formaggio filante", "tortilla filled with melting cheese", "Tortilla gefüllt mit schmelzendem Käse", "tortilla garnie de fromage fondant", "tortilla rellena de queso fundente"),
  ham: t("prosciutto cotto", "cooked ham", "Kochschinken", "jambon cuit", "jamón cocido"),
  green_salad: t("insalata verde", "green salad", "grüner Salat", "salade verte", "ensalada verde"),
  chicken_strips: t("straccetti di pollo marinato", "marinated chicken strips", "marinierte Hähnchenstreifen", "lanières de poulet mariné", "tiras de pollo marinado"),
  veg_provola: t("ortaggi* grigliati ricoperti da un lenzuolo di provola affumicata", "grilled vegetables* under a blanket of smoked provola cheese", "gegrilltes Gemüse* unter einer Decke aus geräuchertem Provola-Käse", "légumes* grillés nappés d'une couche de provola fumée", "verduras* a la parrilla cubiertas con una lámina de provola ahumada"),
  potatoes: t("patate", "potatoes", "Kartoffeln", "pommes de terre", "patatas"),
  chorizo_spiced: t("chorizo (salsiccia speziata)", "chorizo (spiced sausage)", "Chorizo (gewürzte Wurst)", "chorizo (saucisse épicée)", "chorizo (salchicha especiada)"),
  selected_meat: t("carne scelta", "selected meat", "ausgewähltes Fleisch", "viande sélectionnée", "carne seleccionada"),
  pistachio_pesto: t("pesto al pistacchio", "pistachio pesto", "Pistazienpesto", "pesto de pistache", "pesto de pistacho"),
  pistachio_flour: t("farina di pistacchio", "pistachio flour", "Pistazienmehl", "poudre de pistache", "harina de pistacho"),
  shrimp_pan: t("gamberi* saltati in padella", "pan-sautéed shrimp*", "in der Pfanne gebratene Garnelen*", "crevettes* sautées à la poêle", "gambas* salteadas en sartén"),
  octopus_seared: t("polpo* e/o totano* scottato e saltato in padella", "octopus* and/or flying squid*, seared and pan-sautéed", "Oktopus* und/oder Kalmar*, scharf angebraten und in der Pfanne geschwenkt", "poulpe* et/ou encornet*, saisi et sauté à la poêle", "pulpo* y/o pota*, marcado y salteado en sartén", "'totano' = European flying squid (Todarodes); de 'Kalmar' and es 'pota' are the closest common market names."),
  beans: t("fagioli", "beans", "Bohnen", "haricots", "frijoles"),
  rice: t("riso", "rice", "Reis", "riz", "arroz"),
  onion: t("cipolla", "onion", "Zwiebel", "oignon", "cebolla"),
  house_sauce: t("salsa della casa", "house sauce", "Haussauce", "sauce maison", "salsa de la casa"),
  melting_cheese: t("formaggio filante", "melting cheese", "schmelzender Käse", "fromage fondant", "queso fundente"),
  corn: t("mais", "corn", "Mais", "maïs", "maíz"),
  tortilla_chilli_mince: t("tortilla ripiena di carne (macinato misto di suino e manzo, fagioli, cipolla, olio di semi, spezie)", "tortilla filled with meat (mixed minced pork and beef, beans, onion, seed oil, spices)", "Tortilla gefüllt mit Fleisch (gemischtes Hack von Schwein und Rind, Bohnen, Zwiebel, Pflanzenöl, Gewürze)", "tortilla garnie de viande (haché mixte porc et bœuf, haricots, oignon, huile végétale, épices)", "tortilla rellena de carne (picada mixta de cerdo y ternera, frijoles, cebolla, aceite de semillas, especias)"),
  tortilla_chicken_strips: t("tortilla ripiena di straccetti di pollo marinato", "tortilla filled with marinated chicken strips", "Tortilla gefüllt mit marinierten Hähnchenstreifen", "tortilla garnie de lanières de poulet mariné", "tortilla rellena de tiras de pollo marinado"),
  tortilla_beef_strips: t("tortilla ripiena di straccetti di manzo", "tortilla filled with beef strips", "Tortilla gefüllt mit Rindfleischstreifen", "tortilla garnie de lanières de bœuf", "tortilla rellena de tiras de ternera"),
  tortilla_pistachio: t("tortilla ripiena di carne (macinato misto manzo e suino) insieme ad un cremoso pesto al pistacchio e granella rustica di pistacchio", "tortilla filled with meat (mixed minced beef and pork) with a creamy pistachio pesto and rustic chopped pistachios", "Tortilla gefüllt mit Fleisch (gemischtes Hack von Rind und Schwein) mit cremigem Pistazienpesto und grob gehackten Pistazien", "tortilla garnie de viande (haché mixte bœuf et porc) avec un pesto de pistache crémeux et des éclats de pistache", "tortilla rellena de carne (picada mixta de ternera y cerdo) con un cremoso pesto de pistacho y pistacho troceado"),
  philadelphia: t("tocchetti di Philadelphia", "pieces of Philadelphia cream cheese", "Stückchen Philadelphia-Frischkäse", "dés de Philadelphia (fromage frais)", "daditos de queso Philadelphia"),
  tortilla_mixto: t("tortilla ripiena di straccetti di pollo e manzo", "tortilla filled with chicken and beef strips", "Tortilla gefüllt mit Hähnchen- und Rindfleischstreifen", "tortilla garnie de lanières de poulet et de bœuf", "tortilla rellena de tiras de pollo y ternera"),
  tortilla_maialino: t("tortilla ripiena di maialino cotto al forno, straccetti di carne scelta", "tortilla filled with oven-roasted young pork and strips of selected meat", "Tortilla gefüllt mit im Ofen gegartem Spanferkel und Streifen vom ausgewählten Fleisch", "tortilla garnie de cochon de lait rôti au four et de lanières de viande sélectionnée", "tortilla rellena de cochinillo al horno y tiras de carne seleccionada", "'maialino' = young/suckling pig."),
  tortilla_mexican_sausage: t("tortilla ripiena di salsiccia alla messicana", "tortilla filled with Mexican-style sausage", "Tortilla gefüllt mit Wurst nach mexikanischer Art", "tortilla garnie de saucisse à la mexicaine", "tortilla rellena de salchicha a la mexicana"),
  tortilla_pulled: t("tortilla ripiena di pulled pork", "tortilla filled with pulled pork", "Tortilla gefüllt mit Pulled Pork", "tortilla garnie de porc effiloché", "tortilla rellena de cerdo deshebrado"),
  ench_chicken: t("tacos ripieni di straccetti di pollo (marinati con peperoncini importati, frutti esotici e spezie), bagnati con la salsa della casa", "tacos filled with chicken strips (marinated with imported chillies, exotic fruit and spices), bathed in the house sauce", "Tacos gefüllt mit Hähnchenstreifen (mariniert mit importierten Chilis, exotischen Früchten und Gewürzen), mit Haussauce übergossen", "tacos garnis de lanières de poulet (marinées aux piments importés, fruits exotiques et épices), nappés de sauce maison", "tacos rellenos de tiras de pollo (marinadas con chiles importados, frutas exóticas y especias), bañados en la salsa de la casa"),
  ench_beef: t("tacos ripieni con straccetti di manzo (carne selezionata), bagnati con la salsa della casa", "tacos filled with beef strips (selected meat), bathed in the house sauce", "Tacos gefüllt mit Rindfleischstreifen (ausgewähltes Fleisch), mit Haussauce übergossen", "tacos garnis de lanières de bœuf (viande sélectionnée), nappés de sauce maison", "tacos rellenos de tiras de ternera (carne seleccionada), bañados en la salsa de la casa"),
  ench_pork: t("tacos ripieni con pulled pork, bagnati con la salsa della casa", "tacos filled with pulled pork, bathed in the house sauce", "Tacos gefüllt mit Pulled Pork, mit Haussauce übergossen", "tacos garnis de porc effiloché, nappés de sauce maison", "tacos rellenos de cerdo deshebrado, bañados en la salsa de la casa"),
  small_salad: t("insalatina verde", "small green salad", "kleiner grüner Salat", "petite salade verte", "ensaladita verde"),
  onion_julienne: t("cipolla fresca in julienne", "fresh onion, julienned", "frische Zwiebel in feinen Streifen", "oignon frais en julienne", "cebolla fresca en juliana"),
  habanero_jalapeno: t("habanero e/o jalapeño fresco", "habanero and/or fresh jalapeño", "Habanero und/oder frische Jalapeño", "habanero et/ou jalapeño frais", "habanero y/o jalapeño fresco"),
  habanero_chilli: t("habanero e/o peperoncino fresco", "habanero and/or fresh chilli", "Habanero und/oder frische Chili", "habanero et/ou piment frais", "habanero y/o guindilla fresca"),
  white_rice: t("riso bianco", "white rice", "weißer Reis", "riz blanc", "arroz blanco"),
  alambre_pork: t("pulled pork (in succo di frutti esotici, spezie e peperoncini importati), cotto al vapore", "pulled pork (in exotic fruit juice, spices and imported chillies), steam-cooked", "Pulled Pork (in exotischem Fruchtsaft, Gewürzen und importierten Chilis), gedämpft", "porc effiloché (au jus de fruits exotiques, épices et piments importés), cuit à la vapeur", "cerdo deshebrado (en jugo de frutas exóticas, especias y chiles importados), cocinado al vapor"),
  alambre_chicken: t("straccetti di pollo marinati (in succo di frutti esotici, spezie e peperoncini importati)", "marinated chicken strips (in exotic fruit juice, spices and imported chillies)", "marinierte Hähnchenstreifen (in exotischem Fruchtsaft, Gewürzen und importierten Chilis)", "lanières de poulet marinées (au jus de fruits exotiques, épices et piments importés)", "tiras de pollo marinadas (en jugo de frutas exóticas, especias y chiles importados)"),
  peppers: t("peperoni", "bell peppers", "Paprikaschoten", "poivrons", "pimientos"),
  smoked_cheese: t("formaggio affumicato", "smoked cheese", "Räucherkäse", "fromage fumé", "queso ahumado"),
  tortillas: t("tortillas", "tortillas", "Tortillas", "tortillas", "tortillas"),
  beef_strips: t("straccetti di manzo", "beef strips", "Rindfleischstreifen", "lanières de bœuf", "tiras de ternera"),
  beef_steak: t("bistecca di bovino", "beef steak", "Rindersteak", "steak de bœuf", "bistec de ternera"),
  octopus_mex: t("polpo* e/o totano* scottato e saltato con la salsa della casa (leggermente piccante)", "octopus* and/or flying squid*, seared and sautéed in the house sauce (mildly spicy)", "Oktopus* und/oder Kalmar*, angebraten und in der Haussauce geschwenkt (leicht scharf)", "poulpe* et/ou encornet*, saisi et sauté dans la sauce maison (légèrement piquante)", "pulpo* y/o pota*, marcado y salteado con la salsa de la casa (ligeramente picante)"),
  chimichurri: t("salsa chimichurri", "chimichurri sauce", "Chimichurri-Sauce", "sauce chimichurri", "salsa chimichurri"),
  chilli_terrine: t("terrina con carne (macinato misto di suino e manzo, fagioli, cipolla, olio di semi, spezie), formaggio filante, salsa della casa e terrina con insalata verde, avocado, cream accompagnati da tortillas", "a bowl of meat (mixed minced pork and beef, beans, onion, seed oil, spices), melting cheese and house sauce, plus a bowl of green salad, avocado and cream, served with tortillas", "eine Schale Fleisch (gemischtes Hack von Schwein und Rind, Bohnen, Zwiebel, Pflanzenöl, Gewürze), schmelzender Käse und Haussauce, dazu eine Schale grüner Salat, Avocado und Creme, mit Tortillas", "une terrine de viande (haché mixte porc et bœuf, haricots, oignon, huile végétale, épices), fromage fondant et sauce maison, et une terrine de salade verte, avocat et crème, servies avec des tortillas", "una cazuelita de carne (picada mixta de cerdo y ternera, frijoles, cebolla, aceite de semillas, especias), queso fundente y salsa de la casa, y otra de ensalada verde, aguacate y crema, con tortillas"),
  chef_menu_desc: t("Guacamole o fonduta · Tacos + nopal · Piatto principale o burritos", "Guacamole or queso fundido · Tacos + nopal · Main course or burritos", "Guacamole oder Queso fundido · Tacos + Nopal · Hauptgericht oder Burritos", "Guacamole ou queso fundido · Tacos + nopal · Plat principal ou burritos", "Guacamole o queso fundido · Tacos + nopal · Plato principal o burritos"),

  // --- drinks
  d_margarita: t("Tequila Jose Cuervo Especial, Triple Sec, succo di lime; disponibile nei gusti classico, mango, frutto della passione, tamarindo, fragola, mandarino verde", "Tequila Jose Cuervo Especial, triple sec, lime juice; flavours: classic, mango, passion fruit, tamarind, strawberry, green mandarin", "Tequila Jose Cuervo Especial, Triple Sec, Limettensaft; Sorten: klassisch, Mango, Maracuja, Tamarinde, Erdbeere, grüne Mandarine", "Tequila Jose Cuervo Especial, triple sec, jus de citron vert ; parfums : classique, mangue, fruit de la passion, tamarin, fraise, mandarine verte", "Tequila Jose Cuervo Especial, triple sec, zumo de lima; sabores: clásico, mango, maracuyá, tamarindo, fresa, mandarina verde"),
  d_pinky: t("Gin, succo di pompelmo rosa, tonica, pepe nero", "Gin, pink grapefruit juice, tonic, black pepper", "Gin, rosa Grapefruitsaft, Tonic, schwarzer Pfeffer", "Gin, jus de pamplemousse rose, tonic, poivre noir", "Ginebra, zumo de pomelo rosa, tónica, pimienta negra"),
  d_long_island: t("Tequila Jose Cuervo Especial, gin, vodka, Triple Sec, sciroppo di zucchero, dash bitter, Coca-Cola", "Tequila Jose Cuervo Especial, gin, vodka, triple sec, sugar syrup, dash of bitters, Coca-Cola", "Tequila Jose Cuervo Especial, Gin, Wodka, Triple Sec, Zuckersirup, Spritzer Bitter, Coca-Cola", "Tequila Jose Cuervo Especial, gin, vodka, triple sec, sirop de sucre, trait d'amer, Coca-Cola", "Tequila Jose Cuervo Especial, ginebra, vodka, triple sec, sirope de azúcar, unas gotas de bitter, Coca-Cola"),
  d_mezcal_negroni: t("Campari, Martini Rosso, mezcal, cacao amaro", "Campari, Martini Rosso, mezcal, bitter cocoa", "Campari, Martini Rosso, Mezcal, Kakao", "Campari, Martini Rosso, mezcal, cacao amer", "Campari, Martini Rosso, mezcal, cacao amargo"),
  d_negroni: t("Campari, gin, Martini Rosso, fetta d'arancia", "Campari, gin, Martini Rosso, orange slice", "Campari, Gin, Martini Rosso, Orangenscheibe", "Campari, gin, Martini Rosso, tranche d'orange", "Campari, ginebra, Martini Rosso, rodaja de naranja"),
  d_sbagliato: t("Campari, Martini Rosso, vino spumoso dolce, fetta d'arancia", "Campari, Martini Rosso, sweet sparkling wine, orange slice", "Campari, Martini Rosso, süßer Schaumwein, Orangenscheibe", "Campari, Martini Rosso, vin mousseux doux, tranche d'orange", "Campari, Martini Rosso, vino espumoso dulce, rodaja de naranja"),
  d_caipiroska: t("Vodka, zucchero di canna, lime; disponibile nei gusti classico, mango, frutto della passione, tamarindo, fragola, mandarino verde", "Vodka, cane sugar, lime; flavours: classic, mango, passion fruit, tamarind, strawberry, green mandarin", "Wodka, Rohrzucker, Limette; Sorten: klassisch, Mango, Maracuja, Tamarinde, Erdbeere, grüne Mandarine", "Vodka, sucre de canne, citron vert ; parfums : classique, mangue, fruit de la passion, tamarin, fraise, mandarine verte", "Vodka, azúcar de caña, lima; sabores: clásico, mango, maracuyá, tamarindo, fresa, mandarina verde"),
  d_cuba: t("Rum scuro, Coca-Cola, dash bitter, succo di lime, fetta di lime", "Dark rum, Coca-Cola, dash of bitters, lime juice, lime slice", "Dunkler Rum, Coca-Cola, Spritzer Bitter, Limettensaft, Limettenscheibe", "Rhum ambré, Coca-Cola, trait d'amer, jus de citron vert, rondelle de citron vert", "Ron oscuro, Coca-Cola, unas gotas de bitter, zumo de lima, rodaja de lima"),
  d_mojito: t("Rum chiaro, succo di lime, tonica, zucchero di canna, menta, dash bitter", "White rum, lime juice, tonic, cane sugar, mint, dash of bitters", "Weißer Rum, Limettensaft, Tonic, Rohrzucker, Minze, Spritzer Bitter", "Rhum blanc, jus de citron vert, tonic, sucre de canne, menthe, trait d'amer", "Ron blanco, zumo de lima, tónica, azúcar de caña, hierbabuena, unas gotas de bitter"),
  d_pina: t("Succo d'ananas, succo d'arancia, Batida de Coco, succo di lime", "Pineapple juice, orange juice, Batida de Coco, lime juice", "Ananassaft, Orangensaft, Batida de Coco, Limettensaft", "Jus d'ananas, jus d'orange, Batida de Coco, jus de citron vert", "Zumo de piña, zumo de naranja, Batida de Coco, zumo de lima"),
  d_daiquiri: t("Rum scuro, Triple Sec, succo di lime; disponibile nei gusti classico, mango, frutto della passione, tamarindo, fragola, mandarino verde", "Dark rum, triple sec, lime juice; flavours: classic, mango, passion fruit, tamarind, strawberry, green mandarin", "Dunkler Rum, Triple Sec, Limettensaft; Sorten: klassisch, Mango, Maracuja, Tamarinde, Erdbeere, grüne Mandarine", "Rhum ambré, triple sec, jus de citron vert ; parfums : classique, mangue, fruit de la passion, tamarin, fraise, mandarine verte", "Ron oscuro, triple sec, zumo de lima; sabores: clásico, mango, maracuyá, tamarindo, fresa, mandarina verde"),
  d_sunrise_mimosa: t("Tequila Jose Cuervo Especial, succo d'arancia, vino spumoso dolce, fetta d'arancia", "Tequila Jose Cuervo Especial, orange juice, sweet sparkling wine, orange slice", "Tequila Jose Cuervo Especial, Orangensaft, süßer Schaumwein, Orangenscheibe", "Tequila Jose Cuervo Especial, jus d'orange, vin mousseux doux, tranche d'orange", "Tequila Jose Cuervo Especial, zumo de naranja, vino espumoso dulce, rodaja de naranja"),
  d_moscow: t("Vodka, ginger beer, succo di lime, fetta di lime", "Vodka, ginger beer, lime juice, lime slice", "Wodka, Ginger Beer, Limettensaft, Limettenscheibe", "Vodka, ginger beer, jus de citron vert, rondelle de citron vert", "Vodka, ginger beer, zumo de lima, rodaja de lima"),
  d_mexican_mule: t("Tequila Jose Cuervo Especial, ginger beer, succo di lime", "Tequila Jose Cuervo Especial, ginger beer, lime juice", "Tequila Jose Cuervo Especial, Ginger Beer, Limettensaft", "Tequila Jose Cuervo Especial, ginger beer, jus de citron vert", "Tequila Jose Cuervo Especial, ginger beer, zumo de lima"),
  d_siciliano: t("Mezcal, ginger beer, succo di lime, sciroppo di passion fruit, salsa chamoy, semi di cardamomo, vino spumoso dolce (ispirato da Martino Tomaselli)", "Mezcal, ginger beer, lime juice, passion fruit syrup, chamoy sauce, cardamom seeds, sweet sparkling wine (inspired by Martino Tomaselli)", "Mezcal, Ginger Beer, Limettensaft, Maracujasirup, Chamoy-Sauce, Kardamomsamen, süßer Schaumwein (inspiriert von Martino Tomaselli)", "Mezcal, ginger beer, jus de citron vert, sirop de fruit de la passion, sauce chamoy, graines de cardamome, vin mousseux doux (inspiré par Martino Tomaselli)", "Mezcal, ginger beer, zumo de lima, sirope de maracuyá, salsa chamoy, semillas de cardamomo, vino espumoso dulce (inspirado por Martino Tomaselli)"),
  d_calavera: t("Passoã, Sprite", "Passoã, Sprite", "Passoã, Sprite", "Passoã, Sprite", "Passoã, Sprite"),
  d_virgin_mojito: t("Sprite, lime, succo di lime, zucchero di canna, menta", "Sprite, lime, lime juice, cane sugar, mint", "Sprite, Limette, Limettensaft, Rohrzucker, Minze", "Sprite, citron vert, jus de citron vert, sucre de canne, menthe", "Sprite, lima, zumo de lima, azúcar de caña, hierbabuena"),
  d_michelada: t("birra alla messicana", "Mexican-style beer cocktail", "Bier nach mexikanischer Art", "bière à la mexicaine", "cerveza preparada a la mexicana"),
  d_wines: t("bianco, rosso · prosecco, spumante", "white, red · prosecco, sparkling", "Weiß, Rot · Prosecco, Schaumwein", "blanc, rouge · prosecco, mousseux", "blanco, tinto · prosecco, espumoso"),
};

// ---------------------------------------------------------------- categories
export const CATEGORIES = [
  { id: "antojitos", group: "food", name: t("Antojitos", "Antojitos", "Antojitos", "Antojitos", "Antojitos"), sub: t("Antipasti · starter", "Starters", "Vorspeisen", "Entrées", "Entrantes"), src: "ANTIPASTI - STARTER" },
  { id: "nachos", group: "food", name: t("Nachos", "Nachos", "Nachos", "Nachos", "Nachos"), sub: t("Da condividere", "To share", "Zum Teilen", "À partager", "Para compartir"), subNote: "Sub-title added by the demo (editorial, not on the printed menu)." },
  {
    id: "tacos", group: "food", name: t("Tacos", "Tacos", "Tacos", "Tacos", "Tacos"),
    intro: t(
      "Una porzione di 3 tortillas morbide di 12/14 cm: sono lo street food preferito dai messicani e uno dei piatti più emblematici del Messico. Ottimi da condividere e da servire come antipasto.",
      "A serving of 3 soft 12–14 cm tortillas: Mexicans' favourite street food and one of the country's most iconic dishes. Great for sharing or as a starter.",
      "Eine Portion aus 3 weichen Tortillas (12–14 cm): das Lieblings-Streetfood der Mexikaner und eines der typischsten Gerichte des Landes. Ideal zum Teilen oder als Vorspeise.",
      "Une portion de 3 tortillas souples de 12 à 14 cm : le street food préféré des Mexicains et l'un des plats les plus emblématiques du pays. Idéal à partager ou en entrée.",
      "Una ración de 3 tortillas suaves de 12–14 cm: la comida callejera favorita de los mexicanos y uno de los platos más emblemáticos del país. Perfecta para compartir o como entrante."),
    note: t(
      "Ogni porzione include 3 tacos completati con insalata verde, avocado, jalapeño pickle e salsa della casa leggermente piccante.",
      "Each serving includes 3 tacos finished with green salad, avocado, pickled jalapeños and a mildly spicy house sauce.",
      "Jede Portion enthält 3 Tacos mit grünem Salat, Avocado, eingelegten Jalapeños und leicht scharfer Haussauce.",
      "Chaque portion comprend 3 tacos garnis de salade verte, avocat, jalapeños au vinaigre et sauce maison légèrement piquante.",
      "Cada ración incluye 3 tacos con ensalada verde, aguacate, jalapeños encurtidos y salsa de la casa ligeramente picante."),
    addons: true,
  },
  { id: "quesadillas", group: "food", name: t("Quesadillas", "Quesadillas", "Quesadillas", "Quesadillas", "Quesadillas"), addons: true },
  { id: "burritos", group: "food", name: t("Burritos", "Burritos", "Burritos", "Burritos", "Burritos"), addons: true },
  {
    id: "enchiladas", group: "food", name: t("Enchiladas", "Enchiladas", "Enchiladas", "Enchiladas", "Enchiladas"),
    badge: t("Il piatto più piccante della casa", "The spiciest dish in the house", "Das schärfste Gericht des Hauses", "Le plat le plus piquant de la maison", "El plato más picante de la casa"),
  },
  {
    id: "piatti-unici", group: "food", name: t("Piatti unici", "Mains", "Hauptgerichte", "Plats uniques", "Platos únicos"),
    badge: t("Componi i tuoi tacos", "Build your own tacos", "Stell dir deine Tacos zusammen", "Composez vos tacos", "Arma tus tacos"),
  },
  { id: "menu-chef", group: "food", name: t("Menù dello Chef", "Chef's menu", "Menü des Chefs", "Menu du Chef", "Menú del Chef") },
  { id: "dolci", group: "food", name: t("Dolci", "Desserts", "Desserts", "Desserts", "Postres") },
  { id: "sangria", group: "bar", name: t("Sangria della casa", "House sangria", "Hausgemachte Sangria", "Sangria maison", "Sangría de la casa") },
  { id: "cocktail", group: "bar", name: t("Cocktail", "Cocktails", "Cocktails", "Cocktails", "Cócteles") },
  { id: "analcolici", group: "bar", name: t("Cocktail \"vergini\"", "\"Virgin\" cocktails", "\"Virgin\" Cocktails", "Cocktails « virgin »", "Cócteles \"vírgenes\""), sub: t("Vedi nota ingredienti", "See ingredient note", "Siehe Zutatenhinweis", "Voir la note sur les ingrédients", "Ver nota de ingredientes") },
  { id: "mezcal-tequila", group: "bar", name: t("Mezcal & Tequila", "Mezcal & Tequila", "Mezcal & Tequila", "Mezcal & Tequila", "Mezcal y Tequila"),
    intro: t("«Para todo mal, mezcal; para todo bien, también!» · «Si la vida te da limones, pídele sal y tequila!»", "«Para todo mal, mezcal; para todo bien, también!» · «Si la vida te da limones, pídele sal y tequila!»", "«Para todo mal, mezcal; para todo bien, también!» · «Si la vida te da limones, pídele sal y tequila!»", "«Para todo mal, mezcal; para todo bien, también!» · «Si la vida te da limones, pídele sal y tequila!»", "«Para todo mal, mezcal; para todo bien, también!» · «Si la vida te da limones, pídele sal y tequila!»"),
    introNote: "Spanish sayings printed on the menu, kept in Spanish on purpose (untranslatable wordplay)." },
  { id: "birre", group: "bar", name: t("Birre", "Beers", "Biere", "Bières", "Cervezas") },
  { id: "vini", group: "bar", name: t("Vini", "Wines", "Weine", "Vins", "Vinos") },
  { id: "bevande", group: "bar", name: t("Bevande", "Soft drinks & water", "Softdrinks & Wasser", "Boissons & eaux", "Refrescos y agua") },
  { id: "fine-pasto", group: "bar", name: t("Fine pasto", "After dinner", "Zum Abschluss", "Digestifs", "Sobremesa") },
];

// ---------------------------------------------------------------- items
// p: price in EUR (number) | null when not printed. pv: price variants. f: contains an
// ingredient marked * on the menu (= "prodotto surgelato", frozen product).
// tags: "veg-name" (dish NAMED vegetarian on the menu — not a certified dietary claim),
//       "seafood" (shrimp/octopus/squid listed), "spicy" (marked spicy on the menu).
// keep: name kept in its original (Mexican/Spanish) form in every language.
const I = [];
const add = (cat, id, name, d, p, extra = {}) => I.push({ id, cat, name, d, p, ...extra });

// ANTOJITOS
add("antojitos", "queso-fundido", "n_queso", ["cheese_mix", "tortilla_chips", "sweet_paprika"], 10, { src: "QUESO FUNDIDO (FONDUTA) mix di formaggi selezionati della casa, tortillas chips, paprika dolce", legacyEn: 10 });
add("antojitos", "guacamole", { keep: "Guacamole" }, ["fresh_avocado", "fresh_chives", "coriander", "lemon_lime", "sunflower_oil", "fresh_jalapeno", "tortilla_chips", "sweet_paprika"], 10, { src: "GUACAMOLE avocado fresco, cipollina fresca, coriandolo in polvere o fresco, succo di limone/lime, olio di semi di girasole, jalapeño fresco, tortillas chips, paprika dolce", legacyEn: 10 });
add("antojitos", "jalapeno-ripieno", "n_jalapeno_ripieno", [], 3, { f: true, unit: "each_min3", src: "JALAPEÑO RIPIENO* min. 3 €3.00 cad.", legacyEn: 2 });
add("antojitos", "tartare", "n_tartare", ["tartare_desc"], 13, { src: "TARTARE DI CARNE SCELTA carne cruda selezionata dallo Chef, condita ad hoc con cipolla fresca, olio affumicato naturalmente, maionese al chipotle, tortillas chips.", legacyEn: 13 });
add("antojitos", "patatine", "n_patatine", [], 5, { f: true, src: "PATATINE FRITTE* €5.00" });

// NACHOS
add("nachos", "nachos-veg", "n_nachos_veg", ["tortilla_chips", "cheese", "rustic_sauce", "cream", "sweet_paprika", "avocado", "jalapeno_pickle"], 12, { tags: ["veg-name"], src: "NACHOS VEG. tortillas chips, formaggio, salsa rustica della casa (la base di pomodoro fresco, peperoncino e/o chile fresco importato, cipolla, aglio, olio di semi), cream, paprika dolce, avocado, jalapeño pickle.", legacyEn: 8 });
add("nachos", "nachos-chilli", "n_chilli", ["minced_mix"], 14, { src: "NACHOS CHILLI carne trita mista insaporita con spezie importate, fagioli e cipolla", legacyEn: 10 });
add("nachos", "nachos-pork", "n_pork", ["pulled_pork"], 14, { src: "NACHOS PORK Pulled pork", legacyEn: 11 });
add("nachos", "nachos-manzo", "n_manzo", ["beef_sous_vide"], 16, { src: "NACHOS MANZO carne scelta cotta sotto vuoto per mantenere intatto il sapore e renderla piu' morbida al masticarla", legacyEn: 13 });
add("nachos", "nachos-pollo", "n_pollo", ["chicken_fajita"], 14, { src: "NACHOS POLLO pollo in Fajitas (straccetti) marinato e saltato in padella.", legacyEn: 10 });
add("nachos", "nachos-al-pastor", { keep: "Al pastor" }, ["al_pastor"], 16, { src: "NACHOS AL PASTOR suino in stile Citta' del Messico con una marinatura leggermente piccante e ananas.", legacyEn: 13 });

// TACOS
add("tacos", "tacos-vegetariano", "n_veg_m", ["grilled_veg", "pasta_filata"], 10, { f: true, tags: ["veg-name"], src: "VEGETARIANO Ortaggi* grigliati, formaggio a pasta filata", legacyEn: 8 });
add("tacos", "tacos-pollo", "n_pollo", ["chicken_pan"], 10, { src: "POLLO Pollo marinato e saltato in padella", legacyEn: 8 });
add("tacos", "tacos-chilli", "n_chilli", [], 10, { src: "CHILLI €10.00 (no description printed)", legacyEn: 8 });
add("tacos", "tacos-salsiccia", "n_salsiccia", ["chorizo_style"], 10, { src: "SALSICCIA Salsiccia in stile \"chorizo\", quindi insaporita con spezie importate e dal tocco leggermente piccante", legacyEn: 8 });
add("tacos", "tacos-suino", "n_suino", ["pulled_pork"], 10, { src: "SUINO Pulled pork", legacyEn: 8 });
add("tacos", "tacos-bistecca", "n_bistecca", ["meat_low_temp"], 12, { src: "BISTECCA Carne selezionata, cotta a bassa temperatura", legacyEn: 10 });
add("tacos", "tacos-campechano", { keep: "Campechano" }, ["chicken_and_meat"], 12, { src: "CAMPECHANO Pollo e carne", legacyEn: 10 });
add("tacos", "tacos-al-pastor", { keep: "Al pastor" }, ["al_pastor"], 12, { src: "AL PASTOR Suino in stile Citta' del Messico con una marinatura leggermente piccante e ananas", legacyEn: 11 });
add("tacos", "tacos-gamberi", "n_gamberi", [], 14, { f: true, tags: ["seafood"], src: "GAMBERI* €14", legacyEn: 12 });
add("tacos", "tacos-gamberi-pastor", "n_gamberi_pastor", [], 16, { f: true, tags: ["seafood"], src: "GAMBERI AL PASTOR* €16" });
add("tacos", "tacos-polpo", "n_polpo", [], 14, { f: true, tags: ["seafood"], src: "POLPO* €14", legacyEn: 12 });
add("tacos", "tacos-polpo-pastor", "n_polpo_pastor", [], 16, { f: true, tags: ["seafood"], src: "POLPO AL PASTRE* €16 [sic]" });

// QUESADILLAS
add("quesadillas", "q-sincronizada", { keep: "Sincronizada" }, ["tortilla_cheese", "ham", "green_salad", "cream", "sweet_paprika"], 10, { src: "SINCRONIZADA tortilla ripiena di formaggio filante, prosciutto cotto, insalata verde cream e paprika dolce", legacyEn: 8 });
add("quesadillas", "q-pollo", "n_pollo", ["tortilla_cheese", "chicken_strips", "green_salad", "cream", "sweet_paprika"], 14, { src: "POLLO tortilla ripiena di formaggio filante, straccetti di pollo marinato, insalata verde, cream paprika dolce", legacyEn: 8.5 });
add("quesadillas", "q-vegetariana", "n_veg_f", ["tortilla_cheese", "veg_provola", "green_salad", "cream", "sweet_paprika"], 14, { f: true, tags: ["veg-name"], src: "VEGETARIANA tortilla ripiena di formaggio filante con ortaggi* grigliati e ricoperti da un lenzuolo di provola affumicata, insalata verde cream, paprika dolce.", legacyEn: 8.5 });
add("quesadillas", "q-patate-salsiccia", "n_patate_salsiccia", ["tortilla_cheese", "potatoes", "chorizo_spiced", "green_salad", "cream", "sweet_paprika"], 14, { src: "PATATE E SALSICCIA tortilla ripiena di formaggio filante, patate , chorizo (salsiccia speziata), insalata verde, cream, paprika dolce", legacyEn: 9.5 });
add("quesadillas", "q-manzo-pistacchio", "n_manzo_pistacchio", ["tortilla_cheese", "selected_meat", "pistachio_pesto", "cream", "pistachio_flour"], 15, {
  quip: t("In Messico il pistacchio ce l'hanno, ma non hanno ancora capito come utilizzarlo.", "They do have pistachios in Mexico — they just haven't worked out how to use them yet.", "Pistazien gibt es in Mexiko auch – man hat dort nur noch nicht herausgefunden, wie man sie verwendet.", "Au Mexique, ils ont des pistaches… mais n'ont pas encore compris comment les utiliser.", "En México tienen pistacho, pero todavía no han descubierto cómo usarlo."),
  src: "MANZO E PISTACCHIO tortilla ripiena di formaggio filante, carne scelta, pesto al pistacchio, cream, farina di pistacchio (In Messico il pistacchio ce l'hanno, ma non hanno ancora capito come utilizzarlo).", legacyEn: 12.5 });
add("quesadillas", "q-gamberi", "n_gamberi", ["tortilla_cheese", "shrimp_pan", "green_salad", "cream", "sweet_paprika"], 16, { f: true, tags: ["seafood"], src: "GAMBERI tortilla ripiena di formaggio filante, gamberi* saltati in padella, insalata verde, cream, paprika dolce", legacyEn: 14.5 });
add("quesadillas", "q-polpo", "n_polpo", ["tortilla_cheese", "octopus_seared", "green_salad", "cream", "sweet_paprika"], 16, { f: true, tags: ["seafood"], src: "POLPO tortilla ripiena di formaggio filante, polpo* e/o totano* scottato e saltato in padella, insalata verde, cream, paprika dolce", legacyEn: 14.5 });

// BURRITOS
add("burritos", "b-vegetariana", "n_veg_f", ["tortilla_cheese", "veg_provola", "green_salad", "beans", "rice", "cream"], 14, { f: true, tags: ["veg-name"], src: "VEGETARIANA tortilla ripiena di formaggio filante con ortaggi* grigliati e ricoperti da un lenzuolo di provola affumicata, insalata verde fagioli, riso, cream." });
add("burritos", "b-chilli", "n_chilli", ["tortilla_chilli_mince", "melting_cheese", "house_sauce", "green_salad", "avocado", "cream"], 14, { src: "CHILLI tortilla ripiena di carne (macinato misto di suino e manzo, fagioli, cipolla, olio di semi, spezie), formaggio filante, salsa della casa, insalata verde, avocado, cream.", legacyEn: 12 });
add("burritos", "b-pollo", "n_pollo", ["tortilla_chicken_strips", "beans", "onion", "house_sauce", "green_salad", "melting_cheese", "avocado", "cream"], 14, { src: "POLLO tortilla ripiena di straccetti di pollo marinato, fagioli, cipolla, salsa della casa, insalata verde, formaggio filante, avocado, cream.", legacyEn: 12 });
add("burritos", "b-manzo", "n_manzo", ["tortilla_beef_strips", "beans", "onion", "green_salad", "avocado", "cream"], 16, { src: "MANZO tortilla ripiena di straccetti di manzo, fagioli, cipolla, insalata verde, avocado, cream.", legacyEn: 14 });
add("burritos", "b-pistacchio", "n_pistacchio", ["tortilla_pistachio", "green_salad", "melting_cheese", "philadelphia", "avocado", "cream", "pistachio_flour"], 17.5, { src: "PISTACCHIO tortilla ripiena di carne (macinato misto manzo e suino) insieme ad un cremoso pesto al pistacchio e granella rustica di pistacchio insalata verde, formaggio filante, tocchetti di Philadelphia, avocado, cream, farina di pistacchio.", legacyEn: 16 });
add("burritos", "b-mixto", { keep: "Mixto" }, ["tortilla_mixto", "beans", "onion", "rice", "green_salad", "corn", "avocado", "cream"], 16, { src: "MIXTO tortilla ripiena di straccetti di pollo e manzo, fagioli, cipolla, riso, insalata verde, mais, avocado, cream.", legacyEn: 16 });
add("burritos", "b-manzo-suino", "n_manzo_suino", ["tortilla_maialino", "beans", "rice", "green_salad", "corn", "avocado", "cream"], 16, { src: "MANZO E SUINO tortilla ripiena di maialino cotto al forno, straccetti di carne scelta fagioli, riso, insalata verde, mais, avocado, cream.", legacyEn: 16 });
add("burritos", "b-chorizo", { keep: "Chorizo" }, ["tortilla_mexican_sausage", "beans", "green_salad", "avocado", "cream"], 16, { src: "CHORIZO tortilla ripiena di salsiccia alla messicana, fagioli, insalata verde, avocado, cream." });
add("burritos", "b-pork", "n_pork", ["tortilla_pulled", "beans", "green_salad", "avocado", "cream"], 16, { src: "PORK tortilla ripiena di pulled pork, fagioli, insalata verde, avocado, cream." });

// ENCHILADAS (whole category marked as the spiciest dish)
const ench = ["small_salad", "onion_julienne", "cream", "habanero_jalapeno", "avocado", "sweet_paprika", "white_rice"];
add("enchiladas", "e-pollo", "n_pollo", ["ench_chicken", ...ench], 15, { tags: ["spicy"], src: "POLLO tacos ripieni di straccetti di pollo (marinati con peperoncini importati, frutti esotici e spezie), bagnati con la salsa della casa, insalatina verde, cipolla fresca in julienne, cream, habanero e/o jalapeño fresco, avocado, paprika dolce, riso bianco.", legacyEn: 13.5 });
add("enchiladas", "e-manzo", "n_manzo", ["ench_beef", "small_salad", "onion_julienne", "cream", "habanero_chilli", "avocado", "sweet_paprika", "white_rice"], 16, { tags: ["spicy"], src: "MANZO tacos ripieni con straccetti di manzo (carne selezionata**), bagnati con la salsa della casa, insalatina verde, cipolla fresca in julienne, cream, habanero e/o peperoncino fresco, avocado, paprika dolce, riso bianco.", legacyEn: 15 });
add("enchiladas", "e-pork", "n_pork", ["ench_pork", "small_salad", "onion_julienne", "cream", "habanero_chilli", "avocado", "sweet_paprika", "white_rice"], 15, { tags: ["spicy"], src: "PORK tacos ripieni con pulled pork, bagnati con la salsa della casa, insalatina verde, cipolla fresca in julienne, cream, habanero e/o peperoncino fresco, avocado, paprika dolce, riso bianco." });

// PIATTI UNICI
add("piatti-unici", "alambre-suino", "n_alambre_suino", ["alambre_pork", "green_salad", "avocado", "rice", "tortillas"], 16, { src: "ALAMBRE SUINO pulled pork (in succo di frutti esotici, spezie e peperoncini importati), cotto al vapore, insalata verde, avocado, riso, tortillas.", legacyEn: 15.5 });
add("piatti-unici", "alambre-pollo", "n_alambre_pollo", ["alambre_chicken", "peppers", "onion", "smoked_cheese", "green_salad", "avocado", "rice", "tortillas"], 16, { src: "ALAMBRE DI POLLO straccetti di pollo marinati (in succo di frutti esotici, spezie e peperoncini importati), peperoni, cipolla, formaggio affumicato, insalata verde, avocado, riso, tortillas.", legacyEn: 15.5 });
add("piatti-unici", "fajitas-manzo", "n_fajitas_manzo", ["beef_strips", "peppers", "onion", "smoked_cheese", "green_salad", "tortillas"], 18, { src: "FAJITAS DI MANZO straccetti di manzo, peperoni, cipolla, formaggio affumicato, insalata verde, tortillas.", legacyEn: 16 });
add("piatti-unici", "tagliata", "n_tagliata", ["beef_steak", "green_salad", "tortillas"], 20, { src: "TAGLIATA DI MANZO bistecca di bovino, insalata verde, tortillas.", legacyEn: 16 });
add("piatti-unici", "polpo-messicana", "n_polpo_messicana", ["octopus_mex", "onion", "chimichurri", "green_salad"], 22, { f: true, tags: ["seafood"], src: "POLPO ALLA MESSICANA polpo* e/o totano* scottato e saltato con la salsa della casa (leggermente piccante), cipolla, salsa chimichurri, insalata verde.", legacyEn: 18 });
add("piatti-unici", "piatto-chilli", "n_piatto_chilli", ["chilli_terrine"], 16, { src: "PIATTO DI CHILLI terrina con carne (macinato misto di suino e manzo, fagioli, cipolla, olio di semi, spezie), formaggio filante, salsa della casa e terrina con insalata verde, avocado, cream accompagnati da tortillas." });

// MENU DELLO CHEF (no price printed)
add("menu-chef", "menu-chef", "n_menu_chef", ["chef_menu_desc"], null, { priceMissing: true, src: "MENU DELLO CHEF: GUACAMOLE O FONDUTA / TACOS + NOPAL / PIATTO PRINCIPALE O BURRITOS (no price printed)" });

// DOLCI
add("dolci", "dolci-casa", "n_dolci_casa", [], 6.5, { src: "DOLCI SELEZIONE DELLA CASA €6.50" });

// SANGRIA
add("sangria", "sangria", "n_sangria", [], null, { pv: [["n_calice", 5], ["n_mezzo_litro", 9], ["n_litro", 16]], src: "SANGRIA DELLA CASA CALICE € 5.00 | ½ LITRO € 9.00 | 1 LITRO € 16.00", legacyEn: "4 / 7.5 / 12" });

// COCKTAIL
const c = (id, name, d, p, src) => add("cocktail", id, { keep: name }, d ? [d] : [], p, { src });
add("cocktail", "margarita", { keep: "Margarita" }, ["d_margarita"], null, { pv: [[null, 8], ["n_premium", 12]], src: "Margarita € 8.00 / Margarita premium € 12.00 — Tequila Jose Cuervo Especial, Triple Sec, Succo di Lime; disponibile nei gusti classico, mango, frutto della passione, tamarindo, fragola, mandarino verde." });
add("cocktail", "gin-tonic", "n_gin_tonic", [], null, { pv: [[null, 8], ["n_premium", 12]], src: "Gin Tonic: € 8.00 Premium: € 12.00" });
c("pinky-promise", "Pinky Promise", "d_pinky", 10, "Pinky Promise € 10.00 Gin, Succo di Pompelmo Rosa, Tonica, Pepe Nero.");
c("long-island", "Long Island", "d_long_island", 10, "Long Island € 10.00");
c("mezcal-negroni", "Mezcal Negroni", "d_mezcal_negroni", 10, "Mezcal Negroni € 10.00 Campari, Martini Rosso, Mezcal, Cacao Amaro");
c("aperol-spritz", "Aperol Spritz", null, 8, "Aperol Spritz € 8.00");
c("vodka-tonic", "Vodka Tonic", null, 8, "Vodka Tonic € 8.00");
c("negroni", "Negroni", "d_negroni", 8, "Negroni € 8.00");
c("negroni-sbagliato", "Negroni Sbagliato", "d_sbagliato", 8, "Negroni Sbagliato € 8.00");
c("caipiroska", "Caipiroska", "d_caipiroska", 10, "Caipiroska € 10.00");
c("cuba-libre", "Cuba Libre", "d_cuba", 8, "Cuba Libre € 8.00");
c("mojito", "Mojito", "d_mojito", 10, "Mojito € 10.00");
c("rum-coca", "Rum & Coca", null, 8, "Rum & Coca € 8.00");
c("pina-colada", "Piña Colada", "d_pina", 8, "Piña Colada € 8.00");
c("malibu-pina", "Malibù con piña", null, 8, "Malibù con piña € 8.00");
c("daiquiri", "Daiquiri", "d_daiquiri", 8, "Daiquiri € 8.00");
c("sunrise-mimosa", "Tequila Sunrise Mimosa", "d_sunrise_mimosa", 8, "Tequila Sunrise Mimosa € 8.00");
c("moscow-mule", "Moscow Mule", "d_moscow", 8, "Moscow Mule € 8.00");
c("mexican-mule", "Mexican Mule", "d_mexican_mule", 10, "Mexican Mule € 10.00");
c("siciliano-messico", "Un Siciliano in Messico", "d_siciliano", 12, "Un Siciliano In Messico (Inspirato da Martino Tomaselli) € 12.00");
c("calavera-passion", "La Calavera Passion", "d_calavera", 8, "La Calavera Passion € 8.00 Passoã, Sprite");

// ANALCOLICI
add("analcolici", "virgin-mojito", "n_mojito_virgin", ["d_virgin_mojito"], 6, { src: "COCKTAIL \"VERGINI\" Mojito € 6.00 Sprite, Lime, Succo di Lime, Zucchero di Canna, Menta." });
add("analcolici", "virgin-pina", "n_pina_virgin", ["d_pina"], 6, { reviewFlag: "alcohol-uncertain", src: "COCKTAIL \"VERGINI\" Piña Colada € 6.00 Succo D'Ananas, Succo D'Arancia, Batida de Coco, Succo di Lime." });

// MEZCAL & TEQUILA
for (const [sp, label] of [["mezcal", "Mezcal"], ["tequila", "Tequila"]]) {
  add("mezcal-tequila", `${sp}-casa`, { keep: label, suffix: "n_selezione_casa" }, [], 5, { src: `${label} selezione della casa € 5.00` });
  add("mezcal-tequila", `${sp}-medium`, { keep: `${label} Medium` }, [], 7.5, { src: `${label} Medium € 7.50` });
  add("mezcal-tequila", `${sp}-premium`, { keep: `${label} Premium` }, [], 10, { src: `${label} Premium € 10.00` });
}

// BIRRE
add("birre", "corona", { keep: "Corona" }, [], 4, { src: "Corona: € 4.00", legacyEn: 3.5 });
add("birre", "corona-condita", "n_corona_condita", [], 4.5, { src: "Corona Condita: € 4.50", legacyEn: 4 });
add("birre", "corona-michelada", { keep: "Corona Michelada" }, ["d_michelada"], null, { priceMissing: true, src: "Corona Michelada: birra alla messicana (no price printed)", legacyEn: 4 });
add("birre", "heineken", { keep: "Heineken 66 cl" }, [], 6, { src: "Heineken 66cl: € 6.00", legacyEn: 5 });
add("birre", "artigianali", "n_birre_artigianali", [], 7.5, { src: "Birre Artigianali: € 7.50", legacyEn: 6.5 });
add("birre", "franziskaner", { keep: "Franziskaner 50 cl" }, [], 6, { src: "Franziskaner 50cl: € 6.00", legacyEn: 5.5 });
add("birre", "leffe", { keep: "Leffe Blonde / Ambrée / Rouge" }, [], 6, { src: "Leffe Blonde/Ambrée Rouge: € 6.00", legacyEn: 5.5 });

// VINI
add("vini", "vini-casa", "n_vini_casa", ["d_wines"], 20, { from: true, src: "VINI selezione della casa a partire da € 20.00 BIANCO, ROSSO | PROSECCO, SPUMANTE" });
add("vini", "calice-vino", "n_calice_vino", [], 6, { src: "Calice bianco/rosso: € 6.00" });

// BEVANDE
add("bevande", "acqua-piccola", "n_acqua_piccola", [], 1.5, { src: "Acqua naturale piccola: € 1.50", legacyEn: 1 });
add("bevande", "acqua-grande", "n_acqua_grande", [], 2.5, { src: "Acqua naturale grande: € 2.50", legacyEn: 2 });
add("bevande", "frizzante-grande", "n_frizzante_grande", [], 2.5, { src: "Acqua frizzante grande: € 2.50", legacyEn: 2 });
add("bevande", "bevanda-vetro", "n_bevanda_vetro", [], 3, { src: "Bevanda in vetro 33cl: € 3.00", legacyEn: 2 });
add("bevande", "coca-grande", "n_coca_grande", [], 5, { src: "Coca Cola grande: € 5.00", legacyEn: 4.5 });

// FINE PASTO
add("fine-pasto", "amari", "n_amari", [], 3.5, { src: "FINE PASTO Amari e liquori € 3.50" });

export const ITEMS = I;

// ---------------------------------------------------------------- menu-level notes
export const NOTES = {
  addons: t(
    "Aggiunte € 3 cad.: guacamole, pico de gallo, riso, fagioli, nopal (pala di fico d'India), formaggio",
    "Extras € 3 each: guacamole, pico de gallo, rice, beans, nopal (prickly-pear cactus pad), cheese",
    "Extras je 3 €: Guacamole, Pico de Gallo, Reis, Bohnen, Nopal (Feigenkaktus-Blatt), Käse",
    "Suppléments 3 € chacun : guacamole, pico de gallo, riz, haricots, nopal (raquette de figuier de Barbarie), fromage",
    "Extras 3 € cada uno: guacamole, pico de gallo, arroz, frijoles, nopal, queso"),
  frozen: t("* prodotto surgelato", "* frozen product", "* tiefgekühltes Produkt", "* produit surgelé", "* producto congelado"),
  cover: t("Coperto € 2,50 — il coperto include ogni posto occupato, anche senza consumazione", "Cover charge € 2.50 per seat occupied, even without ordering", "Gedeck 2,50 € pro besetztem Platz, auch ohne Bestellung", "Couvert 2,50 € par place occupée, même sans consommation", "Cubierto 2,50 € por plaza ocupada, aunque no se consuma"),
  each_min3: t("cad. · minimo 3 pezzi", "each · minimum 3 pieces", "pro Stück · mind. 3 Stück", "pièce · minimum 3", "c/u · mínimo 3 unidades"),
  from: t("da", "from", "ab", "à partir de", "desde"),
  priceMissing: t("Prezzo non indicato sul menù — chiedere allo staff", "Price not shown on the menu — please ask the staff", "Preis nicht auf der Karte angegeben – bitte beim Personal erfragen", "Prix non indiqué sur la carte — demandez au personnel", "Precio no indicado en la carta: pregunte al personal"),
  alcoholUncertain: t("Contiene Batida de Coco: chiedere allo staff se è analcolica", "Contains Batida de Coco — ask the staff whether it is alcohol-free", "Enthält Batida de Coco – bitte erfragen, ob alkoholfrei", "Contient de la Batida de Coco — demandez si elle est sans alcool", "Contiene Batida de Coco: pregunte si es sin alcohol"),
  allergensIntro: t(
    "Il menù elenca le 14 categorie di allergeni presenti nei nostri alimenti e bevande, ma non le indica piatto per piatto. Per allergie, intolleranze, celiachia o dieta vegana chiedete sempre allo staff prima di ordinare.",
    "The menu lists the 14 allergen groups present in the food and drinks, but not dish by dish. For allergies, intolerances, coeliac disease or a vegan diet, always ask the staff before ordering.",
    "Die Karte nennt die 14 Allergengruppen, die in Speisen und Getränken vorkommen, jedoch nicht pro Gericht. Bei Allergien, Unverträglichkeiten, Zöliakie oder veganer Ernährung bitte vor der Bestellung das Personal fragen.",
    "La carte indique les 14 groupes d'allergènes présents dans les plats et boissons, mais pas plat par plat. En cas d'allergie, d'intolérance, de maladie cœliaque ou de régime végétalien, demandez toujours au personnel avant de commander.",
    "La carta indica los 14 grupos de alérgenos presentes en comidas y bebidas, pero no plato por plato. En caso de alergias, intolerancias, celiaquía o dieta vegana, pregunte siempre al personal antes de pedir."),
  vegName: t("Vegetariano nel nome del piatto — confermare gli ingredienti con lo staff", "Named vegetarian on the menu — please confirm ingredients with the staff", "Laut Karte vegetarisch – Zutaten bitte beim Personal bestätigen", "Indiqué végétarien sur la carte — confirmez les ingrédients auprès du personnel", "Vegetariano según la carta: confirme los ingredientes con el personal"),
};

// EU Regulation 1169/2011, Annex II — names as printed on the Italian menu, with the
// standard wording used for the official EU language versions.
export const ALLERGENS = [
  t("Cereali contenenti glutine", "Cereals containing gluten", "Glutenhaltiges Getreide", "Céréales contenant du gluten", "Cereales que contienen gluten"),
  t("Crostacei", "Crustaceans", "Krebstiere", "Crustacés", "Crustáceos"),
  t("Uova", "Eggs", "Eier", "Œufs", "Huevos"),
  t("Pesce", "Fish", "Fisch", "Poissons", "Pescado"),
  t("Arachidi", "Peanuts", "Erdnüsse", "Arachides", "Cacahuetes"),
  t("Soia", "Soybeans", "Soja", "Soja", "Soja"),
  t("Latte (incluso lattosio)", "Milk (including lactose)", "Milch (einschließlich Laktose)", "Lait (y compris lactose)", "Leche (incluida la lactosa)"),
  t("Frutta a guscio", "Nuts", "Schalenfrüchte", "Fruits à coque", "Frutos de cáscara"),
  t("Sedano", "Celery", "Sellerie", "Céleri", "Apio"),
  t("Senape", "Mustard", "Senf", "Moutarde", "Mostaza"),
  t("Semi di sesamo", "Sesame seeds", "Sesamsamen", "Graines de sésame", "Granos de sésamo"),
  t("Anidride solforosa e solfiti", "Sulphur dioxide and sulphites", "Schwefeldioxid und Sulphite", "Anhydride sulfureux et sulfites", "Dióxido de azufre y sulfitos"),
  t("Lupini", "Lupin", "Lupinen", "Lupin", "Altramuces"),
  t("Molluschi", "Molluscs", "Weichtiere", "Mollusques", "Moluscos"),
];
