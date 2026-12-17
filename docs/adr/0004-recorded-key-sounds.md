# 4. Recorded key sounds through Web Audio

Date: 2026-12-17. Status: accepted.

## Decision

- Key sounds are recordings of real switches from [kbsim](https://github.com/tplai/kbsim) (MIT, see `public/sounds/LICENSE.md`), not generated sounds.
- They play through Web Audio from decoded buffers. `<audio>` elements can lag and can't be varied per key.
- Sounds follow physical keys (`event.code`), so they stay right on any keyboard layout. Input without a key code, such as on-screen keyboards, gets a generic key sound.
- Leading silence is skipped and packs are brought to a similar loudness when they load, so the files stay unchanged.
- Only the chosen pack is downloaded, and nothing is downloaded when sound is off.

## Consequences

A new pack is a folder of 12 files in `public/sounds` plus one entry in `packs.ts`.
