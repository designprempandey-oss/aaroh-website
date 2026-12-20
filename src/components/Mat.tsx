import * as React from 'react'
import { cn } from '@/lib/utils'

/* The matte "cutting mat" look from the Aaroh brand canvas: a flat, saturated
   ground, a fine ruler grid (every unit, stronger every fifth), numbered
   rulers on the edges, protractor arcs with angle labels, crop marks around a
   framed area, soft window-blind shadows across it, a vignette and grain.
   The grid is drawn to the box's real size, so lines stay crisp at any width. */

export const MAT = {
  orange: { bg: '#FF5600', ink: '#FFE1CF' },
  blue: { bg: '#0B3D91', ink: '#A8D0FF' },
  violet: { bg: '#3A2396', ink: '#D9CCFF' },
  green: { bg: '#0C6B43', ink: '#BDF2D4' },
  teal: { bg: '#0A5A66', ink: '#B4ECF2' },
  slate: { bg: '#2F3B4C', ink: '#D5E0EE' },
  ink: { bg: '#151515', ink: '#D4D4D4' },
  night: { bg: '#141414', ink: '#8F8F8F' },
  fog: { bg: '#E7E7E5', ink: '#6E6E6E' },
} as const
export type MatTone = keyof typeof MAT

/* matte paper and shade for shapes laid on a mat */
export const MATTE = { paper: '#F6F1EB', paper2: '#E9E1D8', shade: 'rgba(20,10,5,.28)' }

const GRAIN = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='.55'/%3E%3C/svg%3E")`

type Frame = { x: number; y: number; w: number; h: number; label?: string; size?: string }

