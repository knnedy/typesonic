// Collects the typing content. Run with `pnpm content`; see docs/adr/0005.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { toSnippets } from "./code.mts";
import { LANGUAGES, type Language as Spoken } from "./languages.mts";
import { toQuotes, toQuotesIn } from "./quotes.mts";
import {
  ARTICLES,
  BOOKS,
  DATED,
  POSTGRES,
  QUOTED,
  REPOS,
  UNWANTED,
  UNWANTED_QUOTE,
  type Language,
} from "./sources.mts";
import {
  hardness,
  isTypeable,
  isWhole,
  toPassages,
  toPlain,
  wordsOf,
} from "./text.mts";

type Source = { title: string; by: string; url: string; license: string };
type Item = { text: string; source: Source };

const CACHE = ".content-cache";
const OUT = "public/content";
const CHUNK = 50;
const LENGTH = { min: 220, max: 420 };
const PER_BOOK = 130;
const PER_ARTICLE = 2;
const PROSE_LIMIT = 1500;
const PER_FILE = 8;
const CODE_LIMIT = 600;
const QUOTE = { min: 60, max: 280 };
const PER_PERSON = 20;
const AGENT = "typing-content-collector/1.0";
/** For a language without a list of best articles. */
const LONGEST = 1500;
const PER_LONG_ARTICLE = 6;

let random = seeded(20261217);

await mkdir(CACHE, { recursive: true });
const books = await collectBooks();
const articles = await collectArticles();
const code = await collectCode();
const quotes = await collectQuotes();

const common = commonWords(
  books.map((item) => item.text),
  articles.map((item) => item.text)
);
await rm(OUT, { recursive: true, force: true });
const manifest: Record<string, number> = {};

const prose = { easy: [] as Item[], medium: [] as Item[], hard: [] as Item[] };
const familiar = new Set(common.slice(0, 2000));
for (const item of shuffle([...books, ...articles])) {
  prose[levelOf(item.text)].push(item);
}
for (const [level, items] of Object.entries(prose)) {
  await save(`prose-${level}`, items.slice(0, PROSE_LIMIT));
}
for (const [language, items] of Object.entries(code)) {
  await save(`code-${language}`, shuffle(items).slice(0, CODE_LIMIT));
}
await save("quotes", quotes);
for (const language of LANGUAGES) await collectLanguage(language);
await saveLicenses();
await writeFile(
  "src/features/content/manifest.json",
  JSON.stringify({ chunkSize: CHUNK, chunks: manifest }, null, 2) + "\n"
);
await writeFile(
  "src/features/content/words.json",
  JSON.stringify(common.filter((word) => word.length > 1 || word === "a").slice(0, 1000)) + "\n"
);
console.log(manifest);

function levelOf(text: string): keyof typeof prose {
  const score = hardness(text, familiar);
  if (score < 6.5 && !/[;:()\d]/.test(text)) return "easy";
  return score < 7.6 ? "medium" : "hard";
}

/** Prose, quotes and common words in one language other than English. */
async function collectLanguage(language: Spoken) {
  const { code } = language;
  // Its own order, so adding a language leaves the others alone.
  random = seeded(20261219 + code.charCodeAt(0) * 256 + code.charCodeAt(1));
  const books = await collectBooksIn(language);
  const articles = await collectArticlesIn(language);
  const quotes = unique(
    language.quotes.from === "methali"
      ? await collectMethali(language)
      : await collectQuotesIn(language, language.quotes.people, language.quotes.skipped)
  );

  const corpora = [books, articles].filter((items) => items.length > 0);
  const common = commonWordsIn(
    language,
    corpora.map((items) => items.map((item) => item.text))
  );
  const familiar = new Set(common.slice(0, 2000));
  // English levels have fixed limits; other languages split into thirds.
  const scored = shuffle(unique([...books, ...articles])).map((item) => ({
    item,
    score: hardness(item.text, familiar, language.script),
  }));
  const sorted = scored.map(({ score }) => score).sort((a, b) => a - b);
  const [low, high] = [sorted[Math.floor(sorted.length / 3)], sorted[Math.floor((sorted.length * 2) / 3)]];
  const levels = { easy: [] as Item[], medium: [] as Item[], hard: [] as Item[] };
  for (const { item, score } of scored) {
    if (score < low && !/[;:()\d]/.test(item.text)) levels.easy.push(item);
    else if (score < high) levels.medium.push(item);
    else levels.hard.push(item);
  }
  for (const [level, items] of Object.entries(levels)) {
    await save(`prose-${level}-${code}`, items.slice(0, PROSE_LIMIT));
  }
  await save(`quotes-${code}`, quotes);
  await writeFile(
    path.join(OUT, `words-${code}.json`),
    // Single letters only when they are real words, such as Spanish "y".
    JSON.stringify(
      common.filter((word, rank) => word.length > 1 || rank < 40).slice(0, 1000)
    ) + "\n"
  );
  console.log(`${code}: ${books.length} book, ${articles.length} article passages, ${quotes.length} quotes`);
}

