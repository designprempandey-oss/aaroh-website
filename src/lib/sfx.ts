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

   Each moment has its own small sound (see SOUNDS): drops, tinks, blips and
   breaths of air, quiet enough to sit under a design studio, playful enough
   to make someone smile.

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
import type { Changes, SoundName, SoundSet } from 'tonette/vanilla'

/* Each moment has its own shape, so no two sound alike, and all of them are
   short and quiet: heard, never noticed. Pitches are notes of one pentatonic
   scale on A (430 Hz), so any sound can follow any other.
     tap      a water drop: a sine that flicks up a fourth, gone in 55ms
     select   a glass tink, high and tiny
     toggle   two quick blips, a fourth apart (Tonette plays it lower for off)
     expand   a soft swell that bends up
     open     a slide up a fifth, a breath of room
     swipe    air: filtered noise, no note
     lift     a light flick up; drop a low, soft thud
     check    two bright notes; success three, marimba-like; achievement five
     dialog   low and warm, slower, as it takes the whole screen
     error    two soft falling notes, never a buzz
     tick     the smallest click there is, for scrubbing
     hover    almost nothing: a whisper of a tink */
const A = 430, n = (st: number) => Math.round(A * 2 ** (st / 12))
export const SOUNDS: SoundSet = {
  tap: { wave: 'sine', pitch: n(7), bend: -5, bendTime: 25, click: 0.12, clickTone: 4200, clickLength: 4, attack: 1, hold: 0, decay: 55, volume: 0.34, filter: 'none', room: 0 },
  select: { wave: 'sine', pitch: n(19), bend: 0, metal: 0.35, ratio: 3.5, click: 0.06, clickTone: 6000, attack: 1, decay: 45, volume: 0.2, room: 0 },
  toggle: { wave: 'triangle', pitch: n(9), bend: -2, bendTime: 20, notes: 2, interval: 5, gap: 40, click: 0.1, clickTone: 3000, attack: 1, decay: 45, volume: 0.28, filter: 'lowpass', cutoff: 3200 },
  expand: { wave: 'sine', pitch: n(4), bend: -7, bendTime: 90, click: 0, attack: 6, decay: 110, volume: 0.26, filter: 'lowpass', cutoff: 2200, room: 0.05 },
  open: { wave: 'sine', pitch: n(0), bend: -12, bendTime: 110, notes: 2, interval: 7, gap: 40, click: 0, attack: 8, decay: 150, volume: 0.28, room: 0.12 },
  swipe: { tone: 0, click: 0.55, clickTone: 2600, clickLength: 90, swell: 0.5, attack: 1, decay: 70, volume: 0.22, filter: 'bandpass', cutoff: 2400, sweep: 1 },
  lift: { wave: 'sine', pitch: n(4), bend: -5, bendTime: 40, click: 0.08, clickTone: 3200, attack: 1, decay: 70, volume: 0.28 },
  drop: { wave: 'sine', pitch: n(-12), bend: 7, bendTime: 30, click: 0.3, clickTone: 900, attack: 1, decay: 90, volume: 0.38 },
  check: { wave: 'sine', pitch: n(12), notes: 2, interval: 5, gap: 40, metal: 0.2, ratio: 2, click: 0.06, attack: 1, decay: 80, volume: 0.26 },
  success: { wave: 'sine', pitch: n(7), notes: 3, interval: 5, gap: 80, metal: 0.8, ratio: 4, click: 0.04, attack: 1, decay: 200, volume: 0.28, room: 0.15 },
  achievement: { wave: 'sine', pitch: n(0), notes: 5, interval: 5, gap: 80, metal: 0.7, ratio: 4, attack: 1, decay: 260, volume: 0.28, room: 0.2 },
  dialog: { wave: 'sine', pitch: n(-5), bend: -7, bendTime: 140, notes: 2, interval: 7, gap: 80, attack: 14, decay: 260, volume: 0.28, room: 0.2 },
  error: { wave: 'triangle', pitch: n(-5), notes: 2, interval: -5, gap: 80, click: 0, attack: 2, decay: 70, volume: 0.26, filter: 'lowpass', cutoff: 1200 },
  tick: { wave: 'sine', pitch: n(19), click: 0.2, clickTone: 6000, clickLength: 2, attack: 1, decay: 14, volume: 0.16 },
  record: { wave: 'sine', pitch: n(0), bend: -12, bendTime: 420, attack: 40, decay: 480, volume: 0.2 },
  refresh: { tone: 0, click: 0.5, clickTone: 1800, clickLength: 140, swell: 0.4, attack: 1, decay: 120, volume: 0.2, filter: 'bandpass', cutoff: 1800, sweep: 1.5 },
  hover: { wave: 'sine', pitch: n(24), click: 0, attack: 1, decay: 12, volume: 0.05 },

  /* ---- sounds of our own, for moments Tonette has no name for ---- */
  /* a page turning: air that swells and passes, sweeping up through a band */
  whoosh: { tone: 0, click: 0.7, clickTone: 1400, clickLength: 320, swell: 0.55, attack: 1, decay: 180, volume: 0.24, filter: 'bandpass', cutoff: 1500, resonance: 2, sweep: -2, room: 0.15 },
  /* the new page arriving: a soft low landing with a little room */
  land: { wave: 'sine', pitch: n(-12), bend: 4, bendTime: 40, click: 0.18, clickTone: 700, clickLength: 8, attack: 2, decay: 170, volume: 0.26, room: 0.2 },
  /* building up while you hold: a pitch that climbs two octaves, doubled and wide */
  riser: { wave: 'sine', pitch: n(12), bend: -24, bendTime: 1100, width: 14, attack: 500, hold: 300, decay: 260, volume: 0.16, filter: 'lowpass', cutoff: 3400, room: 0.25 },
  /* the theme turning: a shimmer of glass, two notes, airy */
  shimmer: { wave: 'sine', pitch: n(14), notes: 3, interval: 5, gap: 40, metal: 0.5, ratio: 3, click: 0, attack: 3, decay: 140, volume: 0.16, room: 0.3 },
  /* a bubble: the fastest little rise */
  pop: { wave: 'sine', pitch: n(12), bend: -12, bendTime: 18, click: 0.05, clickTone: 5000, attack: 1, decay: 40, volume: 0.3, vary: 40 },
  /* the badge's plastic clip: two quick contacts and a dull body */
  clip: { wave: 'triangle', pitch: n(-7), click: 0.6, clickTone: 2600, clickLength: 6, clicks: 2, attack: 1, decay: 35, volume: 0.32, filter: 'lowpass', cutoff: 2600, vary: 30 },
  /* the lanyard reel paying out: one detent of a ratchet */
  ratchet: { tone: 0.25, wave: 'triangle', pitch: n(12), click: 0.55, clickTone: 3800, clickLength: 3, attack: 1, decay: 14, volume: 0.18, vary: 25 },
  /* the badge springing back up: a quick fall then wobble, like an elastic */
  boing: { wave: 'sine', pitch: n(7), bend: -9, bendTime: 70, width: 18, click: 0.08, clickTone: 1800, attack: 1, decay: 190, volume: 0.24 },
  /* prices dropping: four glassy notes falling, a little cascade */
  cascade: { wave: 'sine', pitch: n(24), notes: 4, interval: -5, gap: 40, metal: 0.45, ratio: 3.5, click: 0.03, attack: 1, decay: 120, volume: 0.2, room: 0.2 },
  /* a click on nothing: the faintest tick, a touch different every time */
  blank: { wave: 'sine', pitch: n(26), click: 0.25, clickTone: 7000, clickLength: 2, attack: 1, decay: 10, volume: 0.08, vary: 60 },
}
export const SOUND_CHANGES: Changes = {}

