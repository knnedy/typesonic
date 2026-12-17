# 7. Typing your own texts

Date: 2026-12-18. Status: accepted.

## Decision

- Your own texts are saved in this browser, up to 20 texts of 50,000 characters each, about 2 MB at most. They are part of the backup file.
- Pasted text is tidied so a keyboard can type it: straight quotes, plain dashes, no emoji. Line breaks, indentation and accents stay.
- A text is cut into pieces at sentence or line ends. A test goes on from the piece where the last one stopped, and starts over after the end.
- Each text has its own results and personal bests, like any other kind of content.

## Consequences

A text that is changed starts again from the beginning. Deleting a text keeps its results, listed as "Deleted text".
