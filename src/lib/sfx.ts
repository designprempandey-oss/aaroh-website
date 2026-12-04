// Small, soft UI sounds, synthesized with WebAudio (no files to load).
// Off until the visitor's first interaction (browsers require a gesture),
// muteable, and silent when the visitor prefers reduced motion.

type Kind = 'tap' | 'click' | 'hover' | 'toggle' | 'whoosh' | 'pop' | 'tick' | 'paper' | 'success' | 'grab' | 'charge'

let ctx: AudioContext | null = null
let muted = (() => { try { return localStorage.getItem('aaroh-sfx') === 'off' } catch { return false } })()
const listeners = new Set<(m: boolean) => void>()
const reduce = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

function ac() {
  if (!ctx) ctx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)()
  if (ctx.state === 'suspended') ctx.resume()
  return ctx
}

function blip(freq: number, dur: number, gain: number, type: OscillatorType = 'sine', slideTo?: number) {
  const a = ac(), t = a.currentTime
  const o = a.createOscillator(), g = a.createGain(), f = a.createBiquadFilter()
  o.type = type
  o.frequency.setValueAtTime(freq, t)
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur)
  f.type = 'lowpass'; f.frequency.value = 3200
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(gain, t + 0.005)
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  o.connect(f).connect(g).connect(a.destination)
  o.start(t); o.stop(t + dur + 0.02)
}

function noise(dur: number, gain: number, from: number, to: number) {
  const a = ac(), t = a.currentTime
  const buf = a.createBuffer(1, Math.ceil(a.sampleRate * dur), a.sampleRate)
  const d = buf.getChannelData(0)
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length)
  const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain()
  s.buffer = buf; f.type = 'bandpass'; f.Q.value = 0.8
  f.frequency.setValueAtTime(from, t); f.frequency.exponentialRampToValueAtTime(to, t + dur)
  g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  s.connect(f).connect(g).connect(a.destination); s.start(t)
}

let lastHover = 0
export function sfx(kind: Kind) {
  if (muted || reduce || typeof window === 'undefined') return
  try {
    switch (kind) {
      case 'tap': blip(1350, 0.05, 0.05, 'triangle'); break
      case 'click': blip(780, 0.07, 0.07, 'triangle', 520); break
      case 'hover': { const n = performance.now(); if (n - lastHover < 60) return; lastHover = n; blip(2200, 0.025, 0.012, 'sine'); break }
      case 'tick': blip(1800, 0.02, 0.02, 'triangle'); break
      case 'paper': noise(0.32, 0.07, 1800, 5200); break
      case 'grab': blip(300, 0.08, 0.06, 'sine', 210); break
      case 'charge': blip(440, 0.9, 0.025, 'sine', 1320); break
      case 'success': [660, 880, 1320].forEach((f, i) => setTimeout(() => blip(f, 0.12, 0.05, 'triangle'), i * 70)); break
      case 'toggle': blip(520, 0.06, 0.06, 'square', 880); setTimeout(() => blip(1040, 0.05, 0.04, 'triangle'), 45); break
      case 'pop': blip(420, 0.12, 0.08, 'sine', 980); break
      case 'whoosh': noise(0.55, 0.05, 300, 2400); break
    }
  } catch { /* audio unavailable */ }
}

export const isMuted = () => muted
export function setMuted(m: boolean) {
  muted = m
  try { localStorage.setItem('aaroh-sfx', m ? 'off' : 'on') } catch { /* ignore */ }
  listeners.forEach((l) => l(m))
}
export function onMuteChange(l: (m: boolean) => void) { listeners.add(l); return () => { listeners.delete(l) } }

/** Global: soft tap on every button/link press, and a faint tick when
 *  the pointer reaches one. Opt out with data-nosfx. */
export function installGlobalTaps() {
  const down = (e: PointerEvent) => {
    const el = (e.target as HTMLElement).closest('a,button,[role="button"],summary,label')
    if (el && !el.closest('[data-nosfx]')) sfx(el.matches('a') ? 'tap' : 'click')
  }
  let last: Element | null = null
  const over = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return
    const el = (e.target as HTMLElement).closest('a,button,[role="button"],summary')
    if (el !== last) { last = el; if (el && !el.closest('[data-nosfx]')) sfx('hover') }
  }
  window.addEventListener('pointerdown', down, { passive: true })
  window.addEventListener('pointerover', over, { passive: true })
  return () => { window.removeEventListener('pointerdown', down); window.removeEventListener('pointerover', over) }
}
