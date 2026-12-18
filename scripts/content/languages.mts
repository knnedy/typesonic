// Sources and rules for the texts in languages other than English.
import type { Script } from "./text.mts";

export type LanguageCode = "es" | "fr" | "de" | "sw";

export type Language = {
  code: LanguageCode;
  script: Script;
  /** Project Gutenberg book ids, originally written in the language. */
  books: number[];
  /** Wikipedia's best articles, or null to read its longest ones instead. */
  featured: string | null;
  quotes:
    | { from: "wikiquote"; skipped: RegExp; people: string[] }
    | { from: "methali" };
  /** Passages containing these are skipped: slurs, violence, sex, death. */
  unwanted: RegExp;
  /** Spelling that reads as a mistake today. */
  dated: RegExp | null;
  /** Old opinions on groups of people, in quotes and proverbs. */
  unwantedQuote: RegExp;
  /** Book furniture: chapter headings, notes, illustrations. */
  furniture: RegExp;
  /** Nouns are capitalised, as in German, so capitals don't mean a name. */
  capitalNouns?: boolean;
  /** Apostrophes allowed in a passage; French elides with them all the time. */
  apostrophes: number;
  /** Turns the language's typography into what its keyboards type. */
  plain(text: string): string;
};

/** Whole words only: `\b` doesn't know accented letters. */
const words = (list: string) =>
  new RegExp(`(?<![\\p{L}])(?:${list})(?![\\p{L}])`, "iu");

const replaceAll = (text: string, pairs: [RegExp, string][]) =>
  pairs.reduce((result, [from, to]) => result.replace(from, to), text);

const word = (list: string) => new RegExp(`(?<![\\p{L}])(?:${list})(?![\\p{L}])`, "gu");

