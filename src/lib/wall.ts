import type { Swipe } from '@/lib/swipe'

/* The Playground's wall: how the cards are laid out, and the one loop that moves them.

   It is one tile of columns, wrapped in both directions, with exactly one element per
   card, seen from the inside of a very large sphere. The loop writes transforms and
   nothing else, and it counts time instead of frames, so the wall feels the same on a
   60 and a 120 Hz screen.

   - The cards come as one deck and are dealt to their places; a new set is picked up
     and dealt again. Each card is on its own spring, so you can change your mind.
   - It is a little elastic: the card in your hand moves with it, the ones further away
     follow a moment later.
   - A card you lean on comes towards you, and its neighbours make room. */

const mod = (a: number, n: number) => ((a % n) + n) % n
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))
/** a small seeded random: shuffled, but the same on every visit */
const rng = (seed: number) => () => (seed = (seed * 16807) % 2147483647) / 2147483647

export type Item = { s: Swipe; /** its place in the set */ i: number; /** the first copy of this one */ first: boolean; x: number; y: number; w: number; h: number; ch: number; col: number }
export type Layout = { items: Item[]; tw: number; /** how close two copies of one card ever get */ gap: number }
export const zoomRange = (vw: number): [number, number] => (vw < 640 ? [0.8, 2] : [0.7, 2])

/** a few tries at it, keeping the one whose copies stay furthest apart */
export function layout(set: Swipe[], vw: number, vh: number, seed = 0): Layout {
  let best = place(set, vw, vh, seed)
  for (let t = 1; t < 10 && best.gap < best.items[0].w * 2.4; t++) { const L = place(set, vw, vh, seed + t * 97); if (L.gap > best.gap) best = L }
  return best
}

function place(set: Swipe[], vw: number, vh: number, seed: number): Layout {
  const phone = vw < 640, w = phone ? 138 : Math.round(clamp(vw * 0.153, 188, 330)), g = phone ? 10 : 16
  const r = rng(11 + set.length * 7 + seed * 131), [zMin] = zoomRange(vw)
  /* the tile covers more than the screen, even zoomed out, so nothing shows twice */
  const spanX = (vw / zMin) * 1.06 + w * 2, spanY = (vh / zMin) * 1.06 + w * 2, cols = Math.max(5, Math.ceil(spanX / (w + g))), tw = cols * (w + g)
  const hs = set.map((s) => Math.round((w * s.h) / s.w)), whole = hs.reduce((t, h) => t + h + g, 0), rounds = Math.max(1, Math.ceil((spanY * cols) / whole)), len = (whole * rounds) / cols
  const items: Item[] = [], sums: number[] = Array(cols).fill(0), start = sums.map(() => -r() * w * 1.6), left = set.map(() => rounds)
  /* cards go to the shortest column. A set smaller than the wall repeats: each time, the card whose
     nearest copy is furthest away is next, so no two copies end up side by side */
  let gap = Infinity
  for (let n = set.length * rounds; n > 0; n--) {
    const c = sums.indexOf(Math.min(...sums)), x = c * (w + g), y = start[c] + sums[c], most = Math.max(...left)
    let best = -1, far = -1, near = 0
    for (let i = 0; i < set.length; i++) {
      if (left[i] < Math.max(1, most - 2)) continue
      let d = 4000
      for (const it of items) if (it.i === i) { const dx = Math.abs(it.x - x), dy = Math.abs(it.y - y); d = Math.min(d, Math.hypot(Math.min(dx, tw - dx), Math.min(dy, Math.abs(len - dy)))) }
      const is = d
      d *= 0.92 + r() * 0.16 + (left[i] / rounds) * 0.3
      if (d > far) { far = d; best = i; near = is }
    }
    gap = Math.min(gap, near)
    items.push({ s: set[best], i: best, first: left[best] === rounds, x, y, w, h: hs[best], ch: 0, col: c }); left[best]--; sums[c] += hs[best] + g
  }
  /* every column wraps on its own length, so the gap is exactly the same between every pair of cards */
  for (const it of items) it.ch = sums[it.col]
  return { items, tw, gap }
}

const RINGS = 7, P = 1000
const DRIFT = [-36, -46] as const
const SPRING = { DEAL: { k: 150, d: 19.5 }, GATHER: { k: 480, d: 44 } }

