import * as React from 'react'
import { motion, AnimatePresence, useInView } from 'motion/react'
import { HugeiconsIcon } from '@hugeicons/react'
import { WorkflowSquare03Icon } from '@hugeicons/core-free-icons'
import { process } from '@/content'
import { Rail, SectionHead } from '@/components/primitives'
import { SCENES } from '@/components/processScenes'
import { cn } from '@/lib/utils'

const DUR = 6
type Step = (typeof process.steps)[number]
const plate = { ['--hairline-plate' as string]: 'var(--card)' } as React.CSSProperties

const Get = ({ s }: { s: Step }) => <span className="inline-flex items-center gap-1.5 rounded-full bg-paper-2 px-2.5 py-0.5 text-[12.5px] text-ink-2">You get: {s.get}</span>

/* a list beside one live scene, playing through */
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

export function Process() {
  return (
    <Rail id="process" inner="px-5 py-16 md:px-10 md:py-24">
      <SectionHead label={process.eyebrow} icon={<HugeiconsIcon icon={WorkflowSquare03Icon} size={16} />} title={process.title} sub={process.sub} />
      <div className="mt-10"><Steps /></div>
    </Rail>
  )
}