const SPANISH: Language = {
  code: "es",
  script: {
    letters: "áéíóúüñÁÉÍÓÚÜÑ¿¡",
    upper: "A-ZÁÉÍÓÚÜÑ",
    opening: "¿¡",
    abbreviations:
      "[A-ZÁÉÍÓÚÑ]|Sr|Sra|Srta|Dr|Dra|D|Dña|Ud|Uds|Vd|Vds|St|etc|pág|núm|vol|aprox|p\\.ej",
  },
  books: [
    2000, 49836, 55514, 17013, 13507, 21282, 17073, 17340, 19898, 27738, 60464,
    9980, 15725, 23600, 64974, 22899, 24536, 15532, 20011, 23236, 78052, 53552,
  ],
  featured: "Categoría:Wikipedia:Artículos destacados",
  quotes: {
    from: "wikiquote",
    skipped:
      /atribuid|sobre |citas sobre|referencias|bibliograf|enlaces|véase|fuentes|dudos|apócrif|errónea/i,
    people: [
      "Miguel de Cervantes", "Francisco de Quevedo", "Lope de Vega",
      "Pedro Calderón de la Barca", "Baltasar Gracián", "Benito Pérez Galdós",
      "Gustavo Adolfo Bécquer", "José Martí", "Miguel de Unamuno",
      "Antonio Machado", "Rubén Darío", "Santiago Ramón y Cajal",
      "Leopoldo Alas", "Mariano José de Larra", "Emilia Pardo Bazán",
      "Concepción Arenal", "Jacinto Benavente", "Ramón del Valle-Inclán",
      "Juan Valera", "Simón Bolívar", "Domingo Faustino Sarmiento", "Amado Nervo",
      "Juan Montalvo", "Ricardo Palma", "Rosalía de Castro", "Teresa de Jesús",
      "Juan Luis Vives", "Benito Juárez", "José Enrique Rodó", "Horacio Quiroga",
      "Jorge Manrique", "Ramón de Campoamor", "José de Espronceda",
      "Benito Jerónimo Feijoo", "Gaspar Melchor de Jovellanos",
      "Vicente Blasco Ibáñez", "José Ingenieros", "Armando Palacio Valdés",
      "Leopoldo Lugones", "Manuel González Prada", "Francisco de Goya",
    ],
  },
  unwanted: words(
    "negr[oa]s?|indios?|salvajes?|moros?|judí[oa]s?|gitan[oa]s?|maricón|puta\\w*|ramera\\w*|prostitu\\w*|viola\\w*|sexo|sexual\\w*|desnud\\w*|senos?|eróti\\w*|suicid\\w*|asesin\\w*|mat(ar|ó|aron|ado|ando|aba)|muert[eoa]s?|muri\\w*|morir\\w*|cadáver\\w*|degoll\\w*|ahorc\\w*|ejecuci\\w*|ejecut\\w*|masacre\\w*|genocid\\w*|holocausto|nazis?|hitler|terroris\\w*|bomba\\w*|tortur\\w*|abus\\w*|esclav\\w*|racis\\w*|fascis\\w*|apuñal\\w*|estrangul\\w*|veneno\\w*|envenen\\w*|sangre\\w*|sangrient\\w*|borrach\\w*|opio|cocaína|cáncer|víctimas?|armas?|fusil\\w*|pistola\\w*|aborto\\w*|incest\\w*|idiota\\w*|imbécil\\w*|loc[oa]s"
  ),
  dated: words(
    "vuesa|vuesas|agora|mesmo|mesma|desta|deste|destos|destas|dello|della|dellos|quál|quándo|dijérades|fuérades|vos|vuesamerced|habedes|tenedes|fizo|ansí|asaz|empero|harto"
  ),
  unwantedQuote: words(
    "razas?|mahometan\\w*|musulman\\w*|islam\\w*|cristian\\w*|católic\\w*|protestant\\w*|ateo\\w*|infieles|blancos|mujer(es)? (es|son)|la mujer|las mujeres"
  ),
  furniture: /\b(capítulo|nota|ilustración|gutenberg)\b|;.*;.*;/i,
  apostrophes: 5,
  plain: (text) =>
    replaceAll(text, [
      // The 1959 spelling reform dropped these accents.
      [word("á"), "a"],
      [word("é"), "e"],
      [word("ó"), "o"],
      [word("ú"), "u"],
      [word("fué"), "fue"],
      [word("Fué"), "Fue"],
      [word("dió"), "dio"],
      [word("vió"), "vio"],
      [word("fuí"), "fui"],
      [word("pié"), "pie"],
      [word("piés"), "pies"],
      [/[«»]/g, '"'],
    ]),
};

