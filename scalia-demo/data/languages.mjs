// The 25 supported languages. `code` = BCP-47 tag used in <html lang>, `path` = URL folder.
// `aliases` feed the searchable language selector (English name, transliterations, endonyms
// without diacritics, common country hints). `match` = browser language tags that map here.
// `fromAfter` = the "from €X" word (ui.priceFrom) follows the price, joined by this string
// (ja €20.00から, ko €20.00부터, zh €20.00起, tr €20,00 ve üzeri, hu 20,00 €-tól); otherwise it precedes it.
export const LANGUAGES = [
  { code: "it", path: "it", native: "Italiano", english: "Italian", locale: "it-IT", og: "it_IT", aliases: ["italiano", "italian", "italienisch", "italia"] },
  { code: "en", path: "en", native: "English", english: "English", locale: "en-GB", og: "en_GB", aliases: ["inglese", "englisch", "anglais", "ingles", "uk", "us"] },
  { code: "de", path: "de", native: "Deutsch", english: "German", locale: "de-DE", og: "de_DE", aliases: ["tedesco", "allemand", "aleman", "deutschland", "osterreich", "schweiz"] },
  { code: "fr", path: "fr", native: "Français", english: "French", locale: "fr-FR", og: "fr_FR", aliases: ["francese", "francais", "franzosisch", "frances"] },
  { code: "es", path: "es", native: "Español", english: "Spanish", locale: "es-ES", og: "es_ES", aliases: ["spagnolo", "espanol", "castellano", "spanisch", "mexico"] },
  { code: "ro", path: "ro", native: "Română", english: "Romanian", locale: "ro-RO", og: "ro_RO", aliases: ["romana", "rumeno", "rumanisch", "moldova", "moldoveneasca"] },
  { code: "pl", path: "pl", native: "Polski", english: "Polish", locale: "pl-PL", og: "pl_PL", aliases: ["polski", "polacco", "polnisch", "polska"] },
  { code: "pt", path: "pt", native: "Português", english: "Portuguese", locale: "pt-PT", og: "pt_PT", aliases: ["portugues", "portoghese", "brasil", "brazil", "portugal"] },
  { code: "nl", path: "nl", native: "Nederlands", english: "Dutch", locale: "nl-NL", og: "nl_NL", aliases: ["olandese", "hollands", "vlaams", "flemish", "niederlandisch"] },
  { code: "el", path: "el", native: "Ελληνικά", english: "Greek", locale: "el-GR", og: "el_GR", aliases: ["ellinika", "elliniká", "greco", "griechisch", "hellenic"] },
  { code: "sq", path: "sq", native: "Shqip", english: "Albanian", locale: "sq-AL", og: "sq_AL", aliases: ["shqip", "albanese", "albanisch", "shqiperi", "kosova"] },
  { code: "ja", fromAfter: "", path: "ja", native: "日本語", english: "Japanese", locale: "ja-JP", og: "ja_JP", aliases: ["nihongo", "nippongo", "giapponese", "japanisch", "にほんご"] },
  { code: "zh-Hans", fromAfter: "", path: "zh-hans", native: "简体中文", english: "Chinese (Simplified)", locale: "zh-Hans-CN", og: "zh_CN", aliases: ["zhongwen", "jianti", "jiantizi", "putonghua", "mandarin", "cinese", "chinese simplified", "中文", "简体", "汉语"] },
  { code: "zh-Hant", fromAfter: "", path: "zh-hant", native: "繁體中文", english: "Chinese (Traditional)", locale: "zh-Hant-TW", og: "zh_TW", aliases: ["zhongwen", "fanti", "fantizi", "taiwan", "hong kong", "cantonese", "cinese tradizionale", "chinese traditional", "中文", "繁體", "繁体", "國語"] },
  { code: "ko", fromAfter: "", path: "ko", native: "한국어", english: "Korean", locale: "ko-KR", og: "ko_KR", aliases: ["hangugeo", "hanguk", "coreano", "koreanisch", "hangul", "조선어"] },
  { code: "ar", path: "ar", native: "العربية", english: "Arabic", locale: "ar", og: "ar_AR", dir: "rtl", aliases: ["arabiya", "al-arabiya", "arabo", "arabisch", "arabe", "عربي"] },
  { code: "tr", fromAfter: " ", path: "tr", native: "Türkçe", english: "Turkish", locale: "tr-TR", og: "tr_TR", aliases: ["turkce", "turco", "turkisch", "turkiye"] },
  { code: "uk", path: "uk", native: "Українська", english: "Ukrainian", locale: "uk-UA", og: "uk_UA", aliases: ["ukrainska", "ukrainian", "ucraino", "ukrainisch", "україна"] },
  { code: "ru", path: "ru", native: "Русский", english: "Russian", locale: "ru-RU", og: "ru_RU", aliases: ["russkiy", "russkij", "russo", "russisch", "русский язык"] },
  { code: "cs", path: "cs", native: "Čeština", english: "Czech", locale: "cs-CZ", og: "cs_CZ", aliases: ["cestina", "cesky", "ceco", "tschechisch", "czech"] },
  { code: "hu", fromAfter: "", path: "hu", native: "Magyar", english: "Hungarian", locale: "hu-HU", og: "hu_HU", aliases: ["magyar", "ungherese", "ungarisch", "hongrois"] },
  { code: "sv", path: "sv", native: "Svenska", english: "Swedish", locale: "sv-SE", og: "sv_SE", aliases: ["svenska", "svedese", "schwedisch", "sverige"] },
  { code: "da", path: "da", native: "Dansk", english: "Danish", locale: "da-DK", og: "da_DK", aliases: ["dansk", "danese", "danisch", "danmark"] },
  { code: "nb", path: "nb", native: "Norsk bokmål", english: "Norwegian Bokmål", locale: "nb-NO", og: "nb_NO", aliases: ["norsk", "bokmal", "norwegian", "norvegese", "norwegisch", "no", "nynorsk", "norge"] },
  { code: "hr", path: "hr", native: "Hrvatski", english: "Croatian", locale: "hr-HR", og: "hr_HR", aliases: ["hrvatski", "croato", "kroatisch", "hrvatska"] },
];
export const ALL_LANGS = LANGUAGES.map((l) => l.code);
export const ORIGINAL_LANGS = ["it", "en", "de", "fr", "es"];
export const NEW_LANGS = ALL_LANGS.filter((c) => !ORIGINAL_LANGS.includes(c));
export const BY_CODE = Object.fromEntries(LANGUAGES.map((l) => [l.code, l]));
