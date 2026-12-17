# 5. Typing content is collected ahead of time

Date: 2026-12-17. Status: accepted.

## Decision

- `pnpm content` collects texts, cleans them and writes small files to `public/content`. The files are committed, so the app never depends on another site.
- Prose comes from Project Gutenberg books and Wikipedia's featured articles. Code comes from permissively licensed repositories. `public/content/LICENSES.md` holds the credits, and results name the source.
- Passages mentioning violence, slurs or dated spelling are dropped. This is a word list, so it is not perfect.
- Difficulty is calculated from word length, rare words, and characters that need Shift or the number row.
- Common words are words used often in both the books and the articles. Popular ready-made lists don't allow free use.
- Each browser walks through every set in its own shuffled order, so nothing repeats until the whole set is used.
- More text is added while you type, so a test only ends when its time is up.
- Results are compared per kind of content and length. Results from before this change are deleted.

## Consequences

Running the script again adds or changes texts, which also changes everyone's order. A live source can be added later as another deck, with these files as the fallback.

## Quotes (added 2026-12-18)

Quotes come from Wikiquote, only from people who wrote in English and died before 1955. Sections of doubtful or misattributed quotes are skipped, and so are quotes without a source. Quotes have their own shuffle, so adding them left the order of the other texts alone.
