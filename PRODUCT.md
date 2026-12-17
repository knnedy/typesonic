# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Everyone who types, with no single group first: people chasing speed and records, people learning to touch type or trying to get better, and developers who type code. They usually come for a few minutes at a time, at a desk with a physical keyboard. Phones and tablets must work too, but they are not the main scene.

## Product Purpose

TypeSonic is a typing test and trainer. You start typing at once, see how fast and accurate you were, and get better over time. Success is a visitor who comes back, because the tests feel good to type and they can see themselves improving.

## Positioning

What Monkeytype, Keybr and TypeRacer don't combine:

- **The feel.** Recorded mechanical keyboard sounds, a smooth caret, and care in every detail of typing.
- **Real content.** Passages from books and Wikipedia, quotes, code in six languages, and your own texts, not only word lists. Each passage names its source.
- **Getting better.** Weak key practice, a per-key heatmap, races against the ghost of your personal best, and progress charts.
- **No account.** Everything works at once and stays private, saved in the browser. A backup file moves it to another device.

## Operating Context

A visitor opens the site and types right away; the test starts on the first key. Typical tests last 15 to 120 seconds, repeated several times per visit. Between tests they read results, change modes or check their history. Keyboard only is the normal way to use it (Tab then Enter for a new test, Escape to end one).

## Capabilities and Constraints

- Modes: common words (with optional punctuation and numbers), prose (easy, medium, hard), quotes, code (TypeScript, Python, Go, Rust, SQL, HTML and CSS), weak keys, and the user's own texts.
- Test lengths: 15, 30, 60 and 120 seconds. Text keeps coming, so a test ends only when time is up or the user ends it.
- Results: WPM, raw WPM, accuracy, consistency, mistakes, a speed chart, personal bests per kind of content and length, source credits.
- History page: filters, progress charts, a per-key keyboard heatmap, personal bests, the list of tests, export, import and deleting data.
- Settings: four sound packs (Cream is the default) with volume and a mistake sound, keyboard layouts (QWERTY, Dvorak, Colemak, Workman), focus mode, live WPM, instant mistake feedback, ghost races, colour themes.
- No accounts, no server and no leaderboard. All data lives in localStorage.
- Built with Next.js, React, Tailwind CSS and shadcn on Base UI. The redesign starts from stock shadcn components; the old look is not kept.
- The typing logic is pure and tested, separate from the UI. The redesign must not change how typing is measured.

## Brand Commitments

- The name TypeSonic stays.
- Colour themes stay, but fewer than today's 12. Each theme must be a complete, good-looking look that changes several aspects together, not a random colour swap.
- The logo, favicon, look and tone are free to change. Three logo ideas will be offered to choose from.

## Evidence on Hand

- Real content: about 4,500 prose passages, 1,850 quotes and 3,200 code snippets in `public/content`, with credits in `public/content/LICENSES.md`.
- No user counts, testimonials, reviews or press exist. Do not invent any. ("Join thousands of users" was removed for this reason.)

## Product Principles

1. Typing comes first. Nothing stands between arriving and typing, and nothing distracts while typing.
2. It should feel good to type: sound, caret and response are part of the product, not decoration.
3. Show people how to get better, not only their score.
4. Private by default. No sign-up, and the user owns their data.
5. Honest about sources and numbers: credit every text, and never inflate results.

## Accessibility & Inclusion

- Keyboard only must work everywhere, with visible focus.
- Respect prefers-reduced-motion.
- Light and dark modes, with readable contrast in every theme (WCAG 2.1 AA).
- Screen readers hear results announced, and charts have table views.
- Works on small screens down to 360 px wide.