// Books and articles sometimes repeat a passage word for word.
function unique(items: Item[]): Item[] {
  const seen = new Set<string>();
  return items.filter(({ text }) => !seen.has(text) && seen.add(text));
}

function plainIn(language: Spoken, text: string): string {
  return toPlain(language.plain(text.replace(/\u00ad/g, "")));
}

function isWantedIn(language: Spoken, text: string): boolean {
  const { script } = language;
  return (
    isTypeable(text, script) &&
    !UNWANTED.test(text) &&
    !language.unwanted.test(text) &&
    !language.dated?.test(text) &&
    !new RegExp(`[${script.upper}]{5,}`).test(text) &&
    !language.furniture.test(text) &&
    (text.match(/'/g)?.length ?? 0) <= language.apostrophes
  );
}

async function collectBooksIn(language: Spoken): Promise<Item[]> {
  const items: Item[] = [];
  for (const id of language.books) {
    const { title, by, body } = await readBook(id);
    const source = {
      title,
      by,
      url: `https://www.gutenberg.org/ebooks/${id}`,
      license: "Public domain",
    };
    const passages = withoutIndent(body)
      .split(/\n{2,}/)
      .filter((paragraph) => /^\S/m.test(paragraph) && !/\n {2}/.test(paragraph))
      .flatMap((paragraph) =>
        toPassages(plainIn(language, paragraph.replaceAll("_", "")), LENGTH, language.script)
      )
      .filter((text) => isWantedIn(language, text));
    console.log(`${String(passages.length).padStart(5)} ${title} - ${by}`);
    items.push(
      ...shuffle(passages).slice(0, PER_BOOK).map((text) => ({ text, source }))
    );
  }
  return items;
}

async function readBook(id: number) {
  const raw = await download(`https://www.gutenberg.org/cache/epub/${id}/pg${id}.txt`, 2000);
  const title = raw.match(/^Title: (.+)$/m)?.[1].trim();
  const by = raw.match(/^Author: (.+)$/m)?.[1].trim();
  const body = raw
    .replace(/\r/g, "")
    .match(/\*\*\* ?START[^\n]*\n([\s\S]*?)\n\*\*\* ?END/)?.[1];
  if (!title || !by || !body) throw new Error(`Unexpected file for book ${id}`);
  return { title, by, body };
}

async function collectArticlesIn(language: Spoken): Promise<Item[]> {
  const host = `https://${language.code}.wikipedia.org`;
  const api = `${host}/w/api.php?format=json&formatversion=2&action=query`;
  const foreign = new RegExp(
    ` ?\\([^()]*[^\\x20-\\x7e\\u2013${language.script.letters}][^()]*\\)`,
    "g"
  );
  const items: Item[] = [];
  const add = (title: string, pageid: number, extract: string, most: number) => {
    // One sensitive sentence rules out the whole article.
    if ([title, extract].some((text) => UNWANTED.test(text) || language.unwanted.test(text))) {
      return;
    }
    const source = {
      title,
      by: "Wikipedia",
      url: `${host}/?curid=${pageid}`,
      license: "CC BY-SA 4.0",
    };
    const passages = extract
      .split("\n")
      // Headings in whole-page extracts.
      .filter((paragraph) => !/^=+.*=+$/.test(paragraph.trim()))
      .map((paragraph) => plainIn(language, paragraph.replace(foreign, "")))
      .flatMap((paragraph) => toPassages(paragraph, LENGTH, language.script))
      .filter((text) => isWantedIn(language, text));
    items.push(...shuffle(passages).slice(0, most).map((text) => ({ text, source })));
  };

  if (language.featured) {
    const ids: number[] = [];
    let next = "";
    do {
      const page = JSON.parse(
        await download(
          `${api}&list=categorymembers&cmtitle=${encodeURIComponent(language.featured)}&cmtype=page&cmnamespace=0&cmlimit=500${next}`,
          3000
        )
      );
      ids.push(...page.query.categorymembers.map((m: { pageid: number }) => m.pageid));
      next = page.continue
        ? `&cmcontinue=${encodeURIComponent(page.continue.cmcontinue)}`
        : "";
    } while (next);
    const chosen = shuffle(ids.sort((a, b) => a - b)).slice(0, ARTICLES);
    for (let i = 0; i < chosen.length; i += 20) {
      const { query } = JSON.parse(
        await download(
          `${api}&prop=extracts&exintro=1&explaintext=1&exlimit=20&pageids=${chosen.slice(i, i + 20).join("|")}`,
          3000
        )
      );
      for (const { title, extract = "", pageid } of query.pages) {
        add(title, pageid, extract, PER_ARTICLE + 1);
      }
    }
    console.log(`${items.length} passages from ${chosen.length} articles`);
    return items;
  }

  // No list of best articles: the longest ones, which are rarely stubs.
  const pages: { title: string }[] = [];
  for (let offset = 0; offset < LONGEST; offset += 500) {
    const { query } = JSON.parse(
      await download(`${api}&list=querypage&qppage=Longpages&qplimit=500&qpoffset=${offset}`, 3000)
    );
    pages.push(...query.querypage.results);
  }
  const chosen = pages.filter(({ title }) => !/^(Orodha|Diskografia|Jamii)/.test(title));
  for (const { title } of chosen) {
    // Whole pages come one at a time.
    const { query } = JSON.parse(
      await download(
        `${api}&prop=extracts&explaintext=1&redirects=1&titles=${encodeURIComponent(title)}`,
        1000
      )
    );
    const { pageid, extract = "" } = query.pages[0];
    if (pageid) add(title, pageid, extract, PER_LONG_ARTICLE);
  }
  console.log(`${items.length} passages from ${chosen.length} articles`);
  return items;
}

async function collectQuotesIn(
  language: Spoken,
  people: string[],
  skipped: RegExp
): Promise<Item[]> {
  const host = `https://${language.code}.wikiquote.org`;
  const items: Item[] = [];
  const seen = new Set<string>();
  for (let i = 0; i < people.length; i += 10) {
    const titles = encodeURIComponent(people.slice(i, i + 10).join("|"));
    const { query } = JSON.parse(
      await download(
        `${host}/w/api.php?format=json&formatversion=2&action=query&redirects=1&prop=revisions&rvprop=content&rvslots=main&titles=${titles}`,
        3000
      )
    );
    for (const { title, pageid, revisions } of query.pages) {
      const wikitext: string | undefined = revisions?.[0].slots.main.content;
      if (!wikitext) {
        console.log(`No Wikiquote page for ${title}`);
        continue;
      }
      const quotes = toQuotesIn(wikitext, skipped)
        .map((text) => plainIn(language, text))
        // Spanish puts the full stop after the closing quote mark.
        .map((text) => (/[.!?]["']?$/.test(text) ? text : `${text}.`))
        .filter(
          (text) =>
            text.length >= QUOTE.min &&
            text.length <= QUOTE.max &&
            isWhole(text, language.script) &&
            isWantedIn(language, text) &&
            !language.unwantedQuote.test(text) &&
            !seen.has(text)
        );
      for (const text of shuffle(quotes).slice(0, PER_PERSON)) {
        seen.add(text);
        const source = {
          title: `Quotes by ${title.replace(/ \(.*\)$/, "")}`,
          by: "Wikiquote",
          url: `${host}/?curid=${pageid}`,
          license: "CC BY-SA 4.0",
        };
        items.push({ text, source });
      }
      console.log(`${String(quotes.length).padStart(5)} quotes by ${title}`);
    }
  }
  return shuffle(items);
}

/** Swahili proverbs, numbered on the University of Illinois' pages by theme. */
async function collectMethali(language: Spoken): Promise<Item[]> {
  const site = "http://swahiliproverbs.afrst.illinois.edu";
  const index = await download(`${site}/introduction%20to%20listing.html`, 1000);
  const pages = [...new Set(index.match(/(?<=href=")[^":#]+\.html?(?=")/g) ?? [])].filter(
    (page) => !/^(contact|index|introduction|kangas|links|proverbs)/.test(page)
  );
  const items: Item[] = [];
  const seen = new Set<string>();
  for (const page of pages) {
    const url = `${site}/${page.replaceAll(" ", "%20")}`;
    const text = (await download(url, 1000))
      .replace(/<[^>]*>/g, " ")
      .replace(/&nbsp;/g, " ")
      .replace(/&quot;/g, '"')
      .replace(/&amp;/g, "&")
      .replace(/&#39;/g, "'")
      .replace(/\s+/g, " ");
    // "2451. Asante tupu haijai chungu. NGU; FSM 19." - the proverb, then its source.
    for (const [, proverb] of text.matchAll(
      /\b\d{1,4}[a-z]?\. ([A-Z][^.!?]{3,150}[.!?])(?= [A-Z]{2,}| [A-Z][a-z]* ?\d)/g
    )) {
      const plain = plainIn(language, proverb);
      const key = plain.toLowerCase();
      if (
        seen.has(key) ||
        plain.length < 12 ||
        !isWhole(plain, language.script) ||
        !isWantedIn(language, plain) ||
        language.unwantedQuote.test(plain)
      ) {
        continue;
      }
      seen.add(key);
      const theme = page.replace(/\.html?$/, "");
      items.push({
        text: plain,
        source: {
          title: `Methali on ${theme}`,
          by: "University of Illinois Swahili Proverbs",
          url,
          license: "Traditional",
        },
      });
    }
  }
  console.log(`${items.length} methali from ${pages.length} pages`);
  return shuffle(items);
}

/** Words used often in every corpus, best first. */
function commonWordsIn(language: Spoken, corpora: string[][]): string[] {
  const { script } = language;
  const capitalised = new RegExp(`^[${script.upper}]`);
  const letters = /\p{L}+(?:'\p{L}+)?/gu;
  const ranks = corpora.map((texts) => {
    const counts = new Map<string, { all: number; lower: number }>();
    for (const word of texts.join(" ").match(letters) ?? []) {
      // German nouns keep their capital; "Zeit" and "zeit" stay apart.
      const key = language.capitalNouns ? word : word.toLowerCase();
      const entry = counts.get(key) ?? { all: 0, lower: 0 };
      entry.all++;
      if (!capitalised.test(word)) entry.lower++;
      counts.set(key, entry);
    }
    return new Map(
      [...counts]
        .filter(
          ([word, { all, lower }]) =>
            (language.capitalNouns || lower > all / 2) && !word.includes("'")
        )
        .sort((a, b) => b[1].all - a[1].all)
        .map(([word], rank): [string, number] => [word, rank])
    );
  });
  const worst = (word: string) =>
    Math.max(...ranks.map((rank) => rank.get(word) ?? Infinity));
  const seen = new Set<string>();
  return [...ranks[0].keys()]
    .filter(
      (word) =>
        worst(word) < Infinity &&
        wordsOf(word, script)[0] === word.toLowerCase() &&
        !UNWANTED.test(word) &&
        !language.unwanted.test(word)
    )
    .sort((a, b) => worst(a) - worst(b))
    // Of "Das" and "das", only the more common one.
    .filter((word) => {
      const key = word.toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
}

async function collectBooks(): Promise<Item[]> {
  const items: Item[] = [];
  for (const id of BOOKS) {
    const raw = await download(
      `https://www.gutenberg.org/cache/epub/${id}/pg${id}.txt`,
      2000
    );
    const title = raw.match(/^Title: (.+)$/m)?.[1].trim();
    const by = raw.match(/^Author: (.+)$/m)?.[1].trim();
    const body = raw
      .replace(/\r/g, "")
      .match(/\*\*\* ?START[^\n]*\n([\s\S]*?)\n\*\*\* ?END/)?.[1];
    if (!title || !by || !body) throw new Error(`Unexpected file for book ${id}`);

    const source = {
      title,
      by,
      url: `https://www.gutenberg.org/ebooks/${id}`,
      license: "Public domain",
    };
    const passages = withoutIndent(body)
      .split(/\n{2,}/)
      // Fully indented blocks are verse, letters or tables.
      .filter((paragraph) => /^\S/m.test(paragraph) && !/\n {2}/.test(paragraph))
      .flatMap((paragraph) => toPassages(toPlain(paragraph.replaceAll("_", "")), LENGTH))
      .filter(isWanted);
    console.log(`${String(passages.length).padStart(5)} ${title} - ${by}`);
    items.push(
      ...shuffle(passages).slice(0, PER_BOOK).map((text) => ({ text, source }))
    );
  }
  return items;
}

async function collectArticles(): Promise<Item[]> {
  const api = "https://en.wikipedia.org/w/api.php?format=json&formatversion=2&action=query";
  const ids: number[] = [];
  let next = "";
  do {
    const page = JSON.parse(
      await download(
        `${api}&list=categorymembers&cmtitle=Category:Featured_articles&cmtype=page&cmlimit=500${next}`,
        3000
      )
    );
    ids.push(...page.query.categorymembers.map((m: { pageid: number }) => m.pageid));
    next = page.continue
      ? `&cmcontinue=${encodeURIComponent(page.continue.cmcontinue)}`
      : "";
  } while (next);

  const items: Item[] = [];
  const chosen = shuffle(ids.sort((a, b) => a - b)).slice(0, ARTICLES);
  for (let i = 0; i < chosen.length; i += 20) {
    const batch = chosen.slice(i, i + 20).join("|");
    const { query } = JSON.parse(
      await download(
        `${api}&prop=extracts&exintro=1&explaintext=1&exlimit=20&pageids=${batch}`,
        3000
      )
    );
    for (const { title, extract = "", pageid } of query.pages) {
      // One sensitive sentence rules out the whole article.
      if (UNWANTED.test(title) || UNWANTED.test(extract)) continue;
      const source = {
        title,
        by: "Wikipedia",
        url: `https://en.wikipedia.org/?curid=${pageid}`,
        license: "CC BY-SA 4.0",
      };
      const passages = (extract as string)
        .split("\n")
        .map((paragraph) =>
          toPlain(paragraph.replace(/ ?\([^()]*[^\x20-\x7e\u2013][^()]*\)/g, ""))
        )
        .flatMap((paragraph) => toPassages(paragraph, LENGTH))
        .filter(isWanted);
      items.push(
        ...shuffle(passages).slice(0, PER_ARTICLE).map((text) => ({ text, source }))
      );
    }
  }
  console.log(`${items.length} passages from ${chosen.length} articles`);
  return items;
}

async function collectQuotes(): Promise<Item[]> {
  // Its own order, so a change here leaves the other texts alone.
  const random = seeded(20261218);
  const items: Item[] = [];
  const seen = new Set<string>();
  for (let i = 0; i < QUOTED.length; i += 10) {
    const titles = encodeURIComponent(QUOTED.slice(i, i + 10).join("|"));
    const { query } = JSON.parse(
      await download(
        `https://en.wikiquote.org/w/api.php?format=json&formatversion=2&action=query&redirects=1&prop=revisions&rvprop=content&rvslots=main&titles=${titles}`,
        3000
      )
    );
    for (const { title, pageid, revisions } of query.pages) {
      const wikitext: string | undefined = revisions?.[0].slots.main.content;
      if (!wikitext) {
        console.log(`No Wikiquote page for ${title}`);
        continue;
      }
      const quotes = toQuotes(wikitext)
        .map(toPlain)
        .filter(
          (text) =>
            text.length >= QUOTE.min &&
            text.length <= QUOTE.max &&
            isWhole(text) &&
            isWanted(text) &&
            !UNWANTED_QUOTE.test(text) &&
            !seen.has(text)
        );
      for (const text of shuffle(quotes, random).slice(0, PER_PERSON)) {
        seen.add(text);
        const source = {
          title: `Quotes by ${title.replace(/ \(.*\)$/, "")}`,
          by: "Wikiquote",
          url: `https://en.wikiquote.org/?curid=${pageid}`,
          license: "CC BY-SA 4.0",
        };
        items.push({ text, source });
      }
      console.log(`${String(quotes.length).padStart(5)} quotes by ${title}`);
    }
  }
  return shuffle(items, random);
}

async function collectCode(): Promise<Record<Language, Item[]>> {
  const found: Record<Language, Item[]> = {
    typescript: [],
    python: [],
    go: [],
    rust: [],
    sql: [],
    web: [],
  };
  const seen = new Set<string>();
  const add = (language: Language, file: string, text: string, source: Source) => {
    const snippets = shuffle([...new Set(toSnippets(text, language))])
      .filter((snippet) => !UNWANTED.test(snippet) && !seen.has(snippet))
      .slice(0, language === "sql" ? 60 : PER_FILE);
    for (const snippet of snippets) {
      seen.add(snippet);
      found[language].push({ text: snippet, source: { ...source, title: file } });
    }
  };

  for (const { repo, branch, license, languages } of REPOS) {
    const archive = path.join(CACHE, `${repo.replace("/", "-")}.tar.gz`);
    if (!existsSync(archive)) {
      const response = await fetch(
        `https://codeload.github.com/${repo}/tar.gz/refs/heads/${branch}`
      );
      if (!response.ok) throw new Error(`${response.status} for ${repo}`);
      await writeFile(archive, Buffer.from(await response.arrayBuffer()));
    }
    const tar = (...args: string[]) =>
      execFileSync("tar", args, { encoding: "utf8", maxBuffer: 2 ** 29 });
    const names = tar("-tzf", archive).split("\n");
    const root = names[0].split("/")[0];
    for (const [language, pattern] of Object.entries(languages)) {
      const files = names
        .map((name) => name.slice(root.length + 1))
        .filter((name) => pattern.test(name));
      const folder = path.join(CACHE, "files", repo.replace("/", "-"));
      await mkdir(folder, { recursive: true });
      const list = path.join(folder, ".list");
      await writeFile(list, files.map((name) => `${root}/${name}`).join("\n"));
      tar("-xzf", archive, "-C", folder, "--strip-components=1", "-T", list);
      for (const file of files) {
        const full = path.join(folder, file);
        if (!existsSync(full)) continue;
        add(language as Language, file, await readFile(full, "utf8"), {
          title: file,
          by: repo,
          url: `https://github.com/${repo}/blob/${branch}/${file}`,
          license,
        });
      }
    }
  }

  const { repo, branch, license, files } = POSTGRES;
  for (const name of files) {
    const file = `src/test/regress/sql/${name}.sql`;
    const text = await download(
      `https://raw.githubusercontent.com/${repo}/${branch}/${file}`,
      200
    );
    add("sql", file, text, {
      title: file,
      by: repo,
      url: `https://github.com/${repo}/blob/${branch}/${file}`,
      license,
    });
  }
  return found;
}

/** Some files indent the whole book; removes whatever most lines share. */
function withoutIndent(text: string): string {
  const counts = new Map<number, number>();
  for (const [spaces] of text.matchAll(/^ *(?=\S)/gm)) {
    counts.set(spaces.length, (counts.get(spaces.length) ?? 0) + 1);
  }
  const [usual] = [...counts].sort((a, b) => b[1] - a[1])[0];
  return text.replace(new RegExp(`^ {${usual}}`, "gm"), "");
}

function isWanted(text: string): boolean {
  return (
    isTypeable(text) &&
    !UNWANTED.test(text) &&
    !DATED.test(text) &&
    // Headings, lists and dialect are hard to read out of context.
    !/[A-Z]{5,}/.test(text) &&
    !/\b(chapter|footnote|illustration|gutenberg)\b|;.*;.*;/i.test(text) &&
    (text.match(/'/g)?.length ?? 0) <= 5
  );
}

/** Words used often in both old books and modern articles, best first. */
function commonWords(...corpora: string[][]): string[] {
  const ranks = corpora.map((texts) => {
    const counts = new Map<string, { all: number; lower: number }>();
    for (const word of texts.join(" ").match(/[A-Za-z]+(?:'[a-z]+)?/g) ?? []) {
      const entry = counts.get(word.toLowerCase()) ?? { all: 0, lower: 0 };
      entry.all++;
      if (word === word.toLowerCase()) entry.lower++;
      counts.set(word.toLowerCase(), entry);
    }
    return new Map(
      [...counts]
        // Mostly capitalised means a name.
        .filter(([word, { all, lower }]) => lower > all / 2 && !word.includes("'"))
        .sort((a, b) => b[1].all - a[1].all)
        .map(([word], rank): [string, number] => [word, rank])
    );
  });
  const worst = (word: string) =>
    Math.max(...ranks.map((rank) => rank.get(word) ?? Infinity));
  return [...ranks[0].keys()]
    .filter((word) => worst(word) < Infinity && !UNWANTED.test(word))
    .sort((a, b) => worst(a) - worst(b));
}

/** Every file holds the same number of passages, so leftovers are dropped. */
async function save(set: string, items: Item[]) {
  const chunks = Math.floor(items.length / CHUNK);
  manifest[set] = chunks;
  await mkdir(path.join(OUT, set), { recursive: true });
  for (let i = 0; i < chunks; i++) {
    const part = items.slice(i * CHUNK, (i + 1) * CHUNK);
    const sources = [...new Map(part.map(({ source }) => [source.url, source])).values()];
    const passages = part.map(({ text, source }) => [
      text,
      sources.findIndex(({ url }) => url === source.url),
    ]);
    await writeFile(
      path.join(OUT, set, `${i}.json`),
      JSON.stringify({ sources, passages })
    );
  }
}

async function saveLicenses() {
  const parts = [
    "# Where the typing content comes from",
    "Books are in the public domain in the United States, from Project Gutenberg.",
    "Wikipedia passages are by Wikipedia contributors under CC BY-SA 4.0 (https://creativecommons.org/licenses/by-sa/4.0/). They are shortened, with punctuation simplified.",
    "Quotes are collected by Wikiquote contributors under CC BY-SA 4.0, with punctuation simplified. The words themselves are in the public domain.",
    "Spanish, French and German books are in the public domain in the United States, from Project Gutenberg. Old spellings are modernised (Spanish 1959 accents, German 1996 ss), and French and German quote marks are typed as straight quotes.",
    "Spanish, French, German and Swahili Wikipedia passages are by Wikipedia contributors under CC BY-SA 4.0, shortened, with punctuation simplified.",
    "Spanish, French and German quotes are collected by Wikiquote contributors under CC BY-SA 4.0. The words themselves are in the public domain.",
    "Swahili methali (proverbs) are traditional sayings, as listed by the Swahili Proverbs project of the Center for African Studies, University of Illinois (http://swahiliproverbs.afrst.illinois.edu). Only the proverbs are used, not the project's translations or notes.",
    "Code comes from the projects below, with comments removed.",
  ];
  for (const { repo, branch, license } of [...REPOS, POSTGRES]) {
    let text = "";
    for (const name of ["LICENSE", "LICENSE.md", "COPYRIGHT"]) {
      text = await download(
        `https://raw.githubusercontent.com/${repo}/${branch}/${name}`,
        200
      ).catch(() => "");
      if (text) break;
    }
    if (!text) throw new Error(`No license text found for ${repo}`);
    parts.push(`## ${repo} (${license})`, text.trim());
  }
  await writeFile(path.join(OUT, "LICENSES.md"), parts.join("\n\n") + "\n");
}

/** Fetches once, then reads from the cache. Waits first, to be polite. */
async function download(url: string, waitMs: number): Promise<string> {
  const name = createHash("sha256").update(url).digest("hex").slice(0, 24);
  const file = path.join(CACHE, name);
  if (existsSync(file)) return readFile(file, "utf8");
  await new Promise((resolve) => setTimeout(resolve, waitMs));
  let response = await tryFetch(url);
  for (let attempt = 1; attempt <= 6 && isTemporary(response); attempt++) {
    const seconds = Number(response?.headers.get("retry-after")) || 15 * attempt;
    console.log(`${response?.status ?? "No connection"}, waiting ${seconds}s`);
    await new Promise((resolve) => setTimeout(resolve, seconds * 1000));
    response = await tryFetch(url);
  }
  if (!response?.ok) throw new Error(`${response?.status ?? "No connection"} for ${url}`);
  const text = await response.text();
  await writeFile(file, text);
  return text;
}

async function tryFetch(url: string): Promise<Response | null> {
  return fetch(url, { headers: { "User-Agent": AGENT } }).catch(() => null);
}

function isTemporary(response: Response | null): boolean {
  return response === null || response.status === 429 || response.status >= 500;
}

function shuffle<T>(items: T[], next = random): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(next() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/** The same content comes out of the same downloads. */
function seeded(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32;
  };
}
