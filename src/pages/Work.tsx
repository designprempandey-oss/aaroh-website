import * as React from 'react'
import { AnimatePresence, motion, useMotionValue, useSpring, useTransform, useVelocity } from 'motion/react'
import { GridViewIcon, Menu01Icon } from '@hugeicons/core-free-icons'
import { AButton, Rail } from '@/components/primitives'
import { Btn, Dart, Seg } from '@/components/kit'
import { CaseCard, RHYTHM, ROW_COVER } from '@/components/CaseCard'
import { Hl, Rise } from '@/components/case/parts'
import { Footer } from '@/sections/Footer'
import { CASES, CRAFTS, coverOf, type CaseBrief, type Craft } from '@/cases'
import { SWIPE } from '@/lib/swipe'
import { D, EASE_OUT, UI } from '@/lib/motion'
import { href } from '@/lib/route'
import { cn } from '@/lib/utils'

/* Every case study in one place. Sort them by who asked for them and by what was
   made, and look at them as covers or as a plain list. */

type Kind = 'all' | CaseBrief['kind']
const has = (c: CaseBrief, k: Kind, craft: Craft | null) => (k === 'all' || c.kind === k) && (!craft || c.crafts.includes(craft))
const count = (k: Kind, craft: Craft | null = null) => CASES.filter((c) => has(c, k, craft)).length

/** The list: one line each. The picture comes to your pointer and changes as you go down. */
function Rows({ list }: { list: CaseBrief[] }) {
  const box = React.useRef<HTMLUListElement>(null), [at, setAt] = React.useState<number | null>(null), last = React.useRef(0)
  if (at !== null) last.current = Math.min(at, list.length - 1)
  const x = useMotionValue(0), y = useMotionValue(0), sx = useSpring(x, { stiffness: 320, damping: 34, mass: 0.6 }), sy = useSpring(y, { stiffness: 320, damping: 34, mass: 0.6 })
  const lean = useSpring(useTransform(useVelocity(sx), [-1400, 1400], [-7, 7]), { stiffness: 200, damping: 24 })
  const move = (e: React.PointerEvent) => { if (e.pointerType !== 'mouse') return; const r = box.current!.getBoundingClientRect(); const jump = at === null; x.set(e.clientX - r.left); y.set(e.clientY - r.top); if (jump) { sx.jump(x.get()); sy.jump(y.get()) } }
  return (
    <ul ref={box} className="relative border-t border-line-2" onPointerMove={move} onPointerLeave={() => setAt(null)}>
      {list.map((c, i) => (
        <li key={c.slug} className="border-b border-line">
          <a href={href(`/work/${c.slug}`)} data-sound="none" onPointerEnter={(e) => { if (e.pointerType === 'mouse') { move(e); setAt(i) } }} className="group/b relative grid grid-cols-[88px_minmax(0,1fr)] items-center gap-x-4 rounded-tile py-4 transition-colors duration-150 hover:bg-fill md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.6fr)_minmax(0,1fr)_auto] md:gap-x-8 md:px-3 md:py-6">
            <img src={coverOf(c.slug).thumb} alt="" width={540} height={360} loading="lazy" className="aspect-[4/3] w-full rounded-ctl border border-line object-cover object-top md:hidden" />
            <span className="t-chapter max-md:text-[19px] max-md:leading-tight">{c.name}</span>
            <span className="t-small text-[15px] text-muted max-md:col-start-2">{c.line}</span>
            <span className="t-small text-muted max-md:hidden">{c.crafts.join(', ')}</span>
            <span className="t-micro flex items-center gap-3 text-muted max-md:hidden"><span className="w-[52px] text-right">{c.kind}</span><Dart className="text-ink" /></span>
          </a>
        </li>
      ))}
      <motion.div aria-hidden="true" className="pointer-events-none absolute left-0 top-0 z-10 max-md:hidden" style={{ x: sx, y: sy }}>
        <motion.div initial={false} animate={at === null ? { opacity: 0, scale: 0.94 } : { opacity: 1, scale: 1 }} transition={{ duration: at === null ? D.quick : D.fast, ease: EASE_OUT }} style={{ rotate: lean }} className="absolute -left-[140px] -top-[236px] h-[210px] w-[280px] overflow-hidden rounded-card border border-line-2 bg-card shadow-[var(--shadow-lg)]">
          <motion.div initial={false} animate={{ y: -210 * last.current }} transition={UI}>{list.map((c) => <img key={c.slug} src={coverOf(c.slug).thumb} alt="" width={540} height={360} className="block h-[210px] w-full object-cover object-top" />)}</motion.div>
        </motion.div>
      </motion.div>
    </ul>
  )
}

