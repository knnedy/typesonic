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

/** Cut-up quotes, and old opinions on groups of people. */
export const UNWANTED_QUOTE =
  /\.\.|&|[,;:.!?] -|\b(races?|mohammedan\w*|muslims?|islam\w*|hindus?|christian\w*|catholic\w*|protestant\w*|papists?|popery|atheis\w*|infidels?|indians?|irish\w*|whites?|blacks?|shrews?|wives|inferior\w*|superior being|a woman|wom[ae]n (is|are|has|have|was|were)|(all|most|of) women)\b/i;

/**
 * Pages to read on Wikiquote: people who wrote in English and died before 1955,
 * so neither the words nor a translation are under copyright.
 */
export const QUOTED = [
  "Abigail Adams", "Abraham Lincoln", "Ada Lovelace", "Adam Smith",
  "Alexander Graham Bell", "Alexander Hamilton", "Alexander Pope",
  "Alfred, Lord Tennyson", "Ambrose Bierce", "Anne Brontë", "Arthur Conan Doyle",
  "Benjamin Disraeli", "Benjamin Franklin", "Booker T. Washington",
  "Charles Babbage", "Charles Caleb Colton", "Charles Darwin", "Charles Dickens",
  "Charles Lamb", "Charlotte Brontë", "David Hume", "Edgar Allan Poe",
  "Edith Wharton", "Edmund Burke", "Edward Gibbon", "Elbert Hubbard",
  "Elizabeth Barrett Browning", "Elizabeth Cady Stanton", "Elizabeth Gaskell",
  "Emily Brontë", "Emily Dickinson", "F. Scott Fitzgerald", "Florence Nightingale",
  "Francis Bacon", "Frederick Douglass", "G. K. Chesterton", "George Berkeley",
  "George Bernard Shaw", "George Eliot", "George Washington",
  "Harriet Beecher Stowe", "Henry David Thoreau", "Henry Fielding",
  "Henry James", "Henry Ward Beecher", "Herbert Spencer", "Herman Melville",
  "H. G. Wells", "Horace Mann", "Isaac Newton", "Jack London", "James Allen",
  "James Madison", "James Clerk Maxwell", "Jane Austen", "Jerome K. Jerome",
  "John Adams", "John Keats", "John Locke", "John Muir", "John Quincy Adams",
  "John Ruskin", "John Stuart Mill", "Jonathan Swift", "Joseph Addison",
  "Joseph Conrad", "Kahlil Gibran", "Laurence Sterne", "Lewis Carroll",
  "Lord Byron", "Louisa May Alcott", "Margaret Fuller", "Maria Edgeworth",
  "Maria Mitchell", "Mark Twain", "Mary Shelley", "Mary Wollstonecraft",
  "Matthew Arnold", "Michael Faraday", "Nathaniel Hawthorne", "Nikola Tesla",
  "O. Henry", "Oliver Goldsmith", "Oliver Wendell Holmes, Sr.", "Oscar Wilde",
  "Rabindranath Tagore", "Ralph Waldo Emerson", "Robert Louis Stevenson",
  "Rudyard Kipling", "Samuel Butler (novelist)", "Samuel Johnson",
  "Samuel Smiles", "Samuel Taylor Coleridge", "Susan B. Anthony",
  "Swami Vivekananda", "Theodore Roosevelt", "Thomas Carlyle", "Thomas Edison",
  "Thomas Hardy", "Thomas Henry Huxley", "Thomas Jefferson", "Thomas Paine",
  "Virginia Woolf", "Walt Whitman", "Walter Pater", "Walter Scott",
  "Washington Irving", "Willa Cather", "William Blake", "William Hazlitt",
  "William James", "William Makepeace Thackeray", "William Osler", "William Penn",
  "William Wordsworth",
];
