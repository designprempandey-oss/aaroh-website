import * as React from 'react'
import { motion, AnimatePresence, useInView, useScroll, useTransform, type MotionValue } from 'motion/react'
import { HugeiconsIcon } from '@hugeicons/react'
import { WorkflowSquare03Icon } from '@hugeicons/core-free-icons'
import { process } from '@/content'
import { Rail, SectionHead, Reveal, RevealItem } from '@/components/primitives'
import { SCENES } from '@/components/processScenes'
import { cn } from '@/lib/utils'

const DUR = 6
type Step = (typeof process.steps)[number]
const LAYOUTS = [['steps', 'Steps'], ['bento', 'Bento'], ['stack', 'Stack']] as const
type Layout = (typeof LAYOUTS)[number][0]
const TONES = ['var(--blue)', 'var(--violet)', 'var(--orange)', 'var(--green)', 'var(--red)']
const plate = { ['--hairline-plate' as string]: 'var(--card)' } as React.CSSProperties

const Panel = ({ i, className }: { i: number; className?: string }) => {
  const Scene = SCENES[i]
  return <div className={cn('relative aspect-[600/360] overflow-hidden rounded-[18px] border border-line bg-paper-2 p-2', className)} style={plate}><Scene /></div>
}
const Get = ({ s }: { s: Step }) => <span className="inline-flex items-center gap-1.5 rounded-full bg-paper-2 px-2.5 py-0.5 text-[12.5px] text-ink-2">You get: {s.get}</span>
const Num = ({ i }: { i: number }) => <span className="grid size-7 shrink-0 place-items-center rounded-full text-[12px] font-semibold tabular-nums text-white" style={{ background: TONES[i] }}>{i + 1}</span>

/* ---------- 1. Steps: a list beside one live scene, playing through ---------- */
function Steps() {
  const [k, setK] = React.useState(0)
  const [paused, setPaused] = React.useState(false)
  const ref = React.useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { margin: '-20%' })
  React.useEffect(() => {
    if (paused || !inView) return
    const t = setTimeout(() => setK((v) => (v + 1) % process.steps.length), DUR * 1000)
    return () => clearTimeout(t)
  }, [k, paused, inView])
  const Scene = SCENES[k]
  return (
    <div ref={ref} className="grid gap-3 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]" onPointerEnter={() => setPaused(true)} onPointerLeave={() => setPaused(false)}>
      <ol className="flex flex-col gap-1.5">
        {process.steps.map((s, i) => {
          const on = i === k
          return (
            <li key={s.n}>
              <button type="button" onClick={() => setK(i)} aria-current={on ? 'step' : undefined}
                className={cn('relative w-full overflow-hidden rounded-[16px] border px-4 py-3 text-left transition-colors duration-300', on ? 'border-line bg-card shadow-[var(--shadow)]' : 'border-transparent hover:bg-card/60')}>
                <span className="flex items-center gap-3">
                  <span className={cn('grid size-6 shrink-0 place-items-center rounded-full text-[11.5px] font-semibold tabular-nums transition-colors', on ? 'bg-ink text-paper' : 'bg-paper-2 text-muted')}>{i + 1}</span>
                  <span className={cn('text-[15px] font-semibold tracking-[-0.015em] transition-colors', on ? 'text-ink' : 'text-muted')}>{s.name}</span>
                  <span className="truncate text-[14px] text-muted">· {s.title}</span>
                </span>
                <AnimatePresence initial={false}>
                  {on && (
                    <motion.span initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ type: 'spring', duration: 0.5, bounce: 0 }} className="block overflow-hidden">
                      <span className="block pl-9 pt-2 text-[14px] leading-[1.55] text-muted">{s.body}</span>
                      <span className="ml-9 mt-2 inline-flex"><Get s={s} /></span>
                    </motion.span>
                  )}
                </AnimatePresence>
                {on && <motion.span key={`${k}-${paused}`} aria-hidden="true" className="absolute bottom-0 left-0 h-[2px] bg-ink/70" initial={{ width: '0%' }} animate={{ width: paused ? '0%' : '100%' }} transition={{ duration: paused ? 0.2 : DUR, ease: 'linear' }} />}
              </button>
            </li>
          )
        })}
        <p className="mt-2 px-4 text-[13.5px] text-muted">{process.time}</p>
      </ol>
      <div className="relative aspect-[600/360] overflow-hidden rounded-[22px] border border-line bg-paper-2" style={plate}>
        <AnimatePresence mode="wait">
          <motion.div key={k} className="absolute inset-0 p-2 md:p-3" initial={{ opacity: 0, filter: 'blur(8px)', scale: 0.985 }} animate={{ opacity: 1, filter: 'blur(0px)', scale: 1 }} exit={{ opacity: 0, filter: 'blur(8px)', scale: 1.01 }} transition={{ duration: 0.45 }}>
            <Scene />
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  )
}