/** Five cards from the playground, held like a hand. Come near and they spread. */
const HAND = SWIPE.filter((s, i, all) => !s.video && s.src.includes('/swipe/') && s.w / s.h > 1 && s.w / s.h < 1.8 && all.findIndex((o) => o.title === s.title) === i).slice(0, 5)
function Hand() {
  return (
    <span aria-hidden="true" className="relative block h-[150px] w-[280px] max-w-full">
      {HAND.map((s, i) => {
        const k = i - (HAND.length - 1) / 2
        return <img key={s.src} src={s.src.replace(/\.jpg$/, '.t.jpg')} alt="" loading="lazy" draggable={false} style={{ ['--k' as string]: k, zIndex: i }} className="absolute left-1/2 top-4 h-[108px] w-[144px] -ml-[72px] rounded-ctl border-2 border-card object-cover object-top shadow-[var(--shadow)] transition-transform duration-[400ms] ease-[var(--ease-smooth-out)] [transform:translateX(calc(var(--k)*22px))_translateY(calc(var(--k)*var(--k)*2px))_rotate(calc(var(--k)*4deg))] [transform-origin:50%_160%] group-hover/hand:[transform:translateX(calc(var(--k)*46px))_translateY(calc(var(--k)*var(--k)*5px))_rotate(calc(var(--k)*8deg))] group-focus-visible/hand:[transform:translateX(calc(var(--k)*46px))_translateY(calc(var(--k)*var(--k)*5px))_rotate(calc(var(--k)*8deg))]" />
      })}
    </span>
  )
}

