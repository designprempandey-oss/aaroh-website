import * as React from 'react'
import { motion, AnimatePresence } from 'motion/react'
import { HugeiconsIcon } from '@hugeicons/react'
import {
  Video01Icon, UserGroupIcon, Search01Icon, FlagIcon, PenTool03Icon, TextFontIcon, PaintBoardIcon, Layers01Icon,
  Rocket01Icon, ArrowUpRight01Icon, Idea01Icon, Target02Icon,
} from '@hugeicons/core-free-icons'
import { Seen, useTick } from '@/components/iso'
import { useCalm } from '@/lib/calm'
import { sfx } from '@/lib/sfx'

/* The five process steps as hairline mockups: one idea each, no words, one
   accent. They play by themselves, and each one hands you the thing it is
   about: the lens, the dot, the tools, the screens, the launch day. */

const E = 'var(--hairline-edge)', M = 'var(--hairline-mid)', LO = 'var(--hairline-lo)', CARD = 'var(--card)'
const SKY = '#0ea5e9', VIOLET = '#8b5cf6', ORANGE = '#ff5600', GREEN = '#22c55e'
const sw = { fill: 'none', strokeWidth: 1, vectorEffect: 'non-scaling-stroke' as const, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }
const tint = (c: string, p = 14) => `color-mix(in oklab, ${c} ${p}%, var(--card))`
const snappy = { type: 'spring' as const, visualDuration: 0.32, bounce: 0.18 }
const glide = { type: 'spring' as const, visualDuration: 0.5, bounce: 0.12 }
type Icon = typeof Search01Icon
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))
const inOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2)

/* ------------------------------------------------------------ shared parts */
/** a rounded outline */
const R = ({ x, y, w, h, r = 8, s = M, f = 'none', dash }: { x: number; y: number; w: number; h: number; r?: number; s?: string; f?: string; dash?: string }) => <rect x={x} y={y} width={w} height={h} rx={r} {...sw} fill={f} stroke={s} strokeDasharray={dash} />
/** a line of copy; `b` is how bold it is */
const T = ({ x, y, w, s = LO, b = 1 }: { x: number; y: number; w: number; s?: string; b?: number }) => <path d={`M${x} ${y}h${w}`} {...sw} stroke={s} strokeWidth={b} />
/** an icon in a rounded tile */
function Chip({ x, y, icon, c, s = 48, on }: { x: number; y: number; icon: Icon; c?: string; s?: number; on?: boolean }) {
  const i = Math.round(s * 0.46), lit = on && c
  return (
    <g transform={`translate(${x - s / 2} ${y - s / 2})`}>
      <rect width={s} height={s} rx={s * 0.3} {...sw} style={{ fill: lit ? tint(c, 15) : CARD, stroke: lit ? c : M, transition: 'fill .2s, stroke .2s' }} />
      <g transform={`translate(${(s - i) / 2} ${(s - i) / 2})`}><HugeiconsIcon icon={icon} size={i} color={lit ? c : E} strokeWidth={1.5} /></g>
    </g>
  )
}
const Arrow = () => <path d="M0 0L5.6 16.6C6 17.8 7.6 17.9 8.2 16.8L10.7 12.2L15.8 11.2C17.1 10.9 17.3 9.3 16.1 8.7Z" fill={E} stroke={CARD} strokeWidth={1.4} strokeLinejoin="round" />

/** The frame: turns the pointer into drawing coordinates, and rests while it is off screen. */
type Pt = { x: number; y: number; on: boolean }
function Scene({ label, at, children, ...on }: { label: string; at?: React.RefObject<Pt>; children: React.ReactNode } & Omit<React.SVGProps<SVGSVGElement>, 'label' | 'ref'>) {
  const ref = React.useRef<SVGSVGElement>(null), [seen, setSeen] = React.useState(true)
  React.useEffect(() => { const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting)); io.observe(ref.current!); return () => io.disconnect() }, [])
  const move = (e: React.PointerEvent) => { const m = ref.current!.getScreenCTM(); if (!m || !at) return; at.current = { x: (e.clientX - m.e) / m.a, y: (e.clientY - m.f) / m.d, on: true } }
  return (
    <Seen value={{ seen }}>
      <svg ref={ref} viewBox="0 0 600 360" className="h-full w-full touch-pan-y select-none" role="group" aria-label={label} {...on} onPointerMove={(e) => { move(e); on.onPointerMove?.(e) }} onPointerDown={(e) => { move(e); on.onPointerDown?.(e) }} onPointerLeave={(e) => { if (at) at.current = { ...at.current, on: false }; on.onPointerLeave?.(e) }}>{children}</svg>
    </Seen>
  )
}
const press = (f: () => void, label: string) => ({ role: 'button', tabIndex: 0, 'aria-label': label, onClick: f, onKeyDown: (e: React.KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f() } }, className: 'cursor-pointer outline-none [&:focus-visible>g>rect]:stroke-(--ink)' })

/* ============================================================ 01 · Discover
   The call, the buyers and the research feed one page. Move the lens over it:
   the page is really magnified, and what is in the way gets marked. */