const FRENCH: Language = {
  code: "fr",
  script: {
    letters: "àâçéèêëîïôùûüÿÀÂÇÉÈÊËÎÏÔÙÛÜŸ",
    upper: "A-ZÀÂÇÉÈÊËÎÏÔÙÛÜŸ",
    opening: "",
    abbreviations:
      "[A-ZÀÂÇÉÈÊ]|M|MM|Mme|Mmes|Mlle|Mlles|Dr|St|Ste|etc|cf|av|apr|J\\.-C|p\\.ex|vol|env|Mgr",
  },
  books: [
    2650, 17989, 13951, 4650, 14155, 17489, 32854, 38674, 5097, 4791,
    19657, 14287, 10775, 798, 5711, 14790, 62215, 13846, 2419,
  ],
  featured: "Catégorie:Article de qualité",
  quotes: {
    from: "wikiquote",
    skipped:
      /attribu|apocryph|douteu|à propos|sur |références|voir aussi|liens|notes|bibliographie|sources/i,
    people: [
      "Victor Hugo", "Voltaire", "Jean-Jacques Rousseau", "Montesquieu",
      "Denis Diderot", "Blaise Pascal", "René Descartes", "Michel de Montaigne",
      "Molière", "Jean de La Fontaine", "François de La Rochefoucauld",
      "Jean de La Bruyère", "Honoré de Balzac", "Gustave Flaubert", "Stendhal",
      "Alexandre Dumas", "Émile Zola", "Guy de Maupassant", "George Sand",
      "Alfred de Musset", "Charles Baudelaire", "Alphonse de Lamartine",
      "Alexis de Tocqueville", "Anatole France", "Marcel Proust", "Jules Verne",
      "Nicolas de Chamfort", "Vauvenargues", "Joseph Joubert",
      "Antoine de Rivarol", "Jean Racine", "Pierre Corneille", "Nicolas Boileau",
      "Germaine de Staël", "François-René de Chateaubriand", "Henri Bergson",
      "Romain Rolland", "Paul Valéry", "Antoine de Saint-Exupéry", "Jules Renard",
      "Charles Péguy", "Alain", "Louis Pasteur", "Joseph de Maistre",
      "Sully Prudhomme", "Edmond Rostand", "Jean Jaurès", "Victor Cousin",
    ],
  },
  unwanted: words(
    "nègres?|négresses?|sauvages?|indiens?|juifs?|juives?|bohémiens?|tziganes?|pédés?|putains?|catins?|prostitu\\w*|viol|viols|violée?s?|violer|sexe|sexuel\\w*|nue?s?|seins?|éroti\\w*|suicid\\w*|meurt\\w*|assassin\\w*|tue|tuer|tué\\w*|tuait|mort|morts|morte|mortes|mourir|mourut|meurt|cadavres?|décapit\\w*|pendu\\w*|exécut\\w*|massacre\\w*|génocid\\w*|holocauste|nazis?|hitler|terroris\\w*|bombe\\w*|tortur\\w*|abus\\w*|esclave\\w*|racis\\w*|fascis\\w*|poignard\\w*|étrangl\\w*|poison\\w*|empoisonn\\w*|sang|sanglant\\w*|ivre\\w*|ivrogne\\w*|opium|cocaïne|cancer|victimes?|armes?|fusils?|pistolets?|avortement\\w*|inceste\\w*|idiots?|imbéciles?|fous|folles"
  ),
  dated: words(
    "avoit|avois|avoient|étoit|étois|étoient|faisoit|disoit|pouvoit|vouloit|devoit|savoit|alloit|venoit|connoître|paroître|connoissance|foiblesse|françois|angloise?s?|sçavoir|scavoir"
  ),
  unwantedQuote: words(
    "races?|mahométan\\w*|musulman\\w*|islam\\w*|chrétien\\w*|catholique\\w*|protestant\\w*|athée\\w*|infidèles?|blancs|la femme|les femmes|une femme|femmes? (est|sont)"
  ),
  furniture: /\b(chapitre|note|illustration|gutenberg)\b|;.*;.*;/i,
  apostrophes: 14,
  plain: (text) =>
    replaceAll(text, [
      [/«\s*/g, '"'],
      [/\s*»/g, '"'],
      [/[\u00a0\u202f\u2009 ]+([;:!?])/g, "$1"],
      [/œ/g, "oe"],
      [/Œ/g, "Oe"],
      [/æ/g, "ae"],
      [/Æ/g, "Ae"],
    ]),
};

