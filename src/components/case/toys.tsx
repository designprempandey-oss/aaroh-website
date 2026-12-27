import * as React from 'react'
import { AnimatePresence, animate, motion, useInView, useMotionValue } from 'motion/react'
import { HugeiconsIcon } from '@hugeicons/react'
import { ArrowUp02Icon, Tick02Icon } from '@hugeicons/core-free-icons'
import { Btn, Seg } from '@/components/kit'
import { isCalm, useCalm } from '@/lib/calm'
import { sfx, scaleNote } from '@/lib/sfx'
import { cn } from '@/lib/utils'
import { UI } from '@/lib/motion'

/* Three small things to touch, one per case, each showing the idea its page is
   built on. They play once by themselves when they come into view; after that
   they are yours. */

const Frame = ({ children, cap, className, ...rest }: { children: React.ReactNode; cap: string; className?: string } & React.HTMLAttributes<HTMLDivElement>) => (
  <figure>
    <div {...rest} className={cn('relative overflow-hidden rounded-card border border-line', className)}>{children}</div>
    <figcaption className="t-small mt-3 max-w-[62ch] text-muted">{cap}</figcaption>
  </figure>
)

/* ------------------------------------------------------------- the Nodex N */
/* the mark, in the units of its own grid (423 × 416): three blocks, and where each one waits */
const PIECES: { d: string; from: [number, number]; pts: [number, number][] }[] = [
  { d: 'M0 92H91L331.5 233.5V92H423V324.5H331.5L91 186V324.5H0Z', from: [-206, 26], pts: [[0, 92], [91, 92], [331.5, 233.5], [331.5, 92], [423, 92], [423, 324.5], [331.5, 324.5], [91, 186], [91, 324.5], [0, 324.5]] },
  { d: 'M91 0H331.5V92H91Z', from: [262, 12], pts: [[91, 0], [331.5, 0], [331.5, 92], [91, 92]] },
  { d: 'M91 324.5H331.5V416H91Z', from: [274, -20], pts: [[91, 324.5], [331.5, 324.5], [331.5, 416], [91, 416]] },
]
const SNAP = { type: 'spring', visualDuration: 0.42, bounce: 0.18 } as const