const FOUND: [number, number, number, number][] = [[201, 106, 172, 66], [201, 176, 92, 36], [201, 220, 344, 90]]
const PageArt = React.memo(function PageArt() {
  return (
    <g>
      <rect x={190} y={36} width={366} height={288} rx={16} {...sw} fill={CARD} stroke={E} />
      <path d="M190 64H556" {...sw} stroke={LO} />
      {[206, 216, 226].map((x) => <circle key={x} cx={x} cy={50} r={2.7} {...sw} stroke={M} />)}
      <R x={300} y={43} w={146} h={14} r={7} s={LO} />
      <circle cx={214} cy={84} r={5} {...sw} stroke={E} /><T x={226} y={84} w={26} s={M} />
      {[424, 452, 480].map((x) => <T key={x} x={x} y={84} w={16} />)}<R x={510} y={77} w={30} h={14} r={5} />
      <T x={210} y={118} w={150} s={E} b={3} /><T x={210} y={134} w={108} s={E} b={3} />
      <T x={210} y={153} w={144} s={M} /><T x={210} y={164} w={118} s={M} />
      <R x={210} y={182} w={66} h={22} r={7} s={E} /><T x={228} y={193} w={30} s={M} />
      <R x={392} y={106} w={148} h={98} r={12} /><circle cx={424} cy={132} r={8} {...sw} stroke={M} /><path d="M393 184L428 156L452 174L488 142L539 186" {...sw} stroke={M} />
      {[0, 1, 2].map((i) => <g key={i}><R x={210 + i * 112} y={228} w={102} h={74} r={11} /><circle cx={228 + i * 112} cy={247} r={7} {...sw} stroke={M} /><T x={224 + i * 112} y={271} w={56} s={E} b={1.6} /><T x={224 + i * 112} y={284} w={70} /></g>)}
    </g>
  )
})
export function DiscoverScene() {
  const at = React.useRef<Pt>({ x: 0, y: 0, on: false }), p = React.useRef({ x: 470, y: 250, vx: 0, vy: 0, last: 0, t0: 0 })
  const zoom = React.useRef<SVGGElement>(null), clip = React.useRef<SVGCircleElement>(null), lens = React.useRef<SVGGElement>(null)
  const id = React.useId(), [found, setFound] = React.useState<boolean[]>([false, false, false]), all = found.every(Boolean)
  const calm = useCalm()
  useTick((t) => {
    const s = p.current, dt = Math.min(0.04, (t - s.last) / 1000) || 0.016; s.last = t; if (!s.t0) s.t0 = t
    /* left alone, the lens reads the page the way we would: headline, button, proof */
    const stops = [[288, 138], [246, 193], [372, 264], [458, 156]], q = ((t - s.t0) / 1700) % 5, i = Math.min(3, Math.floor(q)), [gx, gy] = at.current.on ? [at.current.x, at.current.y] : stops[i]
    s.vx += ((clamp(gx, 176, 570) - s.x) * 90 - s.vx * 15) * dt; s.vy += ((clamp(gy, 40, 320) - s.y) * 90 - s.vy * 15) * dt; s.x += s.vx * dt; s.y += s.vy * dt
    const k = 1.65, X = s.x.toFixed(2), Y = s.y.toFixed(2)
    clip.current?.setAttribute('cx', X); clip.current?.setAttribute('cy', Y)
    zoom.current?.setAttribute('transform', `translate(${(s.x * (1 - k)).toFixed(2)} ${(s.y * (1 - k)).toFixed(2)}) scale(${k})`)
    lens.current?.setAttribute('transform', `translate(${X} ${Y}) rotate(${clamp(s.vx * 0.03, -14, 14).toFixed(1)})`)
    if (!at.current.on && q > 4.6) { if (found.some(Boolean)) setFound([false, false, false]); return }
    const hit = FOUND.findIndex(([x, y, w, h]) => s.x > x && s.x < x + w && s.y > y && s.y < y + h && Math.hypot(s.vx, s.vy) < 120)
    if (hit >= 0 && !found[hit]) { setFound((f) => f.map((v, j) => v || j === hit)); if (at.current.on) sfx('found') }
  })
  const marks = calm ? [true, true, true] : found
  const inputs: [Icon, number][] = [[Video01Icon, 92], [UserGroupIcon, 180], [Search01Icon, 268]]
  return (
    <Scene label="A call, your buyers and research flow into one page. Move the lens to find what is in the way." at={at} style={{ cursor: 'none' }}>
      {inputs.map(([ic, y], k) => (
        <g key={k}>
          <path d={`M92 ${y}C146 ${y} 140 180 190 180`} {...sw} stroke={M} strokeDasharray="2 4" />
          <motion.path d={`M92 ${y}C146 ${y} 140 180 190 180`} {...sw} stroke={SKY} strokeWidth={2} strokeDasharray="10 200" animate={{ strokeDashoffset: [10, -150] }} transition={{ duration: 1.9, delay: k * 0.6, repeat: Infinity, ease: 'easeInOut' }} />
          <Chip x={68} y={y} icon={ic} c={SKY} on={found[k]} />
        </g>
      ))}
      <PageArt />
      {FOUND.map(([x, y, w, h], k) => (
        <motion.g key={k} initial={false} animate={{ opacity: marks[k] ? 1 : 0 }} transition={{ duration: 0.2 }}>
          <rect x={x} y={y} width={w} height={h} rx={12} {...sw} stroke={SKY} strokeDasharray="4 4" className="hair-walk" />
          <circle cx={x + w} cy={y} r={4.5} fill={SKY} stroke={CARD} strokeWidth={2} />
        </motion.g>
      ))}
      <clipPath id={id}><circle ref={clip} cx={470} cy={250} r={40} /></clipPath>
      <g clipPath={`url(#${id})`}><rect x={0} y={0} width={600} height={360} fill={CARD} /><g ref={zoom} style={{ pointerEvents: 'none' }}><PageArt /></g></g>
      <g ref={lens} transform="translate(470 250)">
        <circle r={40} fill={SKY} fillOpacity={0.05} stroke={E} strokeWidth={1.8} /><path d="M-24 -20A31 31 0 0 1 -6 -30" {...sw} stroke={M} strokeWidth={1.6} />
        <path d="M29 29L52 52" stroke={E} strokeWidth={6.5} strokeLinecap="round" /><path d="M33 33L50 50" stroke={CARD} strokeWidth={3.4} strokeLinecap="round" />
      </g>
      <motion.g initial={false} animate={{ scale: all || calm ? 1.06 : 1 }} transition={snappy} style={{ transformBox: 'fill-box', transformOrigin: '50% 50%' }}><Chip x={556} y={36} icon={Idea01Icon} c={SKY} s={40} on={all || calm} /></motion.g>
    </Scene>
  )
}

