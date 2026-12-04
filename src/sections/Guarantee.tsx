import * as React from 'react'
import { motion, animate, useInView, useMotionValue, useTransform, type MotionValue } from 'motion/react'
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

const INK = '#1f1d1a', SOFT = '#6f685d'
const PAPER: React.CSSProperties = { backgroundImage: `url(${asset('images/paper.jpg')})`, backgroundSize: 'cover', backgroundPosition: 'center' }
const N = 6 // the turning page bends in this many strips

/** One strip of the turning page. Strips hang off each other's right
 *  edge, so small extra angles add up to a real curl. */
function Strip({ k, r0, bend, front, back }: { k: number; r0: MotionValue<number>; bend: MotionValue<number>; front: React.ReactNode; back: React.ReactNode }) {
  const rot = useTransform(k === 0 ? r0 : bend, (v) => -v)
  const world = useTransform([r0, bend], ([a, b]: number[]) => a + k * b)
  const shadeF = useTransform(world, (w) => Math.max(0, Math.sin((w * Math.PI) / 180)) * 0.28 + Math.max(0, -Math.cos((w * Math.PI) / 180)) * 0.2)
  const shadeB = useTransform(world, (w) => Math.max(0, Math.cos((w * Math.PI) / 180)) * 0.3)
  const face: React.CSSProperties = { position: 'absolute', inset: 0, overflow: 'hidden', backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden' }
  return (
    <motion.div style={{ position: 'absolute', top: 0, left: k === 0 ? 0 : '100%', width: k === 0 ? `${100 / N}%` : '100%', height: '100%', transformOrigin: '0 50%', rotateY: rot, transformStyle: 'preserve-3d' }}>
      <div style={face}>
        <div style={{ position: 'absolute', top: 0, height: '100%', left: `${-k * 100}%`, width: `${N * 100}%` }}>{front}</div>
        <motion.span style={{ position: 'absolute', inset: 0, background: '#000', opacity: shadeF, pointerEvents: 'none' }} />
      </div>
      <div style={{ ...face, transform: 'rotateY(180deg)' }}>
        <div style={{ position: 'absolute', top: 0, height: '100%', left: `${-(N - 1 - k) * 100}%`, width: `${N * 100}%` }}>{back}</div>
        <motion.span style={{ position: 'absolute', inset: 0, background: '#000', opacity: shadeB, pointerEvents: 'none' }} />
      </div>
      {k < N - 1 && <Strip k={k + 1} r0={r0} bend={bend} front={front} back={back} />}
    </motion.div>
  )
}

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
      <span aria-hidden="true" className="absolute bottom-4 right-5 font-hand text-[14px]" style={{ color: SOFT }}>1 / 2</span>
    </article>
  )
}

/** The back of page one: plain paper with the ink faintly showing through. */
function PageBack({ go, total, starts }: { go: boolean; total: number; starts: number[] }) {
  return (
    <div className="absolute inset-0" style={PAPER}>
      <div className="absolute inset-0 opacity-[.07] blur-[.4px]" style={{ transform: 'scaleX(-1)' }}><Letter go={go} total={total} starts={starts} /></div>
      <div className="absolute inset-0" style={{ ...PAPER, opacity: 0.6 }} />
      <p className="absolute bottom-8 left-8 right-8 font-hand text-[17px] leading-snug" style={{ color: SOFT }}>P.S. No small print hiding anywhere. It’s all on the next page, in plain words.</p>
    </div>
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
              <span className="mt-0.5 block text-[13px] leading-[1.5]" style={{ color: '#4a463f' }}>{g.body}</span>
            </span>
          </li>
        ))}
      </ol>
      <p className="mt-5 font-hand text-[16px]" style={{ color: SOFT }}>No forms. No awkward call. Just tell me.</p>
      <span aria-hidden="true" className="absolute bottom-4 right-5 font-hand text-[14px]" style={{ color: SOFT }}>2 / 2</span>
    </article>
  )
}

