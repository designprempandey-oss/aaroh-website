import type * as React from 'react'
import logo from '@/assets/aaroh-logo.json'
import { isCalm } from '@/lib/calm'
import { go, navigate, remember } from '@/lib/route'
import { sfx } from '@/lib/sfx'

/* Home, through the mark. Press the logo and the mark leaves the nav, comes at you, and
   opens like a window with home on the other side; its edge stays orange all the way, so
   you can see the shape you are going through. The same thing happens on the home page
   itself, on the way back to the top. If you are already there, the mark hops instead.

   It is a View Transition with three layers: the page you leave, the mark in orange, and
   the page you go to, seen through a slightly smaller mark on top of it. The mark is drawn
   as a path at every step, so its edge is sharp at any size. Browsers without it turn the
   page with the ring, like every other link. */

/* the mark as absolute points: one letter and its numbers at a time */
type Cmd = [op: string, pts: [number, number][]]
const CMDS: Cmd[] = (() => {
  const t = logo.mark.match(/[A-Z]|-?\d+\.?\d*/g)!, out: Cmd[] = []
  let i = 0, x = 0, y = 0
  const n = () => Number(t[i++])
  while (i < t.length) {
    const op = t[i++]
    if (op === 'Z') { out.push(['Z', []]); continue }
    if (op === 'H') x = n(); else if (op === 'V') y = n()
    else if (op === 'C') { const p: [number, number][] = [[n(), n()], [n(), n()], [n(), n()]]; [x, y] = p[2]; out.push(['C', p]); continue }
    else { x = n(); y = n() }
    out.push([op === 'M' ? 'M' : 'L', [[x, y]]])
  }
  return out
})()
/* the way through: the solid peak of the A, and how far it reaches before an edge */
const PEAK = [110.2, 69] as const, REACH = 25.5, MID = [110.2, 141] as const, H = 232

/* the same outline as short straight lines, with the way inwards at every corner */
const RIM: { x: number; y: number; nx: number; ny: number }[] = (() => {
  const p: [number, number][] = []
  for (const [op, q] of CMDS) {
    if (op === 'Z') continue
    if (op !== 'C') { p.push(q[0]); continue }
    const [x, y] = p[p.length - 1]
    for (let i = 1; i <= 16; i++) { const t = i / 16, u = 1 - t, f = (a: number, k: 0 | 1) => u ** 3 * a + 3 * u * u * t * q[0][k] + 3 * u * t * t * q[1][k] + t ** 3 * q[2][k]; p.push([f(x, 0), f(y, 1)]) }
  }
  const pts = p.filter((a, i) => { const b = p[(i + 1) % p.length]; return Math.hypot(a[0] - b[0], a[1] - b[1]) > 0.01 }), n = pts.length
  /* which side is inside depends on the direction it is drawn in */
  const turn = Math.sign(pts.reduce((s, a, i) => { const b = pts[(i + 1) % n]; return s + a[0] * b[1] - b[0] * a[1] }, 0))
  const side = (a: [number, number], b: [number, number]) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(-(b[1] - a[1]) / l) * turn, ((b[0] - a[0]) / l) * turn] }
  return pts.map((a, i) => { const u = side(pts[(i - 1 + n) % n], a), v = side(a, pts[(i + 1) % n]), m = 1 / Math.max(0.35, 1 + u[0] * v[0] + u[1] * v[1]); return { x: a[0], y: a[1], nx: (u[0] + v[0]) * m, ny: (u[1] + v[1]) * m } })
})()

/** puts a point of the drawing on the screen: the peak at (px, py), `k` times its drawn size, turned by `a` */
const place = (px: number, py: number, k: number, a: number) => {
  const c = Math.cos(a) * k, s = Math.sin(a) * k
  return (x: number, y: number) => { const u = x - PEAK[0], v = y - PEAK[1]; return `${(px + u * c - v * s).toFixed(1)} ${(py + u * s + v * c).toFixed(1)}` }
}
type Put = ReturnType<typeof place>
const whole = (p: Put) => `path("${CMDS.map(([op, pts]) => op + pts.map(([x, y]) => p(x, y)).join(' ')).join('')}")`
/** the mark, `d` smaller on every side */
const inner = (p: Put, d: number) => `path("M${RIM.map((r) => p(r.x + r.nx * d, r.y + r.ny * d)).join('L')}Z")`

const outCubic = (t: number) => 1 - (1 - t) ** 3, clamp = (t: number) => Math.max(0, Math.min(1, t))
const STEPS = 36, TIME = 820, EDGE = [3, 16]
/* it comes up to a size you can read, hangs there for a moment, then rushes past */
const nearing = (t: number) => 0.5 * outCubic(clamp(t / 0.42)) + 0.5 * clamp((t - 0.24) / 0.76) ** 2.4