const GERMAN: Language = {
  code: "de",
  capitalNouns: true,
  script: {
    letters: "äöüßÄÖÜ",
    upper: "A-ZÄÖÜ",
    opening: "",
    abbreviations:
      "[A-ZÄÖÜ]|\\d+|Dr|Hr|Fr|Prof|St|Nr|bzw|ca|etc|usw|vgl|z\\.B|d\\.h|u\\.a|v\\.Chr|n\\.Chr|Jh|Mio|Mrd|Bd|S|evtl|ggf|sog",
  },
  books: [
    22367, 7205, 35312, 5323, 47406, 34811, 65661, 69327, 41907,
    75802, 2499, 12108, 21989, 21593, 29376, 38126, 50277,
  ],
  featured: "Kategorie:Wikipedia:Exzellent",
  quotes: {
    from: "wikiquote",
    skipped:
      /zugeschrieben|über |weblinks|quellen|einzelnachweise|siehe auch|unbelegt|nicht verifiziert|falsch|literatur/i,
    people: [
      "Johann Wolfgang von Goethe", "Friedrich Schiller", "Gotthold Ephraim Lessing",
      "Immanuel Kant", "Friedrich Nietzsche", "Arthur Schopenhauer",
      "Heinrich Heine", "Georg Christoph Lichtenberg", "Marie von Ebner-Eschenbach",
      "Theodor Fontane", "Wilhelm Busch", "Johann Gottfried Herder", "Novalis",
      "Friedrich Hölderlin", "Jean Paul", "Christian Morgenstern",
      "Rainer Maria Rilke", "Franz Kafka", "Sigmund Freud", "Karl Kraus",
      "Kurt Tucholsky", "Theodor Storm", "Gottfried Keller", "Adalbert Stifter",
      "Wilhelm von Humboldt", "Alexander von Humboldt", "Johann Nestroy",
      "Franz Grillparzer", "Friedrich Rückert", "Matthias Claudius",
      "Joseph von Eichendorff", "Ludwig Börne", "Peter Rosegger",
      "Berthold Auerbach", "Friedrich Hebbel", "Christian Fürchtegott Gellert",
      "Jeremias Gotthelf", "Max Planck", "Hugo von Hofmannsthal", "Stefan Zweig",
      "Bertha von Suttner", "Ludwig van Beethoven", "Johann Peter Hebel",
    ],
  },
  unwanted: words(
    "neger\\w*|wilden?|indianer\\w*|juden?|jüd\\w*|zigeuner\\w*|schwul\\w*|hure\\w*|dirne\\w*|prostitu\\w*|vergewaltig\\w*|sex\\w*|nackt\\w*|brüste?|eroti\\w*|selbstmord\\w*|suizid\\w*|mord\\w*|mörder\\w*|ermord\\w*|töte\\w*|getötet\\w*|tot|tote[nmr]?|tod\\w*|stirbt|starb\\w*|sterben|gestorben|leiche\\w*|enthaupt\\w*|gehängt|erhängt|hinricht\\w*|massaker\\w*|völkermord\\w*|holocaust|nazis?|hitler|terror\\w*|bombe\\w*|folter\\w*|missbrauch\\w*|sklave\\w*|rassis\\w*|faschis\\w*|erstoch\\w*|erwürg\\w*|gift\\w*|vergift\\w*|blut\\w*|betrunken\\w*|säufer\\w*|opium|kokain|krebs|opfer\\w*|waffe\\w*|gewehr\\w*|pistole\\w*|abtreibung\\w*|inzest\\w*|idiot\\w*|verdammt\\w*"
  ),
  dated: words(
    "thür\\w*|thor|thore|theil\\w*|thun|thut|that|thaten|noth|muth\\w*|giebt|seyn|bey|brod|thal|thräne\\w*|thier\\w*|werth\\w*|rath|räthsel\\w*|todt\\w*|blos|hülfe"
  ),
  unwantedQuote: words(
    "rassen?|mohammedaner\\w*|muslim\\w*|islam\\w*|christ\\w*|katholi\\w*|protestant\\w*|atheis\\w*|ungläubig\\w*|weiße[nr]?|das weib|die weiber|die frauen|eine frau|frauen (sind|haben)|weiber"
  ),
  furniture: /\b(kapitel|anmerkung|fußnote|abbildung|gutenberg)\b|;.*;.*;/i,
  apostrophes: 5,
  plain: (text) =>
    replaceAll(text, [
      [/[„“”»«]/g, '"'],
      [/[‚‘›‹]/g, "'"],
      // The 1996 spelling reform: ss after a short vowel.
      [word("daß"), "dass"],
      [word("Daß"), "Dass"],
      [/(?<![\p{L}])(m|M)uß(te|ten|test|tet)?(?![\p{L}])/gu, "$1uss$2"],
      [/(?<![\p{L}])(w|W)ußte(n|st|t)?(?![\p{L}])/gu, "$1usste$2"],
      [/(?<![\p{L}])(l|L)äßt(?![\p{L}])/gu, "$1ässt"],
      [/(?<![\p{L}])(l|L)aß(?![\p{L}])/gu, "$1ass"],
      [/(?<![\p{L}])(g|G)ewiß(?![\p{L}])/gu, "$1ewiss"],
      [/(?<![\p{L}])(b|B)ißchen(?![\p{L}])/gu, "$1isschen"],
      [/(?<![\p{L}])(S|s)chluß(?![\p{L}])/gu, "$1chluss"],
      [/(?<![\p{L}])(F|f)luß(?![\p{L}])/gu, "$1luss"],
      [/(?<![\p{L}])(H|h)aß(?![\p{L}])/gu, "$1ass"],
      [/(?<![\p{L}])(K|k)uß(?![\p{L}])/gu, "$1uss"],
      [/(?<![\p{L}])(S|s)chloß(?![\p{L}])/gu, "$1chloss"],
      [/(?<![\p{L}])(f|F)aßte(n)?(?![\p{L}])/gu, "$1asste$2"],
      [/(?<![\p{L}])(p|P)aßte(n)?(?![\p{L}])/gu, "$1asste$2"],
      [/(?<![\p{L}])(i|I)ßt(?![\p{L}])/gu, "$1sst"],
      [/(?<![\p{L}])(v|V)ergißt(?![\p{L}])/gu, "$1ergisst"],
      [/(?<![\p{L}])(m|M)ißt(?![\p{L}])/gu, "$1isst"],
      [/(?<![\p{L}])(n|N)aß(?![\p{L}])/gu, "$1ass"],
    ]),
};

