import * as React from 'react'
import { motion, useSpring, useTransform, type Transition } from 'motion/react'
import { cn } from '@/lib/utils'
import { useCalm } from '@/lib/calm'
import { UI } from '@/lib/motion'

/**
 * A tiny isometric line engine in the Hairline style, so we can draw our own
 * figures: a Meet call, a Figma canvas, a pen sketching on paper…
 *
 * How a line is drawn, everywhere: an object has one clear outer contour, its
 * inner edges are a step quieter, and its corners are soft. Plates hide what is
 * behind them. One colour, only on the part that matters.
 *
 * World axes: x runs right-down, y runs left-down, z is up. Lifting on z is
 * a plain screen-space translateY, so motion's `y` animates height.
 * Colours come from the --hairline-* variables, plus --accent (lit parts).
 */
const C = Math.cos(Math.PI / 6), S = 0.5
export type V3 = [number, number, number]
export const iso = (x: number, y: number, z = 0): [number, number] => [(x - y) * C, (x + y) * S - z]
/** screen offset for a move along the x / y world axes */
export const ax = (d: number) => ({ x: d * C, y: d * S })
export const ay = (d: number) => ({ x: -d * C, y: d * S })
const at = (x: number, y: number, z: number) => iso(x, y, z).map((n) => +n.toFixed(2)).join(' ')
export const path3 = (p: V3[], close = false) => 'M' + p.map(([x, y, z]) => at(x, y, z)).join('L') + (close ? 'Z' : '')

export type Tone = 'hi' | 'edge' | 'mid' | 'lo' | 'accent' | 'none'
const stroke = (t: Tone) => (t === 'none' ? 'none' : t === 'accent' ? 'var(--accent, var(--orange))' : `var(--hairline-${t})`)
/** the inner edges of a part: one step quieter than its contour */
const INNER: Record<Tone, string> = { hi: 'var(--hairline-mid)', edge: 'var(--hairline-mid)', mid: 'var(--hairline-lo)', lo: 'var(--hairline-lo)', accent: 'color-mix(in oklab, var(--accent, var(--orange)) 52%, var(--hairline-plate))', none: 'none' }
const base = { strokeWidth: 'var(--hairline-stroke, 1)', vectorEffect: 'non-scaling-stroke' as const, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const }
const plate = 'var(--hairline-plate)'
/** a flat tint of the accent over the plate: lit, but still a plate */
export const tint = (pct = 16) => `color-mix(in oklab, var(--accent, var(--orange)) ${pct}%, var(--hairline-plate))`

/** a flat shape through world points with soft corners */
function soft(p: V3[], r: number) {
  const n = p.length, cut = (a: V3, b: V3): V3 => { const d = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) || 1, k = Math.min(r, d / 2) / d; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k] }
  return p.map((v, i) => { const a = cut(v, p[(i + n - 1) % n]), b = cut(v, p[(i + 1) % n]); return `${i ? 'L' : 'M'}${at(...a)}Q${at(...v)} ${at(...b)}` }).join('') + 'Z'
}
const auto = (w: number, d: number, r?: number) => Math.min(r ?? Math.min(3, Math.max(0.5, Math.min(w, d) * 0.2)), w / 2, d / 2)

