import * as React from 'react'
import { motion, animate, useInView, useMotionValue, useTransform, useMotionTemplate } from 'motion/react'
import { HugeiconsIcon } from '@hugeicons/react'
import { CheckmarkBadge01Icon } from '@hugeicons/core-free-icons'
import { guarantee } from '@/content'
import { Rail, SectionHead, Logo, asset } from '@/components/primitives'
import { sfx } from '@/lib/sfx'

/* The letter, on a sheet of real paper (rendered in Blender: fibre grain
   and the two folds of a posted letter). Turn it over like paper: drag it
   sideways or tap it, and the back has the fine print. */
type Part = string | { hl: string }
const PARAS: Part[][] = [
  ['Dear founder,'],
  ['Hiring a designer shouldn’t feel like a gamble, so here’s my promise, in writing.'],
  ['On Sarathi, if week one isn’t right, you get ', { hl: 'every dollar back.' }, ' On a sprint, if the direction still isn’t right after round two, we stop and ', { hl: 'you never pay the rest.' }],
  ['Every file is yours from day one.'],
]
const STEP = 0.04
const wordsOf = (p: Part) => (typeof p === 'string' ? p : p.hl).split(/\s+/).filter(Boolean).length

function Words({ parts, start, go }: { parts: Part[]; start: number; go: boolean }) {
  let n = start
  return (
    <>
      {parts.map((part, k) => {
        const hl = typeof part !== 'string'
        const bits = (hl ? part.hl : part).split(/(\s+)/)
        return (
          <span key={k} className={hl ? 'relative' : undefined}>
            {bits.map((w, j) => {
              if (!w.trim()) return w
              const d = n++ * STEP
              return <motion.span key={j} className="inline-block" initial={{ opacity: 0, filter: 'blur(3px)' }} animate={go ? { opacity: 1, filter: 'blur(0px)' } : {}} transition={{ duration: 0.45, delay: 0.4 + d }}>{w}</motion.span>
            })}
            {hl && (
              <svg aria-hidden="true" viewBox="0 0 200 12" preserveAspectRatio="none" className="pointer-events-none absolute -bottom-0.5 left-0 h-[0.35em] w-full overflow-visible">
                <motion.path d="M2 8C40 3 90 2 130 5S185 9 198 4" fill="none" stroke="var(--orange)" strokeWidth="2.4" strokeLinecap="round" vectorEffect="non-scaling-stroke" initial={{ pathLength: 0 }} animate={go ? { pathLength: 1 } : {}} transition={{ duration: 0.6, delay: 0.5 + n * STEP, ease: 'easeInOut' }} />
              </svg>
            )}
          </span>
        )
      })}
    </>
  )
}