const SWAHILI: Language = {
  code: "sw",
  script: {
    letters: "",
    upper: "A-Z",
    opening: "",
    abbreviations: "[A-Z]|Dkt|Bw|Bi|Prof|Mt|k\\.m|n\\.k|BK|KK",
  },
  books: [],
  featured: null,
  quotes: { from: "methali" },
  unwanted: words(
    "mavi|kinyesi|mkojo|mikojo|uchi|ngono|kubaka|ubakaji|alibakwa|malaya|kahaba|ukahaba|uzinzi|mzinzi|wazinzi|shoga|mashoga|msenge|mkundu|matako|mshenzi|washenzi|kafiri|makafiri|damu|maiti|kifo|vifo|kufa|amekufa|alikufa|walikufa|wamekufa|afe|kuua|aliua|waliua|aliuawa|waliuawa|kuuawa|muuaji|wauaji|mauaji|kujiua|alijiua|bunduki|silaha|mtumwa|watumwa|utumwa|mlevi|walevi|ulevi|pombe|bangi|kansa|saratani|ukimwi|mashambulizi|ugaidi|magaidi|bomu|mabomu|mateso|kutesa|kunyonga|alinyongwa|sumu|ubaguzi|ngozi nyeusi|mwanamke ni|wanawake ni"
  ),
  dated: null,
  unwantedQuote: words(
    "mke|mwanamke|wanawake|mume|waume|mtumwa|watumwa|mjakazi|kijakazi|mzungu|wazungu|mhindi|wahindi|mwarabu|waarabu|kafiri|mkristo|mwislamu"
  ),
  furniture: /\b(gutenberg|tazama pia|marejeo|viungo vya nje)\b|;.*;.*;/i,
  apostrophes: 5,
  plain: (text) => text,
};

export const LANGUAGES = [SPANISH, FRENCH, GERMAN, SWAHILI];