type BoxP = { x: number; y: number; z?: number; w: number; d: number; h: number; tone?: Tone; top?: string; side?: string; dash?: boolean; className?: string; r?: number }
/** the lines of a soft box: its whole contour, and the front edge of its top */
export function boxLines(x: number, y: number, z: number, w: number, d: number, h: number, r: number) {
  const z1 = z + h, X = x + w, Y = y + d
  /* the two side corners turn away from us half way round, so their curves are split there */
  const right = { i: [X - r, y], v: [X, y], o: [X, y + r] }, left = { i: [x + r, Y], v: [x, Y], o: [x, Y - r] }
  const half = (a: number[], b: number[]) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], mid = (c: { i: number[]; v: number[]; o: number[] }) => [(c.i[0] + c.v[0] * 2 + c.o[0]) / 4, (c.i[1] + c.v[1] * 2 + c.o[1]) / 4]
  const P = (q: number[], zz: number) => at(q[0], q[1], zz), mr = mid(right), ml = mid(left)
  const front = (zz: number) => `Q${P(half(right.v, right.o), zz)} ${P(right.o, zz)}L${at(X, Y - r, zz)}Q${at(X, Y, zz)} ${at(X - r, Y, zz)}L${P(left.i, zz)}Q${P(half(left.i, left.v), zz)} ${P(ml, zz)}`
  const back = `M${P(ml, z1)}Q${P(half(left.v, left.o), z1)} ${P(left.o, z1)}L${at(x, y + r, z1)}Q${at(x, y, z1)} ${at(x + r, y, z1)}L${P(right.i, z1)}Q${P(half(right.i, right.v), z1)} ${P(mr, z1)}`
  return { sil: `${back}L${P(mr, z)}${front(z)}Z`, lip: `M${P(mr, z1)}${front(z1)}`, top: `${back}${front(z1)}Z` }
}
/** A box: one contour round the whole of it, a quieter line where the top meets the front. */
export const Box = React.memo(function Box({ x, y, z = 0, w, d, h, tone = 'edge', top, side, dash, className, r: r0 }: BoxP) {
  const l = boxLines(x, y, z, w, d, h, auto(w, d, r0)), da = dash ? '3 3' : undefined
  return (
    <g className={className}>
      <path d={l.sil} fill={side ?? plate} stroke="none" />
      {top && <path d={l.top} fill={top} stroke="none" />}
      <path d={l.lip} fill="none" stroke={dash ? stroke(tone) : INNER[tone]} strokeDasharray={da} {...base} />
      {dash && h > 6 && <path d={`M${at(x + w, y + d, z + h)}L${at(x + w, y + d, z)}`} fill="none" stroke={stroke(tone)} strokeDasharray={da} {...base} />}
      <path d={l.sil} fill="none" stroke={stroke(tone)} strokeDasharray={da} {...base} />
    </g>
  )
})
/** A box whose height is worked out as time passes: a bar that really grows from the floor. */
export function GrowBox({ x, y, z = 0, w, d, h, tone = 'edge', top, side, r: r0, children }: Omit<BoxP, 'h' | 'dash' | 'className'> & { h: (t: number) => number; children?: React.ReactNode }) {
  const g = React.useRef<SVGGElement>(null), on = React.useRef<SVGGElement>(null), r = auto(w, d, r0)
  useTick((t) => {
    const v = Math.max(0.01, h(t / 1000)), l = boxLines(x, y, z, w, d, v, r), e = g.current; if (!e) return
    e.children[0].setAttribute('d', l.sil); e.children[1].setAttribute('d', l.top); e.children[2].setAttribute('d', l.lip); e.children[3].setAttribute('d', l.sil); on.current?.setAttribute('transform', `translate(0 ${(-v).toFixed(2)})`)
  })
  return <><g ref={g}><path fill={side ?? plate} /><path fill={top ?? 'none'} /><path fill="none" stroke={INNER[tone]} {...base} /><path fill="none" stroke={stroke(tone)} {...base} /></g>{children && <g ref={on}>{children}</g>}</>
}
/** A flat plate lying on z. */
export const Plane = React.memo(function Plane({ x, y, z = 0, w, d, tone = 'mid', fill, dash, r }: { x: number; y: number; z?: number; w: number; d: number; tone?: Tone; fill?: string; dash?: boolean; r?: number }) {
  return <path d={soft([[x, y, z], [x + w, y, z], [x + w, y + d, z], [x, y + d, z]], auto(w, d, r))} fill={fill ?? plate} stroke={stroke(tone)} strokeDasharray={dash ? '3 3' : undefined} {...base} />
})
/** A standing plate facing the viewer's left (lies in the x–z plane at y). */
export const WallX = React.memo(function WallX({ x, y, z = 0, w, h, tone = 'edge', fill, r }: { x: number; y: number; z?: number; w: number; h: number; tone?: Tone; fill?: string; r?: number }) {
  return <path d={soft([[x, y, z], [x + w, y, z], [x + w, y, z + h], [x, y, z + h]], auto(w, h, r))} fill={fill ?? plate} stroke={stroke(tone)} {...base} />
})
/** A standing plate facing the viewer's right (lies in the y–z plane at x). */
export const WallY = React.memo(function WallY({ x, y, z = 0, d, h, tone = 'edge', fill, r }: { x: number; y: number; z?: number; d: number; h: number; tone?: Tone; fill?: string; r?: number }) {
  return <path d={soft([[x, y, z], [x, y + d, z], [x, y + d, z + h], [x, y, z + h]], auto(d, h, r))} fill={fill ?? plate} stroke={stroke(tone)} {...base} />
})
/** Any line or polyline through world points. `soften` rounds a closed shape's corners. */
export function Line({ p, tone = 'mid', dash, close, fill, className, style, soften }: { p: V3[]; tone?: Tone; dash?: string | boolean; close?: boolean; fill?: string; className?: string; style?: React.CSSProperties; soften?: number }) {
  return <path d={close && soften ? soft(p, soften) : path3(p, close)} fill={fill ?? 'none'} stroke={stroke(tone)} strokeDasharray={dash === true ? '3 3' : dash || undefined} className={className} style={style} {...base} />
}
/** A circle lying in a world plane ('z' = on the floor, 'x' / 'y' = on a wall). */
export function ring(cx: number, cy: number, cz: number, r: number, plane: 'x' | 'y' | 'z' = 'z', n = 36): V3[] {
  return Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2, u = Math.cos(a) * r, v = Math.sin(a) * r
    return plane === 'z' ? [cx + u, cy + v, cz] : plane === 'y' ? [cx + u, cy, cz + v] : [cx, cy + u, cz + v]
  })
}
export const Ring = React.memo(function Ring({ c, r, plane = 'z', tone = 'mid', fill, dash }: { c: V3; r: number; plane?: 'x' | 'y' | 'z'; tone?: Tone; fill?: string; dash?: boolean }) {
  return <Line p={ring(c[0], c[1], c[2], r, plane, r > 12 ? 60 : 32)} close tone={tone} fill={fill ?? plate} dash={dash} />
})
/** A cylinder standing on z: a contour, and a quieter line round the front of its top. */
export const Cylinder = React.memo(function Cylinder({ x, y, z = 0, r, h, tone = 'edge', top, side }: { x: number; y: number; z?: number; r: number; h: number; tone?: Tone; top?: string; side?: string }) {
  const [bx, by] = iso(x, y, z), [, ty] = iso(x, y, z + h), rx = r * C * Math.SQRT2, ry = r * S * Math.SQRT2
  return (
    <g>
      <path d={`M${bx - rx} ${ty}V${by}A${rx} ${ry} 0 0 0 ${bx + rx} ${by}V${ty}A${rx} ${ry} 0 0 0 ${bx - rx} ${ty}Z`} fill={side ?? plate} stroke="none" />
      {top && <ellipse cx={bx} cy={ty} rx={rx} ry={ry} fill={top} stroke="none" />}
      <path d={`M${bx - rx} ${ty}A${rx} ${ry} 0 0 0 ${bx + rx} ${ty}`} fill="none" stroke={INNER[tone]} {...base} />
      <path d={`M${bx - rx} ${ty}V${by}A${rx} ${ry} 0 0 0 ${bx + rx} ${by}V${ty}A${rx} ${ry} 0 0 0 ${bx - rx} ${ty}Z`} fill="none" stroke={stroke(tone)} {...base} />
    </g>
  )
})
/** A ball. */
export const Ball = ({ c, r, tone = 'edge', fill }: { c: V3; r: number; tone?: Tone; fill?: string }) => { const [x, y] = iso(...c); return <circle cx={x} cy={y} r={r} fill={fill ?? plate} stroke={stroke(tone)} {...base} /> }

