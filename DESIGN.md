# Aaroh design system

The living version is the `/system` page. Tokens are in `src/index.css`, motion in `src/lib/motion.ts`, parts in `src/components/kit.tsx` and `src/components/primitives.tsx`. Start from these before drawing anything new.

## Colour
- Greys do the work: `ink` for words, `ink-2` for longer text, `muted` for notes. `faint` is for marks, never words.
- Orange (`--orange`) is ours. Spend it on one thing at a time.
- Hover and press are a small step of ink (`fill`, `fill-h`, `fill-a`), not a shadow.
- Text needs 4.5:1. Large text and graphics need 3:1. Check both themes.

## Type
- Inter Display for everything. Source Serif in orange italics (`.hl`) for the few words worth remembering.
- Use the classes: `t-title`, `t-chapter`, `t-heading`, `t-lead`, `t-body`, `t-small`, `t-label`, `t-micro`. `t-page` and `t-sub` are for page titles and card titles.
- Nothing people need to read goes below 12px. The printed details on the pricing badges are the one exception.

## Corners
`stage` 24, `card` 20, `tile` 14, `ctl` 10, `tag` 7. An inner corner is the outer corner minus the space between them.

## Parts
- `kit.tsx`: `Card`, `Stage`, `Chip`, `IconTile`, `Btn`, `Seg`, `Mark`, `Browser`, `Loop`, `Pic`, `Shot`.
- `primitives.tsx`: `Rail` (a section), `SectionHead`, `Reveal`, `AButton` (the main action), `TextLink`.
- Moving pictures use `Loop`, which paints on a canvas. Several playing `<video>` elements hold the whole page at 30fps.

## Motion
- Use the presets: `PRESS`, `POP`, `UI`, `FOLD`, `TURN`, `MORPH`, and the durations in `D`.
- Controls answer in under 300ms. Leaving is faster than arriving. Everything can be interrupted.
- Never scale from 0. A press goes to 0.97.
- Every drag also works by click or keyboard.
- Use `useCalm`: with less motion, movement becomes a fade and loops stop.

## Drawing
- Thin lines, one isometric angle, no shading. One clear outer line, quieter lines inside, soft corners.
- Plates hide what is behind them. One colour marks the part that matters.
- Improve a figure we have before replacing it. Remove detail before adding it.

## Sound
Quiet, short and different for each moment. Controls sound by themselves; add `data-sound="none"` when code calls `sfx()`.

## Words
Plain, short English. No em dashes. Only real numbers and real quotes. Concepts are always labelled as concepts.
