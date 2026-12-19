import * as React from 'react'
import { motion, useTime, useTransform, type MotionValue } from 'motion/react'
import { Mat, MatteDefs } from '@/components/Mat'

/* The floor under the page: the orange cutting mat, and on it the Aaroh
   mark being made, live, on a ten-second loop:
     construct  → circles, rays, base and cap lines draw in
     trace      → a drafting pen traces the outline; guides and a live
                  X/Y readout follow its tip
     cut        → the mark fills with matte paper and drops its shadow
     measure    → dimension lines, the 69° angle and crop marks snap in
     ship       → a light sweeps across it, then it clears for the next
   Around it the brief moves through its stages, the spec sheet updates and
   the services ticker runs along the bottom ruler. One clock (useTime)
   drives everything, so nothing re-renders while it plays. */

const MARK = 'M146.571 42.782L220.462 239.269H118.303V216.537C118.303 208.679 119.8 200.892 122.714 193.592C129.03 177.769 141.59 165.233 157.446 158.93L168.518 154.535C142.823 142.803 122.212 122.238 110.455 96.5982C98.6982 122.236 78.0945 142.803 52.4008 154.535L63.4723 158.93C79.3289 165.233 91.8883 177.769 98.2043 193.592C101.118 200.892 102.616 208.679 102.616 216.537V239.269H0L73.8911 42.782H146.571Z'
const INK = '#FFE1CF', PAPER = '#F6F1EB', DEEP = '#B83E00'
const D = 10_000 // loop length, ms
/* the mark sits in a 520×300 board: scale .9, top-left at (161, 70) */
const S = 0.9, OX = 161, OY = 70 - 42.782 * S
const BX0 = OX, BX1 = OX + 220.462 * S, BY0 = 70, BY1 = OY + 239.269 * S, CX = (BX0 + BX1) / 2, CY = (BY0 + BY1) / 2
const STAGES = ['Brief', 'Design', 'Build', 'Launch', 'Grow']
const STAGE_AT = [0, 0.12, 0.55, 0.65, 0.8, 1]
const SERVICES = ['Brand identity', 'Websites in Framer', 'Product UI/UX', 'Pitch decks', 'Design systems', 'Launch assets', 'App Store screens']

/** points along the mark's outline, in board units, for the pen to follow */
function useOutline(n = 160) {
  return React.useMemo(() => {
    if (typeof document === 'undefined') return { xs: [0], ys: [0] }
    const p = document.createElementNS('http://www.w3.org/2000/svg', 'path')
    p.setAttribute('d', MARK)
    const len = p.getTotalLength(), xs: number[] = [], ys: number[] = []
    for (let i = 0; i <= n; i++) { const pt = p.getPointAtLength((i / n) * len); xs.push(OX + pt.x * S); ys.push(OY + pt.y * S) }
    return { xs, ys }
  }, [n])
}
const span = (p: MotionValue<number>, a: number, b: number, from = 0, to = 1) => useTransform(p, [a, b], [from, to]) // eslint-disable-line react-hooks/rules-of-hooks

