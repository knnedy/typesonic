---
name: TypeSonic
description: A typing test that feels good to type in.
colors:
  sonic-violet: "#9483ff"
  sonic-violet-light: "#6347f3"
  night: "#0b0b0d"
  night-raised: "#141417"
  night-tray: "#1d1d22"
  paper: "#f7f7f8"
  ink: "#ededf0"
  ink-light: "#0b0b0c"
  ash: "#8e8e98"
  untyped-grey: "#686872"
  mistake-red: "#ff6369"
  ghost-teal: "#2ec4b2"
typography:
  display:
    fontFamily: "var(--ui-font), Geist, system-ui, sans-serif"
    fontSize: "3.75rem"
    fontWeight: 600
    lineHeight: 1
    letterSpacing: "-0.025em"
  headline:
    fontFamily: "var(--ui-font), Geist, system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 600
    lineHeight: 1.4
    letterSpacing: "-0.025em"
  typing:
    fontFamily: "var(--type-font), Geist Mono, monospace"
    fontSize: "clamp(1.2rem, 2.3vw, 1.75rem)"
    fontWeight: 400
    lineHeight: 1.9
    letterSpacing: "-0.01em"
  body:
    fontFamily: "var(--ui-font), Geist, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.625
  label:
    fontFamily: "var(--ui-font), Geist, system-ui, sans-serif"
    fontSize: "13px"
    fontWeight: 500
    lineHeight: 1
  numeral:
    fontFamily: "var(--type-font), Geist Mono, monospace"
    fontSize: "1.5rem"
    fontWeight: 500
    fontFeature: "tnum"
rounded:
  sm: "8px"
  md: "10px"
  lg: "12px"
  xl: "16px"
  pill: "9999px"
spacing:
  bar-pad: "4px 6px"
  row: "12px"
  section: "32px"
  page: "48px"
components:
  option-bar:
    backgroundColor: "{colors.night-tray}"
    textColor: "{colors.ash}"
    typography: "{typography.label}"
    rounded: "{rounded.xl}"
    padding: "{spacing.bar-pad}"
  option-bar-item-active:
    textColor: "{colors.sonic-violet}"
  button-primary:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.night}"
    rounded: "{rounded.lg}"
    height: "32px"
    padding: "0 10px"
  button-ghost:
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    height: "32px"
  view-switch:
    backgroundColor: "{colors.night-tray}"
    textColor: "{colors.ash}"
    rounded: "{rounded.lg}"
    padding: "2px"
  view-switch-active:
    backgroundColor: "{colors.night}"
    textColor: "{colors.ink}"
  choice-tile:
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: "8px 12px"
  choice-tile-active:
    backgroundColor: "{colors.night-raised}"
    textColor: "{colors.ink}"
  key-hint:
    backgroundColor: "{colors.night-raised}"
    textColor: "{colors.ink}"
    rounded: "5px"
    padding: "1px 6px"
---

# Design System: TypeSonic

## Overview

**Creative North Star: "The Quiet Instrument"**

TypeSonic is a calm, precise tool that comes alive when it's played. At rest the page is almost empty: the text, the time left and one slim bar of options. When the first key goes down the page steps back, chrome fades and only the text, the caret and the waveform remain. Sound and the caret do the talking; the interface stays out of the way.

The mood is calm, precise and tactile. Calm means quiet surfaces, one accent, nothing competing with the text. Precise means exact type, tabular numbers, a caret that sits on the next letter rather than near it. Tactile means everything pressable answers the press, and the keyboard is the main way in. The design is judged against Linear, Vercel, Raycast and Apple; it rejects the retro and "gamey" looks of earlier versions (borrowed crossword, station and book themes read as 2017).

Personality lives in the themes, not in decoration. Each of the eight themes is a complete look: colours for light and dark, an interface font, a typing font, a caret shape and a corner radius. Sonic, the default, is the reference described here; the others follow the same structure in `src/app/themes.css`.

**Key Characteristics:**
- Dark by default; every theme also has a light mode.
- One accent per theme, used for the caret, the time left, the active option and the waveform.
- The typing text is the largest, most important thing on the typing screen.
- Flat surfaces separated by shade; shadows only on things that float.
- Keyboard first: Tab then Enter for a new test, Escape to end one, any key to start.

## Colors

A near-black stage with one cool violet light on it; everything else is a shade of grey.

