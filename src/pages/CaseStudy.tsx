import * as React from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion, useScroll, useTransform } from 'motion/react'
import { Rail, AButton } from '@/components/primitives'
import { Browser, Btn, Chip, Loop, Seg } from '@/components/kit'
import { SectionNav, type Sections } from '@/components/SectionNav'
import { CaseCard } from '@/components/CaseCard'
import { Canvas, Chose, Drift, Figs, Hard, Hl, Quote, Rise, Trio, WindowLoop } from '@/components/case/parts'
import { LookProvider } from '@/components/case/viewer'
import { Walk } from '@/components/case/walk'
import { Board } from '@/components/case/board'
import { Deck } from '@/components/case/deck'
import { Flips } from '@/components/case/flips'
import { Switch } from '@/components/case/switch'
import { Clips, Strip } from '@/components/case/strip'
import { Build, Prompt, Tabs } from '@/components/case/toys'
import { Footer } from '@/sections/Footer'
import { around, caseOf, type CaseBrief } from '@/cases'
import { STORIES, minutes } from '@/cases/stories'
import { shot, type Block, type Case, type Chapter, type WalkData } from '@/cases/types'
import { accordion } from '@/lib/motion'
import { href } from '@/lib/route'

/* A case study. Every page follows the same outline (what it was, the story in
   chapters, what came of it, the next one) and no two show their work the same
   way: the blocks inside a chapter are the parts in src/components/case.

   Read all of it, or only the lines that carry it: the switch under the cover
   folds the paragraphs away and lays each long walk out as one row, and the
   choice is remembered. */

type Depth = 'short' | 'full'
const KEY = 'aaroh:depth'
function useDepth() {
  const [d, set] = React.useState<Depth>(() => { try { return localStorage.getItem(KEY) === 'short' ? 'short' : 'full' } catch { return 'full' } })
  return [d, (v: Depth) => { set(v); try { localStorage.setItem(KEY, v) } catch { /* private mode */ } }] as const
}

/** a walk, at a glance: the sections of the page in a row, or the top of each page when there are several */
const glance = (w: WalkData) => (w.pages.length > 1 ? w.pages.map((p) => shot(p.parts[0][0], `${p.tab}: ${p.parts[0][1]}`)) : w.pages[0].parts.map(([k, name]) => shot(k, name)))

function BlockView({ b, c, tone, short }: { b: Block; c: Case; tone: string; short: boolean }) {
  switch (b.kind) {
    case 'hard': return <Hard items={b.items} />
    case 'quote': return c.quote ? <Quote q={c.quote} /> : null
    case 'walk': return short ? <Strip items={glance(b.walk)} cap={b.walk.pages.length > 1 ? 'The top of each page. Drag the row, or press one to look closer.' : 'The page, section by section. Drag the row, or press one to look closer.'} /> : <Walk walk={b.walk} />
    case 'board': return <Board boards={b.boards} />
    case 'deck': return <Deck cards={b.cards} tone={tone} />
    case 'flips': return <Flips pairs={b.pairs} cap={b.cap} tone={tone} />
    case 'switch': return <Switch sets={b.sets} label={b.label} pixels={b.pixels} />
    case 'strip': return <Strip items={b.items} cap={b.cap} />
    case 'clips': return <Clips items={b.items} />
    case 'figs': return <Figs items={b.items} cols={b.cols} tone={b.tone} />
    case 'window': return <WindowLoop m={b.m} url={b.url} dark={b.dark} tone={b.tone} />
    case 'chose': return <Chose rows={b.rows} />
    case 'toy': return b.toy === 'build' ? <Build cap={b.cap} /> : b.toy === 'prompt' ? <Prompt cap={b.cap} /> : <Tabs cap={b.cap} />
  }
}

