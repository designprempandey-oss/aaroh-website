import * as React from 'react'
import { cn } from '@/lib/utils'

/**
 * A tiny isometric line engine in the Hairline style (filled plates,
 * hairline strokes, one lit colour), so we can draw our own figures:
 * a Meet call, a Figma canvas, a rocket, a pen sketching on paper…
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
const pts = (p: V3[]) => p.map(([x, y, z]) => iso(x, y, z).map((n) => n.toFixed(2)).join(',')).join(' ')
export const path3 = (p: V3[], close = false) => 'M' + p.map(([x, y, z]) => iso(x, y, z).map((n) => n.toFixed(2)).join(' ')).join('L') + (close ? 'Z' : '')

export type Tone = 'hi' | 'edge' | 'mid' | 'lo' | 'accent' | 'none'
const stroke = (t: Tone) => (t === 'none' ? 'none' : t === 'accent' ? 'var(--accent, var(--orange))' : `var(--hairline-${t})`)
const base = { strokeWidth: 'var(--hairline-stroke, 0.9)', vectorEffect: 'non-scaling-stroke' as const, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const }
const plate = 'var(--hairline-plate)'
/** a flat tint of the accent over the plate: lit, but still a plate */
export const tint = (pct = 16) => `color-mix(in oklab, var(--accent, var(--orange)) ${pct}%, var(--hairline-plate))`

type BoxP = { x: number; y: number; z?: number; w: number; d: number; h: number; tone?: Tone; top?: string; side?: string; dash?: boolean; className?: string }
/** A box: its three visible faces, back to front. */
export function Box({ x, y, z = 0, w, d, h, tone = 'edge', top, side, dash, className }: BoxP) {
  const s = { ...base, stroke: stroke(tone), strokeDasharray: dash ? '3 3' : undefined }
  return (
    <g className={className}>
      <polygon points={pts([[x + w, y, z], [x + w, y + d, z], [x + w, y + d, z + h], [x + w, y, z + h]])} fill={side ?? plate} {...s} />
      <polygon points={pts([[x, y + d, z], [x + w, y + d, z], [x + w, y + d, z + h], [x, y + d, z + h]])} fill={side ?? plate} {...s} />
      <polygon points={pts([[x, y, z + h], [x + w, y, z + h], [x + w, y + d, z + h], [x, y + d, z + h]])} fill={top ?? plate} {...s} />
    </g>
  )
}
/** A flat plate lying on z. */
export function Plane({ x, y, z = 0, w, d, tone = 'mid', fill, dash }: { x: number; y: number; z?: number; w: number; d: number; tone?: Tone; fill?: string; dash?: boolean }) {
  return <polygon points={pts([[x, y, z], [x + w, y, z], [x + w, y + d, z], [x, y + d, z]])} fill={fill ?? plate} stroke={stroke(tone)} strokeDasharray={dash ? '3 3' : undefined} {...base} />
}
/** A standing plate facing the viewer's left (lies in the x–z plane at y). */
export function WallX({ x, y, z = 0, w, h, tone = 'edge', fill }: { x: number; y: number; z?: number; w: number; h: number; tone?: Tone; fill?: string }) {
  return <polygon points={pts([[x, y, z], [x + w, y, z], [x + w, y, z + h], [x, y, z + h]])} fill={fill ?? plate} stroke={stroke(tone)} {...base} />
}
/** A standing plate facing the viewer's right (lies in the y–z plane at x). */
export function WallY({ x, y, z = 0, d, h, tone = 'edge', fill }: { x: number; y: number; z?: number; d: number; h: number; tone?: Tone; fill?: string }) {
  return <polygon points={pts([[x, y, z], [x, y + d, z], [x, y + d, z + h], [x, y, z + h]])} fill={fill ?? plate} stroke={stroke(tone)} {...base} />
}
/** Any line or polyline through world points. */
export function Line({ p, tone = 'mid', dash, close, fill, className, pathLength, style }: { p: V3[]; tone?: Tone; dash?: string | boolean; close?: boolean; fill?: string; className?: string; pathLength?: number; style?: React.CSSProperties }) {
  return <path d={path3(p, close)} fill={fill ?? 'none'} stroke={stroke(tone)} strokeDasharray={dash === true ? '3 3' : dash || undefined} className={className} pathLength={pathLength} style={style} {...base} />
}
/** A circle lying in a world plane ('z' = on the floor, 'x' / 'y' = on a wall). */
export function ring(cx: number, cy: number, cz: number, r: number, plane: 'x' | 'y' | 'z' = 'z', n = 36): V3[] {
  return Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2, u = Math.cos(a) * r, v = Math.sin(a) * r
    return plane === 'z' ? [cx + u, cy + v, cz] : plane === 'y' ? [cx + u, cy, cz + v] : [cx, cy + u, cz + v]
  })
}
export function Ring({ c, r, plane = 'z', tone = 'mid', fill, dash }: { c: V3; r: number; plane?: 'x' | 'y' | 'z'; tone?: Tone; fill?: string; dash?: boolean }) {
  return <Line p={ring(c[0], c[1], c[2], r, plane)} close tone={tone} fill={fill ?? plate} dash={dash} />
}
/** A cylinder standing on z (disc top, body silhouette). */
export function Cylinder({ x, y, z = 0, r, h, tone = 'edge', top }: { x: number; y: number; z?: number; r: number; h: number; tone?: Tone; top?: string }) {
  const [bx, by] = iso(x, y, z), [, ty] = iso(x, y, z + h)
  const rx = r * C * Math.SQRT2, ry = r * S * Math.SQRT2
  return (
    <g>
      <path d={`M${bx - rx} ${ty}V${by}A${rx} ${ry} 0 0 0 ${bx + rx} ${by}V${ty}`} fill={plate} stroke={stroke(tone)} {...base} />
      <ellipse cx={bx} cy={ty} rx={rx} ry={ry} fill={top ?? plate} stroke={stroke(tone)} {...base} />
    </g>
  )
}