const INK = '#171717', SOFT = '#6b6b6b'
/* white paper: the scanned grain is kept, its beige is dropped (luminosity blend onto white) */
const PAPER: React.CSSProperties = { backgroundColor: '#ffffff', backgroundImage: `linear-gradient(rgb(255 255 255 / .62), rgb(255 255 255 / .62)), url(${asset('images/paper.jpg')})`, backgroundBlendMode: 'normal, luminosity', backgroundSize: 'cover', backgroundPosition: 'center' }
function Letter({ go, total, starts }: { go: boolean; total: number; starts: number[] }) {
  return (
    <article className="absolute inset-0 px-6 pb-7 pt-7 md:px-9 md:pt-9" style={{ ...PAPER, color: INK }}>
      <div className="flex items-start justify-between">
        <Logo markOnly className="h-6 w-auto" />
        <span className="font-hand text-[15px]" style={{ color: SOFT }}>{new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
      </div>
      <div className="mt-5 flex flex-col gap-2.5 font-hand text-[clamp(15px,1.4vw,17.5px)] leading-[1.5]">
        {PARAS.map((p, i) => <p key={i}><Words parts={p} start={starts[i]} go={go} /></p>)}
      </div>
      <div className="mt-4">
        <p className="font-hand text-[17px]">With care,</p>
        <svg viewBox="0 0 220 70" className="w-[130px]" aria-label="Prem's signature" role="img">
          <motion.path d="M8 48c10-26 20-38 26-30s-10 34-4 34 18-30 26-30-6 26 2 26 14-22 22-22-4 22 6 22 12-18 20-18 4 16 14 16 14-12 22-12 8 10 18 8M26 30c20-4 50-8 90-8"
            fill="none" stroke={INK} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
            initial={{ pathLength: 0 }} animate={go ? { pathLength: 1 } : {}} transition={{ duration: 1.5, ease: 'easeInOut', delay: 0.7 + total * STEP }} />
        </svg>
        <p className="font-hand text-[15px]" style={{ color: SOFT }}>Prem, founder of Aaroh</p>
      </div>
      <span aria-hidden="true" className="absolute bottom-4 left-6 font-hand text-[14px] md:left-9" style={{ color: SOFT }}>1 / 2</span>
    </article>
  )
}

function FinePrint() {
  return (
    <article className="absolute inset-0 px-6 pb-7 pt-7 md:px-9 md:pt-9" style={{ ...PAPER, color: INK }}>
      <p className="font-hand text-[21px]">The fine print, in plain words</p>
      <ol className="mt-4 flex flex-col gap-3.5">
        {guarantee.items.map((g, i) => (
          <li key={g.title} className="flex gap-3">
            <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full border font-hand text-[13px]" style={{ borderColor: SOFT, color: SOFT }}>{i + 1}</span>
            <span>
              <span className="block text-[10.5px] font-semibold uppercase tracking-[1.4px]" style={{ color: SOFT }}>{g.who}</span>
              <span className="block font-hand text-[18px] leading-snug">{g.title}</span>
              <span className="mt-0.5 block text-[13px] leading-[1.5]" style={{ color: '#4a4a4a' }}>{g.body}</span>
            </span>
          </li>
        ))}
      </ol>
      <p className="mt-5 font-hand text-[16px]" style={{ color: SOFT }}>No forms. No awkward call. Just tell me.</p>
      <span aria-hidden="true" className="absolute bottom-4 left-6 font-hand text-[14px] md:left-9" style={{ color: SOFT }}>2 / 2</span>
    </article>
  )
}

/* A sheet in the stack. The front one can be peeled from its bottom-right
   corner: the corner curls up over the sheet (the fold line moves in as
   you drag) and shows the sheet underneath through the gap. */
type Pose = { x: number; y: number; r: number; s: number }
const FRONT: Pose = { x: 0, y: 0, r: -0.8, s: 1 }
const BACK: Pose = { x: 16, y: 14, r: 2.2, s: 0.975 }

function Sheet({ front, peel, size, children, pose }: { front: boolean; peel: ReturnType<typeof useMotionValue<number>>; size: { w: number; h: number }; children: React.ReactNode; pose: { x: ReturnType<typeof useMotionValue<number>>; y: ReturnType<typeof useMotionValue<number>>; r: ReturnType<typeof useMotionValue<number>>; s: ReturnType<typeof useMotionValue<number>> } }) {
  const p = useTransform(peel, (v) => (front ? v : 0))
  const clip = useMotionTemplate`polygon(0 0, 100% 0, 100% calc(100% - ${p}px), calc(100% - ${p}px) 100%, 0 100%)`
  const { w: W, h: H } = size
  const flap = useTransform(p, (v) => {
    if (v < 1) return ''
    const ax = W, ay = H - v, bx = W - v, by = H, tx = W - v * 1.02, ty = H - v * 1.02
    return `M${ax} ${ay} Q ${W - v * 0.42} ${H - v * 0.86} ${tx} ${ty} Q ${W - v * 0.86} ${H - v * 0.42} ${bx} ${by} Z`
  })
  const shadow = useTransform(p, (v) => {
    if (v < 1) return ''
    const o = v * 0.12
    return `M${W} ${H - v} Q ${W - v * 0.42 - o} ${H - v * 0.86 + o} ${W - v * 1.02 - o} ${H - v * 1.02 + o * 1.4} Q ${W - v * 0.86 - o} ${H - v * 0.42 + o} ${W - v} ${H} Z`
  })
  const fx1 = useTransform(p, (v) => W - v / 2), fy1 = useTransform(p, (v) => H - v / 2)
  const fx2 = useTransform(p, (v) => W - v), fy2 = useTransform(p, (v) => H - v)
  return (
    <motion.div className="absolute inset-0" style={{ x: pose.x, y: pose.y, rotate: pose.r, scale: pose.s, zIndex: front ? 2 : 1 }}>
      <motion.div className="absolute inset-0 rounded-[3px] shadow-[0_24px_50px_-24px_rgba(0,0,0,.45),0_2px_4px_rgba(0,0,0,.06)]" style={{ clipPath: clip, WebkitClipPath: clip }}>
        {children}
        {/* the sheet darkens a touch near the fold */}
        <motion.span aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ background: useMotionTemplate`linear-gradient(135deg, transparent calc(100% - ${p}px * 1.9), rgb(0 0 0 / .14) calc(100% - ${p}px * 0.72), transparent calc(100% - ${p}px * 0.7))` }} />
      </motion.div>
      {front && W > 0 && (
        <svg aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-visible" width={W} height={H}>
          <defs>
            <motion.linearGradient id="curl" gradientUnits="userSpaceOnUse" x1={fx1} y1={fy1} x2={fx2} y2={fy2}>
              <stop offset="0" stopColor="#cfcfcf" />
              <stop offset=".35" stopColor="#f5f5f5" />
              <stop offset=".7" stopColor="#ffffff" />
              <stop offset="1" stopColor="#e4e4e4" />
            </motion.linearGradient>
            <filter id="curl-blur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6" /></filter>
          </defs>
          <motion.path d={shadow} fill="rgb(0 0 0 / .32)" filter="url(#curl-blur)" />
          <motion.path d={flap} fill="url(#curl)" stroke="rgb(0 0 0 / .06)" strokeWidth={0.6} />
        </svg>
      )}
    </motion.div>
  )
}