const PAD = 'px-5 py-14 md:px-10 md:py-[88px]'
function ChapterView({ ch, c, tone, short }: { ch: Chapter; c: Case; tone: string; short: boolean }) {
  return (
    <Rail id={ch.id} lazy={false} inner={PAD}>
      <header className="grid gap-x-12 gap-y-3 lg:grid-cols-[180px_minmax(0,1fr)]">
        <Rise><p className="t-label text-muted lg:pt-2.5">{ch.label}</p></Rise>
        <div>
          <Rise i={1}><h2 className="t-chapter max-w-[28ch] [text-wrap:pretty]"><Hl t={ch.title} /></h2></Rise>
          <Rise i={2}><p className="t-lead mt-4 max-w-[56ch] text-ink">{ch.lead}</p></Rise>
          <AnimatePresence initial={false}>
            {!short && ch.body && <motion.div key="body" {...accordion} className="overflow-hidden"><Rise i={3} className="flex flex-col gap-4 pt-4">{ch.body.map((p) => <p key={p.slice(0, 24)} className="t-body max-w-[64ch] text-ink-2">{p}</p>)}</Rise></motion.div>}
          </AnimatePresence>
        </div>
      </header>
      {ch.blocks?.map((b, i) => <div key={i} className="mt-10 md:mt-14"><BlockView b={b} c={c} tone={tone} short={short} /></div>)}
    </Rail>
  )
}

/** What the page opens on: the work, on its own colour, settling into place as you scroll to it. */
function Cover({ c, brief }: { c: Case; brief: CaseBrief }) {
  const el = React.useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: el, offset: ['start 0.95', 'start 0.12'] })
  const y = useTransform(scrollYProgress, [0, 1], [36, 0]), scale = useTransform(scrollYProgress, [0, 1], [0.965, 1])
  const { m, pages } = c.cover, page = pages?.length === 1 ? pages[0] : null
  return (
    <Rise i={4}>
      <div ref={el}>
        <Canvas tone={pages?.[0].tone ?? brief.tone} className="rounded-stage">
          {m ? <div style={{ aspectRatio: String(m.r) }}><Loop m={m} /></div> : (
            <motion.div style={{ y, scale, transformOrigin: '50% 100%' }} className={page ? 'px-3 pt-3 md:px-12 md:pt-12 lg:px-24' : undefined}>
              {page ? <Browser name={page.url} dark={page.dark} className="rounded-b-none border-b-0"><Drift page={page} className="h-[62vw] max-h-[68svh] md:h-[46vw] lg:h-[560px]" /></Browser> : <Trio pages={pages!} />}
            </motion.div>
          )}
        </Canvas>
      </div>
    </Rise>
  )
}

