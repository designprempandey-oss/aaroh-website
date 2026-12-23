import * as React from 'react'
import { motion, AnimatePresence, useInView, useMotionValue, useTransform } from 'motion/react'
import { HugeiconsIcon } from '@hugeicons/react'
import { WorkflowSquare03Icon } from '@hugeicons/core-free-icons'
import { process } from '@/content'
import { Rail, SectionHead } from '@/components/primitives'
import { SCENES } from '@/components/processScenes'
import { cn } from '@/lib/utils'
import { PRESS, UI, FOLD, EASE_UI } from '@/lib/motion'

const DUR = 6
type Step = (typeof process.steps)[number]
const plate = { ['--hairline-plate' as string]: 'var(--card)' } as React.CSSProperties

const Get = ({ s }: { s: Step }) => <span className="inline-flex items-center gap-1.5 rounded-full bg-fill-h px-2.5 py-0.5 text-[12.5px] font-medium tracking-[-0.01em] text-ink-2">You get: {s.get}</span>

/* a list beside one live scene, playing through. The highlight slides from step
   to step (a DialKit segmented pill); the progress line pauses where it is while
   you hover and carries on from there, instead of starting over. */
function Steps() {
  const [k, setK] = React.useState(0)
  const [paused, setPaused] = React.useState(false)
  const ref = React.useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { margin: '-20%' })
  const progress = useMotionValue(0)
  const width = useTransform(progress, (v) => `${v * 100}%`)
  const go = (i: number) => { progress.set(0); setK(i) }
  React.useEffect(() => {
    if (paused || !inView) return
    let raf = 0, last = performance.now()
    const tick = (t: number) => {
      const next = progress.get() + (t - last) / (DUR * 1000); last = t
      if (next >= 1) { progress.set(0); setK((v) => (v + 1) % process.steps.length); return }
      progress.set(next); raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [k, paused, inView, progress])
  const Scene = SCENES[k]
  return (
    <div ref={ref} className="grid gap-3 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]" onPointerEnter={(e) => e.pointerType === 'mouse' && setPaused(true)} onPointerLeave={() => setPaused(false)}>
      <ol className="flex flex-col gap-1">
        {process.steps.map((s, i) => {
          const on = i === k
          return (
            <li key={s.n}>
              <motion.button type="button" onClick={() => go(i)} aria-current={on ? 'step' : undefined} whileTap={{ scale: 0.985 }} transition={PRESS}
                className="group/s relative w-full rounded-[16px] px-4 py-3 text-left">
                {on
                  ? <motion.span layoutId="process-pill" transition={UI} aria-hidden="true" className="absolute inset-0 overflow-hidden rounded-[16px] border border-line bg-card shadow-[var(--shadow)]">
                      <span className="absolute inset-x-4 bottom-[5px] h-[2px] overflow-hidden rounded-full bg-fill-h"><motion.span className="absolute inset-y-0 left-0 rounded-full bg-orange/80" style={{ width }} /></span>
                    </motion.span>
                  : <span aria-hidden="true" className="absolute inset-0 rounded-[16px] bg-fill opacity-0 transition-opacity duration-150 ease-[var(--ease-ui)] group-hover/s:opacity-100" />}
                <span className="relative flex items-center gap-3">
                  <span className={cn('grid size-6 shrink-0 place-items-center rounded-full text-[11.5px] font-semibold tabular-nums transition-colors duration-150', on ? 'bg-ink text-paper' : 'bg-fill-h text-muted group-hover/s:text-ink')}>{i + 1}</span>
                  <span className={cn('text-[15px] font-semibold tracking-[-0.015em] transition-colors duration-150', on ? 'text-ink' : 'text-muted group-hover/s:text-ink')}>{s.name}</span>
                  <span className="truncate text-[14px] text-muted">· {s.title}</span>
                </span>
                <AnimatePresence initial={false}>
                  {on && (
                    <motion.span initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={FOLD} className="relative block overflow-hidden">
                      <span className="block pl-9 pt-2 text-[14px] leading-[1.55] text-muted">{s.body}</span>
                      <span className="ml-9 mt-2 inline-flex"><Get s={s} /></span>
                    </motion.span>
                  )}
                </AnimatePresence>
              </motion.button>
            </li>
          )
        })}
        <p className="mt-2 px-4 text-[13.5px] text-muted">{process.time}</p>
      </ol>
      <div className="relative aspect-[600/360] overflow-hidden rounded-[22px] border border-line bg-paper-2" style={plate}>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={k} className="absolute inset-0 p-2 md:p-3" initial={{ opacity: 0, filter: 'blur(4px)', scale: 0.99 }} animate={{ opacity: 1, filter: 'blur(0px)', scale: 1 }} exit={{ opacity: 0, filter: 'blur(4px)', scale: 1.005, transition: { duration: 0.15, ease: EASE_UI } }} transition={{ duration: 0.3, ease: EASE_UI }}>
            <Scene />
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  )
}

export function Process() {
  return (
    <Rail id="process" inner="px-5 py-16 md:px-10 md:py-24">
      <SectionHead label={process.eyebrow} icon={<HugeiconsIcon icon={WorkflowSquare03Icon} size={16} />} title={process.title} sub={process.sub} />
      <div className="mt-10"><Steps /></div>
    </Rail>
  )
}