type VT = { ready: Promise<void>; finished: Promise<void>; skipTransition: () => void }
type Doc = Document & { startViewTransition?: (cb: () => void) => VT }
let busy = false

function through(logoBox: DOMRect, change: () => void) {
  const doc = document as Doc, root = document.documentElement, W = window.innerWidth, V = window.innerHeight
  /* the mark sits at the left end of the logo; both are drawn in the same box */
  const k0 = logoBox.height / H, x0 = logoBox.left + PEAK[0] * k0, y0 = logoBox.top + (PEAK[1] - 10) * k0
  const k1 = (Math.hypot(W, V) / 2 + 24 + EDGE[1]) / REACH
  const steps = Array.from({ length: STEPS + 1 }, (_, i) => {
    const t = i / STEPS, k = k0 * (k1 / k0) ** nearing(t), m = outCubic(clamp(t / 0.5))
    /* while it can be read the whole mark is centred; at the end the eye is on its peak */
    const drop = (MID[1] - PEAK[1]) * k * (1 - clamp((t - 0.3) / 0.45)) * m
    const p = place(x0 + (W / 2 - x0) * m, y0 + (V / 2 - y0) * m - drop, k, Math.sin(m * Math.PI) * -0.16)
    /* the edge gets thicker as it comes close */
    return [whole(p), inner(p, Math.min(8, (EDGE[0] + (EDGE[1] - EDGE[0]) * t ** 3) / k))]
  })
  busy = true
  root.style.viewTransitionName = 'aaroh-was'; root.classList.add('vt-mark')
  const veil = document.createElement('div'); veil.className = 'vt-mark-veil'; veil.setAttribute('aria-hidden', 'true')
  sfx('through-the-mark')
  const vt = doc.startViewTransition!(() => { root.style.viewTransitionName = 'aaroh-now'; document.body.append(veil); change() })
  vt.ready.then(() => {
    const on = (part: string, frames: Keyframe[] | PropertyIndexedKeyframes, o: KeyframeAnimationOptions = {}) => root.animate(frames, { duration: TIME, fill: 'both', ...o, pseudoElement: `::view-transition-${part}` })
    on('group(aaroh-veil)', { clipPath: steps.map((s) => s[0]) }); on('group(aaroh-now)', { clipPath: steps.map((s) => s[1]) })
    /* it opens once the mark is big enough to look through */
    on('new(aaroh-now)', { opacity: [0, 0, 1, 1], offset: [0, 0.2, 0.46, 1] })
    /* you are the one moving: what you leave comes closer, home settles into place */
    on('old(aaroh-was)', { transform: ['scale(1)', 'scale(1.1)'] }, { easing: 'cubic-bezier(.5,0,.9,.6)' })
    on('new(aaroh-now)', { transform: ['scale(1.12)', 'scale(1)'] }, { easing: 'cubic-bezier(.22,1,.36,1)' })
  }).catch(() => {})
  vt.finished.finally(() => { busy = false; veil.remove(); root.style.viewTransitionName = ''; root.classList.remove('vt-mark') })
}

/** The logo's link: home, or the top of it. */
export async function goHome(e: React.MouseEvent<HTMLAnchorElement>) {
  if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
  e.preventDefault()
  if (busy) return
  const svg = e.currentTarget.querySelector('svg')!, at = { x: e.clientX, y: e.clientY }
  const here = document.querySelector('[data-page="home"]') !== null
  if (here && window.scrollY < 40) {
    sfx('notch')
    if (!isCalm()) svg.querySelector('path')?.animate([{ transform: 'none' }, { transform: 'translateY(6%) scaleY(.94)', offset: 0.16 }, { transform: 'translateY(-16%) rotate(-7deg)', offset: 0.42 }, { transform: 'translateY(0) scaleY(.96)', offset: 0.72 }, { transform: 'none' }], { duration: 460, easing: 'ease-out' })
    return
  }
  const top = () => window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
  if (isCalm()) { if (here) top(); else { remember(); go('/') } return }
  if (!(document as Doc).startViewTransition) { if (here) window.scrollTo({ top: 0, behavior: 'smooth' }); else navigate('/', at); return }
  if (here) { through(svg.getBoundingClientRect(), top); return }
  /* home is fetched before the mark sets off, so it is there behind it; a second press meanwhile does nothing */
  busy = true; remember()
  const { preload } = await import('@/lib/pages')
  await Promise.race([preload('/'), new Promise((r) => setTimeout(r, 700))])
  through(svg.getBoundingClientRect(), () => go('/'))
}