export function Guarantee() {
  const ref = React.useRef<HTMLDivElement>(null)
  const box = React.useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, margin: '-20%' })
  const [size, setSize] = React.useState({ w: 0, h: 0 })
  React.useLayoutEffect(() => { const el = box.current!; const ro = new ResizeObserver(() => setSize({ w: el.clientWidth, h: el.clientHeight })); ro.observe(el); return () => ro.disconnect() }, [])
  const [top, setTop] = React.useState(0) // which sheet is on top: 0 letter, 1 fine print
  const peel = useMotionValue(0)
  const poses = [
    { x: useMotionValue(FRONT.x), y: useMotionValue(FRONT.y), r: useMotionValue(FRONT.r), s: useMotionValue(FRONT.s) },
    { x: useMotionValue(BACK.x), y: useMotionValue(BACK.y), r: useMotionValue(BACK.r), s: useMotionValue(BACK.s) },
  ]
  const busy = React.useRef(false)
  const starts: number[] = []
  const total = PARAS.reduce((acc, p) => { starts.push(acc); return acc + p.reduce((x, y) => x + wordsOf(y), 0) }, 0)
  const REST = 34
  const maxPeel = () => Math.min(size.w, size.h) * 0.92

  const to = (pose: (typeof poses)[number], p: Pose, o: object = {}) => Promise.all([animate(pose.x, p.x, o), animate(pose.y, p.y, o), animate(pose.r, p.r, o), animate(pose.s, p.s, o)])
  const swap = async () => {
    if (busy.current) return
    busy.current = true; sfx('paper')
    const a = poses[top], b = poses[1 - top]
    await animate(peel, maxPeel(), { duration: 0.28, ease: [0.4, 0, 0.6, 1] })
    /* the peeled sheet lifts off to the side… */
    await to(a, { x: size.w * 0.62, y: -36, r: 9, s: 1.02 }, { duration: 0.34, ease: [0.3, 0, 0.3, 1] })
    peel.set(0); setTop(1 - top)
    /* …and slides in behind, while the other comes forward */
    to(b, FRONT, { type: 'spring', stiffness: 220, damping: 24 })
    await to(a, BACK, { type: 'spring', stiffness: 160, damping: 20 })
    busy.current = false
  }
  const drag = React.useRef<{ x: number; y: number; moved: boolean } | null>(null)
  const down = (e: React.PointerEvent) => { if (busy.current) return; drag.current = { x: e.clientX, y: e.clientY, moved: false }; (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId) }
  const move = (e: React.PointerEvent) => {
    const d = drag.current; if (!d) return
    const pull = (d.x - e.clientX + d.y - e.clientY) * 0.75
    if (Math.abs(pull) > 6) d.moved = true
    peel.set(Math.max(REST, Math.min(maxPeel(), REST + pull)))
  }
  const up = () => {
    const d = drag.current; drag.current = null; if (!d) return
    if (!d.moved || peel.get() > maxPeel() * 0.4) return void swap()
    animate(peel, REST, { type: 'spring', stiffness: 260, damping: 18 })
  }
  const hover = (on: boolean) => { if (!drag.current && !busy.current) animate(peel, on ? REST : 0, { type: 'spring', stiffness: 260, damping: 18 }) }

  const sheets = [<Letter key="l" go={inView} total={total} starts={starts} />, <FinePrint key="f" />]
  return (
    <Rail id="guarantee" inner="px-5 py-16 md:px-10 md:py-20">
      <SectionHead label={guarantee.eyebrow} icon={<HugeiconsIcon icon={CheckmarkBadge01Icon} size={16} />} title={['You shouldn’t carry the risk.', 'So we do.']} />
      <motion.div ref={ref} initial={{ y: 40, opacity: 0 }} animate={inView ? { y: 0, opacity: 1 } : {}} transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }} className="relative mx-auto mt-10 w-full max-w-[540px]">
        <div ref={box} role="button" tabIndex={0} aria-label={top === 0 ? 'Peel the letter to read the fine print' : 'Peel the fine print to read the letter'} data-nosfx
          onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onPointerEnter={() => hover(true)} onPointerLeave={() => hover(false)}
          onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); swap() } }}
          className="relative aspect-[1/1.7] w-full cursor-grab touch-pan-y select-none active:cursor-grabbing min-[420px]:aspect-[1/1.45] sm:aspect-[1/1.15]">
          {[0, 1].map((k) => <Sheet key={k} front={top === k} peel={peel} size={size} pose={poses[k]}>{sheets[k]}</Sheet>)}
        </div>
      </motion.div>
    </Rail>
  )
}