export function Guarantee() {
  const ref = React.useRef<HTMLDivElement>(null)
  const page = React.useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, margin: '-20%' })
  const [wide, setWide] = React.useState(false)
  React.useEffect(() => { const m = window.matchMedia('(min-width: 900px)'); const on = () => setWide(m.matches); on(); m.addEventListener('change', on); return () => m.removeEventListener('change', on) }, [])
  const a = useMotionValue(0)              // how far page one has turned, 0..180
  const [turned, setTurned] = React.useState(false)
  const bend = useTransform(a, (v) => Math.sin((v * Math.PI) / 180) * 9)
  const r0 = useTransform([a, bend], ([v, b]: number[]) => Math.max(0, v - (N - 1) * b * 0.9))
  const shift = useTransform(a, (v) => (wide ? `${-50 * (1 - v / 180)}%` : '0%'))
  const cast = useTransform(a, (v) => Math.sin((v * Math.PI) / 180) * 0.45)
  const starts: number[] = []
  const total = PARAS.reduce((acc, p) => { starts.push(acc); return acc + p.reduce((x, y) => x + wordsOf(y), 0) }, 0)

  const settle = (to: boolean, v = 0) => { setTurned(to); sfx('paper'); animate(a, to ? 180 : 0, { type: 'spring', stiffness: 60, damping: 14, velocity: v }) }
  const drag = React.useRef<{ x: number; a: number; moved: boolean; t: number; lx: number } | null>(null)
  const down = (e: React.PointerEvent) => { drag.current = { x: e.clientX, a: a.get(), moved: false, t: performance.now(), lx: e.clientX }; (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId) }
  const move = (e: React.PointerEvent) => {
    const d = drag.current; if (!d) return
    const dx = e.clientX - d.x
    if (Math.abs(dx) > 4) d.moved = true
    const w = page.current?.offsetWidth || 460
    a.set(Math.max(0, Math.min(180, d.a - (dx / w) * 160)))
    d.lx = e.clientX; d.t = performance.now()
  }
  const up = () => {
    const d = drag.current; drag.current = null; if (!d) return
    if (!d.moved) return settle(!turned)
    settle(a.get() > 90)
  }
  const peel = (on: boolean) => { if (!drag.current && !turned) animate(a, on ? 12 : 0, { type: 'spring', stiffness: 160, damping: 18 }) }

  return (
    <Rail id="guarantee" inner="px-5 py-16 md:px-10 md:py-20">
      <SectionHead label={guarantee.eyebrow} icon={<HugeiconsIcon icon={CheckmarkBadge01Icon} size={16} />} title={['You shouldn’t carry the risk.', 'So we do.']} />

      <motion.div ref={ref} initial={{ y: 40, opacity: 0 }} animate={inView ? { y: 0, opacity: 1 } : {}} transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
        className="relative mx-auto mt-10" style={{ width: wide ? 'min(940px, 100%)' : 'min(460px, 100%)', perspective: 2200 }}>
        <motion.div className="relative ml-auto" style={{ width: wide ? '50%' : '100%', x: shift, transformStyle: 'preserve-3d' }}>
          <div ref={page} className="relative aspect-[1/1.85] w-full min-[420px]:aspect-[1/1.6] min-[900px]:aspect-[1/1.32]">
            {/* page two, under page one */}
            <div className="absolute inset-0 rounded-[2px] shadow-[0_18px_40px_-20px_rgba(0,0,0,.4),0_1px_3px_rgba(0,0,0,.08)]" style={{ transform: 'rotate(.8deg) translate(4px, 5px)' }} onClick={() => turned && settle(false)}>
              <FinePrint />
              <motion.span aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ opacity: cast, background: 'linear-gradient(90deg, rgba(0,0,0,.55), rgba(0,0,0,0) 45%)' }} />
            </div>
            {/* page one turns over around its left edge */}
            <motion.div role="button" tabIndex={0} aria-label={turned ? 'Turn the page back' : 'Turn the page'} aria-pressed={turned} data-nosfx
              onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onPointerEnter={() => peel(true)} onPointerLeave={() => peel(false)}
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); settle(!turned) } }}
              className="absolute inset-0 cursor-grab touch-pan-y select-none active:cursor-grabbing" style={{ transformStyle: 'preserve-3d' }}>
              <Strip k={0} r0={r0} bend={bend} front={<Letter go={inView} total={total} starts={starts} />} back={<PageBack go={inView} total={total} starts={starts} />} />
            </motion.div>
          </div>
        </motion.div>
      </motion.div>
    </Rail>
  )
}