export class Wall {
  /** the camera (x, y), where it is going (tx, ty), its glide (vx, vy, in px a second) and its zoom */
  x = 0; y = 0; tx = 0; ty = 0; vx = 0; vy = 0; z = 1; tz = 1
  held = false
  /** the drift is off: paused by the reader, or something is open in front of the wall */
  paused = false; busy = false
  /** less motion */
  calm = false
  mx = 0; my = 0; pointer = false
  onSeen: (s: Set<number>) => void = () => {}
  private L: Layout = { items: [], tw: 1, gap: 0 }
  private nodes: (HTMLElement | null)[] = []
  private zx = 0; private zy = 0; private idle = 9; private drift = 0; private squeeze = 0; private shrink = 1; private hot = -1; private hotAt = [0, 0]
  private rx = 0; private ry = 0; private ax = 0; private ay = 0
  private trail = Array.from({ length: RINGS }, () => [0, 0])
  private q = new Float32Array(0); private qv = new Float32Array(0); private wait = new Float32Array(0); private lift = new Float32Array(0); private px = new Float32Array(0); private py = new Float32Array(0); private spin = new Float32Array(0)
  private mode: 'deal' | 'gather' = 'deal'; private awake = 30; private raf = 0; private last = 0; private look = 0; private off = true
  constructor(private el: HTMLElement) {}

  /** a new set of cards. `dealt` puts them in place at once; otherwise they wait as a deck. */
  set(L: Layout, nodes: (HTMLElement | null)[], dealt: boolean) {
    const n = L.items.length, r = rng(n * 31 + 7)
    this.L = L; this.nodes = nodes; this.hot = -1; this.mode = 'deal'
    this.q = new Float32Array(n).fill(dealt ? 1 : 0); this.qv = new Float32Array(n); this.wait = new Float32Array(n).fill(dealt ? 0 : 1e9)
    this.lift = new Float32Array(n); this.px = new Float32Array(n); this.py = new Float32Array(n)
    this.spin = Float32Array.from({ length: n }, () => (r() - 0.5) * 26)
    this.wake()
  }
  /** from the deck to the wall: the middle first, then outwards */
  deal() { this.mode = 'deal'; this.queue((d) => d * 0.24 + Math.random() * 0.05) }
  /** back into one deck, the far ones first; ready for the next set after GATHER_MS */
  gather() { this.mode = 'gather'; this.hot = -1; this.queue((d) => (1 - d) * 0.07) }
  private queue(f: (d: number) => number) {
    const far = Math.hypot(window.innerWidth, window.innerHeight) / 2
    this.L.items.forEach((_, i) => { const [x, y] = this.at(i); this.wait[i] = f(Math.min(1.2, Math.hypot(x, y) / far)) })
    this.wake()
  }
  /** where card `i` belongs on the flat wall, from the middle of the screen */
  private at(i: number, cx = this.tx, cy = this.ty): [number, number] {
    const p = this.L.items[i], W = window.innerWidth, H = window.innerHeight, ox = W / 2 - this.L.tw / 2, oy = H / 2 - p.ch / 2
    return [mod(p.x + cx - ox, this.L.tw) + ox + p.w / 2 - W / 2, mod(p.y + cy - oy, p.ch) + oy + p.h / 2 - H / 2]
  }
  /** where file `i` of the set hangs: its first copy, the one the keyboard can reach */
  find(i: number) { return this.L.items.findIndex((p) => p.first && p.i === i) }
  /** bring card `k` to the middle; `now` does it at once, for when nobody can see */
  centre(k: number, now = false) { const [x, y] = this.at(k); this.vx = this.vy = 0; this.tx -= x; this.ty -= y; if (now) { this.x = this.tx; this.y = this.ty; this.trail.forEach((t) => { t[0] = this.x; t[1] = this.y }) } this.touch() }
  /** the wall moved by hand: (dx, dy) on the screen */
  pan(dx: number, dy: number) { this.tx += dx / this.z; this.ty += dy / this.z; this.touch() }
  throw(vx: number, vy: number) { this.vx = vx / this.z; this.vy = vy / this.z; this.touch() }
  /** zoom by a factor, holding the point (x, y) of the screen in place */
  zoom(f: number, x = window.innerWidth / 2, y = window.innerHeight / 2, now = false) { const [a, b] = zoomRange(window.innerWidth); this.tz = clamp(this.tz * f, a, b); this.zx = x - window.innerWidth / 2; this.zy = y - window.innerHeight / 2; if (now) this.zoomTo(this.tz); this.touch() }
  private zoomTo(z: number) { const d = 1 / z - 1 / this.z; this.x += this.zx * d; this.tx += this.zx * d; this.y += this.zy * d; this.ty += this.zy * d; this.trail.forEach((t) => { t[0] += this.zx * d; t[1] += this.zy * d }); this.z = z }
  /** lean on card `i` (-1 for none) */
  lean(i: number) { if (i === this.hot) return; this.hot = i; this.wake() }
  /** it has just been put back: it lands with a little weight */
  land(i: number) { if (!this.calm) this.lift[i] = 0.8; this.wake() }
  private touch() { this.idle = 0; this.drift = 0; this.wake() }
  wake() { this.awake = 24 }
  get speed() { return Math.hypot(this.vx, this.vy) }

