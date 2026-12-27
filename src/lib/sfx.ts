/* ---------------------------------------------------------------------------
   Sound. Tonette plays it (github.com/maybepratikk/tonette, MIT), with its Halo
   preset: modern, clean, bright, calm. The 90 files are in public/sounds/halo;
   what each is for is written beside its name in src/sound-preset.ts. To try
   another preset: npx tonette@latest add <name>.

   Who plays what:
     - Tonette listens to the page and gives every real control its sound from
       what it is, the way a screen reader reads it: buttons click, switches
       toggle on and off, aria-expanded expands and collapses, menus open and
       close, radios select. No handlers needed for those.
     - data-sound="filter" gives one element another sound; data-sound="none"
       keeps it quiet, for when the code below plays the moment itself.
     - sfx() plays what can't be seen from outside: a page turning, a card
       finding its slot, a badge being pulled.

   Aaroh (आरोह) is the ascending half of a raga, so anything that builds, builds
   by climbing the scale: the section ruler, the badge you pull and hold, the
   seven steps back to the top. Halo is tuned to C major pentatonic, and so are
   the two sounds of our own, so any of them can follow any other.

   Nothing plays before the first press (browsers require it), and Tonette loads
   once the browser is idle, so the first paint never waits for it. On localhost
   it also brings its panel, to tune sounds by ear; production leaves that out.
   --------------------------------------------------------------------------- */
import type { SoundSet } from 'tonette/vanilla'

const C5 = 523.25, n = (st: number) => Math.round(C5 * 2 ** (st / 12))
/* Halo has no moving air and nothing that swells for as long as you hold, so these two are made here */
const OURS: SoundSet = {
  /* a page passing: filtered noise that swells and goes, no note */
  whoosh: { tone: 0, click: 0.6, clickTone: 1500, clickLength: 300, swell: 0.55, attack: 1, decay: 170, volume: 0.17, filter: 'bandpass', cutoff: 1500, resonance: 2, sweep: -2, room: 0.15 },
  /* holding on: a pitch that climbs an octave, wide and soft, cut when you let go */
  riser: { wave: 'sine', pitch: n(0), bend: -12, bendTime: 1000, width: 12, attack: 420, hold: 420, decay: 220, volume: 0.1, filter: 'lowpass', cutoff: 2600, room: 0.25 },
}

/** The major pentatonic, climbing: the n-th note above the key, in semitones. */
export const scaleNote = (i: number) => [0, 2, 4, 7, 9][((i % 5) + 5) % 5] + 12 * Math.floor(i / 5)

export type SfxOptions = { transpose?: number; gain?: number; delay?: number }
type Part = [sound: string, options?: SfxOptions]
/* The site's own moments, in the site's own words, and the sound each one makes. */
const MOMENTS = {
  /* going places */
  'page-turn': [['whoosh'], ['next', { gain: 0.8 }]],
  'page-lands': [['tab', { gain: 0.9 }]],
  'through-the-mark': [['whoosh', { transpose: 3 }], ['zoom-in']],
  'to-the-top': [['whoosh', { transpose: 5 }], ['level-up', { gain: 0.55, delay: 120 }]],
  /* looking closer */
  'look-closer': [['zoom-in']],
  'step-back': [['zoom-out']],
  forward: [['next']],
  back: [['back']],
  /* handling things */
  lift: [['lift']],
  'make-room': [['swap']],
  land: [['snap']],
  drop: [['drop']],
  throw: [['release']],
  miss: [['refuse', { gain: 0.8 }]],
  /* getting there */
  found: [['found']],
  fixed: [['accept', { gain: 0.6 }]],
  done: [['complete', { gain: 0.8 }]],
  win: [['celebrate']],
  booked: [['paid']],
  offer: [['coupon']],
  'offer-off': [['undo']],
  copied: [['copy']],
  shuffle: [['sort']],
  /* small steps: pass { transpose: scaleNote(i) } to climb */
  step: [['step-up']],
  notch: [['slide']],
  charge: [['progress']],
  air: [['whoosh']],
  hold: [['riser']],
  /* a click on nothing: the surface gives, a little differently each time */
  surface: [['press', { gain: 0.3 }]],
} satisfies Record<string, Part[]>
export type Moment = keyof typeof MOMENTS