/* older names the site used, kept so every call site reads naturally */
type Alias = 'click' | 'paper' | 'grab' | 'charge' | 'hover'
const ALIAS: Record<Alias, SoundName | Own> = { click: 'tap', paper: 'whoosh', grab: 'clip', charge: 'riser', hover: 'select' }
export type Own = 'whoosh' | 'land' | 'riser' | 'shimmer' | 'pop' | 'clip' | 'ratchet' | 'boing' | 'cascade' | 'blank'
export type Kind = SoundName | Alias | Own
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
export function sfx(kind: Kind, opts: SfxOptions = {}): () => void {
  if (!tonette || reduce) return () => {}
  const name = (ALIAS as Record<string, string>)[kind] ?? kind
  try {
    return tonette.play(name, { transpose: opts.down ? -5 : opts.transpose, gain: opts.gain, on: opts.on ?? undefined })
  } catch { return () => {} /* audio unavailable */ }
}

export const isMuted = () => tonette?.isMuted() ?? false
export function setMuted(m: boolean) {
  load().then((t) => { t.setMuted(m); listeners.forEach((l) => l(m)) })
}
export function onMuteChange(l: (m: boolean) => void) { listeners.add(l); return () => { listeners.delete(l) } }

/* Every click answers. Anything that looks pressable (a pointer cursor) but isn't
   a control Tonette knows taps; a click on empty space ticks, very faintly. */
const CONTROL = 'a[href],button,summary,input,select,textarea,label,[role],[data-sound],[data-tonette]'
let fellBack = false, lastBlank = 0
function fallback() {
  if (fellBack) return; fellBack = true
  window.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return
    let el = e.target as Element | null
    if (!el || el.closest(CONTROL)) return
    for (let i = 0; el && i < 5; i++, el = el.parentElement) {
      if (getComputedStyle(el).cursor === 'pointer') { sfx('tap'); return }
    }
    /* empty space still answers, with the faintest tick (never twice in a burst) */
    const now = performance.now(); if (now - lastBlank < 70) return; lastBlank = now
    sfx('blank')
  }, { passive: true })
}

/** Start the sounds for the whole page, once the browser is idle. */
export function installGlobalTaps() {
  if (typeof window === 'undefined' || reduce) return () => {}
  let stop: (() => void) | undefined, gone = false
  const go = () => load().then((t) => { if (!gone) stop = t.start({ sounds: SOUNDS, changes: SOUND_CHANGES, links: true, hover: true }); fallback() })
  const ric = (window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback
  const id = ric ? ric(go, { timeout: 2500 }) : window.setTimeout(go, 1200)
  return () => {
    gone = true
    if (!ric) clearTimeout(id)
    stop?.()
  }
}