export function Build({ cap }: { cap: string }) {
  const calm = useCalm(), root = React.useRef<HTMLDivElement>(null), svg = React.useRef<SVGSVGElement>(null)
  const seen = useInView(root, { once: true, margin: '0px 0px -30% 0px' })
  const [home, setHome] = React.useState([false, false, false]), all = home.every(Boolean)
  const xs = [useMotionValue(PIECES[0].from[0]), useMotionValue(PIECES[1].from[0]), useMotionValue(PIECES[2].from[0])]
  const ys = [useMotionValue(PIECES[0].from[1]), useMotionValue(PIECES[1].from[1]), useMotionValue(PIECES[2].from[1])]
  const timers = React.useRef<number[]>([])
  const send = (i: number, to: [number, number]) => { if (isCalm()) { xs[i].jump(to[0]); ys[i].jump(to[1]) } else { animate(xs[i], to[0], SNAP); animate(ys[i], to[1], SNAP) } }
  const place = (i: number, loud: boolean) => { send(i, [0, 0]); if (loud) sfx('notch', { transpose: scaleNote(i * 2) }); setHome((h) => { const n = h.map((v, k) => (k === i ? true : v)); if (loud && n.every(Boolean)) sfx('fixed', { delay: 140 }); return n }) }
  const together = (loud = true) => { timers.current.forEach(clearTimeout); timers.current = PIECES.map((_, i) => window.setTimeout(() => place(i, loud), isCalm() ? 0 : i * 170)) }
  const apart = () => { timers.current.forEach(clearTimeout); sfx('lift'); PIECES.forEach((p, i) => send(i, p.from)); setHome([false, false, false]) }
  React.useEffect(() => { if (!seen) return; const t = window.setTimeout(() => together(false), calm ? 0 : 900); return () => { clearTimeout(t); timers.current.forEach(clearTimeout) } }, [seen]) // eslint-disable-line react-hooks/exhaustive-deps
  /* the hand: screen pixels become grid units, so a piece stays under the finger at any size */
  const held = React.useRef<{ i: number; x: number; y: number; k: number } | null>(null)
  const down = (i: number) => (e: React.PointerEvent) => { timers.current.forEach(clearTimeout); (e.currentTarget as Element).setPointerCapture(e.pointerId); xs[i].stop(); ys[i].stop(); held.current = { i, x: e.clientX, y: e.clientY, k: 1 / (svg.current!.getScreenCTM()?.a ?? 1) }; sfx('lift', { gain: 0.8 }); setHome((h) => h.map((v, n) => (n === i ? false : v))) }
  const move = (e: React.PointerEvent) => { const h = held.current; if (!h) return; xs[h.i].set(xs[h.i].get() + (e.clientX - h.x) * h.k); ys[h.i].set(ys[h.i].get() + (e.clientY - h.y) * h.k); h.x = e.clientX; h.y = e.clientY }
  const up = () => { const h = held.current; if (!h) return; held.current = null; const x = xs[h.i].get(), y = ys[h.i].get(); if (Math.hypot(x, y) < 80) place(h.i, true); else { sfx('land'); send(h.i, [Math.max(-290, Math.min(290, x)), Math.max(-70, Math.min(70, y))]) } }
  const id = React.useId().replace(/:/g, '')
  return (
    <Frame cap={cap} className="bg-[#0e0e10]">
      <div ref={root} className="relative">
        <svg ref={svg} viewBox="-290 -72 1003 560" className="block w-full touch-pan-y select-none" aria-hidden="true">
          <defs>
            <pattern id={`${id}h`} width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0V9" stroke="#fff" strokeOpacity=".2" strokeWidth="1" /></pattern>
            <linearGradient id={`${id}g`} x1="0" y1="0" x2="423" y2="416" gradientUnits="userSpaceOnUse"><stop stopColor="#004afe" /><stop offset=".55" stopColor="#0186fe" /><stop offset="1" stopColor="#01c7ed" /></linearGradient>
          </defs>
          {/* the grid it is drawn on */}
          <g stroke="#fff" strokeWidth="1" vectorEffect="non-scaling-stroke" className="transition-opacity duration-500" opacity={all ? 0.1 : 0.2}>
            {[0, 91, 331.5, 423].map((x) => <path key={x} d={`M${x} -72V488`} />)}{[0, 92, 324.5, 416].map((y) => <path key={y} d={`M-290 ${y}H713`} />)}
            <path d="M-187.8 -72L713 458" /><path d="M-223 1.2L604.6 488" />
          </g>
          {PIECES.map((p, i) => <path key={i} d={p.d} fill="none" stroke="#fff" strokeOpacity={home[i] ? 0 : 0.4} strokeWidth="1.4" strokeDasharray="5 6" className="transition-[stroke-opacity] duration-200" />)}
          {PIECES.map((p, i) => (
            <motion.g key={i} style={{ x: xs[i], y: ys[i] }} onPointerDown={down(i)} onPointerMove={move} onPointerUp={up} onPointerCancel={up} data-sound="none" className="cursor-grab touch-none active:cursor-grabbing">
              <path d={p.d} fill="#17181c" />
              <path d={p.d} fill={`url(#${id}h)`} />
              <motion.path d={p.d} fill={`url(#${id}g)`} initial={false} animate={{ opacity: all ? 1 : 0 }} transition={{ duration: all ? 0.5 : 0.15, delay: all ? 0.15 + i * 0.06 : 0 }} />
              <path d={p.d} fill="none" stroke="#fff" strokeOpacity={all ? 0 : 0.85} strokeWidth="1.6" className="transition-[stroke-opacity] duration-300" />
              {p.pts.map(([x, y]) => <motion.rect key={`${x}-${y}`} x={x - 5} y={y - 5} width="10" height="10" fill="#fff" initial={false} animate={{ opacity: all ? 0 : 1 }} transition={{ duration: 0.2 }} />)}
            </motion.g>
          ))}
        </svg>
        <div className="absolute inset-x-0 bottom-3 flex justify-center md:bottom-5"><Btn kind="card" data-sound="none" onClick={() => (all ? apart() : together())} className="!border-white/15 !bg-white/10 !text-white backdrop-blur-md hover:!bg-white/16">{all ? 'Take it apart' : 'Put it together'}</Btn></div>
      </div>
    </Frame>
  )
}