/* ============================================================== 02 · Define
   Everyone crowds the outer rings; one dot takes the middle and plants its
   flag. Drag the dot anywhere: it knows where it belongs. */
const RINGS = [146, 108, 70, 30], SPOTS: [number, number, number][] = [[-2.5, 0, 1], [-1.75, 0, 1], [-0.2, 0, 1], [0.55, 0, 1], [1.35, 0, 1], [2.3, 0, 1], [3, 0, 1], [-2.1, 1, -1], [0.3, 1, -1], [1.8, 1, -1]]
export function DefineScene() {
  const at = React.useRef<Pt>({ x: 0, y: 0, on: false }), me = React.useRef<SVGGElement>(null), trail = React.useRef<SVGPathElement>(null), dots = React.useRef<(SVGCircleElement | null)[]>([]), rings = React.useRef<(SVGCircleElement | null)[]>([])
  const s = React.useRef({ x: 415, y: 90, vx: 0, vy: 0, last: 0, mode: 'auto' as 'auto' | 'drag' | 'free', t: 0, home: -9, trail: [] as string[] })
  const [planted, setPlanted] = React.useState(false), planted_ = React.useRef(false)
  const calm = useCalm(), a0 = -0.66
  useTick((t) => {
    const g = s.current, dt = Math.min(0.04, (t - g.last) / 1000) || 0.016; g.last = t; g.t += dt
    const plant = (v: boolean) => { if (planted_.current !== v) { planted_.current = v; setPlanted(v); if (v) { g.home = g.t; if (g.mode === 'free') sfx('found') } } }
    if (g.mode === 'auto') {
      const q = g.t % 6.4, u = inOut(clamp((q - 0.5) / 1.9, 0, 1)), r = 146 * (1 - u), a = a0 - u * 2.1
      if (q < 0.1) { plant(false); g.trail = [] }
      g.x = 300 + Math.cos(a) * r; g.y = 180 + Math.sin(a) * r
      if (u > 0 && u < 1) g.trail.push(`${g.x.toFixed(1)} ${g.y.toFixed(1)}`)
      if (u >= 1) plant(true)
    } else if (g.mode === 'drag') { g.x += (at.current.x - g.x) * 0.5; g.y += (at.current.y - g.y) * 0.5; plant(false); g.trail = [] }
    else {
      g.vx += ((300 - g.x) * 110 - g.vx * 11) * dt; g.vy += ((180 - g.y) * 110 - g.vy * 11) * dt; g.x += g.vx * dt; g.y += g.vy * dt
      if (Math.hypot(300 - g.x, 180 - g.y) < 2 && Math.hypot(g.vx, g.vy) < 30) { plant(true); if (g.t - g.home > 5) { g.mode = 'auto'; g.t = 0 } }
    }
    if (calm) { g.x = 300; g.y = 180; plant(true) }
    me.current?.setAttribute('transform', `translate(${g.x.toFixed(2)} ${g.y.toFixed(2)})`)
    trail.current?.setAttribute('d', g.trail.length > 1 ? 'M' + g.trail.join('L') : 'M0 0')
    trail.current?.setAttribute('opacity', String(planted_.current ? clamp(1 - (g.t - g.home) * 1.4, 0, 1) : 1))
    /* the moment it lands, the rings answer one after another and the others make room */
    const since = g.t - g.home
    rings.current.forEach((c, i) => { const w = clamp(1 - Math.abs(since - 0.12 - (3 - i) * 0.11) / 0.16, 0, 1); c?.setAttribute('r', (RINGS[i] + w * 5).toFixed(2)); if (c) c.style.stroke = w > 0.02 ? `color-mix(in oklab, ${VIOLET} ${Math.round(w * 90)}%, var(--hairline-lo))` : i === 3 ? VIOLET : '' })
    dots.current.forEach((c, i) => {
      const [a, ri, dir] = SPOTS[i], w = clamp(1 - Math.abs(since - 0.4) / 0.3, 0, 1), an = a + t * 0.00006 * dir, r = RINGS[ri] + w * 9
      let x = 300 + Math.cos(an) * r, y = 180 + Math.sin(an) * r; const d = Math.hypot(x - g.x, y - g.y)
      if (d < 46) { x += ((x - g.x) / (d || 1)) * (46 - d) * 0.6; y += ((y - g.y) / (d || 1)) * (46 - d) * 0.6 }
      c?.setAttribute('cx', x.toFixed(2)); c?.setAttribute('cy', y.toFixed(2))
    })
  })
  const drop = () => { if (s.current.mode === 'drag') { s.current.mode = 'free'; s.current.vx = s.current.vy = 0 } }
  return (
    <Scene label="A target. Other brands sit on the outer rings; yours moves to the centre and plants a flag. Drag the dot." at={at} onPointerUp={drop} onPointerLeave={drop}>
      {RINGS.map((r, i) => <circle key={r} ref={(e) => { rings.current[i] = e }} cx={300} cy={180} r={r} {...sw} fill={i === 3 ? tint(VIOLET, 13) : 'none'} stroke={i === 3 ? VIOLET : i ? LO : M} />)}
      <path d="M300 18V150M300 210V342M138 180H270M330 180H462" {...sw} stroke={LO} strokeDasharray="2 5" />
      {[0, 1, 2, 3].map((q) => <g key={q} transform={`rotate(${q * 90} 300 180)`}>{[108, 146].map((r) => <path key={r} d={`M${300 + r - 4} 180h8`} {...sw} stroke={E} />)}</g>)}
      <path ref={trail} {...sw} stroke={VIOLET} strokeDasharray="3 4" />
      {SPOTS.map((_, i) => <circle key={i} ref={(e) => { dots.current[i] = e }} r={6.5} {...sw} fill={CARD} stroke={E} />)}
      {/* the flag comes up out of the middle */}
      <motion.g initial={false} animate={planted ? { scaleY: 1, opacity: 1 } : { scaleY: 0.2, opacity: 0 }} transition={planted ? { ...snappy, delay: 0.12 } : { duration: 0.12 }} style={{ transformBox: 'view-box', transformOrigin: '300px 176px' }}>
        <path d="M300 172V126" {...sw} stroke={E} /><motion.path initial={{ d: 'M300 126C308 122 314 131 326 126V144C314 149 308 140 300 144Z' }} {...sw} fill={tint(VIOLET, 34)} stroke={VIOLET} animate={{ d: ['M300 126C308 122 314 131 326 126V144C314 149 308 140 300 144Z', 'M300 126C308 130 314 121 326 126V144C314 139 308 148 300 144Z', 'M300 126C308 122 314 131 326 126V144C314 149 308 140 300 144Z'] }} transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }} />
      </motion.g>
      <g ref={me} transform="translate(415 90)" className="cursor-grab active:cursor-grabbing" onPointerDown={(e) => { e.currentTarget.setPointerCapture?.(e.pointerId); s.current.mode = 'drag'; sfx('lift') }}>
        <circle r={26} fill="transparent" /><circle r={9} fill={VIOLET} stroke={CARD} strokeWidth={2} />
      </g>
      <Chip x={84} y={276} icon={Target02Icon} /><path d="M108 268C150 252 160 240 172 232" {...sw} stroke={LO} strokeDasharray="2 4" />
      <Chip x={516} y={84} icon={FlagIcon} c={VIOLET} on={planted} /><path d="M492 92C450 108 420 124 402 136" {...sw} stroke={LO} strokeDasharray="2 4" />
    </Scene>
  )
}