/* ---------- 2. Bento: every step at once, the first one biggest ---------- */
function Bento() {
  const span = ['md:col-span-4', 'md:col-span-2', 'md:col-span-2', 'md:col-span-2', 'md:col-span-2']
  return (
    <Reveal className="grid gap-3 md:grid-cols-6" stagger={0.07}>
      {process.steps.map((s, i) => (
        <RevealItem key={s.n} className={cn('group flex flex-col rounded-[22px] border border-line bg-card p-3 transition-shadow duration-300 hover:shadow-[var(--shadow-lg)]', span[i])}>
          <Panel i={i} className="transition-transform duration-500 group-hover:scale-[1.01]" />
          <div className="flex flex-1 flex-col px-2 pb-2 pt-4">
            <div className="flex items-center gap-2.5"><Num i={i} /><span className="text-[17px] font-semibold tracking-[-0.02em]">{s.name}</span><span className="text-[14px] text-muted">· {s.title}</span></div>
            <p className="mt-2 text-[14px] leading-[1.55] text-muted">{s.body}</p>
            <div className="mt-auto pt-3"><Get s={s} /></div>
          </div>
        </RevealItem>
      ))}
      <RevealItem className="flex items-center rounded-[22px] border border-dashed border-line-2 px-6 py-5 text-[14.5px] text-muted md:col-span-6">{process.time}</RevealItem>
    </Reveal>
  )
}

/* ---------- 3. Stack: each step pins and the next slides over it ---------- */
function StackCard({ s, i, n, progress }: { s: Step; i: number; n: number; progress: MotionValue<number> }) {
  const start = i / n
  const scale = useTransform(progress, [start, 1], [1, 1 - (n - i - 1) * 0.04])
  const dim = useTransform(progress, [start, Math.min(1, start + 1 / n)], [0, i === n - 1 ? 0 : 0.08])
  return (
    <div className="sticky top-[110px] flex h-[min(76vh,540px)] items-start justify-center" style={{ paddingTop: i * 18 }}>
      <motion.article style={{ scale, transformOrigin: '50% 0' }} className="relative grid w-full overflow-hidden rounded-[26px] border border-line bg-card shadow-[var(--shadow-lg)] md:grid-cols-[1fr_1.25fr]">
        <div className="flex flex-col p-7 md:p-9">
          <div className="flex items-center justify-between"><Num i={i} /><span className="text-[13px] tabular-nums text-muted">0{i + 1} / 0{n}</span></div>
          <p className="mt-6 text-[13px] font-medium uppercase tracking-[1.6px]" style={{ color: TONES[i] }}>{s.name}</p>
          <h3 className="mt-2 text-[clamp(24px,2.6vw,34px)] font-semibold leading-[1.1] tracking-[-0.04em]">{s.title}</h3>
          <p className="mt-3 text-[15.5px] leading-[1.6] text-muted">{s.body}</p>
          <div className="mt-auto pt-6"><Get s={s} /></div>
        </div>
        <div className="p-3 md:p-4"><Panel i={i} className="h-full" /></div>
        <motion.span aria-hidden="true" className="pointer-events-none absolute inset-0 bg-black" style={{ opacity: dim }} />
      </motion.article>
    </div>
  )
}
function Stack() {
  const ref = React.useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 110px', 'end end'] })
  const n = process.steps.length
  return (
    <div ref={ref} className="relative" style={{ height: `${n * 62}vh` }}>
      {process.steps.map((s, i) => <StackCard key={s.n} s={s} i={i} n={n} progress={scrollYProgress} />)}
    </div>
  )
}

export function Process() {
  const [layout, setLayout] = React.useState<Layout>(() => {
    try { return (localStorage.getItem('aaroh-process') as Layout) || 'steps' } catch { return 'steps' }
  })
  const pick = (l: Layout) => { setLayout(l); try { localStorage.setItem('aaroh-process', l) } catch { /* ignore */ } }
  return (
    <Rail id="process" inner="px-5 py-16 md:px-10 md:py-24">
      <SectionHead label={process.eyebrow} icon={<HugeiconsIcon icon={WorkflowSquare03Icon} size={16} />} title={process.title} sub={process.sub} />
      {/* layout switcher, to compare the three versions */}
      <div className="mt-8 flex justify-center">
        <div role="tablist" aria-label="Process layout" className="flex gap-1 rounded-full border border-line bg-card p-1">
          {LAYOUTS.map(([id, label]) => (
            <button key={id} role="tab" aria-selected={layout === id} onClick={() => pick(id)} className={cn('relative h-8 rounded-full px-4 text-[13.5px] font-medium transition-colors', layout === id ? 'text-paper' : 'text-muted hover:text-ink')}>
              {layout === id && <motion.span layoutId="process-pill" transition={{ type: 'spring', duration: 0.45, bounce: 0.15 }} className="absolute inset-0 rounded-full bg-ink" />}
              <span className="relative">{label}</span>
            </button>
          ))}
        </div>
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={layout} className="mt-10" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.35 }}>
          {layout === 'steps' ? <Steps /> : layout === 'bento' ? <Bento /> : <Stack />}
        </motion.div>
      </AnimatePresence>
    </Rail>
  )
}
