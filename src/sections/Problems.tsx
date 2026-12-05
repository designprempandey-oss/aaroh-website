import * as React from 'react'
import { motion } from 'motion/react'
import { HugeiconsIcon } from '@hugeicons/react'
import { Alert02Icon } from '@hugeicons/core-free-icons'
import { problems, type Problem } from '@/content'
import { Rail, SectionHead, Reveal, RevealItem, TextLink } from '@/components/primitives'
import { PROBLEM_FIGS } from '@/components/figures'
import { sfx } from '@/lib/sfx'
import { useTheme } from '@/lib/theme'

/**
 * Each card shows the problem as a hairline figure; hover (or tap) swings
 * in the fix, in the opposite theme (white on the dark page, dark on the light one),
 * with its own figure.
 */
const FIX_ACCENT = ['var(--blue)', 'var(--green)', 'var(--violet)', 'var(--sky)', 'var(--amber)', 'var(--rose)', 'var(--green)', 'var(--orange)']
function Card({ p, i }: { p: Problem; i: number }) {
  const [on, setOn] = React.useState(false)
  const [Prob, Fix] = PROBLEM_FIGS[p.n]
  const { dark } = useTheme()
  const t = { type: 'spring' as const, duration: 0.6, bounce: 0.16 }
  const set = (v: boolean) => { if (v !== on && v) sfx('pop'); setOn(v) }
  return (
    <RevealItem>
      <button
        type="button"
        aria-pressed={on}
        aria-label={`${p.title}. How we fix it: ${p.fixTitle}`}
        onPointerEnter={(e) => e.pointerType === 'mouse' && set(true)}
        onPointerLeave={(e) => e.pointerType === 'mouse' && set(false)}
        onClick={() => set(!on)}
        data-nosfx
        className="relative block h-[320px] w-full overflow-hidden rounded-[18px] border border-line bg-card p-[5px] text-left shadow-[var(--shadow)] outline-offset-4"
      >
        <motion.div animate={{ y: on ? '108%' : 0, scale: on ? 0.9 : 1, opacity: on ? 0 : 1 }} transition={t} className="absolute inset-[5px] flex flex-col rounded-[13px] border border-line bg-paper px-4 pb-5 pt-3" style={{ ['--hairline-plate' as string]: 'var(--paper)' }}>
          <div className="flex flex-1 items-center justify-center"><Prob className="max-h-[150px]" accent="var(--hairline-edge)" /></div>
          <p className="text-[17px] font-semibold leading-tight tracking-[-0.02em]">{p.title}</p>
          <p className="mt-2 text-[14px] leading-snug text-muted">{p.problem}</p>
        </motion.div>
        <motion.div initial={false} animate={on ? { x: 0, rotate: 0 } : { x: '-106%', rotate: -14 }} transition={t} style={{ transformOrigin: '100% 100%' }} className="absolute inset-[5px]" data-theme={dark ? 'light' : 'dark'}>
          <div className="flex h-full flex-col rounded-[13px] border border-line bg-card px-4 text-ink pb-5 pt-3 shadow-[var(--shadow-lg)]" style={{ ['--hairline-plate' as string]: 'var(--card)' }}>
            <div className="flex flex-1 items-center justify-center"><Fix className="max-h-[150px]" hover={on} accent={FIX_ACCENT[i % FIX_ACCENT.length]} /></div>
            <p className="text-[17px] font-semibold leading-tight tracking-[-0.02em]"><span className="text-muted">→ </span>{p.fixTitle}</p>
            <p className="mt-2 text-[14px] leading-snug text-muted">{p.fix}</p>
          </div>
        </motion.div>
      </button>
    </RevealItem>
  )
}

export function Problems() {
  const all = problems.groups.flatMap((g) => g.items)
  return (
    <Rail id="problems" inner="px-5 py-16 md:px-10 md:py-24">
      <SectionHead label={problems.eyebrow} icon={<HugeiconsIcon icon={Alert02Icon} size={16} />} title={problems.title} sub={problems.sub} />
      <Reveal className="mt-12 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4" stagger={0.06}>
        {all.map((p, i) => <Card key={p.n} p={p} i={i} />)}
      </Reveal>
      <Reveal className="mt-14 flex flex-col items-center gap-4 text-center">
        <RevealItem as="p" className="text-[clamp(24px,2.8vw,34px)] font-semibold leading-tight tracking-[-0.04em]">
          We design for your <span className="hl">buyers</span>, not your taste.
        </RevealItem>
        <RevealItem><TextLink href="#guarantee">{problems.stanceLink}</TextLink></RevealItem>
      </Reveal>
    </Rail>
  )
}