/* ============================================================== 03 · Design
   Four tools, one artboard. Pick a tool, or point at a part of the page: the
   selection glides over and that part changes. */
const TOOLS: [Icon, string][] = [[PenTool03Icon, 'Draw the mark'], [TextFontIcon, 'Set the headline'], [PaintBoardIcon, 'Choose the colour'], [Layers01Icon, 'Arrange the layers']]
const SEL: [number, number, number, number][] = [[145, 56, 26, 28], [222, 96, 244, 44], [299, 158, 90, 34], [153, 210, 382, 90]]
const INKS = [ORANGE, SKY, VIOLET, GREEN]
export function DesignScene() {
  const [k, setK] = React.useState(0), [ink, setInk] = React.useState(0), hold = React.useRef(0), last = React.useRef(0), over = React.useRef(false)
  const calm = useCalm()
  const pick = (i: number, by?: boolean) => { if (by) { hold.current = performance.now() + 5000; if (i !== k || i === 2) sfx('notch', { transpose: i * 2 }) } if (i === 2 && (i !== k || !by)) setInk((v) => (v + 1) % 4); else if (i === 2) setInk((v) => (v + 1) % 4); setK(i) }
  useTick((t) => { if (calm || over.current || t < hold.current) { last.current = t; return } if (!last.current) last.current = t; if (t - last.current > 2300) { last.current = t; pick((k + 1) % 4) } })
  const [sx, sy, w, h] = SEL[k], c = INKS[ink]
  const hot = (i: number) => ({ onPointerEnter: () => { if (k !== i) { hold.current = performance.now() + 4000; setK(i) } }, onClick: () => pick(i, true) })
  return (
    <Scene label="A design tool with four tools and a page that changes with each" onPointerEnter={() => { over.current = true }} onPointerLeave={() => { over.current = false }}>
      <rect x={40} y={56} width={64} height={248} rx={20} {...sw} fill={CARD} stroke={E} />
      <motion.rect x={49} width={46} height={46} rx={14} {...sw} fill={tint(ORANGE, 15)} stroke={ORANGE} initial={false} animate={{ y: 70 + k * 58 }} transition={snappy} />
      {TOOLS.map(([ic, name], i) => (
        <g key={i} {...press(() => pick(i, true), name)}>
          <g><rect x={49} y={70 + i * 58} width={46} height={46} rx={14} fill="transparent" /></g>
          <g transform={`translate(61 ${82 + i * 58})`}><HugeiconsIcon icon={ic} size={22} color={k === i ? ORANGE : E} strokeWidth={1.5} /></g>
        </g>
      ))}
      <rect x={132} y={44} width={424} height={272} rx={16} {...sw} fill={CARD} stroke={E} />
      {/* the mark: the pen draws it, point by point */}
      <g {...hot(0)}><rect x={140} y={50} width={90} height={38} fill="transparent" />
        <motion.path key={k === 0 ? 'pen' : 'set'} d="M149 79L158 61L167 79M153 72.5H163" {...sw} stroke={c} strokeWidth={2} initial={k === 0 ? { pathLength: 0 } : false} animate={{ pathLength: 1 }} transition={{ duration: 0.9, ease: 'easeInOut' }} style={{ transition: 'stroke .25s' }} />
        <T x={180} y={70} w={34} s={M} />
        <AnimatePresence>{k === 0 && <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>{[[149, 79], [158, 61], [167, 79]].map(([x, y]) => <rect key={x} x={x - 2.5} y={y - 2.5} width={5} height={5} fill={CARD} stroke={SKY} strokeWidth={1.2} />)}</motion.g>}</AnimatePresence>
      </g>
      {[440, 470].map((x) => <T key={x} x={x} y={70} w={20} s={M} />)}<R x={504} y={61} w={34} h={18} r={6} s={M} />
      {/* the headline gets its weight */}
      <g {...hot(1)}><rect x={216} y={92} width={256} height={60} fill="transparent" />
        <motion.path d="M232 109H456" {...sw} stroke={E} initial={false} animate={{ strokeWidth: k === 1 ? 9 : 4 }} transition={snappy} /><motion.path d="M264 127H424" {...sw} stroke={E} initial={false} animate={{ strokeWidth: k === 1 ? 9 : 4 }} transition={{ ...snappy, delay: 0.04 }} />
        {k === 1 && <motion.path d="M434 119V135" {...sw} stroke={ORANGE} strokeWidth={1.6} animate={{ opacity: [1, 1, 0, 0] }} transition={{ duration: 1, times: [0, 0.5, 0.52, 1], repeat: Infinity }} />}
        <T x={254} y={148} w={180} s={M} />
      </g>
      {/* the colour floods the button */}
      <g {...hot(2)}><rect x={296} y={156} width={96} height={38} fill="transparent" />
        <rect x={304} y={162} width={80} height={26} rx={9} fill={c} style={{ transition: 'fill .25s' }} /><T x={326} y={175} w={36} s="#fff" b={2} />
        <AnimatePresence>{k === 2 && INKS.map((q, i) => <motion.circle key={q} cx={408 + i * 17} cy={175} r={5.4} fill={q} stroke={i === ink ? E : 'none'} strokeWidth={1.4} initial={{ scale: 0.4, opacity: 0, x: -14 }} animate={{ scale: i === ink ? 1.2 : 1, opacity: 1, x: 0 }} exit={{ opacity: 0, transition: { duration: 0.12 } }} transition={{ ...snappy, delay: i * 0.03 }} style={{ transformBox: 'fill-box', transformOrigin: '50% 50%' }} />)}</AnimatePresence>
      </g>
      {/* the layers come apart, and settle back */}
      <g {...hot(3)}><rect x={150} y={204} width={388} height={102} fill="transparent" />
        {[0, 1, 2].map((i) => <g key={i}><motion.g initial={false} animate={{ opacity: k === 3 ? 1 : 0 }} transition={{ duration: 0.2 }}><R x={161 + i * 126} y={218} w={114} h={74} r={12} s={LO} dash="3 3" /></motion.g>
          <motion.g initial={false} animate={k === 3 ? { x: 5 + i * 1.5, y: -9 - i * 3 } : { x: 0, y: 0 }} transition={{ ...glide, delay: i * 0.05 }}>
            <R x={161 + i * 126} y={218} w={114} h={74} r={12} s={k === 3 ? E : M} f={CARD} /><circle cx={181 + i * 126} cy={239} r={8} {...sw} fill={tint(c, 22)} stroke={c} style={{ transition: 'fill .25s, stroke .25s' }} /><T x={175 + i * 126} y={264} w={56} s={E} b={1.6} /><T x={175 + i * 126} y={277} w={76} s={M} />
          </motion.g></g>)}
      </g>
      {/* one selection, gliding from part to part */}
      <g style={{ pointerEvents: 'none' }}>
        <motion.rect {...sw} stroke={SKY} strokeWidth={1.2} initial={false} animate={{ x: sx, y: sy, width: w, height: h }} transition={glide} />
        {[[0, 0], [1, 0], [0, 1], [1, 1]].map(([i, j]) => <motion.rect key={`${i}${j}`} width={6} height={6} {...sw} fill={CARD} stroke={SKY} strokeWidth={1.2} initial={false} animate={{ x: sx + w * i - 3, y: sy + h * j - 3 }} transition={glide} />)}
        <motion.g initial={false} animate={{ x: sx + w + 4, y: sy + h + 3 }} transition={{ ...glide, visualDuration: 0.42 }}><Arrow /></motion.g>
      </g>
    </Scene>
  )
}