export function MatFloor() {
  const time = useTime()
  const p = useTransform(time, (t) => (t % D) / D)
  const { xs, ys } = useOutline()
  const steps = xs.map((_, i) => 0.12 + (i / (xs.length - 1)) * 0.43)
  /* pen tip: parked at the start, traces, then lifts away */
  const px = useTransform(p, [0, ...steps, 0.62, 1], [xs[0], ...xs, BX1 + 40, xs[0]])
  const py = useTransform(p, [0, ...steps, 0.62, 1], [ys[0], ...ys, BY0 - 20, ys[0]])
  const penOn = useTransform(p, [0.1, 0.13, 0.55, 0.62], [0, 1, 1, 0])
  const readX = useTransform(px, (v) => (v / 10).toFixed(1))
  const readY = useTransform(py, (v) => ((300 - v) / 10).toFixed(1))

  const build = span(p, 0, 0.12)
  const trace = span(p, 0.12, 0.55)
  const fill = span(p, 0.55, 0.65)
  const dimH = span(p, 0.62, 0.7), dimV = span(p, 0.65, 0.73), ang = span(p, 0.68, 0.76)
  const crop = useTransform(p, [0.7, 0.74], [0, 1])
  const sweep = useTransform(p, [0.76, 0.9], [BX0 - 120, BX1 + 40])
  const clear = useTransform(p, [0, 0.02, 0.93, 1], [0, 1, 1, 0])
  const status = useTransform(p, (v): string => (v < 0.12 ? 'Constructing grid' : v < 0.55 ? 'Tracing outline' : v < 0.65 ? 'Cutting matte paper' : v < 0.76 ? 'Measuring' : v < 0.93 ? 'Shipped ✓' : 'Next brief…'))
  const pct = useTransform(p, (v) => `${Math.min(100, Math.round((v / 0.93) * 100))}%`)
  const barW = useTransform(p, [0, 0.93], ['0%', '100%'])
  const len = useTransform(trace, (v) => `${Math.round(v * 1016)} px`)

  const C = (r: number, a: number, b: number) => <motion.circle key={r} cx={CX} cy={CY} r={r} fill="none" stroke={INK} strokeOpacity={0.55} strokeDasharray="3 5" style={{ pathLength: span(p, a, b) }} />

  return (
    <Mat tone="orange" unit={18} arcs="both" className="absolute inset-0">
      <div className="wrap relative mx-auto h-full px-6 md:px-10" style={{ fontFamily: 'var(--font-sans)' }}>
        {/* left: the line, and the brief moving through its stages */}
        <div className="absolute left-6 top-[24%] hidden max-w-[300px] md:left-10 lg:block">
          <p className="text-[clamp(22px,2.1vw,30px)] font-semibold leading-[1.05] tracking-[-0.045em] text-white">Meanwhile, the work <span className="font-serif italic">never stops moving.</span></p>
          <ol className="mt-5 flex flex-col gap-1.5">
            {STAGES.map((s, i) => <Stage key={s} p={p} i={i} label={s} />)}
          </ol>
        </div>

        {/* centre: the drafting board */}
        <svg viewBox="0 0 520 300" className="absolute left-1/2 top-[17%] h-[74%] -translate-x-1/2 overflow-visible" aria-hidden="true">
          <MatteDefs id="floor" />
          <defs>
            <clipPath id="floor-mark"><path d={MARK} transform={`translate(${OX} ${OY}) scale(${S})`} /></clipPath>
            <linearGradient id="floor-sweep" x1="0" x2="1"><stop offset="0" stopColor="#fff" stopOpacity="0" /><stop offset=".5" stopColor="#fff" stopOpacity=".75" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient>
          </defs>
          <motion.g style={{ opacity: clear }}>
            {/* construction */}
            {C(62, 0, 0.06)}{C(108, 0.02, 0.09)}{C(146, 0.04, 0.12)}
            <motion.path d={`M20 ${BY1}H500M20 ${BY0}H500`} stroke={INK} strokeOpacity={0.6} style={{ pathLength: build }} />
            <motion.path d={`M${CX} 6V294`} stroke={INK} strokeOpacity={0.5} strokeDasharray="2 4" style={{ pathLength: build }} />
            {/* the mark's legs, extended to the top: 69.4° each */}
            <motion.path d={`M${BX0 - 10} ${BY1 + 27}L${OX + 73.891 * S + 26} ${BY0 - 70}M${BX1 + 10} ${BY1 + 27}L${OX + 146.571 * S - 26} ${BY0 - 70}`} stroke={INK} strokeOpacity={0.55} strokeDasharray="4 4" style={{ pathLength: span(p, 0.03, 0.12) }} />
            {[[CX, CY], [BX0, BY1], [BX1, BY1], [OX + 73.891 * S, BY0], [OX + 146.571 * S, BY0], [CX, OY + 96.6 * S]].map(([x, y], i) => (
              <motion.g key={i} style={{ opacity: span(p, 0.05 + i * 0.01, 0.07 + i * 0.01) }}><circle cx={x} cy={y} r={2.6} fill="none" stroke={INK} /><path d={`M${x - 6} ${y}h12M${x} ${y - 6}v12`} stroke={INK} strokeOpacity={0.7} /></motion.g>
            ))}
            <motion.text x={CX + 8} y={CY - 66} fontSize={8} fill={INK} style={{ opacity: build }}>R 62</motion.text>
            <motion.text x={CX + 8} y={CY - 112} fontSize={8} fill={INK} style={{ opacity: build }}>R 108</motion.text>

            {/* the cut paper (under the trace line) */}
            <motion.g style={{ opacity: fill }}>
              <path d={MARK} transform={`translate(${OX} ${OY}) scale(${S})`} fill="url(#floor-paper)" filter="url(#floor)" />
              <motion.rect y={BY0 - 10} width={90} height={BY1 - BY0 + 20} fill="url(#floor-sweep)" clipPath="url(#floor-mark)" style={{ x: sweep }} />
            </motion.g>
            {/* the trace */}
            <motion.path d={MARK} transform={`translate(${OX} ${OY}) scale(${S})`} fill="none" stroke={INK} strokeWidth={1.6 / S} strokeLinejoin="round" style={{ pathLength: trace }} />

            {/* measurements */}
            <motion.g style={{ opacity: dimH }}>
              <motion.path d={`M${BX0} ${BY1 + 18}H${BX1}`} stroke={INK} style={{ pathLength: dimH }} />
              <path d={`M${BX0} ${BY1 + 12}v12M${BX1} ${BY1 + 12}v12`} stroke={INK} />
              <rect x={CX - 16} y={BY1 + 12} width={32} height={12} rx={3} fill={DEEP} /><text x={CX} y={BY1 + 21} fontSize={8.5} fill={INK} textAnchor="middle">220</text>
            </motion.g>
            <motion.g style={{ opacity: dimV }}>
              <motion.path d={`M${BX1 + 30} ${BY0}V${BY1}`} stroke={INK} style={{ pathLength: dimV }} />
              <path d={`M${BX1 + 24} ${BY0}h12M${BX1 + 24} ${BY1}h12`} stroke={INK} />
              <rect x={BX1 + 22} y={CY - 6} width={28} height={12} rx={3} fill={DEEP} /><text x={BX1 + 36} y={CY + 3} fontSize={8.5} fill={INK} textAnchor="middle">196</text>
            </motion.g>
            <motion.g style={{ opacity: ang }}>
              <motion.path d={`M${BX0 + 34} ${BY1}A34 34 0 0 0 ${BX0 + 34 * Math.cos(1.211)} ${BY1 - 34 * Math.sin(1.211)}`} fill="none" stroke={INK} strokeWidth={1.4} style={{ pathLength: ang }} />
              <text x={BX0 + 38} y={BY1 - 22} fontSize={8.5} fill={INK}>69.4°</text>
            </motion.g>
            <motion.g style={{ opacity: crop }} stroke={INK} strokeWidth={1.5} fill="none">
              {[[BX0 - 22, BY0 - 22, 1, 1], [BX1 + 22, BY0 - 22, -1, 1], [BX0 - 22, BY1 + 34, 1, -1], [BX1 + 22, BY1 + 34, -1, -1]].map(([x, y, dx, dy], i) => <path key={i} d={`M${x} ${y + dy * 12}V${y}H${x + dx * 12}`} />)}
            </motion.g>
            <motion.text x={BX0 - 22} y={BY0 - 28} fontSize={8} fill={INK} letterSpacing=".1em" style={{ opacity: crop }}>AAROH · MARK 01 · ASCENT</motion.text>
          </motion.g>

          {/* the pen, its guides and the live readout */}
          <motion.g style={{ opacity: penOn }}>
            <motion.line x1={0} x2={520} y1={py} y2={py} stroke={INK} strokeOpacity={0.35} strokeDasharray="2 4" />
            <motion.line y1={0} y2={300} x1={px} x2={px} stroke={INK} strokeOpacity={0.35} strokeDasharray="2 4" />
            <motion.g style={{ x: px, y: py }}>
              <circle r={9} fill="none" stroke="#fff" strokeOpacity={0.5} />
              <circle r={3} fill="#fff" />
              {/* a drafting pen, leaning in */}
              <g transform="rotate(-38)">
                <path d="M0 -4L-3 -14H3Z" fill="#1a1a1a" />
                <rect x={-4} y={-58} width={8} height={44} rx={2} fill="#1a1a1a" />
                <rect x={-4} y={-30} width={8} height={4} fill={PAPER} />
                <rect x={-4.6} y={-62} width={9.2} height={8} rx={2} fill="#FF5600" stroke="#1a1a1a" strokeWidth={0.8} />
              </g>
              <g transform="translate(14 10)">
                <rect width={76} height={30} rx={6} fill="#1a1a1a" fillOpacity={0.88} />
                <text x={8} y={12.5} fontSize={8} fill={INK} fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace">X <motion.tspan>{readX}</motion.tspan></text>
                <text x={8} y={24} fontSize={8} fill={INK} fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace">Y <motion.tspan>{readY}</motion.tspan></text>
              </g>
            </motion.g>
          </motion.g>
        </svg>

        {/* right: the spec sheet, updating as the mark is made */}
        <div className="absolute right-6 top-[24%] hidden w-[220px] rounded-[14px] border border-[#FFE1CF]/50 bg-[#B83E00]/25 p-4 text-[11px] text-[#FFE1CF] backdrop-blur-[2px] md:right-10 lg:block">
          <div className="flex items-center justify-between"><span className="font-semibold tracking-[0.1em]">SPEC · MARK 01</span><motion.span className="tabular-nums">{pct}</motion.span></div>
          <div className="mt-2 h-[3px] overflow-hidden rounded-full bg-[#FFE1CF]/20"><motion.div className="h-full rounded-full bg-white" style={{ width: barW }} /></div>
          <motion.p className="mt-2.5 text-[12.5px] font-medium text-white">{status}</motion.p>
          <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1.5 border-t border-dashed border-[#FFE1CF]/40 pt-3">
            <dt className="opacity-75">Size</dt><dd className="text-right tabular-nums">220 × 196</dd>
            <dt className="opacity-75">Leg angle</dt><dd className="text-right tabular-nums">69.4°</dd>
            <dt className="opacity-75">Outline</dt><dd className="text-right tabular-nums"><motion.span>{len}</motion.span></dd>
            <dt className="opacity-75">Grid</dt><dd className="text-right tabular-nums">18 px</dd>
          </dl>
          <div className="mt-3 flex gap-1.5 border-t border-dashed border-[#FFE1CF]/40 pt-3">
            {[['#FF5600', 'Orange'], [PAPER, 'Paper'], ['#151515', 'Ink']].map(([c, n]) => (
              <span key={n} className="flex flex-1 flex-col gap-1"><i className="h-5 rounded-[5px] ring-1 ring-[#FFE1CF]/50" style={{ background: c }} /><span className="text-[9.5px] opacity-85">{n}</span></span>
            ))}
          </div>
        </div>

        {/* services ticker along the bottom ruler */}
        <div className="absolute inset-x-0 bottom-[7%] overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_12%,#000_88%,transparent)]">
          <div className="flex w-max animate-[floor-marquee_38s_linear_infinite] gap-8 whitespace-nowrap text-[11.5px] font-medium tracking-[0.12em] text-[#FFE1CF]">
            {[0, 1].map((k) => <span key={k} className="flex gap-8" aria-hidden={k === 1}>{SERVICES.map((s) => <span key={s} className="flex items-center gap-8">{s.toUpperCase()}<i className="size-1 rounded-full bg-[#FFE1CF]/70" /></span>)}</span>)}
          </div>
        </div>
      </div>
      <style>{'@keyframes floor-marquee{to{transform:translateX(-50%)}}@media (prefers-reduced-motion: reduce){[class*="floor-marquee"]{animation:none}}'}</style>
    </Mat>
  )
}

function Stage({ p, i, label }: { p: MotionValue<number>; i: number; label: string }) {
  const a = STAGE_AT[i], b = STAGE_AT[i + 1]
  const on = useTransform(p, (v): number => (v >= a && v < b ? 1 : 0))
  const done = useTransform(p, (v): number => (v >= b ? 1 : 0))
  const opacity = useTransform([on, done], ([o, d]: number[]) => (o ? 1 : d ? 0.8 : 0.5))
  const fillW = useTransform(p, [a, b], ['0%', '100%'])
  return (
    <motion.li className="flex items-center gap-3 text-[12.5px] text-white" style={{ opacity }}>
      <span className="w-12">{label}</span>
      <span className="relative h-[3px] w-28 overflow-hidden rounded-full bg-[#FFE1CF]/25"><motion.span className="absolute inset-y-0 left-0 rounded-full bg-white" style={{ width: fillW }} /></span>
      <motion.span className="size-1.5 rounded-full bg-white" style={{ opacity: on }} />
    </motion.li>
  )
}