/* ------------------------------------------------------ an app from a line */
type Blk = [delay: number, node: React.ReactNode]
const S = { fill: 'rgb(255 255 255 / .05)', stroke: 'rgb(255 255 255 / .42)', strokeWidth: 1.1 }, V = '#a97bfc'
const bar = (x: number, y: number, w: number, o = 0.5, h = 5) => <rect key={`${x}${y}`} x={x} y={y} width={w} height={h} rx={h / 2} fill="#fff" fillOpacity={o} />
const IDEAS: { chip: string; text: string; blocks: Blk[] }[] = [
  {
    chip: 'Habit tracker', text: 'A habit tracker for my running club',
    blocks: [
      [0, <>{bar(18, 44, 64, 0.85, 8)}{bar(18, 58, 40, 0.3)}<circle cx="152" cy="50" r="9" {...S} /></>],
      [1, <><circle cx="90" cy="124" r="40" fill="none" stroke="#fff" strokeOpacity=".16" strokeWidth="7" /><path d="M90 84a40 40 0 1 1-38 27.6" fill="none" stroke={V} strokeWidth="7" strokeLinecap="round" />{bar(74, 119, 32, 0.85, 9)}</>],
      [2, <>{[24, 36, 18, 42, 30, 12, 22].map((h, k) => <rect key={k} x={18 + k * 21.4} y={226 - h} width="15" height={h} rx="4" {...S} {...(k === 3 ? { fill: V, stroke: V } : null)} />)}</>],
      [3, <>{[0, 1, 2].map((k) => <g key={k}><rect x="16" y={244 + k * 35} width="148" height="28" rx="9" {...S} /><circle cx="31" cy={258 + k * 35} r="6" fill={k < 2 ? V : 'none'} stroke={k < 2 ? V : S.stroke} />{bar(46, 255.5 + k * 35, 62 - k * 12)}</g>)}</>],
    ],
  },
  {
    chip: 'Recipe box', text: 'A recipe box my whole family can add to',
    blocks: [
      [0, <><rect x="16" y="42" width="148" height="26" rx="13" {...S} /><circle cx="31" cy="55" r="4.5" fill="none" stroke={S.stroke} strokeWidth="1.4" />{bar(43, 52.5, 54, 0.3)}</>],
      [1, <><rect x="16" y="80" width="148" height="96" rx="14" {...S} /><circle cx="90" cy="118" r="24" fill="none" stroke={V} strokeWidth="1.6" /><circle cx="90" cy="118" r="14" fill={V} fillOpacity=".35" />{bar(28, 158, 74, 0.8, 6)}</>],
      [2, <>{[0, 1, 2, 3].map((k) => <g key={k}><rect x={16 + (k % 2) * 78} y={188 + Math.floor(k / 2) * 74} width="70" height="64" rx="12" {...S} />{bar(26 + (k % 2) * 78, 236 + Math.floor(k / 2) * 74, 40 - k * 4)}<circle cx={51 + (k % 2) * 78} cy={212 + Math.floor(k / 2) * 74} r="10" fill="none" stroke={S.stroke} strokeWidth="1.1" /></g>)}</>],
      [3, <><circle cx="146" cy="326" r="17" fill={V} /><path d="M146 319v14M139 326h14" stroke="#17141f" strokeWidth="2" strokeLinecap="round" /></>],
    ],
  },
  {
    chip: 'Shop bookings', text: 'Bookings for my barber shop, with reminders',
    blocks: [
      [0, <>{bar(18, 46, 78, 0.85, 8)}<path d="M146 46l5 4.5-5 4.5M132 46l-5 4.5 5 4.5" fill="none" stroke={S.stroke} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" /></>],
      [1, <>{Array.from({ length: 28 }, (_, k) => <circle key={k} cx={26 + (k % 7) * 21.4} cy={88 + Math.floor(k / 7) * 24} r={k === 16 ? 10 : 3} fill={k === 16 ? V : '#fff'} fillOpacity={k === 16 ? 1 : 0.32} />)}</>],
      [2, <>{[0, 1, 2, 3, 4, 5].map((k) => <g key={k}><rect x={16 + (k % 3) * 51} y={194 + Math.floor(k / 3) * 36} width="46" height="28" rx="9" {...S} {...(k === 1 ? { stroke: V, fill: 'rgb(169 123 252 / .2)' } : null)} />{bar(27 + (k % 3) * 51, 205.5 + Math.floor(k / 3) * 36, 24, k === 1 ? 0.9 : 0.4)}</g>)}</>],
      [3, <><rect x="16" y="278" width="148" height="28" rx="9" {...S} />{bar(30, 289.5, 70, 0.4)}<rect x="138" y="286" width="18" height="12" rx="6" fill={V} /><circle cx="150" cy="292" r="4" fill="#fff" /></>],
      [4, <><rect x="16" y="318" width="148" height="32" rx="16" fill={V} />{bar(66, 331, 48, 0.95, 6)}</>],
    ],
  },
]
const STEPS = ['Describe it', 'Watch it build', 'Preview it']

export function Prompt({ cap }: { cap: string }) {
  const calm = useCalm(), root = React.useRef<HTMLDivElement>(null), seen = useInView(root, { once: true, margin: '0px 0px -25% 0px' })
  const [run, setRun] = React.useState({ i: 0, n: 0 }), idea = IDEAS[run.i]
  const [chars, setChars] = React.useState(0), [stage, setStage] = React.useState(0)
  /* type the line, then the screens arrive, then it's ready */
  React.useEffect(() => {
    if (!seen) return
    const text = IDEAS[run.i].text
    if (calm) { setChars(text.length); setStage(3); return }
    setChars(0); setStage(0)
    let n = 0, raf = 0, t0 = 0; const timers: number[] = []
    const tick = (t: number) => { t0 ||= t; const k = Math.min(text.length, Math.floor((t - t0) / 26)); if (k !== n) { n = k; setChars(k) } if (k < text.length) raf = requestAnimationFrame(tick); else { timers.push(window.setTimeout(() => setStage(1), 260), window.setTimeout(() => setStage(2), 520), window.setTimeout(() => setStage(3), 520 + IDEAS[run.i].blocks.length * 190 + 260)) } }
    timers.push(window.setTimeout(() => { raf = requestAnimationFrame(tick) }, 260))
    return () => { cancelAnimationFrame(raf); timers.forEach(clearTimeout) }
  }, [run, seen, calm])
  const pick = (i: number) => { sfx('forward'); setRun((r) => ({ i, n: r.n + 1 })) }
  return (
    <Frame cap={cap} className="bg-[#151618] text-white" style={{ colorScheme: 'dark' }}>
      <div ref={root} className="grid items-center gap-x-10 gap-y-8 px-5 pt-7 md:grid-cols-[minmax(0,1fr)_280px] md:px-10 md:pt-10 lg:px-16">
        <div className="md:pb-10">
          <div className="rounded-card border border-white/14 bg-[#1e2023] p-4 md:p-5">
            <p className="min-h-[3.2em] text-[17px] leading-[1.5] tracking-[-0.015em] md:text-[19px]"><span className="sr-only">{idea.text}</span><span aria-hidden="true">{idea.text.slice(0, chars)}<i className={cn('ml-px inline-block h-[1.05em] w-[2px] translate-y-[.18em] bg-[#a97bfc]', stage === 0 && 'motion-safe:animate-pulse')} /></span></p>
            <div className="mt-4 flex items-center justify-between gap-3">
              <div className="flex flex-wrap gap-1.5" role="group" aria-label="Pick an idea">
                {IDEAS.map((q, i) => <button key={q.chip} type="button" data-sound="none" aria-pressed={run.i === i} onClick={() => pick(i)} className={cn('press h-8 rounded-full px-3 text-[13px] font-medium tracking-[-0.01em]', run.i === i ? 'bg-white text-black' : 'bg-white/10 text-white/80 hover:bg-white/16 hover:text-white')}>{q.chip}</button>)}
              </div>
              <button type="button" data-sound="none" aria-label="Build it again" onClick={() => pick(run.i)} className="press grid size-9 shrink-0 place-items-center rounded-full bg-[#7b47fd] text-white hover:bg-[#8d63fb]"><HugeiconsIcon icon={ArrowUp02Icon} size={17} strokeWidth={2} /></button>
            </div>
          </div>
          <ol className="mt-5 flex flex-wrap gap-x-6 gap-y-2">
            {STEPS.map((s, i) => { const done = stage > i; return (
              <li key={s} className={cn('t-small flex items-center gap-2 transition-colors duration-200', done ? 'text-white' : 'text-white/55')}>
                <span className={cn('grid size-[18px] place-items-center rounded-full border transition-colors duration-200', done ? 'border-transparent bg-[#7b47fd] text-white' : 'border-white/30')}><HugeiconsIcon icon={Tick02Icon} size={11} strokeWidth={3} className={cn('transition-[opacity,scale] duration-200', done ? 'scale-100 opacity-100' : 'scale-50 opacity-0')} /></span>{s}
              </li>) })}
          </ol>
        </div>
        <svg viewBox="0 0 180 372" className="mx-auto -mb-10 block w-[220px] self-end md:w-[260px]" aria-hidden="true">
          <rect x="1" y="1" width="178" height="400" rx="30" fill="#101114" stroke="#fff" strokeOpacity=".5" strokeWidth="1.3" /><rect x="66" y="13" width="48" height="13" rx="6.5" fill="#fff" fillOpacity=".12" />
          <AnimatePresence mode="wait" initial={false}>
            {stage >= 2 && (
              <motion.g key={`${run.i}-${run.n}`} exit={{ opacity: 0, transition: { duration: 0.12 } }}>
                {idea.blocks.map(([at, node], k) => <motion.g key={k} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ type: 'spring', visualDuration: 0.4, bounce: 0.2, delay: calm ? 0 : at * 0.19 }}>{node}</motion.g>)}
              </motion.g>
            )}
          </AnimatePresence>
          {stage < 2 && [0, 1, 2, 3].map((k) => <rect key={k} x="16" y={44 + k * 76} width="148" height="62" rx="12" fill="none" stroke="#fff" strokeOpacity=".16" strokeDasharray="3 5" />)}
        </svg>
      </div>
    </Frame>
  )
}