/* ================================================================ 04 · Ship
   The same page on three screens. Each one is checked by hand (tap them), and
   when all three are green, it goes. */
const SCREENS: { x: number; y: number; w: number; h: number; cols: number; r: number; name: string }[] = [{ x: 40, y: 86, w: 200, h: 134, cols: 3, r: 10, name: 'the laptop' }, { x: 270, y: 68, w: 112, h: 168, cols: 2, r: 13, name: 'the tablet' }, { x: 410, y: 96, w: 68, h: 140, cols: 1, r: 14, name: 'the phone' }]
export function ShipScene() {
  const [ok, setOk] = React.useState([false, false, false]), [go, setGo] = React.useState(false), [hov, setHov] = React.useState(-1), last = React.useRef(0), user = React.useRef(0)
  const calm = useCalm(), id = React.useId()
  const flip = (i: number) => { user.current = performance.now() + 6000; sfx(ok[i] ? 'step' : 'fixed', { transpose: i * 2 }); setOk((v) => v.map((o, j) => (j === i ? !o : o))) }
  useTick((t) => {
    if (calm) return
    if (!last.current) last.current = t
    const dt = t - last.current, all = ok.every(Boolean)
    if (all && !go && dt > 700) { last.current = t; setGo(true); if (t < user.current) sfx('win') }
    else if (go && dt > 2600) { last.current = t; setGo(false); setOk([false, false, false]) }
    else if (!all && dt > 800 && t > user.current && hov < 0) { last.current = t; setOk((v) => { const i = v.indexOf(false); return v.map((o, j) => o || j === i) }) }
    else if (!all && t <= user.current) last.current = t
  })
  const done = calm ? [true, true, true] : ok
  return (
    <Scene label="A laptop, a tablet and a phone are each checked, then the rocket lifts off. Tap a screen to check it." onPointerLeave={() => setHov(-1)}>
      {SCREENS.map((d, i) => {
        const cx = d.x + d.w / 2, by = i ? d.y + d.h : 236, p = 12, cw = (d.w - p * 2 - (d.cols - 1) * 6) / d.cols, line = `M${cx} ${by + 6}C${cx} 312 ${536 - (2 - i) * 6} 322 ${536} 272`
        return (
          <g key={i}>
            <path d={line} {...sw} stroke={done[i] ? GREEN : M} strokeDasharray="2 5" style={{ transition: 'stroke .25s' }} />
            {ok[i] && <motion.path d={line} {...sw} stroke={GREEN} strokeWidth={2.2} strokeDasharray="14 900" initial={{ strokeDashoffset: 14 }} animate={{ strokeDashoffset: -560 }} transition={{ duration: 0.9, ease: 'easeInOut' }} />}
            <motion.g {...press(() => flip(i), `${done[i] ? 'Uncheck' : 'Check'} ${d.name}`)} onPointerEnter={() => setHov(i)} onPointerLeave={() => setHov(-1)} initial={false} animate={{ y: hov === i ? -5 : 0 }} transition={snappy}>
              <g><rect x={d.x} y={d.y} width={d.w} height={d.h} rx={d.r} {...sw} fill={CARD} stroke={E} /></g>
              {i === 0 && <path d="M30 221H250L262 233Q263 236 259 236H21Q17 236 18 233Z" {...sw} fill={CARD} stroke={E} />}{i === 0 && <path d="M122 221Q124 226 130 226H150Q156 226 158 221" {...sw} stroke={LO} />}
              {i === 2 && <path d={`M${cx - 8} ${d.y + 8}h16`} {...sw} stroke={M} strokeWidth={2} />}
              <clipPath id={id + i}><rect x={d.x + 1} y={d.y + (i === 2 ? 15 : 1)} width={d.w - 2} height={d.h - (i === 2 ? 17 : 2)} rx={d.r - 1} /></clipPath>
              {/* the page itself: it scrolls when you look at it */}
              <g clipPath={`url(#${id + i})`}><motion.g initial={false} animate={{ y: hov === i ? -34 : 0 }} transition={{ type: 'spring', visualDuration: 0.9, bounce: 0.05 }}>
                {(() => { const x = d.x + p, y = d.y + (i === 2 ? 26 : 16), W = d.w - p * 2; return <>
                  <circle cx={x + 4} cy={y} r={4} {...sw} fill={tint(GREEN, 26)} stroke={GREEN} /><T x={x + W - 18} y={y} w={18} s={M} />
                  <T x={x} y={y + 22} w={W * (i ? 0.92 : 0.62)} s={E} b={3} /><T x={x} y={y + 33} w={W * (i ? 0.66 : 0.44)} s={E} b={3} /><T x={x} y={y + 47} w={W * (i ? 0.8 : 0.5)} s={M} />
                  <rect x={x} y={y + 57} width={i === 2 ? W : 40} height={14} rx={5} fill={tint(GREEN, 26)} stroke={GREEN} />
                  {[0, 1, 2, 3, 4, 5].map((c) => <R key={c} x={x + (c % d.cols) * (cw + 6)} y={y + 82 + Math.floor(c / d.cols) * 38} w={cw} h={32} r={7} s={M} />)}
                </> })()}
              </motion.g></g>
              {/* the check */}
              <circle cx={d.x + d.w} cy={d.y} r={12.5} {...sw} fill={CARD} stroke={M} /><path d={`M${d.x + d.w - 5} ${d.y}l3.6 3.6 6.4-7`} {...sw} stroke={LO} strokeWidth={1.8} />
              <motion.g initial={false} animate={done[i] ? { scale: 1, opacity: 1 } : { scale: 0.6, opacity: 0 }} transition={done[i] ? snappy : { duration: 0.12 }} style={{ transformBox: 'fill-box', transformOrigin: '50% 50%' }}><circle cx={d.x + d.w} cy={d.y} r={12.5} fill={GREEN} /><path d={`M${d.x + d.w - 5} ${d.y}l3.6 3.6 6.4-7`} fill="none" stroke="#fff" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" /></motion.g>
            </motion.g>
          </g>
        )
      })}
      {/* the pad and the rocket */}
      <path d="M510 266H562M518 272H554" {...sw} stroke={E} />
      <motion.path d="M536 262V-20" {...sw} stroke={GREEN} strokeDasharray="2 6" initial={false} animate={{ pathLength: go ? 1 : 0, opacity: go ? [1, 1, 0] : 0 }} transition={go ? { pathLength: { duration: 1.1, ease: [0.5, 0, 0.75, 0] }, opacity: { duration: 2, times: [0, 0.6, 1] } } : { duration: 0 }} />
      <motion.g initial={false} animate={go ? { y: [0, 5, -300], opacity: [1, 1, 1] } : { y: 0, opacity: calm ? 1 : [0, 1] }} transition={go ? { duration: 1.25, times: [0, 0.18, 1], ease: ['easeOut', [0.5, 0, 0.75, 0]] } : { y: { duration: 0 }, opacity: { duration: 0.35 } }}>
        <Chip x={536} y={236} icon={Rocket01Icon} c={GREEN} on={done.every(Boolean)} />
      </motion.g>
    </Scene>
  )
}