type T = typeof import('tonette/vanilla')
let tonette: T | null = null
let loading: Promise<T> | null = null
const load = () => (loading ??= import('tonette/vanilla').then((t) => (tonette = t)))

/** Play a moment. Gives a function that cuts it short, for the ones that last. */
export function sfx(moment: Moment, opts: SfxOptions = {}): () => void {
  const t = tonette
  if (!t) return () => {}
  const stops: (() => void)[] = [], timers: number[] = []
  for (const [sound, own = {}] of MOMENTS[moment] as Part[]) {
    const play = () => { try { stops.push(t.play(sound, { transpose: (own.transpose ?? 0) + (opts.transpose ?? 0), gain: (own.gain ?? 1) * (opts.gain ?? 1) })) } catch { /* no audio here */ } }
    const wait = (own.delay ?? 0) + (opts.delay ?? 0)
    if (wait) timers.push(window.setTimeout(play, wait)); else play()
  }
  return () => { timers.forEach(clearTimeout); stops.forEach((s) => s()) }
}

/* ------------------------------------------------------------------ mute */
/* Tonette remembers the choice in this browser; the footer has the switch. */
const heard = new Set<() => void>()
export const isMuted = () => tonette?.isMuted() ?? (() => { try { return localStorage.getItem('aaroh-muted') === '1' } catch { return false } })()
export function setMuted(m: boolean) {
  try { localStorage.setItem('aaroh-muted', m ? '1' : '0') } catch { /* private mode */ }
  load().then((t) => { t.setMuted(m); heard.forEach((f) => f()) })
}
export const onMute = (f: () => void) => { heard.add(f); return () => { heard.delete(f) } }

/* ------------------------------------------------------------- every click */
/* Things that look pressable but aren't a control Tonette knows still click, and
   empty space gives a little under the pointer. */
const CONTROL = 'a[href],button,summary,input,select,textarea,label,[role=button],[role=radio],[role=switch],[role=slider],[data-sound],[data-tonette]'
let listening = false, last = 0
function anywhere() {
  if (listening) return; listening = true
  window.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || (e.target as Element | null)?.closest?.(CONTROL)) return
    const now = performance.now(); if (now - last < 70) return; last = now
    for (let el = e.target as Element | null, i = 0; el && i < 5; i++, el = el.parentElement) if (getComputedStyle(el).cursor === 'pointer') { sfx('surface', { gain: 2.4 }); return }
    sfx('surface', { transpose: Math.round(Math.random() * 4 - 2) })
  }, { passive: true })
}

/** Start the sounds for the whole page, once the browser is idle. */
export function installSound() {
  if (typeof window === 'undefined') return () => {}
  let stop: (() => void) | undefined, gone = false
  const go = () => Promise.all([load(), import('@/sound-preset')]).then(([t, { preset }]) => {
    if (gone) return
    stop = t.start({ preset: { ...preset, folder: import.meta.env.BASE_URL + preset.folder.replace(/^\//, '') }, sounds: OURS, links: true, hover: true })
    anywhere(); heard.forEach((f) => f())
    if (import.meta.env.DEV) for (const parts of Object.values(MOMENTS) as Part[][]) for (const [s] of parts) if (!(s in preset.takes) && !(s in OURS)) console.warn(`[sound] no such sound: ${s}`)
  })
  const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }
  const id = w.requestIdleCallback ? w.requestIdleCallback(go, { timeout: 2500 }) : window.setTimeout(go, 1200)
  return () => { gone = true; if (!w.requestIdleCallback) clearTimeout(id); stop?.() }
}