export function WorkPage() {
  const [kind, setKind] = React.useState<Kind>('all'), [craft, setCraft] = React.useState<Craft | null>(null), [view, setView] = React.useState<'cards' | 'list'>('cards')
  const list = CASES.filter((c) => has(c, kind, craft))
  /* a pair of filters never leaves the page empty: the craft lets go if nothing is left */
  const pick = (k: Kind) => { setKind(k); if (craft && !count(k, craft)) setCraft(null) }
  React.useEffect(() => { document.title = 'Work · Aaroh' }, [])
  return (
    <main id="main" tabIndex={-1} className="overflow-x-clip outline-none">
      <Rail id="top" lazy={false} dots={false} className="[&>div]:border-t-0" inner="px-5 pb-16 pt-[112px] md:px-10 md:pb-24 md:pt-[136px]">
        <div className="grid items-end gap-x-14 gap-y-5 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
          <Rise><h1 className="t-title max-w-[16ch]"><Hl t="Six projects, *start to finish.*" /></h1></Rise>
          <Rise i={1}><p className="t-body max-w-[52ch] text-[17px] text-ink-2">Three for clients, and three concepts we set ourselves. Each story shows the work up close, and the decisions behind it.</p></Rise>
        </div>

        <Rise i={2} className="mt-10 flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-line-2 pt-5">
          <Seg label="Whose project" value={kind} onChange={pick} options={[{ value: 'all', label: 'All', count: count('all') }, { value: 'Client', label: 'Client work', count: count('Client') }, { value: 'Concept', label: 'Concepts', count: count('Concept') }]} />
          <ul aria-label="What we made" className="flex gap-1.5 max-md:-mx-5 max-md:w-[calc(100%+2.5rem)] max-md:overflow-x-auto max-md:px-5 max-md:[scrollbar-width:none]">
            {CRAFTS.map((k) => {
              const n = count(kind, k), on = craft === k
              return <li key={k} className="shrink-0"><button type="button" aria-pressed={on} disabled={!n} data-sound={on ? 'offer-off' : 'offer'} onClick={() => setCraft(on ? null : k)} className={cn('press t-label h-8 rounded-full px-3 transition-colors duration-150 disabled:pointer-events-none disabled:opacity-35', on ? 'bg-ink text-paper' : 'bg-fill text-muted hover:bg-fill-h hover:text-ink')}>{k}</button></li>
            })}
          </ul>
          <span className="ml-auto flex items-center gap-4 max-md:hidden">
            <span aria-live="polite" className="t-small tnum text-muted">{list.length === CASES.length ? 'All six' : `${list.length} of ${CASES.length}`}</span>
            <Seg label="View" value={view} onChange={setView} options={[{ value: 'cards', label: '', name: 'Covers', icon: GridViewIcon }, { value: 'list', label: '', name: 'List', icon: Menu01Icon }]} />
          </span>
        </Rise>

        <Rise i={3} className="mt-7">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={view} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0, transition: { duration: D.fast, ease: EASE_OUT } }} exit={{ opacity: 0, transition: { duration: D.quick } }}>
              {view === 'list' ? <Rows list={list} /> : (
                <ul className="grid gap-x-5 gap-y-10 md:grid-cols-12 md:gap-y-12">
                  <AnimatePresence mode="popLayout" initial={false}>
                    {list.map((c, i) => (
                      <motion.li key={c.slug} layout="position" initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.97, transition: { duration: D.quick } }} transition={{ ...UI, opacity: { duration: D.fast } }} className={cn(list.length === 1 ? 'md:col-span-8' : RHYTHM[i % 4])}>
                        <CaseCard c={c} size={ROW_COVER} />
                      </motion.li>
                    ))}
                  </AnimatePresence>
                </ul>
              )}
            </motion.div>
          </AnimatePresence>
        </Rise>
      </Rail>

      {/* ------------------------------------------ what the labels mean */}
      <Rail lazy={false} inner="px-5 py-14 md:px-10 md:py-20">
        <div className="grid gap-5 md:grid-cols-2">
          {([
            ['Client work', 'Paid projects with founders. The results belong to them, so we show what we made and quote only what’s public.'],
            ['Concepts', 'Nobody asked for these. We pick a company we like, or make one up, and do the whole job. They’re always labelled, and never presented as client work.'],
          ] as const).map(([t, b], i) => <Rise key={t} i={i} className="border-t border-line-2 pt-5"><h2 className="t-heading">{t}</h2><p className="t-body mt-2 max-w-[48ch] text-muted">{b}</p></Rise>)}
        </div>
      </Rail>

      <Rail lazy={false} inner="p-3 md:p-4">
        <div className="grid gap-3 md:grid-cols-2 md:gap-4">
          <Rise>
            <a href={href('/playground')} className="press group/hand group/b flex h-full flex-col items-start justify-between gap-6 overflow-hidden rounded-card border border-line bg-paper-2 p-6 transition-colors duration-150 hover:border-line-2 md:p-8">
              <Hand />
              <span><span className="t-chapter flex items-center gap-2.5">The smaller things <Dart size={18} /></span><span className="t-body mt-2 block max-w-[44ch] text-muted">Shots, loops and experiments live in the Playground.</span></span>
            </a>
          </Rise>
          <Rise i={1} className="flex flex-col items-start justify-between gap-8 rounded-card border border-line bg-paper-2 p-6 stage-dots md:p-8">
            <h2 className="t-chapter max-w-[18ch]">Yours could be <span className="hl">the seventh.</span></h2>
            <div>
              <p className="t-body max-w-[44ch] text-muted">Tell us what you’re building. Fifteen minutes, and you’ll know if we’re the right people for it.</p>
              <div className="mt-5 flex flex-wrap items-center gap-2"><AButton kind="call-small" /><Btn kind="card" href="#pricing" className="h-[46px] px-5">See prices</Btn></div>
            </div>
          </Rise>
        </div>
      </Rail>
      <Footer />
    </main>
  )
}