/* ================================================================ 05 · Grow
   Flat before, climbing after. The launch day is a handle: slide it, and the
   chart works itself out again. */
const N = 10, bx = (i: number) => 78 + i * 46, FLAT = [38, 44, 39, 46, 41, 47, 42, 48, 43, 49]
const tall = (i: number, m: number) => (i < m ? FLAT[i] : 44 + 142 * (1 - Math.exp(-(i - m + 1) / 3.1)))
export function GrowScene() {
  const at = React.useRef<Pt>({ x: 0, y: 0, on: false }), [m, setM] = React.useState(4), drag = React.useRef(false)
  const bars = React.useRef<(SVGRectElement | null)[]>([]), curve = React.useRef<SVGPathElement>(null), dot = React.useRef<SVGGElement>(null), guide = React.useRef<SVGPathElement>(null), st = React.useRef({ last: 0, t: 0, h: Array<number>(N).fill(0), v: Array<number>(N).fill(0), i: N - 1, dx: bx(N - 1) + 15 })
  const calm = useCalm()
  const move = (n: number) => { const v = clamp(n, 1, 8); if (v !== m) { setM(v); sfx('notch', { transpose: 8 - v }) } }
  useTick((t) => {
    const g = st.current, dt = Math.min(0.03, (t - g.last) / 1000) || 0.016; g.last = t; g.t += dt
    g.i = at.current.on && !drag.current ? clamp(Math.round((at.current.x - 93) / 46), 0, N - 1) : N - 1
    for (let i = 0; i < N; i++) {
      const want = g.t > i * 0.055 ? tall(i, m) + (i === g.i && at.current.on ? 8 : 0) : 0
      if (calm) g.h[i] = want; else { g.v[i] += ((want - g.h[i]) * 120 - g.v[i] * 15) * dt; g.h[i] += g.v[i] * dt }
      const h = Math.max(0, g.h[i]), b = bars.current[i]; b?.setAttribute('y', (276 - h).toFixed(1)); b?.setAttribute('height', h.toFixed(1))
    }
    /* one smooth line through the bar tops, and the same maths to find the dot's place on it */
    const Y = g.h.map((h) => 262 - h), k = (i: number) => (Y[Math.min(N - 1, i + 1)] - Y[Math.max(0, i - 1)]) / 6
    const y = (x: number) => { const q = clamp((x - 93) / 46, 0, N - 1), i = Math.min(N - 2, Math.floor(q)), u = q - i, w = 1 - u; return w * w * w * Y[i] + 3 * w * w * u * (Y[i] + k(i)) + 3 * w * u * u * (Y[i + 1] - k(i + 1)) + u * u * u * Y[i + 1] }
    curve.current?.setAttribute('d', Y.map((v, i) => { const x = bx(i) + 15; return i ? `C${(x - 30.67).toFixed(1)} ${(Y[i - 1] + k(i - 1)).toFixed(1)} ${(x - 15.33).toFixed(1)} ${(v - k(i)).toFixed(1)} ${x} ${v.toFixed(1)}` : `M${x} ${v.toFixed(1)}` }).join(''))
    g.dx += ((at.current.on && !drag.current ? clamp(at.current.x, 93, bx(N - 1) + 15) : bx(N - 1) + 15) - g.dx) * 0.18
    dot.current?.setAttribute('transform', `translate(${g.dx.toFixed(1)} ${y(g.dx).toFixed(1)})`); guide.current?.setAttribute('d', `M${g.dx.toFixed(1)} ${(y(g.dx) + 8).toFixed(1)}V276`)
  })
  const x = bx(m) - 8
  return (
    <Scene label="A chart: flat before launch, climbing after. Slide the launch day to change it." at={at} onPointerMove={() => { if (drag.current) move(Math.round((at.current.x - 70) / 46)) }} onPointerUp={() => { drag.current = false }}>
      <rect x={40} y={36} width={520} height={288} rx={16} {...sw} fill={CARD} stroke={E} />
      {[108, 150, 192, 234].map((y) => <path key={y} d={`M64 ${y}H536`} {...sw} stroke={LO} strokeDasharray="2 5" />)}
      {FLAT.map((_, i) => <rect key={i} ref={(e) => { bars.current[i] = e }} x={bx(i)} y={276} width={30} height={0} rx={7} {...sw} style={{ fill: i < m ? CARD : tint(ORANGE, 12 + (i - m) * 6), stroke: i < m ? M : ORANGE, transition: 'fill .3s, stroke .3s' }} />)}
      <path d="M64 276H536" {...sw} stroke={E} />{FLAT.map((_, i) => <path key={i} d={`M${bx(i) + 15} 290v5`} {...sw} stroke={i < m ? LO : M} />)}
      <path ref={curve} {...sw} stroke={E} strokeWidth={1.8} /><path ref={guide} {...sw} stroke={M} strokeDasharray="2 4" />
      <g ref={dot} style={{ pointerEvents: 'none' }}><circle r={6} fill={ORANGE} stroke={CARD} strokeWidth={2.4} /><g transform="translate(0 -30)"><Chip x={0} y={0} icon={ArrowUpRight01Icon} c={ORANGE} s={32} on /></g></g>
      {/* the launch day */}
      <motion.g initial={false} animate={{ x }} transition={snappy} role="slider" tabIndex={0} aria-label="Launch day" aria-valuemin={1} aria-valuemax={8} aria-valuenow={m} className="cursor-ew-resize outline-none [&:focus-visible_rect]:stroke-(--ink)"
        onKeyDown={(e) => { const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d) { e.preventDefault(); move(m + d) } }} onPointerDown={(e) => { drag.current = true; e.currentTarget.setPointerCapture?.(e.pointerId); sfx('lift') }}>
        <rect x={-20} y={44} width={40} height={232} fill="transparent" /><path d="M0 88V276" {...sw} stroke={E} strokeDasharray="3 4" /><g transform="translate(0 66)"><Chip x={0} y={0} icon={Rocket01Icon} s={40} c={ORANGE} on /></g>
        <path d="M-27 62l-4 4 4 4M27 62l4 4-4 4" {...sw} stroke={M} />
      </motion.g>
    </Scene>
  )
}

export const SCENES = [DiscoverScene, DefineScene, DesignScene, ShipScene, GrowScene]