/* ------------------------------------------------------- forty tabs, or one */
/* the same mess every time: a loose grid, nudged by a fixed noise */
const noise = (n: number) => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v) }
const TABS = Array.from({ length: 40 }, (_, i) => {
  const c = i % 8, r = Math.floor(i / 8), x = (c + 0.5) / 8 + (noise(i) - 0.5) * 0.075, y = (r + 0.5) / 5 + (noise(i + 50) - 0.5) * 0.12
  return { x, y, r: (noise(i + 90) - 0.5) * 30, w: 0.4 + noise(i + 130) * 0.45, hue: ['#5869fe', '#7758fc', '#47a8fe', '#c8cbe0', '#c8cbe0'][i % 5], far: Math.hypot(x - 0.5, y - 0.5) }
})
const DONE = [['Brief for the 3pm call', 'Ready'], ['Follow-ups from today', 'In drafts'], ['Tools nobody opens', 'Listed']]

const CARD_H = 288, IN_ROW = 20
export function Tabs({ cap }: { cap: string }) {
  const calm = useCalm(), box = React.useRef<HTMLDivElement>(null), seen = useInView(box, { once: true, margin: '0px 0px -30% 0px' })
  const [tidy, setTidy] = React.useState(false), [size, setSize] = React.useState<[number, number]>([0, 0])
  React.useLayoutEffect(() => { const b = box.current!; const m = () => setSize([b.clientWidth, b.clientHeight]); m(); const ro = new ResizeObserver(m); ro.observe(b); return () => ro.disconnect() }, [])
  React.useEffect(() => { if (!seen) return; const t = setTimeout(() => setTidy(true), calm ? 0 : 1300); return () => clearTimeout(t) }, [seen, calm])
  const [w, h] = size
  /* tidied up, every tab is a small square in the foot of the one card: nothing is lost, it has a place */
  const card = Math.min(420, w - 40), pitch = (card - 44) / IN_ROW, left = (w - card) / 2 + 22, top = h / 2 + 18 + CARD_H / 2 - 56
  const home = (i: number) => ({ x: left + (i % IN_ROW + 0.5) * pitch + 32, y: top + Math.floor(i / IN_ROW) * Math.max(16, pitch) + 6 })
  return (
    <Frame cap={cap} className="canvas" style={{ ['--tone' as string]: '#e4e3fb' }}>
      <div ref={box} className="relative h-[430px] md:h-[470px]">
        <AnimatePresence initial={false}>
          {tidy && w > 0 && (
            <motion.div key="one" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1, transition: { type: 'spring', visualDuration: 0.42, bounce: 0.16, delay: calm ? 0 : 0.12 } }} exit={{ opacity: 0, scale: 0.98, transition: { duration: 0.16, delay: calm ? 0 : 0.08 } }}
              className="absolute left-1/2 top-1/2 mt-[18px] flex flex-col rounded-card border border-line bg-card p-3 shadow-[var(--shadow-lg)]" style={{ width: card, height: CARD_H, translate: '-50% -50%' }}>
              <p className="flex items-center gap-2.5 px-2.5 pb-3 pt-1.5"><i className="size-5 rounded-full bg-[radial-gradient(circle_at_32%_28%,#8ab8ff,#5869fe_45%,#4a2bd6)]" /><span className="t-sub text-[15px]">One place</span></p>
              <ul>{DONE.map(([a, b], i) => <motion.li key={a} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ ...UI, delay: calm ? 0 : 0.55 + i * 0.09 }} className="t-small flex items-center justify-between gap-4 border-t border-line px-2.5 py-3"><span className="flex items-center gap-2.5 text-ink"><HugeiconsIcon icon={Tick02Icon} size={15} strokeWidth={2.2} className="text-[#5869fe]" />{a}</span><span className="shrink-0 text-muted">{b}</span></motion.li>)}</ul>
              <p className="t-micro border-t border-line px-2.5 pt-2.5 text-muted">Forty tabs, already read</p>
            </motion.div>
          )}
        </AnimatePresence>
        {w > 0 && TABS.map((t, i) => (
          <motion.span key={i} aria-hidden="true" initial={false}
            animate={tidy ? { ...home(i), rotate: 0 } : { x: t.x * w, y: 62 + t.y * (h - 92), rotate: t.r }}
            transition={{ type: 'spring', visualDuration: 0.62, bounce: tidy ? 0.12 : 0.22, delay: calm ? 0 : tidy ? (i / 40) * 0.36 : t.far * 0.25 }}
            className="absolute left-0 top-0">
            <span className={cn('absolute -left-[46px] -top-[15px] flex h-[30px] w-[92px] items-center rounded-[8px] border border-line-2 bg-card pl-[30px] pr-2 transition-opacity', tidy ? 'opacity-0 duration-200' : 'opacity-100 delay-100 duration-300')}><i className="h-[5px] rounded-full bg-ink/20" style={{ width: `${t.w * 100}%` }} /></span>
            <i className="absolute -left-[37px] -top-[5px] size-2.5 rounded-[3px]" style={{ background: t.hue }} />
          </motion.span>
        ))}
        <div className="absolute inset-x-0 top-4 z-[2] flex justify-center"><Seg tone="glass" label="The same day" value={tidy ? 'with' : 'without'} onChange={(v) => { sfx(v === 'with' ? 'found' : 'shuffle'); setTidy(v === 'with') }} options={[{ value: 'without', label: 'Without' }, { value: 'with', label: 'With Almanac' }]} /></div>
      </div>
    </Frame>
  )
}
