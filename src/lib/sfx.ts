/* ---------------------------------------------------------------------------
   Sound, made with Tonette (github.com/maybepratikk/tonette, MIT).

   Aaroh (आरोह) is the ascending half of a raga: the notes that climb. So the
   site sounds like that. Every sound is a note of one major pentatonic scale
   on one 40ms beat (Tonette keeps the whole set in tune), and the direction
   carries the meaning:
     - up is yes: open, on, light, chosen, done
     - the same sound five semitones down is no: close, off, dark, back
     - things that finish climb: Success is three rising notes, and fixing the
       whole brand in the game plays Achievement, five notes climbing
     - the section ruler plays the scale itself: each section is the next note
       up as you go down the page, an aaroh you can scrub

   The character is Soft, a felt mallet: warm, close, never sharp, so it sits
   under a design studio rather than a game. A little brighter and with a
   little room, like a studio, not a booth.

   How it plays:
     - Tonette listens to the page and gives every control its sound from what
       it is, the way a screen reader reads it: buttons tap, switches toggle
       (lower as they turn off), aria-expanded expands, radios select, menus
       open. No handlers needed for those.
     - An element can ask for another sound with data-sound="open", or for
       silence with data-sound="none" (use that where the code plays its own).
     - sfx() plays what can't be seen from outside: a page turning, a badge
       being lifted, a game won.
   Nothing plays before the visitor's first press (browsers require it).
   Tonette loads on idle, so it costs the first paint nothing. On localhost it
   also brings its panel to tune the sounds live; production builds leave it out.
   --------------------------------------------------------------------------- */
import type { Changes, SoundName } from 'tonette/vanilla'

export const SOUND_CHANGES: Changes = {
  all: { preset: 'Soft', brightness: 12, room: 18 },
}

/* older names the site used, kept so every call site reads naturally */
type Alias = 'click' | 'whoosh' | 'pop' | 'paper' | 'grab' | 'charge' | 'hover'
const ALIAS: Record<Alias, SoundName> = { click: 'tap', whoosh: 'swipe', pop: 'expand', paper: 'swipe', grab: 'lift', charge: 'progress', hover: 'select' }
export type Kind = SoundName | Alias
export type SfxOptions = { down?: boolean; transpose?: number; gain?: number; on?: Element | null }

/** The major pentatonic, climbing: the n-th note above the key, in semitones. */
export const scaleNote = (n: number) => [0, 2, 4, 7, 9][((n % 5) + 5) % 5] + 12 * Math.floor(n / 5)

type T = typeof import('tonette/vanilla')
let tonette: T | null = null
let loading: Promise<T> | null = null
const reduce = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
const listeners = new Set<(m: boolean) => void>()

function load() {
  if (!loading) loading = import('tonette/vanilla').then((t) => (tonette = t))
  return loading
}

/** Play a sound for something the page can't see by itself. `down` plays it lower: off, closed, back. */
export function sfx(kind: Kind, opts: SfxOptions = {}) {
  if (!tonette || reduce) return
  const name = (ALIAS as Record<string, SoundName>)[kind] ?? (kind as SoundName)
  try {
    tonette.play(name, { transpose: opts.down ? -5 : opts.transpose, gain: opts.gain, on: opts.on ?? undefined })
  } catch { /* audio unavailable */ }
}

export const isMuted = () => tonette?.isMuted() ?? false
export function setMuted(m: boolean) {
  load().then((t) => { t.setMuted(m); listeners.forEach((l) => l(m)) })
}
export function onMuteChange(l: (m: boolean) => void) { listeners.add(l); return () => { listeners.delete(l) } }

/** Start the sounds for the whole page, once the browser is idle. */
export function installGlobalTaps() {
  if (typeof window === 'undefined' || reduce) return () => {}
  let stop: (() => void) | undefined, gone = false
  const go = () => load().then((t) => { if (!gone) stop = t.start({ changes: SOUND_CHANGES, links: true, hover: true }) })
  const ric = (window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback
  const id = ric ? ric(go, { timeout: 2500 }) : window.setTimeout(go, 1200)
  return () => {
    gone = true
    if (!ric) clearTimeout(id)
    stop?.()
  }
}