/* -------------------------------------------------------------------------- */
type HoverCtx = { hover: boolean; px: number; py: number }
const Hover = React.createContext<HoverCtx>({ hover: false, px: 0.5, py: 0.5 })
export const useIsoHover = () => React.useContext(Hover)

/**
 * The figure frame. The viewBox fits the drawing once it's mounted, at the
 * given aspect, so figures can be drawn in plain world units.
 * Pass `hover` to drive it from a parent card instead of its own pointer.
 */
export function Iso({ children, className, label, accent, ratio = 5 / 4, pad = 0.1, hover: forced }: {
  children: React.ReactNode; className?: string; label: string; accent?: string; ratio?: number; pad?: number; hover?: boolean
}) {
  const svg = React.useRef<SVGSVGElement>(null), g = React.useRef<SVGGElement>(null)
  const [vb, setVb] = React.useState('-100 -80 200 160')
  const [h, setH] = React.useState<HoverCtx>({ hover: false, px: 0.5, py: 0.5 })
  React.useLayoutEffect(() => {
    const b = g.current!.getBBox()
    let w = b.width * (1 + pad * 2), hh = b.height * (1 + pad * 2)
    if (w / hh > ratio) hh = w / ratio; else w = hh * ratio
    setVb(`${(b.x + b.width / 2 - w / 2).toFixed(1)} ${(b.y + b.height / 2 - hh / 2).toFixed(1)} ${w.toFixed(1)} ${hh.toFixed(1)}`)
  }, [ratio, pad])
  const move = (e: React.PointerEvent) => {
    const r = svg.current!.getBoundingClientRect()
    setH({ hover: true, px: (e.clientX - r.left) / r.width, py: (e.clientY - r.top) / r.height })
  }
  const ctx = forced === undefined ? h : { ...h, hover: forced }
  return (
    <Hover.Provider value={ctx}>
      <svg ref={svg} viewBox={vb} role="img" aria-label={label} className={cn('block h-auto w-full overflow-visible', className)} style={{ aspectRatio: String(ratio), ['--accent' as string]: accent }}
        onPointerMove={move} onPointerLeave={() => setH((s) => ({ ...s, hover: false }))}>
        <g ref={g}>{children}</g>
      </svg>
    </Hover.Provider>
  )
}