/* ------------------------------------------------------------------ motion */
/* one clock for everything that turns; nothing runs while its figure is off screen */
const tickers = new Set<(t: number) => void>()
let raf = 0
const run = (t: number) => { tickers.forEach((f) => f(t)); raf = tickers.size ? requestAnimationFrame(run) : 0 }
/** Calls back on every frame while its figure is on screen; once, with a settled time, when motion is off. */
export function useTick(f: (t: number) => void) {
  const g = React.useRef(f); g.current = f
  const { seen } = React.useContext(Stage), calm = useCalm()
  React.useEffect(() => {
    if (!seen || calm) { g.current(calm ? 900 : performance.now()); return }
    const h = (t: number) => g.current(t); tickers.add(h); if (!raf) raf = requestAnimationFrame(run)
    return () => { tickers.delete(h) }
  }, [seen, calm])
}
const swing = (t: number) => 0.5 - Math.cos(t * Math.PI * 2) / 2
const io = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2)
/**
 * Turns its children about a point in the world. The pivot is written into the
 * drawing itself, so a part can never come off its axle.
 *   <Turn at={p} by={360} dur={6} />            a wheel, round and round
 *   <Turn at={p} from={-14} to={12} dur={3} />  an arm, back and forth
 *   <Turn at={p} keys={[[0, 0], [.4, 32]]} dur={4} />  a move of its own, looped
 * `xy` gives the pivot in the drawing's own flat units instead.
 */
