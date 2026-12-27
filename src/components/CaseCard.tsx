import * as React from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Dart } from '@/components/kit'
import { LiquidImage } from '@/components/LiquidImage'
import { coverOf, peekOf, type CaseBrief } from '@/cases'
import { D, EASE_OUT } from '@/lib/motion'
import { useCalm } from '@/lib/calm'
import { useMedia } from '@/lib/media'
import { href } from '@/lib/route'
import { scaleNote, sfx } from '@/lib/sfx'
import { cn } from '@/lib/utils'

/** A case, as a cover you can open. The same card on the home page, on /work and at
 *  the end of a story. Lean on it and the cover plays; slide across it (or swipe, on
 *  a phone) and you flip through four pieces of the project without opening it. */
export function CaseCard({ c, over, className, size = 'aspect-[4/3]' }: { c: CaseBrief; /** a word above the name, like "Next" */ over?: string; className?: string; /** the cover's shape */ size?: string }) {
  const [on, setOn] = React.useState(false), [seen, setSeen] = React.useState(false), [at, setAt] = React.useState(0)
  const cover = coverOf(c.slug), n = c.peek.length + 1, hover = useMedia('(hover: hover)'), fine = !useCalm() && hover
  const touch = React.useRef<{ x: number; y: number; at: number; swiped: boolean } | null>(null)
  const show = (i: number) => { const v = Math.max(0, Math.min(n - 1, i)); if (v === at) return; setAt(v); sfx('notch', { transpose: scaleNote(v) - 7, gain: 0.5 }) }
  const enter = () => { setSeen(true); setOn(true) }, leave = () => { setOn(false); setAt(0) }
  return (
    <a
      href={href(`/work/${c.slug}`)} data-sound="none" className={cn('group/c block rounded-card', className)}
      onPointerEnter={(e) => e.pointerType === 'mouse' && enter()} onPointerLeave={(e) => e.pointerType === 'mouse' && leave()} onFocus={(e) => e.target.matches(':focus-visible') && enter()} onBlur={leave}
      onClickCapture={(e) => { if (touch.current?.swiped) { e.preventDefault(); e.stopPropagation(); touch.current = null } }}
    >
      <div
        className={cn('canvas relative touch-pan-y select-none overflow-hidden rounded-card border border-line transition-colors duration-150 group-hover/c:border-line-2', size)} style={{ ['--tone' as string]: c.tone }}
        onPointerDown={(e) => { if (e.pointerType !== 'mouse') { setSeen(true); touch.current = { x: e.clientX, y: e.clientY, at, swiped: false } } }}
        onPointerMove={(e) => {
          if (e.pointerType === 'mouse') { const r = e.currentTarget.getBoundingClientRect(); show(Math.floor(((e.clientX - r.left) / r.width) * n)); return }
          const t = touch.current; if (!t) return
          const d = e.clientX - t.x; if (Math.abs(d) > 10) { t.swiped = true; show(t.at - Math.round(d / 56)) }
        }}
        onPointerUp={() => { if (!touch.current?.swiped) touch.current = null }} onPointerCancel={() => { touch.current = null }}
        onDragStart={(e) => e.preventDefault()}
      >
        {seen && fine && <LiquidImage src={cover.still} video={cover.loop} {...c.loop} alt="" active={on && at === 0} className="absolute inset-0" />}
        <img src={cover.still} alt="" width={1440} height={960} loading="lazy" decoding="async" draggable={false} className={cn('absolute inset-0 size-full object-cover object-top transition-opacity duration-300 ease-[var(--ease-smooth-out)]', on && fine && at === 0 && 'opacity-0 delay-150')} />
        {seen && c.peek.map((_, i) => <img key={i} src={peekOf(c.slug, i)} alt="" width={960} height={720} decoding="async" draggable={false} className={cn('absolute inset-0 size-full object-cover object-top transition-[opacity,scale] duration-200 ease-[var(--ease-smooth-out)]', at === i + 1 ? 'scale-100 opacity-100' : 'scale-[1.02] opacity-0')} />)}
        {c.kind === 'Concept' && <span className="t-micro absolute left-3 top-3 rounded-full bg-black/55 px-2.5 py-1 text-white backdrop-blur-md">Concept</span>}
        {/* where you are in the five pictures */}
        <span aria-hidden="true" className="t-micro absolute bottom-3 left-3 flex h-7 items-center gap-2 overflow-hidden rounded-full bg-black/55 px-2.5 text-white opacity-0 backdrop-blur-md transition-opacity duration-150 group-hover/c:opacity-100 group-focus-visible/c:opacity-100 pointer-coarse:opacity-100">
          <span className="flex items-center gap-[3px]">{Array.from({ length: n }, (_, i) => <i key={i} className={cn('block h-[3px] rounded-full transition-[width,background-color] duration-200 ease-[var(--ease-smooth-out)]', i === at ? 'w-3 bg-white' : 'w-[3px] bg-white/50')} />)}</span>
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span key={at} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0, transition: { duration: D.fast, ease: EASE_OUT } }} exit={{ opacity: 0, y: -6, transition: { duration: D.quick } }} className="whitespace-nowrap">{at ? c.peek[at - 1] : 'Overview'}</motion.span>
          </AnimatePresence>
        </span>
        <span aria-hidden="true" className="group/b t-micro absolute bottom-3 right-3 inline-flex h-7 translate-y-1 items-center gap-1.5 rounded-full bg-white px-3 text-[#111] opacity-0 transition-[opacity,translate] duration-200 ease-[var(--ease-smooth-out)] group-hover/c:translate-y-0 group-hover/c:opacity-100 group-focus-visible/c:translate-y-0 group-focus-visible/c:opacity-100">Read the story <Dart size={13} /></span>
      </div>
      <div className="mt-3.5 px-1">
        {over && <p className="t-label mb-1 text-muted">{over}</p>}
        <div className="flex items-baseline justify-between gap-4">
          <h3 className="t-sub text-[19px] text-ink">{c.name}</h3>
          <p className="t-micro shrink-0 text-muted">{c.crafts.slice(0, 3).join(', ')}</p>
        </div>
        <p className="t-small mt-1 text-[15px] text-muted">{c.line}</p>
      </div>
    </a>
  )
}

/** Two to a row, and the wide one swaps sides: a row reads as a pair, not as a table. */
export const RHYTHM = ['md:col-span-7', 'md:col-span-5', 'md:col-span-5', 'md:col-span-7'] as const
export const ROW_COVER = 'h-[62vw] md:h-[clamp(250px,29vw,410px)]'