export function Mat({ tone = 'orange', unit = 16, rulers = true, arcs = 'bl', blinds = true, flat = false, strength = 1, drift = false, clearOf, frame, className, style, children, ariaHidden = true }: {
  tone?: MatTone
  /** grid step in px */
  unit?: number
  rulers?: boolean
  /** where the protractor arcs sit: bottom-left, top-right, both or none */
  arcs?: 'bl' | 'tr' | 'both' | 'none'
  blinds?: boolean
  /** a truly flat mat: no light, no shadows, no vignette (grain only) */
  flat?: boolean
  /** how strongly the grid, rulers and arcs show (0–1) */
  strength?: number
  /** let the window-blind shadows drift slowly across the mat */
  drift?: boolean
  /** keep the grid clear behind this element (measured live, so it follows the layout) */
  clearOf?: React.RefObject<HTMLElement | null>
  /** a crop-marked frame, in grid units from the top-left of the grid */
  frame?: Frame
  className?: string
  style?: React.CSSProperties
  children?: React.ReactNode
  ariaHidden?: boolean
}) {
  const host = React.useRef<HTMLDivElement>(null)
  const [size, setSize] = React.useState({ w: 0, h: 0 })
  React.useLayoutEffect(() => {
    const el = host.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => { const r = e.contentRect; setSize((s) => (Math.abs(s.w - r.width) < 1 && Math.abs(s.h - r.height) < 1 ? s : { w: r.width, h: r.height })) })
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  /* the clear space: the element's box on the mat, padded, re-measured on any resize */
  const [hole, setHole] = React.useState<{ x: number; y: number; w: number; h: number } | null>(null)
  /* a passive effect: by now every ref in the tree, including siblings rendered after the mat, is attached */
  React.useEffect(() => {
    const el = host.current, t = clearOf?.current
    if (!el || !t) return
    const measure = () => { const a = el.getBoundingClientRect(), b = t.getBoundingClientRect(); setHole({ x: b.left - a.left, y: b.top - a.top, w: b.width, h: b.height }) }
    const ro = new ResizeObserver(measure)
    ro.observe(el); ro.observe(t); measure()
    return () => ro.disconnect()
  }, [clearOf])
  const maskId = React.useId().replace(/:/g, '')
  const c = MAT[tone]
  const { w, h } = size
  const m = rulers ? unit * 2 : 0
  const cols = Math.max(0, Math.floor((w - m * 2) / unit)), rows = Math.max(0, Math.floor((h - m * 2) / unit))
  const x0 = (w - cols * unit) / 2, y0 = (h - rows * unit) / 2
  const X = (u: number) => x0 + u * unit, Y = (u: number) => y0 + rows * unit - u * unit // y counts up from the bottom like a mat

  const grid: React.ReactNode[] = []
  if (w && h) {
    for (let i = 0; i <= cols; i++) grid.push(<line key={'v' + i} x1={X(i)} y1={y0} x2={X(i)} y2={y0 + rows * unit} stroke={c.ink} strokeOpacity={i % 5 === 0 ? 0.42 : 0.16} />)
    for (let j = 0; j <= rows; j++) grid.push(<line key={'h' + j} x1={x0} y1={Y(j)} x2={x0 + cols * unit} y2={Y(j)} stroke={c.ink} strokeOpacity={j % 5 === 0 ? 0.42 : 0.16} />)
    /* little crosses where the major lines meet */
    for (let i = 0; i <= cols; i += 5) for (let j = 0; j <= rows; j += 5) grid.push(<path key={`x${i}-${j}`} d={`M${X(i) - 3} ${Y(j)}h6M${X(i)} ${Y(j) - 3}v6`} stroke={c.ink} strokeOpacity={0.8} />)
  }
  const ruler: React.ReactNode[] = []
  if (rulers && w && h) {
    const fs = Math.max(8, Math.min(11, unit * 0.62))
    for (let i = 0; i <= cols; i++) {
      const major = i % 5 === 0
      ruler.push(<line key={'tb' + i} x1={X(i)} y1={y0 + rows * unit} x2={X(i)} y2={y0 + rows * unit + (major ? 7 : 4)} stroke={c.ink} strokeOpacity={0.7} />)
      ruler.push(<line key={'tt' + i} x1={X(i)} y1={y0} x2={X(i)} y2={y0 - (major ? 7 : 4)} stroke={c.ink} strokeOpacity={0.7} />)
      if (major) ruler.push(<text key={'nb' + i} x={X(i)} y={y0 + rows * unit + 8 + fs} textAnchor="middle" fontSize={fs} fill={c.ink} fillOpacity={0.85}>{i}</text>)
    }
    for (let j = 0; j <= rows; j++) {
      const major = j % 5 === 0
      ruler.push(<line key={'tl' + j} x1={x0} y1={Y(j)} x2={x0 - (major ? 7 : 4)} y2={Y(j)} stroke={c.ink} strokeOpacity={0.7} />)
      ruler.push(<line key={'tr' + j} x1={x0 + cols * unit} y1={Y(j)} x2={x0 + cols * unit + (major ? 7 : 4)} y2={Y(j)} stroke={c.ink} strokeOpacity={0.7} />)
      if (major && j) {
        ruler.push(<text key={'nl' + j} x={x0 - 10} y={Y(j) + fs * 0.35} textAnchor="end" fontSize={fs} fill={c.ink} fillOpacity={0.85}>{j}</text>)
        ruler.push(<text key={'nr' + j} x={x0 + cols * unit + 10} y={Y(j) + fs * 0.35} fontSize={fs} fill={c.ink} fillOpacity={0.85}>{j}</text>)
      }
    }
  }
  /* a protractor: three arcs from a corner, dashed rays every 15°, labelled */
  const protractor = (corner: 'bl' | 'tr') => {
    const ox = corner === 'bl' ? X(0) : X(cols), oy = corner === 'bl' ? Y(0) : Y(rows)
    const sx = corner === 'bl' ? 1 : -1, sy = corner === 'bl' ? -1 : 1
    const span = Math.min(cols, rows)
    const radii = [0.3, 0.6, 0.95].map((f) => Math.round(span * f) * unit)
    const out: React.ReactNode[] = radii.map((r, k) => <path key={corner + 'a' + k} d={`M${ox + sx * r} ${oy}A${r} ${r} 0 0 ${corner === 'bl' ? 0 : 0} ${ox} ${oy + sy * r}`} fill="none" stroke={c.ink} strokeOpacity={0.6} />)
    ;[15, 30, 45, 60, 75].forEach((deg) => {
      const a = (deg * Math.PI) / 180, R = radii[2] * 1.06
      out.push(<line key={corner + 'r' + deg} x1={ox} y1={oy} x2={ox + sx * Math.cos(a) * R} y2={oy + sy * Math.sin(a) * R} stroke={c.ink} strokeOpacity={0.45} strokeDasharray="3 5" />)
      const lr = radii[0] * 0.78
      if (corner === 'bl') out.push(<text key={corner + 't' + deg} x={ox + Math.cos(a) * lr * 1.25} y={oy - Math.sin(a) * lr * 1.25} fontSize={Math.max(8, unit * 0.55)} fill={c.ink} fillOpacity={0.8}>{deg}°</text>)
    })
    return out
  }
  const crop: React.ReactNode[] = []
  if (frame && w && h) {
    const fx = X(frame.x), fy = y0 + frame.y * unit, fw = frame.w * unit, fh = frame.h * unit, k = Math.max(10, unit * 0.8)
    crop.push(<rect key="f" x={fx} y={fy} width={fw} height={fh} fill="none" stroke={c.ink} strokeOpacity={0.9} />)
    ;[[fx, fy, 1, 1], [fx + fw, fy, -1, 1], [fx, fy + fh, 1, -1], [fx + fw, fy + fh, -1, -1]].forEach(([px, py, dx, dy], n) =>
      crop.push(<path key={'c' + n} d={`M${px + dx * 6} ${py + dy * (6 + k)}V${py + dy * 6}H${px + dx * (6 + k)}`} fill="none" stroke={c.ink} strokeWidth={1.6} />))
    if (frame.label) crop.push(<text key="l" x={fx} y={fy - 8} fontSize={Math.max(9, unit * 0.6)} fill={c.ink} letterSpacing=".08em">{frame.label}</text>)
    if (frame.size) crop.push(<text key="s" x={fx + fw} y={fy + fh + 16} textAnchor="end" fontSize={Math.max(9, unit * 0.6)} fill={c.ink} fillOpacity={0.85}>{frame.size}</text>)
  }
  return (
    <div ref={host} aria-hidden={ariaHidden || undefined} className={cn('relative isolate overflow-hidden', className)} style={{ background: c.bg, color: c.ink, ...style }}>
      {/* light falling from the top-left */}
      {!flat && <div className="pointer-events-none absolute inset-0" style={{ background: 'radial-gradient(60% 70% at 18% 20%, rgba(255,255,255,.16), transparent 70%)' }} />}
      {w > 0 && (
        <svg className="pointer-events-none absolute inset-0" width={w} height={h} style={{ fontFamily: 'var(--font-sans)', fontVariantNumeric: 'tabular-nums', opacity: strength }}>
          {hole && (() => {
            /* snap the clear space outwards to whole grid cells, so it reads as cut from the mat */
            const p = unit * 1.5
            const l = x0 + Math.floor((hole.x - p - x0) / unit) * unit, t = y0 + Math.floor((hole.y - p - y0) / unit) * unit
            const r = x0 + Math.ceil((hole.x + hole.w + p - x0) / unit) * unit, b = y0 + Math.ceil((hole.y + hole.h + p - y0) / unit) * unit
            const k = unit
            return <>
              <defs><mask id={maskId}><rect width={w} height={h} fill="#fff" /><rect x={l} y={t} width={r - l} height={b - t} rx={unit * 0.75} fill="#000" /></mask></defs>
              <g stroke={c.ink} strokeWidth={1.4} fill="none" strokeOpacity={0.9}>
                {[[l, t, 1, 1], [r, t, -1, 1], [l, b, 1, -1], [r, b, -1, -1]].map(([x, y, dx, dy], n) => <path key={n} d={`M${x} ${y + dy * k}V${y}H${x + dx * k}`} />)}
              </g>
            </>
          })()}
          <g mask={hole ? `url(#${maskId})` : undefined}>{grid}{(arcs === 'bl' || arcs === 'both') && protractor('bl')}{(arcs === 'tr' || arcs === 'both') && protractor('tr')}</g>
          {ruler}{crop}
        </svg>
      )}
      <div className="relative z-[1] h-full">{children}</div>
      {/* window-blind shadows, vignette, grain: over everything, like light on a real mat */}
      {blinds && (
        <div className="pointer-events-none absolute inset-0 z-[2] overflow-hidden" style={{ opacity: flat ? 0.55 : 1 }}>
          <div className={cn('absolute', drift && 'mat-drift')} style={{ left: '-60%', top: '-60%', width: '220%', height: '220%', transform: 'rotate(-34deg)', background: 'repeating-linear-gradient(90deg, rgba(0,0,0,.28) 0 9%, rgba(0,0,0,0) 14% 23%, rgba(0,0,0,.28) 28%)', filter: 'blur(26px)', mixBlendMode: 'multiply' }} />
        </div>
      )}
      {!flat && <div className="pointer-events-none absolute inset-0 z-[2]" style={{ background: 'radial-gradient(130% 100% at 50% 50%, transparent 62%, rgba(0,0,0,.2) 100%)' }} />}
      <div className={cn('pointer-events-none absolute inset-0 z-[2] mix-blend-overlay', flat ? 'opacity-20' : 'opacity-30')} style={{ backgroundImage: GRAIN }} />
    </div>
  )
}

/** A soft matte drop shadow for SVG shapes on a mat (put <MatteDefs/> once inside the svg). */
export function MatteDefs({ id = 'matte' }: { id?: string }) {
  return (
    <defs>
      <filter id={id} x="-30%" y="-30%" width="160%" height="170%">
        <feDropShadow dx="0" dy="6" stdDeviation="6" floodColor="#140a05" floodOpacity=".32" />
        <feDropShadow dx="0" dy="1.5" stdDeviation="1" floodColor="#140a05" floodOpacity=".25" />
      </filter>
      <linearGradient id={id + '-paper'} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FBF7F2" /><stop offset="1" stopColor="#ECE4DA" /></linearGradient>
    </defs>
  )
}