### Primary
- **Sonic Violet** (#9483ff dark, #6347f3 light): the caret, seconds left, the selected option, the waveform bars and focus rings. Nothing decorative.

### Neutral
- **Night** (#0b0b0d): the page in dark mode. **Paper** (#f7f7f8) in light mode.
- **Night Raised** (#141417): cards, popovers, the settings sheet and key hints.
- **Night Tray** (#1d1d22): the option bar, switches and other grouped controls, usually at 70% opacity.
- **Ink** (#ededf0 dark, #0b0b0c light): typed letters, headings, body text.
- **Ash** (#8e8e98): secondary text, labels, descriptions.
- **Untyped Grey** (#686872): letters still to be typed. Below 66rem it's mixed 28% toward Ink (`--untyped-text`), because the text is under 24px there.

### Status
- **Mistake Red** (#ff6369 dark): wrong letters, the worst level of the key heatmap, destructive actions.
- **Ghost Teal** (#2ec4b2 dark): the ghost caret racing your personal best.

### Named Rules
**The One Light Rule.** Each theme has exactly one accent. If something needs to stand out and it isn't the caret, the time, the active choice or the waveform, it uses weight or size, not colour.

**The Contrast Floor Rule.** In every theme and both modes, Ink, Ash, Sonic and Mistake reach 4.5:1 on the page, on the tray and on red-tinted buttons; Untyped Grey and Ghost reach 3:1. New colours are checked before they ship.

## Typography

**Interface font:** set per theme through `--ui-font` (Geist in Sonic; Archivo, IBM Plex Sans, Manrope, Nunito, IBM Plex Mono, Instrument Sans and Outfit in the others).
**Typing font:** set per theme through `--type-font` (Geist Mono in Sonic; Martian Mono, Courier Prime, Lexend, Nunito, IBM Plex Mono, Newsreader and Space Mono in the others). Proportional and serif typing fonts are allowed: the caret is placed from each letter's measured position.

### Hierarchy
- **Display** (600, 3.75rem, line-height 1, tracking -0.025em): the About headline only.
- **Headline** (600, 1.25rem, tracking -0.025em): section headings such as "Tests" and "Your keys".
- **Typing** (400, clamp(1.2rem, 2.3vw, 1.75rem), line-height 1.9): the text to type, three lines tall (seven for code).
- **Body** (400, 1rem, line-height 1.625, max 65ch): descriptions and About copy.
- **Label** (500, 13px): option bar items, switches, table headers.
- **Numeral** (500, 1.5rem, tabular): seconds left and live WPM, in the typing font.

**The Text Is The Hero Rule.** On the typing screen nothing is larger or brighter than the text being typed.

## Layout

Content sits in a centred column: 72rem (`max-w-6xl`) for the header and footer, 64rem (`max-w-5xl`) for the typing screen, history and About. Side padding is 16px, 24–32px from `sm`. Sections are separated by 32–48px; rows inside a section by 12px with hairline dividers. The option bar is centred above the text and scrolls sideways on narrow screens instead of wrapping. Nothing scrolls sideways at 360px.

## Elevation & Depth

Flat, with tonal layering: the page, a raised surface (cards, sheet, popovers) and a tray for grouped controls. Borders are hairlines (`--border`, 8% white in dark mode).

**Shadow Vocabulary:**
- `shadow-xs`: the selected segment of a view switch, to lift it off its tray.
- `shadow-md`: select menus and chart tooltips, which float over content.
- `shadow-lg`: the settings sheet.

**The Only Floaters Cast Shadows Rule.** A shadow means "this is above the page". Cards, tables and sections never get one.

## Shapes

Gently rounded. Each theme sets `--radius` (Sonic 12px; Graphite 6px; Bloom 17.6px) and the scale follows it: sm = radius − 4px, md = radius − 2px, lg = radius, xl = radius + 4px. Pills (`rounded-full`) are for small tags such as the About facts. Waveform bars are 3px wide with fully rounded ends. The caret is a 2px rounded line, a translucent block or a 2px underline, depending on the theme.

## Components

**Option bar.** One slim, centred tray holding every test option: content modes, their settings, and test length. Items are quiet Ash text with a 14px icon; the active one turns Sonic. 32px tall, 13px labels, dividers between groups. Presses scale to 0.97.

**Buttons.** shadcn on Base UI. Primary is Ink on Night; ghost is text only with a Tray hover. 32px tall (28px small), radius lg. Press: scale 0.97 in 150ms (`ease-snappy`). Focus: a 3px ring in the accent at 50%.

**View switch.** A two- or three-way segmented control (Chart/Table, Accuracy/Speed, Light/Dark/Auto) on a Tray. The selected segment is raised onto the page colour with `shadow-xs`. Buttons with `aria-pressed`.

**Choice tiles.** For a few options seen at once (key sounds, keyboard layout): bordered tiles in a grid; the chosen one takes an accent border and a 10% accent tint. Selecting a sound plays it.

**Theme cards.** A live sample of each theme drawn with its own tokens: a half-typed line with that theme's caret, a waveform, the name and a one-line description in the theme's interface font.

**Key hints.** Small keycaps (`Key`) with a 2px bottom border for depth, used for Tab, Enter and Esc.

**Status pages.** 404 and error: a misspelled line in the typing font with the caret after it, then a plain heading, the cause and the way back.

**Waveform (signature).** A strip of 3px bars, one per keystroke, drawn on a canvas in the accent; mistakes in Mistake Red. It's also the logo: one sound wave, then the caret.

## Do's and Don'ts

### Do:
- **Do** add new colours to every theme in `src/app/themes.css`, light and dark, and check them against the Contrast Floor Rule.
- **Do** use `ease-snappy` (cubic-bezier(0.23, 1, 0.32, 1)) for UI responses and `ease-drawer` (cubic-bezier(0.32, 0.72, 0, 1)) for sheets; keep UI motion under 300ms.
- **Do** give everything pressable a 0.97 press scale and a visible focus ring.
- **Do** respect `prefers-reduced-motion`: keep fades, drop movement.
- **Do** let the page step back while typing (`stepsBackWhileTyping`), returning on pointer move or keyboard focus.

### Don't:
- **Don't** animate anything a key triggers: new test, typing, Escape.
- **Don't** use a second accent, gradient text, or colour for emphasis.
- **Don't** put shadows on cards or sections.
- **Don't** hard-code colours such as `text-white` or hex values in components; use theme tokens.
- **Don't** add a theme that only swaps colours; a theme changes colours, fonts, caret and corners together.