export function Turn({ at: p, xy, from = 0, to, by, keys, dur, delay = 0, children }: { at?: V3; xy?: [number, number]; from?: number; to?: number; by?: number; keys?: [number, number][]; dur: number; delay?: number; children: React.ReactNode }) {
  const ref = React.useRef<SVGGElement>(null), [x, y] = xy ?? iso(...(p ?? [0, 0, 0]))
  useTick((t) => {
    const q = ((((t / 1000 - delay) / dur) % 1) + 1) % 1
    let a = from
    if (by !== undefined) a = from + by * q
    else if (keys) { const i = keys.findIndex((k) => k[0] > q), n = i < 0 ? keys[keys.length - 1] : keys[i], m = i < 0 ? n : keys[Math.max(0, i - 1)]; a = m === n ? n[1] : m[1] + (n[1] - m[1]) * io((q - m[0]) / (n[0] - m[0])) }
    else a = from + ((to ?? from) - from) * swing(q)
    ref.current?.setAttribute('transform', `rotate(${a.toFixed(2)} ${x.toFixed(2)} ${y.toFixed(2)})`)
  })
  return <g ref={ref}>{children}</g>
}
/** Seconds on the figure's own clock, for drawings that are worked out frame by frame. It stops while they are off screen. */
export function useClock(speed = 1) {
  const [v, set] = React.useState(0), last = React.useRef(0), sp = React.useRef(speed), want = React.useRef(speed); want.current = speed
  useTick((t) => { const dt = last.current ? Math.min(0.05, (t - last.current) / 1000) : 0; last.current = t; sp.current += (want.current - sp.current) * 0.06; if (dt) set((o) => o + dt * sp.current) })
  return v
}
/** Keyframes for something that hops from place to place: up quickly, down heavily, a rest on each. */
export function hops(points: V3[], height: number, rest = 0.4) {
  const [x0, y0] = iso(...points[0]), x: number[] = [], y: number[] = [], times: number[] = [], ease: ('linear' | 'easeOut' | 'easeIn')[] = []
  const T = (points.length - 1) * (1 + rest) + rest; let t = 0
  const put = (px: number, py: number, e?: 'linear' | 'easeOut' | 'easeIn') => { x.push(px - x0); y.push(py - y0); times.push(t / T); if (e) ease.push(e) }
  points.forEach((p, i) => {
    const [px, py] = iso(...p)
    if (!i) { put(px, py) } else { const [qx, qy] = iso(...points[i - 1]); t += 0.5; put((px + qx) / 2, Math.min(py, qy) - height, 'easeOut'); t += 0.5; put(px, py, 'easeIn') }
    t += rest; put(px, py, 'linear')
  })
  times[times.length - 1] = 1
  return { x, y, times, ease, dur: T }
}
/** A line that draws itself. Dashes are measured in the drawing's own units, so it always draws from end to end. */
export function Draw({ d, tone = 'accent', w = 1.5, animate, transition, initial, fill = 'none' }: { d: string; tone?: Tone; w?: number; animate?: number[] | number; transition?: Transition; initial?: number | false; fill?: string }) {
  return <motion.path d={d} fill={fill} stroke={stroke(tone)} strokeLinecap="round" strokeLinejoin="round" style={{ strokeWidth: `calc(var(--px, 0.5) * ${w}px)` }} initial={initial === false ? false : { pathLength: initial ?? 0 }} animate={{ pathLength: animate ?? 1 }} transition={transition} />
}
/** Something that comes up a little to meet the pointer. */
export function Lift({ by = 4, children, className }: { by?: number; children: React.ReactNode; className?: string }) {
  return <motion.g className={className} whileHover={{ y: -by }} transition={UI}>{children}</motion.g>
}

