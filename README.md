# TypeSonic

A typing test and trainer that runs in the browser. Type real books, articles,
quotes and code in five languages, find your weak keys and practise them, and
track your progress. No account needed: everything stays on your device.

**Live:** [typesonic.vercel.app](https://typesonic.vercel.app)

![TypeSonic during a prose test, in the default dark theme](docs/screenshot.png)

## Features

- **Tests of 15, 30, 60 or 120 seconds.** Typing starts the test. Tab then
  Enter starts a new one, and Escape ends it.
- **Real content:**
  - Common words, with optional punctuation and numbers.
  - Prose from public-domain books and Wikipedia, in three levels.
  - Quotes.
  - Code in TypeScript, Python, Go, Rust, SQL and HTML/CSS.
  - Your own texts.
- **Five languages:** English, Spanish, French, German and Swahili. Accents are
  optional by default (`e` counts for `é`), or required with "Type accents exactly".
- **Weak-key practice** builds texts around your slowest and least accurate keys.
- **Statistics:**
  - Results show WPM, raw WPM, accuracy, consistency and a speed chart.
  - History has filters, personal bests, and a per-key heatmap.
  - Your data can be exported and imported.
- **Race your best:** a ghost caret moves at the pace of your personal best.
- **Share a result** as a picture drawn in your current theme.
- **Eight themes,** each with its own colours for light and dark, fonts, caret
  and corners.
- **Keyboard layouts:** QWERTY, Dvorak, Colemak and Workman.
- **Key sounds** recorded from four mechanical switches.
- **Works offline** once visited, and installs as an app.

## Tech

Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, shadcn/ui on
Base UI, Zustand and Motion. Tested with Vitest and Playwright.

## Getting started

You need Node.js 20.9 or later and [pnpm](https://pnpm.io/installation).

```bash
git clone https://github.com/knnedy/typesonic.git
cd typesonic
pnpm install
pnpm dev
```

Then open http://localhost:3000.

## Scripts

| Command          | What it does                                               |
| ---------------- | ---------------------------------------------------------- |
| `pnpm dev`       | Starts the development server                              |
| `pnpm build`     | Builds for production                                      |
| `pnpm start`     | Serves the production build                                |
| `pnpm lint`      | Runs ESLint                                                |
| `pnpm typecheck` | Checks types                                               |
| `pnpm test`      | Runs the unit tests                                        |
| `pnpm test:e2e`  | Builds the app and tests it in the installed Chrome        |
| `pnpm content`   | Collects the typing texts again (slow, cached after once)  |

## Project structure

```
src/
  app/          Pages, layout, metadata and themes
  engine/       The typing engine: pure functions, no React
  features/     One folder per feature (content, history, settings, sounds...)
  components/   Shared UI
scripts/content Collects and cleans the typing texts
public/content  The collected texts, split into small files loaded on demand
public/sw.js    The service worker for offline use
e2e/            Playwright tests
docs/adr/       Architecture decision records
```

## Content and licences

The code is licensed under the [MIT License](LICENSE).

The typing texts keep their own licences:
- Books are public domain, from Project Gutenberg.
- Wikipedia and Wikiquote passages are under CC BY-SA 4.0.
- Code samples are from open-source projects under their own licences.

After a test, the results link to the source of every text you typed. Full details are in
[`public/content/LICENSES.md`](public/content/LICENSES.md).

The key sounds come from [kbsim](https://github.com/tplai/kbsim) under the MIT
License. See [`public/sounds/LICENSE.md`](public/sounds/LICENSE.md).