export function CaseStudy({ slug }: { slug: string }) {
  const brief = caseOf(slug)!, c = STORIES[slug], { prev, next, at, of } = around(slug)
  const [depth, setDepth] = useDepth(), time = React.useMemo(() => minutes(c), [c])
  const spy = React.useMemo<Sections>(() => [['top', 'Overview'], ...c.chapters.map((ch) => [ch.id, ch.label] as const), ['results', brief.kind === 'Client' ? 'What came of it' : 'What’s next'], ['next', 'More work']], [c, brief.kind])
  React.useEffect(() => { document.title = `${brief.name} · Case study · Aaroh` }, [brief.name])
  return (
    <LookProvider>
      {createPortal(<SectionNav sections={spy} />, document.body)}
      <main id="main" tabIndex={-1} className="outline-none">
        {/* ------------------------------------------------ what it was */}
        <Rail id="top" lazy={false} className="[&>div]:border-t-0" dots={false} inner="px-5 pb-14 pt-[112px] md:px-10 md:pb-20 md:pt-[136px]">
          <Rise className="flex flex-wrap items-center justify-between gap-3">
            <nav aria-label="Breadcrumb" className="t-label flex items-center gap-2 text-muted"><a href={href('/work')} className="rounded-tag transition-colors duration-150 hover:text-ink">Work</a><span aria-hidden="true" className="text-faint">/</span><span aria-current="page" className="text-ink">{brief.name}</span></nav>
            <Chip tone={brief.kind === 'Concept' ? 'ink' : 'quiet'}>{brief.kind === 'Concept' ? 'Concept' : 'Client work'}</Chip>
          </Rise>
          <div className="mt-7 grid items-end gap-x-14 gap-y-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
            <Rise i={1}><h1 className="t-title max-w-[22ch] [text-wrap:pretty]"><Hl t={c.title} /></h1></Rise>
            <Rise i={2}>
              <p className="t-body text-[17px] text-ink-2">{c.intro}</p>
              {c.live && <Btn kind="solid" dir="out" href={c.live} className="mt-5">See it live</Btn>}
            </Rise>
          </div>
          <Rise i={3}>
            <dl className="mt-10 grid grid-cols-2 gap-x-8 gap-y-5 border-t border-line-2 pt-5 lg:grid-cols-[1.376fr_1.376fr_1fr_1fr]">
              {c.facts.map(([k, v]) => <div key={k}><dt className="t-micro text-muted">{k}</dt><dd className="t-small mt-1 text-[15px] text-ink">{v}</dd></div>)}
            </dl>
          </Rise>
          <div className="mt-10"><Cover c={c} brief={brief} /></div>
          <Rise i={5} className="mt-5 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
            <Seg label="How much to read" value={depth} onChange={setDepth} options={[{ value: 'short', label: `Short version, ${time.skim} min` }, { value: 'full', label: `Full story, ${time.full} min` }]} />
            <p className="t-small text-muted" aria-live="polite">{depth === 'short' ? 'The short way through. The work stays.' : `Case ${at} of ${of}`}</p>
          </Rise>
        </Rail>

        {/* ------------------------------------------------- the story */}
        {c.chapters.map((ch) => <ChapterView key={ch.id} ch={ch} c={c} tone={brief.tone} short={depth === 'short'} />)}

        {/* -------------------------------------------- what came of it */}
        <Rail id="results" lazy={false} inner={PAD}>
          <div className="grid gap-x-12 gap-y-3 lg:grid-cols-[180px_minmax(0,1fr)]">
            <Rise><p className="t-label text-muted lg:pt-2.5">{brief.kind === 'Client' ? 'What came of it' : 'What’s next'}</p></Rise>
            <div>
              <Rise i={1}><h2 className="t-chapter max-w-[28ch] [text-wrap:pretty]"><Hl t={c.end.title} /></h2></Rise>
              <Rise i={2}><p className="t-lead mt-4 max-w-[56ch] text-ink">{c.end.body}</p></Rise>
              {c.end.note && <Rise i={3}><p className="t-small mt-5 max-w-[60ch] border-l-2 border-line-2 pl-4 text-muted">{c.end.note}</p></Rise>}
            </div>
          </div>
        </Rail>

        <Rail lazy={false} inner="p-3 md:p-4">
          <Rise className="flex flex-col items-start justify-between gap-7 rounded-card border border-line bg-paper-2 p-6 stage-dots md:flex-row md:items-center md:p-9">
            <div><h2 className="t-chapter">Want work like this <span className="hl">for your startup?</span></h2><p className="t-body mt-2 max-w-[52ch] text-muted">Tell us what you’re building. Fifteen minutes, and you’ll know if we’re the right people for it.</p></div>
            <div className="flex shrink-0 flex-wrap items-center gap-2"><AButton kind="call-small" /><Btn kind="card" href="#pricing" className="h-[46px] px-5">See prices</Btn></div>
          </Rise>
        </Rail>

        <Rail id="next" lazy={false} inner="px-5 py-14 md:px-10 md:py-20">
          <div className="grid gap-x-5 gap-y-10 md:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]">
            <CaseCard c={prev} over="Before this" className="max-md:order-2" />
            <CaseCard c={next} over="Next story" size="aspect-[4/3] md:aspect-[13/8]" />
          </div>
          <div className="mt-10 flex justify-center"><Btn kind="card" dir="left" href={href('/work')}>All work</Btn></div>
        </Rail>
        <Footer />
      </main>
    </LookProvider>
  )
}
