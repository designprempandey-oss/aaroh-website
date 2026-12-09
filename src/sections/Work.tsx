import * as React from 'react'
import { motion, useMotionValue, useSpring, AnimatePresence } from 'motion/react'
import { work } from '@/content'
import { HugeiconsIcon } from '@hugeicons/react'
import { Briefcase01Icon } from '@hugeicons/core-free-icons'
import { Rail, SectionHead, Reveal, RevealItem, Arrow, TextLink, spring } from '@/components/primitives'
import { sfx } from '@/lib/sfx'
import { navigate, href } from '@/lib/route'
import { CASES } from '@/lib/cases'
import { LiquidImage } from '@/components/LiquidImage'
/* case studies that are live, by name */
const LIVE: Record<string, { path: string; cover: string }> = {
  ...Object.fromEntries(CASES.map((c) => [c.name, { path: `/work/${c.slug}`, cover: `/work/${c.slug}/cover.jpg` }])),
}
import { Phone, Terminal, Vault, Branches } from '@lucasmarkes/hairline/react'
const FIGS = [Phone, Terminal, Vault, Branches]

/**
 * Baked-style work grid: big frames, a "View project" pill that follows the
 * cursor. Frames show the visual each case needs (from the copy canvas) until
 * the real shots are in.
 */
export function Work() {
  const x = useMotionValue(0), y = useMotionValue(0)
  const sx = useSpring(x, { stiffness: 500, damping: 40 }), sy = useSpring(y, { stiffness: 500, damping: 40 })
  const [active, setActive] = React.useState<number | null>(null)
  return (
    <Rail id="work" inner="px-5 py-16 md:px-10 md:py-24">
      <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
        <SectionHead label="Case studies" icon={<HugeiconsIcon icon={Briefcase01Icon} size={16} />} title={work.title} align="left" />
        <TextLink href="/swipe-files" className="shrink-0">{work.all}</TextLink>
      </div>
      <Reveal className="relative mt-10 grid gap-4 md:grid-cols-2" stagger={0.1}>
        {work.items.map((w, i) => (
          <RevealItem key={w.name}>
            <a
              href={LIVE[w.name] ? href(LIVE[w.name].path) : '#work'}
              onClick={(e) => { const l = LIVE[w.name]; if (!l) return; e.preventDefault(); sfx('whoosh'); navigate(l.path, { x: e.clientX, y: e.clientY }) }}
              onPointerEnter={() => setActive(i)}
              onPointerLeave={() => setActive(null)}
              onPointerMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); x.set(e.clientX - r.left); y.set(e.clientY - r.top) }}
              className="group relative block cursor-none"
            >
              <div className="relative aspect-[4/3] overflow-hidden rounded-[22px] bg-paper-2" style={{ ['--hairline-plate' as string]: 'var(--paper-2)' }}>
                <motion.div
                  animate={{ scale: active === i ? 1.04 : 1 }}
                  transition={{ type: 'spring', duration: 0.9, bounce: 0.1 }}
                  className="absolute inset-0 grid place-items-center"
                >
                  {LIVE[w.name] ? <LiquidImage src={href(LIVE[w.name].cover)} video={href(LIVE[w.name].cover.replace(/\.jpg$/, ".mp4"))} alt={w.name} active={active === i} className="absolute inset-0" /> : <>{React.createElement(FIGS[i], { intensity: 0.85, play: active !== i, className: 'w-[72%]', 'aria-label': w.visual, style: { ['--hairline-plate']: 'var(--paper-2)' } as React.CSSProperties })}
                  <span className="absolute bottom-4 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-paper/80 px-3 py-1 text-[12px] text-muted backdrop-blur">Shots coming: {w.visual}</span></>}
                </motion.div>
                {w.concept && <span className="absolute left-4 top-4 rounded-full bg-ink px-3 py-1 text-[12px] font-medium text-paper">Concept project</span>}
                <AnimatePresence>
                  {active === i && (
                    <motion.span
                      style={{ x: sx, y: sy }}
                      initial={{ scale: 0, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0, opacity: 0 }}
                      transition={spring}
                      className="pointer-events-none absolute left-0 top-0 z-10 -ml-14 -mt-5 inline-flex h-10 items-center gap-1.5 rounded-[12px] bg-orange px-4 text-[13.5px] font-medium text-white shadow-[0_12px_24px_-10px_rgb(255_86_0/.6)]"
                    >
                      View project <Arrow />
                    </motion.span>
                  )}
                </AnimatePresence>
              </div>
              <div className="mt-4 flex flex-col items-start justify-between gap-3 px-1 sm:flex-row sm:gap-4">
                <div>
                  <h3 className="text-[19px] font-semibold tracking-[-0.025em]">{w.name}</h3>
                  <p className="mt-0.5 text-[15px] text-muted">{w.desc}</p>
                  <p className="mt-2 text-[13.5px] text-ink-2">{w.result}</p>
                </div>
                <ul className="flex shrink-0 flex-wrap gap-1.5 sm:justify-end">
                  {w.tags.map((t) => <li key={t} className="rounded-full bg-paper-2 px-2.5 py-0.5 text-[12px] text-muted">{t}</li>)}
                </ul>
              </div>
            </a>
          </RevealItem>
        ))}
      </Reveal>
    </Rail>
  )
}
