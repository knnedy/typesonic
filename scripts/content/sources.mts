/** Project Gutenberg book ids. Titles and authors are read from the files. */
export const BOOKS = [
  11, 12, 16, 35, 36, 45, 46, 54, 55, 74, 84, 98, 103, 108, 113, 120, 159, 164,
  205, 215, 236, 244, 271, 289, 308, 345, 500, 514, 778, 834, 902, 910, 1257,
  1260, 1342, 1400, 1661, 1874, 2591, 2781, 2852, 5230, 64317,
];

/** How many of Wikipedia's roughly 7,000 featured articles to read. */
export const ARTICLES = 1600;

export type Language = "typescript" | "python" | "go" | "rust" | "sql" | "web";

type Repo = {
  repo: string;
  branch: string;
  license: string;
  languages: Partial<Record<Language, RegExp>>;
};

// Only permissive licenses. Their texts are saved next to the content.
export const REPOS: Repo[] = [
  {
    repo: "TheAlgorithms/TypeScript",
    branch: "master",
    license: "MIT",
    languages: { typescript: /^(?!.*test).*\.ts$/ },
  },
  {
    repo: "toss/es-toolkit",
    branch: "main",
    license: "MIT",
    languages: { typescript: /^src\/(?!.*(spec|test|_internal)).*\.ts$/ },
  },
  {
    repo: "pmndrs/zustand",
    branch: "main",
    license: "MIT",
    languages: { typescript: /^(src|examples)\/.*\.tsx?$/ },
  },
  {
    repo: "TheAlgorithms/Python",
    branch: "master",
    license: "MIT",
    languages: { python: /^(?!.*test).*\.py$/ },
  },
  {
    repo: "TheAlgorithms/Go",
    branch: "master",
    license: "MIT",
    languages: { go: /^(?!.*_test).*\.go$/ },
  },
  {
    repo: "TheAlgorithms/Rust",
    branch: "master",
    license: "MIT",
    languages: { rust: /^src\/.*\.rs$/ },
  },
  {
    repo: "mdn/css-examples",
    branch: "main",
    license: "CC0-1.0",
    languages: { web: /\.(html|css)$/ },
  },
];

export const POSTGRES = {
  repo: "postgres/postgres",
  branch: "master",
  license: "PostgreSQL",
  files:
    "select select_distinct select_having select_implicit join aggregates window subselect with union case insert insert_conflict update delete returning create_table create_view triggers groupingsets limit numeric date strings arrays jsonb rangefuncs merge".split(
      " "
    ),
};

/** Passages containing these are skipped: slurs, violence, dated language. */
export const UNWANTED =
  /\b(negro\w*|nigg\w*|savages?|injun\w*|squaw\w*|gyps\w+|heathen\w*|jew\w*|darky|darkies|coloured|orientals?|chinaman|chinamen|cannibal\w*|barbarian\w*|cripple\w*|lunatic\w*|idiot\w*|queer\w*|whore\w*|harlot\w*|bastard\w*|bitch\w*|damn\w*|rap(e|ed|es|ing|ist)|sex\w*|naked\w*|nud(e|ity)|breasts?|erotic\w*|porn\w*|prostitut\w*|suicid\w*|murder\w*|kill\w*|slay|slain|corpses?|behead\w*|hang(ed|ing)|execut(ed|ion)\w*|assassin\w*|massacre\w*|genocid\w*|holocaust|nazis?|hitler|terroris\w*|bomb\w*|tortur\w*|abus\w*|assault\w*|molest\w*|slave\w*|enslave\w*|lynch\w*|ku klux|racis\w*|fascis\w*|stabb\w*|strangl\w*|poison\w*|blood\w*|gore|whip\w*|flog\w*|opium|cocaine|heroin|drunk\w*|cancer|died|death\w*|dead|victims?|casualt\w*|weapons?|guns?|rifles?|war crimes?|abortion\w*|incest\w*|pedophil\w*)\b/i;

/** Spelling and grammar that reads as a mistake today. */
export const DATED =
  /\b(thou|thee|thy|thine|hath|doth|hast|dost|art thou|shew\w*|whilst|betwixt|'tis|'twas|'twere|o'er|ere|nay|prithee|hither|thither|whither|wherefore|unto|to-day|to-morrow|to-night|ain't|warn't|yer|ye|o'|an'|th'|d'ye|connexion|gaol|waggon\w*|ejaculat\w*)(?![\w'])/i;
