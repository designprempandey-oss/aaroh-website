/* Motion tokens and presets for the whole site, taken from the transitions.dev skill
   (.claude/skills/transitions-dev) and Emil Kowalski's design-engineering rules:
   - enter with a strong ease-out, exit faster than you enter
   - never grow from scale(0): dropdowns from 0.97, modals from 0.96, tooltips from 0.98
   - popovers grow from their trigger (transform-origin), modals from the centre
   - icon swaps cross-fade in the same slot with a 2px blur and a scale from 0.25
   The same numbers live as CSS variables in index.css (--duration-*, --ease-*, …). */
import type { Transition, TargetAndTransition } from 'motion/react'

export const EASE_OUT = [0.22, 1, 0.36, 1] as const /* --ease-smooth-out */
export const D = { stagger: 0.04, micro: 0.08, quick: 0.15, fast: 0.25, medium: 0.35, slow: 0.4, verySlow: 0.5 } as const

type Preset = { initial: TargetAndTransition; animate: TargetAndTransition; exit: TargetAndTransition }

/** Menu dropdown (05): grows from its trigger at 0.97 in 250ms, dips to 0.99 and fades out in 150ms. Set transformOrigin to the trigger side. */
export const dropdown: Preset = {
  initial: { opacity: 0, scale: 0.97 },
  /* opens on a short, bounce-free spring (DialKit popups): immediate, never floaty */
  animate: { opacity: 1, scale: 1, transition: { type: 'spring', visualDuration: 0.2, bounce: 0 } },
  exit: { opacity: 0, scale: 0.99, transition: { duration: D.quick, ease: EASE_OUT } },
}

/** Modal (06): scales up from 0.96 around the centre in 250ms, back down in 150ms. */
export const modal: Preset = {
  initial: { opacity: 0, scale: 0.96 },
  animate: { opacity: 1, scale: 1, transition: { duration: D.fast, ease: EASE_OUT } },
  exit: { opacity: 0, scale: 0.96, transition: { duration: D.quick, ease: EASE_OUT } },
}

/** The dimmed layer behind a modal: same timing as the modal itself. */
export const backdrop: Preset = {
  initial: { opacity: 0 },
  animate: { opacity: 1, transition: { duration: D.fast, ease: EASE_OUT } },
  exit: { opacity: 0, transition: { duration: D.quick, ease: EASE_OUT } },
}

/** Tooltip (17): a short delay, then fade + scale from 0.98 in 150ms; out almost at once (50ms). */
export const tooltip: Preset = {
  initial: { opacity: 0, scale: 0.98 },
  animate: { opacity: 1, scale: 1, transition: { duration: D.quick, ease: 'easeOut', delay: D.micro } },
  exit: { opacity: 0, transition: { duration: 0.05, ease: 'easeOut' } },
}

/** Icon swap (09): the icon that's showing vs the one that's hidden, in the same slot. */
export const iconOn: TargetAndTransition = { opacity: 1, scale: 1, filter: 'blur(0px)' }
export const iconOff: TargetAndTransition = { opacity: 0, scale: 0.25, filter: 'blur(2px)' }
export const iconSwap: Transition = { duration: D.fast, ease: 'easeInOut' }

/** Items inside a menu: a quiet fade, 40ms apart. */
export const menuItem = (i: number): Preset => ({
  initial: { opacity: 0 },
  animate: { opacity: 1, transition: { duration: D.fast, ease: EASE_OUT, delay: 0.03 + i * D.stagger } },
  exit: { opacity: 0, transition: { duration: D.quick } },
})

/** Accordion (21): height and opacity on the smooth ease-out; closing is quicker. */
export const accordion: Preset = {
  initial: { height: 0, opacity: 0 },
  animate: { height: 'auto', opacity: 1, transition: { duration: D.fast, ease: EASE_OUT } },
  exit: { height: 0, opacity: 0, transition: { duration: D.quick, ease: EASE_OUT } },
}

/* ---------------------------------------------------------------
   DialKit's motion language (Josh Puckett): short springs with a small,
   honest bounce. A spring is described by how long it looks (visualDuration)
   and how much it bounces, so every control settles in the same "feel".
   - PRESS: what anything you press does (scale down to PRESS_SCALE, snap back)
   - UI: things that move or resize (pills, handles, sliding highlights)
   - FOLD: things that open and close (accordions, panels)
   - TURN: chevrons and small icons that rotate
   - MORPH: one shape turning into another (plus to minus, play to pause)
   - POP: popovers and menus (no bounce: they should feel immediate)
   Colours and fills change in 150ms on EASE_UI; they never spring.
   --------------------------------------------------------------- */
export const PRESS = { type: 'spring', visualDuration: 0.15, bounce: 0.3 } as const
export const UI = { type: 'spring', visualDuration: 0.35, bounce: 0.1 } as const
export const FOLD = { type: 'spring', visualDuration: 0.35, bounce: 0.1 } as const
export const TURN = { type: 'spring', visualDuration: 0.35, bounce: 0.15 } as const
export const MORPH = { type: 'spring', visualDuration: 0.3, bounce: 0.15 } as const
export const POP = { type: 'spring', visualDuration: 0.15, bounce: 0 } as const
export const EASE_UI = [0.2, 0, 0, 1] as const /* --ease-ui */
export const PRESS_SCALE = 0.97 /* rows and buttons; small icon buttons use 0.9 */