/* -------------------------------------------------------------------------- */
type HoverCtx = { hover: boolean; px: number; py: number }
const Hover = React.createContext<HoverCtx>({ hover: false, px: 0.5, py: 0.5 })
export const useIsoHover = () => React.useContext(Hover)
const Stage = React.createContext({ seen: true })
export const Seen = Stage.Provider

/**
 * The figure frame. The viewBox centres the drawing once it's mounted. Give it
 * `unit` (how many world units wide the frame is) and figures side by side are
 * drawn at the same scale; without it the drawing fills the frame.
 * The figure leans a little toward the pointer, and rests while it is off screen.
 * Pass `hover` to drive it from a parent card instead of its own pointer.
 */
export function Iso({ children, className, label, accent, ratio = 5 / 4, pad = 0.1, unit, hover: forced }: {
  children: React.ReactNode; className?: string; label: string; accent?: string; ratio?: number; pad?: number; unit?: number; hover?: boolean
}) {
  const svg = React.useRef<SVGSVGElement>(null), g = React.useRef<SVGGElement>(null)
  const [vb, setVb] = React.useState<[number, number, number, number]>([-100, -80, 200, 160])
  const [px, setPx] = React.useState(0.5)
  const [seen, setSeen] = React.useState(true)
  const [h, setH] = React.useState<HoverCtx>({ hover: false, px: 0.5, py: 0.5 })
  React.useLayoutEffect(() => {
    const b = g.current!.getBBox()
    let w = b.width * (1 + pad * 2), hh = b.height * (1 + pad * 2)
    if (w / hh > ratio) hh = w / ratio; else w = hh * ratio
    if (unit && unit > w) { w = unit; hh = unit / ratio }
    setVb([b.x + b.width / 2 - w / 2, b.y + b.height / 2 - hh / 2, w, hh])
  }, [ratio, pad, unit])
  React.useEffect(() => {
    const el = svg.current!
    const ro = new ResizeObserver(() => { if (el.clientWidth) setPx(vb[2] / el.clientWidth) }); ro.observe(el)
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { rootMargin: '160px' }); io.observe(el)
    return () => { ro.disconnect(); io.disconnect() }
  }, [vb])
  /* the lean: a slight skew about the figure's foot, on a soft spring */
  const lean = useSpring(0, { stiffness: 120, damping: 20 }), tilt = useTransform(lean, (v) => `translate(${(v * (vb[1] + vb[3]) * -0.035).toFixed(2)} 0) skewX(${(v * -2).toFixed(2)})`)
  const calm = useCalm()
  const move = (e: React.PointerEvent) => {
    const r = svg.current!.getBoundingClientRect(), x = (e.clientX - r.left) / r.width
    setH({ hover: true, px: x, py: (e.clientY - r.top) / r.height }); if (!calm && e.pointerType === 'mouse') lean.set((x - 0.5) * 2)
  }
  const ctx = forced === undefined ? h : { ...h, hover: forced }
  return (
    <Stage.Provider value={{ seen }}>
      <Hover.Provider value={ctx}>
        <svg ref={svg} viewBox={vb.map((n) => n.toFixed(1)).join(' ')} role="img" aria-label={label} className={cn('block h-auto w-full overflow-visible', className)} style={{ aspectRatio: String(ratio), ['--accent' as string]: accent, ['--px' as string]: px.toFixed(3) }}
          onPointerMove={move} onPointerLeave={() => { setH((s) => ({ ...s, hover: false })); lean.set(0) }}>
          <motion.g style={{ transform: undefined }} transform={tilt as unknown as string}><g ref={g}>{children}</g></motion.g>
        </svg>
      </Hover.Provider>
    </Stage.Provider>
  )
}