  start() { if (!this.off) return; this.off = false; this.last = performance.now(); this.raf = requestAnimationFrame(this.tick) }
  stop() { this.off = true; cancelAnimationFrame(this.raf) }

  private tick = (t: number) => {
    if (this.off) return
    this.raf = requestAnimationFrame(this.tick)
    const dt = clamp((t - this.last) / 1000, 0.001, 0.05); this.last = t
    /** how much of the way to go this frame, for something that takes about `s` seconds */
    const to = (s: number) => 1 - Math.exp(-dt / s)
    const W = window.innerWidth, H = window.innerHeight, { calm } = this, was = [this.x, this.y]

    /* the camera: your hand, then the glide, then a slow drift when it is left alone */
    this.idle += dt
    const rest = this.held || this.paused || this.busy || calm || this.hot >= 0 || this.mode === 'gather'
    this.drift += ((rest || this.idle < 1.6 ? 0 : 1) - this.drift) * to(rest ? 0.18 : 0.9)
    if (!this.held) { this.tx += (this.vx + DRIFT[0] * this.drift) * dt; this.ty += (this.vy + DRIFT[1] * this.drift) * dt; const f = Math.exp(-dt / 0.42); this.vx *= f; this.vy *= f }
    const near = this.held || calm ? 1 : to(0.05)
    this.x += (this.tx - this.x) * near; this.y += (this.ty - this.y) * near
    if (Math.abs(this.tz - this.z) > 0.0004) this.zoomTo(calm ? this.tz : this.z + (this.tz - this.z) * to(0.09))
    const v = Math.hypot(this.x - was[0], this.y - was[1]) / dt

    /* nothing is moving: leave the page alone */
    if (v > 1.5 || this.held || this.drift > 0.01 || this.z !== this.tz) this.awake = 24
    if (this.awake-- <= 0) return

    this.squeeze += (Math.min(1, v / 1800) - this.squeeze) * to(0.2)
    this.shrink += (1 - Math.min(0.05, v / 20000) - this.shrink) * to(0.13)
    const gx = this.pointer && !calm && !this.held ? this.mx / W - 0.5 : 0, gy = this.pointer && !calm && !this.held ? this.my / H - 0.5 : 0
    this.rx += (-gy * 2 - this.rx) * to(0.25); this.ry += (gx * 2.6 - this.ry) * to(0.25)
    this.el.style.transform = `scale(${this.shrink.toFixed(4)}) rotateX(${this.rx.toFixed(3)}deg) rotateY(${this.ry.toFixed(3)}deg)`

    /* the elastic: rings around your hand, each a little later than the one inside it */
    this.trail.forEach((r, j) => { const a = j && !calm ? to(0.005 + j * 0.0055) : 1; r[0] += (this.x - r[0]) * a; r[1] += (this.y - r[1]) * a })
    this.ax += ((this.held ? this.mx - W / 2 : 0) - this.ax) * to(0.12); this.ay += ((this.held ? this.my - H / 2 : 0) - this.ay) * to(0.12)
    const reach = Math.max(W, H) * 0.62, R = (Math.max(W, H) * 1.35) / (calm ? 1 : 1 + this.squeeze * 0.18), z = this.z

    const goal = this.mode === 'deal' ? 1 : 0, sp = goal ? SPRING.DEAL : SPRING.GATHER
    const { items } = this.L, seen: [number, number][] | null = t - this.look > 200 ? [] : null; if (seen) this.look = t
    let going = false
    const hot = this.hot
    for (let i = 0; i < items.length; i++) {
      const el = this.nodes[i]; if (!el) continue
      const p = items[i]
      /* its spring between the deck (0) and the wall (1) */
      if (this.wait[i] > 0) { this.wait[i] -= dt; going = true }
      else if (this.q[i] !== goal) { this.qv[i] += (sp.k * (goal - this.q[i]) - sp.d * this.qv[i]) * dt; this.q[i] += this.qv[i] * dt; if (Math.abs(goal - this.q[i]) < 0.0006 && Math.abs(this.qv[i]) < 0.01) { this.q[i] = goal; this.qv[i] = 0 } else going = true }
      const e = this.q[i]
      let [x, y] = this.at(i, this.x, this.y)
      /* late, by how far it is from your hand */
      const ring = Math.min(RINGS - 1.001, (Math.hypot(x * z - this.ax, y * z - this.ay) / reach) * (RINGS - 1)), j = Math.floor(ring), f = ring - j, a = this.trail[j], b = this.trail[j + 1]
      x += a[0] + (b[0] - a[0]) * f - this.x; y += a[1] + (b[1] - a[1]) * f - this.y
      x *= z; y *= z
      const lon = x / R, lat = y / R
      if (e > 0.5 && (Math.abs(lon) > 1.2 || Math.abs(lat) > 1.2)) { if (el.style.visibility !== 'hidden') el.style.visibility = 'hidden'; continue }
      if (el.style.visibility) el.style.visibility = ''
      let X = R * Math.sin(lon), Y = R * Math.sin(lat), Z = R * (2 - Math.cos(lon) - Math.cos(lat))
      /* leaning on a card: it comes up, the ones around it step aside */
      let ux = 0, uy = 0
      if (hot >= 0 && hot !== i && !calm) { const dx = X - this.hotAt[0], dy = Y - this.hotAt[1], d = Math.hypot(dx, dy) || 1, c = Math.max(0, 1 - d / (p.w * z * 2.1)); ux = (dx / d) * c * 16 * z; uy = (dy / d) * c * 16 * z }
      if (hot === i) this.hotAt = [X, Y]
      this.px[i] += (ux - this.px[i]) * to(0.09); this.py[i] += (uy - this.py[i]) * to(0.09)
      const up = hot === i ? 1 : 0; this.lift[i] += (up - this.lift[i]) * to(up ? 0.07 : 0.11)
      if (Math.abs(up - this.lift[i]) > 0.004 || Math.abs(ux - this.px[i]) + Math.abs(uy - this.py[i]) > 0.05) going = true
      X += this.px[i]; Y += this.py[i]; Z += this.lift[i] * 62
      if (e !== 1) { const o = 1 - e; X = X * e + ((i % 5) - 2) * 2 * o; Y = Y * e + ((i % 7) - 3) * 1.6 * o - Math.sin(clamp(e, 0, 1) * Math.PI) * 46; Z = Z * e + 60 * o }
      el.style.transform = `translate3d(${(W / 2 + X - p.w / 2).toFixed(1)}px,${(H / 2 + Y - p.h / 2).toFixed(1)}px,${Z.toFixed(1)}px) rotateY(${(-lon * 57.3 * e).toFixed(2)}deg) rotateX(${(lat * 57.3 * e).toFixed(2)}deg)${e === 1 ? '' : ` rotateZ(${((1 - e) * this.spin[i]).toFixed(2)}deg)`} scale(${(z * (0.88 + 0.12 * e)).toFixed(4)})`
      const top = this.lift[i] > 0.02 ? '2' : ''; if (el.style.zIndex !== top) el.style.zIndex = top
      if (seen && e > 0.98) { const k = P / (P - Z), d = Math.max(Math.abs(X * k) / (W * 0.4), Math.abs(Y * k) / (H * 0.42)); if (d < 1) seen.push([d, i]) }
    }
    if (going) this.awake = 24
    /* only the dozen loops nearest the middle play */
    if (seen) this.onSeen(new Set(seen.sort((a, b) => a[0] - b[0]).filter(([, i]) => items[i].s.video).slice(0, 12).map(([, i]) => i)))
  }
}
/** how long the deck takes to come together before the next set can be dealt */
export const GATHER_MS = 330
